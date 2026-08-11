#!/usr/bin/env node
// npm run dev 앞에 붙는 predev 가드.
// 16GB 맥에서 dev 서버·스토리북 테스트가 겹쳐 쌓이는 것을 막는다.
// 우회: DEV_GUARD=off npm run dev

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'

if (process.env.DEV_GUARD === 'off') process.exit(0)

const LOCK = '.next/dev/lock'
const PORT = process.env.PORT ?? '3000'
// dev 서버를 띄우기 전이냐, 스토리북 테스트를 돌리기 전이냐. 검사 항목은 같고 문구만 다르다.
const MODE = process.argv[2] === 'test' ? 'test' : 'dev'
const WHAT = MODE === 'test' ? '스토리북 테스트를 돌리지 않았습니다' : 'dev 서버를 띄우지 않았습니다'

// 메모리 임계값. 단위는 "새 프로세스가 실제로 쓸 수 있는 여유 GB" 다. memory() 주석 참고.
// next dev 첫 컴파일이 잡는 anon 메모리가 2~3GB, 스토리북은 거기에 실제 Chromium 까지 얹는다.
const NEED_GB = MODE === 'test' ? 6 : 4
const WARN_GB = NEED_GB * 1.6
const SWAP_WARN_GB = 2
const COMPRESSOR_WARN_PCT = 20

// 1분 로드 애버리지 / 코어 수. 메모리가 남아도 이미 뭔가 갈고 있으면 첫 컴파일이 밀린다.
const LOAD_ABORT_PER_CORE = 2
const LOAD_WARN_PER_CORE = 1

const red = (s) => `\x1b[31m${s}\x1b[0m`
const yellow = (s) => `\x1b[33m${s}\x1b[0m`
const dim = (s) => `\x1b[2m${s}\x1b[0m`

const problems = []
const warnings = []

function sh(cmd, args) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  } catch {
    return ''
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return err.code === 'EPERM'
  }
}

/** 우리 자신의 pid 조상 체인. 가드를 띄운 npm 프로세스를 "남의 서버"로 오인하지 않으려고 쓴다. */
function ancestors() {
  const parent = new Map()
  for (const line of sh('ps', ['-Ao', 'pid=,ppid=']).trim().split('\n')) {
    const [pid, ppid] = line.trim().split(/\s+/).map(Number)
    if (pid) parent.set(pid, ppid)
  }
  const chain = new Set()
  let cur = process.pid
  while (cur && cur > 1 && !chain.has(cur)) {
    chain.add(cur)
    cur = parent.get(cur)
  }
  return chain
}

/** command 에 pattern 이 들어간 프로세스. 자기 조상은 뺀다. */
function findProcs(pattern) {
  const mine = ancestors()
  const out = []
  for (const line of sh('ps', ['-Ao', 'pid=,command=']).split('\n')) {
    const m = line.trim().match(/^(\d+)\s+(.*)$/)
    if (!m) continue
    const pid = Number(m[1])
    const cmd = m[2]
    if (mine.has(pid)) continue
    if (cmd.includes('dev-guard.mjs')) continue
    if (pattern.test(cmd)) out.push({ pid, cmd })
  }
  return out
}

/**
 * 실제 여유 메모리.
 *
 * `memory_pressure -Q` 의 "free percentage" 는 쓰지 않는다. 회수 가능한 file-backed 페이지까지
 * free 로 세기 때문에 물리 메모리가 꽉 차 있어도 높은 값을 답한다.
 * 2026-08-07 11:40 사고 당시 실측: memory_pressure 는 85%, 실제 free 는 0.9%.
 * 임계값이 8% 였으니 이 검사는 도달 불가능했고, 그대로 통과시킨 뒤 5분 만에 강제 리셋됐다.
 * `kern.memorystatus_vm_pressure_level` 도 같은 상태에서 1(normal) 이었다. jetsam 직전에야 켜진다.
 *
 * 그래서 "회수 불가 메모리"를 직접 센다:
 *   anonymous  - 파일 백업이 없어 그냥 버릴 수 없는 페이지
 *   wired      - 커널이 고정해 둔 페이지
 *   compressor - 이미 압축돼 들어간 anon 페이지 (압축 전 크기 기준)
 * 나머지가 새 프로세스가 실제로 쓸 수 있는 몫이다.
 */
function memory() {
  const vs = sh('vm_stat')
  const pageSize = Number(vs.match(/page size of (\d+) bytes/)?.[1])
  const total = Number(sh('sysctl', ['-n', 'hw.memsize']))
  if (!pageSize || !total) return null

  const pages = (label) => Number(vs.match(new RegExp(`${label}:\\s+(\\d+)`))?.[1])
  const anon = pages('Anonymous pages')
  const wired = pages('Pages wired down')
  const compressed = pages('Pages stored in compressor')
  if (![anon, wired, compressed].every(Number.isFinite)) return null

  return {
    headroomGb: (total - (anon + wired + compressed) * pageSize) / 1e9,
    compressorPct: ((compressed * pageSize) / total) * 100,
  }
}

/** 1분 로드 애버리지와 코어 수. */
function load() {
  const load1 = Number(sh('sysctl', ['-n', 'vm.loadavg']).match(/\{\s*([\d.]+)/)?.[1])
  const cpus = Number(sh('sysctl', ['-n', 'hw.ncpu']))
  if (!Number.isFinite(load1) || !cpus) return null
  return { load1, cpus, perCore: load1 / cpus }
}

// ── 1. 죽은 pid 가 남긴 유령 lock 제거 ──────────────────────────────
if (existsSync(LOCK)) {
  let lock = null
  try {
    lock = JSON.parse(readFileSync(LOCK, 'utf8'))
  } catch {
    /* 깨진 lock 도 유령으로 본다 */
  }

  if (lock?.pid && alive(lock.pid)) {
    problems.push(
      `dev 서버가 이미 떠 있습니다 (pid ${lock.pid}, ${lock.appUrl ?? `포트 ${lock.port}`}).\n` +
        (MODE === 'test'
          ? `      dev 서버와 스토리북 테스트를 동시에 돌리지 않습니다. 먼저 회수: ${dim('npm run dev:stop')}`
          : `      그 창을 쓰거나, 정리하려면: ${dim('npm run dev:stop')}`),
    )
  } else {
    rmSync(LOCK, { force: true })
    console.log(dim(`  · 죽은 pid ${lock?.pid ?? '?'} 의 유령 lock 제거`))
  }
}

// ── 2. lock 없이 떠 있는 고아 dev 서버 ──────────────────────────────
const devProcs = findProcs(/next-server|next dev|next\/dist\/bin\/next\s+dev/)
if (devProcs.length) {
  problems.push(
    `다른 next dev 프로세스가 살아 있습니다:\n` +
      devProcs.map((p) => `        pid ${p.pid}  ${p.cmd.slice(0, 90)}`).join('\n') +
      `\n      정리: ${dim('npm run dev:stop')}`,
  )
}

// ── 3. 포트 점유 ───────────────────────────────────────────────────
const portHolder = sh('lsof', ['-nP', `-iTCP:${PORT}`, '-sTCP:LISTEN', '-t']).trim()
if (portHolder) {
  problems.push(
    `포트 ${PORT} 를 pid ${portHolder.split('\n').join(', ')} 가 잡고 있습니다.\n` +
      `      다른 포트로 도망가지 말고 그것부터 정리하세요: ${dim('npm run dev:stop')}`,
  )
}

// ── 4. 스토리북 테스트(실제 Chromium)와 동시 실행 금지 ──────────────
const testProcs = findProcs(/vitest|ms-playwright|Chrome for Testing|storybook dev/)
if (testProcs.length) {
  problems.push(
    `스토리북/vitest 가 이미 돌고 있습니다. 겹쳐 띄우면 메모리가 고갈됩니다:\n` +
      testProcs.map((p) => `        pid ${p.pid}  ${p.cmd.slice(0, 90)}`).join('\n') +
      `\n      끝날 때까지 기다린 뒤 다시 실행하세요.`,
  )
}

// ── 5. 여유 메모리 ─────────────────────────────────────────────────
const mem = memory()
if (mem) {
  if (mem.headroomGb < NEED_GB) {
    problems.push(
      `여유 메모리 ${mem.headroomGb.toFixed(1)}GB 입니다. ` +
        `${MODE === 'test' ? '스토리북 테스트에' : '첫 컴파일에'} 최소 ${NEED_GB}GB 는 있어야 합니다.\n` +
        `      이 상태로 띄우면 컴파일 도중 멈추거나 jetsam 으로 죽습니다 (2026-08-07 11:40 강제 리셋).\n` +
        `      무엇이 잡고 있는지: ${dim('ps -Ao pid,%mem,rss,comm -m | head')}`,
    )
  } else if (mem.headroomGb < WARN_GB) {
    warnings.push(`여유 메모리 ${mem.headroomGb.toFixed(1)}GB. 첫 컴파일이 느릴 수 있습니다.`)
  }

  if (mem.compressorPct >= COMPRESSOR_WARN_PCT) {
    warnings.push(
      `메모리의 ${mem.compressorPct.toFixed(0)}% 가 압축돼 들어가 있습니다. 이미 밀리고 있다는 뜻입니다.`,
    )
  }
}

// ── 6. 커널 메모리 압박 레벨 ───────────────────────────────────────
// 1=normal 2=warn 4=critical. jetsam 직전에야 켜지는 늦은 신호라 이것만 믿으면 안 되지만,
// 켜져 있다면 이미 확정이다.
const pressureLevel = Number(sh('sysctl', ['-n', 'kern.memorystatus_vm_pressure_level']))
if (Number.isFinite(pressureLevel) && pressureLevel >= 2) {
  problems.push(
    `커널이 메모리 압박 상태입니다 (level ${pressureLevel}). jetsam 이 프로세스를 죽이기 직전입니다.\n` +
      `      지금 뭘 띄우든 그게 먼저 죽습니다. 앱을 정리하고 가라앉기를 기다리세요.`,
  )
}

// ── 7. 스왑 ────────────────────────────────────────────────────────
const swap = sh('sysctl', ['-n', 'vm.swapusage']).match(/used\s*=\s*([\d.]+)([MG])/)
const swapGb = swap ? Number(swap[1]) / (swap[2] === 'G' ? 1 : 1024) : NaN
if (swapGb > SWAP_WARN_GB) {
  warnings.push(`스왑 ${swapGb.toFixed(1)}GB 사용 중. 이미 메모리가 밀리고 있습니다.`)
}

// ── 8. CPU 부하 ────────────────────────────────────────────────────
const cpu = load()
if (cpu && cpu.perCore > LOAD_ABORT_PER_CORE) {
  problems.push(
    `1분 로드 애버리지가 ${cpu.load1.toFixed(1)} 입니다 (코어 ${cpu.cpus}개). 이미 뭔가가 갈고 있습니다.\n` +
      `      가라앉은 뒤에 띄우세요: ${dim('top -l 1 -n 0 | grep "Load Avg"')}`,
  )
} else if (cpu && cpu.perCore > LOAD_WARN_PER_CORE) {
  warnings.push(`1분 로드 애버리지 ${cpu.load1.toFixed(1)} (코어 ${cpu.cpus}개). 이미 바쁩니다.`)
}

// ── 결과 ───────────────────────────────────────────────────────────
for (const w of warnings) console.log(yellow(`  ! ${w}`))

if (problems.length) {
  console.error('')
  console.error(red(`  ${WHAT}:`))
  for (const p of problems) console.error(red(`    - ${p}`))
  console.error('')
  console.error(dim(`  이 검사를 건너뛰려면: DEV_GUARD=off npm run ${MODE === 'test' ? 'test:sb' : 'dev'}`))
  console.error('')
  process.exit(1)
}
