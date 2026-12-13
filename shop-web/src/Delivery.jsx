import { useState } from 'react'
import jsQR from 'jsqr'
import { api, get } from './api'
import { STATUS } from './utils'

export default function Delivery() {
  const [code, setCode] = useState('')
  const [order, setOrder] = useState(null)
  const [message, setMessage] = useState('')

  async function scan(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setOrder(null)
    setMessage('Lecture...')
    try {
      const image = await createImageBitmap(file)
      const scale = Math.min(1, 1000 / Math.max(image.width, image.height))
      const canvas = document.createElement('canvas')
      canvas.width = image.width * scale
      canvas.height = image.height * scale
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const qr = jsQR(data, width, height)
      if (!qr) return setMessage('Aucun code QR trouvé. Prenez une photo plus nette.')
      setCode(qr.data)
      setOrder(await get('/api/delivery/' + encodeURIComponent(qr.data)))
      setMessage('')
    } catch (err) { setMessage(err.message) }
  }

  async function deliver() {
    try {
      const res = await api('/api/delivery/' + encodeURIComponent(code), { method: 'POST' })
      setOrder(await res.json())
    } catch (err) { setMessage(err.message) }
  }

  return (
    <div className="card">
      <h2>Scanner le colis</h2>
      <input type="file" accept="image/*" capture="environment" onChange={scan} />
      <p>{message}</p>
      {order && <>
        <h3>Commande n° {order.id} <span className="status">{STATUS[order.status]}</span></h3>
        <p>{order.name}, <a href={'tel:' + order.phone}>{order.phone}</a></p>
        <p>{order.address}</p>
        <p>{order.items.join(', ')}</p>
        <p className="price">{order.method === 'ESPECES' ? 'À encaisser : ' + order.total.toFixed(3) + ' DT' : 'Commande par traite'}</p>
        {order.status === 'CONFIRMED' && <button onClick={deliver}>Marquer comme livrée</button>}
      </>}
    </div>
  )
}
