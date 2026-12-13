import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { api, get } from './api'
import { METHODS, SECTORS, STATUS } from './utils'

function Qr({ code }) {
  const [src, setSrc] = useState('')
  useEffect(() => { QRCode.toDataURL(code, { width: 180 }).then(setSrc) }, [code])
  return src && <p><img src={src} alt="Code QR de livraison" /></p>
}

export default function Orders({ admin }) {
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('')
  const base = admin ? '/api/admin/orders' : '/api/orders'
  const load = () => get(base).then(setOrders).catch(e => setMessage(e.message))
  useEffect(() => { load() }, [])

  const act = path => api(base + path, { method: 'POST' }).then(load).catch(e => setMessage(e.message))

  async function download(id, type) {
    const res = await api(`${base}/${id}/documents/${encodeURIComponent(type)}`)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(await res.blob())
    a.download = res.headers.get('Content-Disposition').split('filename=')[1]
    a.click()
  }

  return (
    <>
      <h2>{admin ? 'Toutes les commandes' : 'Mes commandes'}</h2>
      <p>{message}</p>
      {[...orders].reverse().map(o => (
        <div className="card" key={o.id}>
          <b>#{o.id} {o.name}</b> <span className={'status ' + o.status}>{STATUS[o.status]}</span>
          <p>{o.phone}, {o.address}</p>
          <p>{o.items.map(i => `${i.quantity} x ${i.productName}`).join(', ')}</p>
          <p>{o.total.toFixed(3)} DT, {METHODS[o.method]}</p>
          {o.method === 'TRAITE' && <p>{SECTORS[o.sector]}, CIN {o.cinNumber}, {o.job}, {o.salary} DT, {o.months} mois</p>}
          {o.installments.map((x, n) => (
            <p key={n}>{x.dueDate}: {x.amount} DT {x.paid ? '(payé)' : admin && <button onClick={() => act(`/${o.id}/paid/${n}`)}>Marquer payé</button>}</p>
          ))}
          {admin && o.status === 'CONFIRMED' && o.deliveryCode && <Qr code={o.deliveryCode} />}
          {admin && o.documentTypes.map(t => <button key={t} onClick={() => download(o.id, t)}>Télécharger {t}</button>)}
          {admin && o.status === 'PENDING' && <p>
            <button onClick={() => act(`/${o.id}/confirm`)}>Confirmer</button>{' '}
            <button className="danger" onClick={() => act(`/${o.id}/reject`)}>Refuser</button>
          </p>}
        </div>
      ))}
    </>
  )
}
