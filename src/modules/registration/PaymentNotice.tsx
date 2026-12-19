import { Badge } from 'react-bootstrap'

export const REGISTRATION_PRICE_EUR = 2

type Props = { readonly paid: boolean }

export const PaymentNotice = ({ paid }: Props) => (
  <div className="text-center">
    <Badge bg={paid ? 'success' : 'warning'} text={paid ? undefined : 'dark'} className="fs-6">
      {paid ? 'Pagado' : `Pago pendiente · ${REGISTRATION_PRICE_EUR} €`}
    </Badge>
    <div className="small text-muted">(info actualizada cada 48h)</div>
  </div>
)
