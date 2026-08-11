import type { ReactNode } from 'react'

/**
 * 파운데이션 문서 페이지들이 공유하는 최소한의 레이아웃.
 * 문서 자체를 디자인 토큰으로 그려서, 토큰이 깨지면 문서도 같이 깨지도록 한다.
 */

export function DocPage({
  title,
  source,
  description,
  children,
}: {
  title: string
  source: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="bg-background-default min-h-dvh p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <p className="text-label-md text-text-tertiary font-mono">{source}</p>
          <h1 className="text-display-sm text-text-default">{title}</h1>
          <p className="text-body-lg text-text-secondary">{description}</p>
        </header>
        {children}
      </div>
    </div>
  )
}

export function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="bg-background-surface border-border-subtle flex flex-col gap-4 rounded-lg border p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading-md text-text-default">{title}</h2>
        {description ? <p className="text-body-md text-text-secondary">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

export function Note({ tone = 'info', children }: { tone?: 'info' | 'warning'; children: ReactNode }) {
  const toneClass =
    tone === 'warning'
      ? 'bg-background-warning border-border-warning text-text-warning'
      : 'bg-background-info border-border-info text-text-info'
  return (
    <p className={`text-body-md rounded-md border px-4 py-3 ${toneClass}`}>{children}</p>
  )
}

export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-border-default border-b">
            {headers.map((header) => (
              <th key={header} className="text-label-lg text-text-secondary px-3 py-2 whitespace-nowrap">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return <tr className="border-border-subtle border-b last:border-b-0">{children}</tr>
}

export function Cell({ children, mono = false }: { children: ReactNode; mono?: boolean }) {
  return (
    <td className={`text-body-md text-text-default px-3 py-2 ${mono ? 'font-mono' : ''}`}>
      {children}
    </td>
  )
}
