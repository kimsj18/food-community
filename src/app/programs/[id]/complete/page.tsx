import { notFound } from 'next/navigation'

import { PROGRAMS, SAMPLE_RECEIPT, findProgram } from '../../../_data/programs'
import { PaymentComplete } from './PaymentComplete'

export function generateStaticParams() {
  return PROGRAMS.map((program) => ({ id: program.id }))
}

/**
 * 결제 완료.
 *
 * 실제로는 주문 하나를 보여주는 화면이라 주소도 주문번호로 잡히는 게 맞다
 * (`/orders/[orderId]` 같은 모양). 지금은 주문을 만드는 BFF 가 없어서 상품 아래에
 * 둔다. 상세에서 결제를 확인하면 이 주소로 넘어온다.
 *
 * 결제 수단·주문번호는 상품에서 나올 수 없는 값이라 시안의 값을 그대로 쓴다.
 * 나머지 세 줄(상품명·일시·금액)은 상품에서 채워야 다른 상품으로 들어왔을 때
 * 화면이 거짓말을 하지 않는다.
 */
export default async function PaymentCompletePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const program = findProgram(id)

  if (!program) notFound()

  return (
    <PaymentComplete
      receipt={{
        ...SAMPLE_RECEIPT,
        programTitle: program.title,
        schedule: program.scheduleShort,
        price: program.price,
      }}
    />
  )
}
