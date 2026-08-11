#!/usr/bin/env node
// 띄운 dev 서버를 회수한다. 남은 프로세스와 lock 을 같이 걷어낸다.

import { execFileSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'

const LOCK = '.next/dev/lock'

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

const self = new Set([process.pid, process.ppid])
const targets = []
for (const line of sh('ps', ['-Ao', 'pid=,command=']).split('\n')) {
  const m = line.trim().match(/^(\d+)\s+(.*)$/)
  if (!m) continue
  const pid = Number(m[1])
  const cmd = m[2]
  if (self.has(pid) || cmd.includes('dev-stop.mjs')) continue
  if (/next-server|next dev|next\/dist\/bin\/next\s+dev/.test(cmd)) targets.push({ pid, cmd })
}

if (!targets.length) {
  console.log('  · 살아 있는 next dev 프로세스 없음')
}

// SIGTERM 먼저. .next 캐시를 반쯤 쓰다 죽으면 다음 부팅이 느려진다.
for (const t of targets) {
  try {
    process.kill(t.pid, 'SIGTERM')
    console.log(`  · SIGTERM → pid ${t.pid}  ${t.cmd.slice(0, 70)}`)
  } catch {
    /* 이미 죽음 */
  }
}

// 최대 5초 기다렸다가 안 죽은 것만 SIGKILL.
const deadline = Date.now() + 5000
while (Date.now() < deadline && targets.some((t) => alive(t.pid))) {
  sh('sleep', ['0.2'])
}
for (const t of targets.filter((t) => alive(t.pid))) {
  try {
    process.kill(t.pid, 'SIGKILL')
    console.log(`  · SIGKILL → pid ${t.pid}`)
  } catch {
    /* 이미 죽음 */
  }
}

if (existsSync(LOCK)) {
  rmSync(LOCK, { force: true })
  console.log('  · .next/dev/lock 제거')
}

console.log('  회수 완료')
