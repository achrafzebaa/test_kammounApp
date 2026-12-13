import { useEffect, useState } from 'react'
import { get, post } from './api'

export default function Stock() {
  const [products, setProducts] = useState([])
  const [history, setHistory] = useState([])
  const [message, setMessage] = useState('')

  async function load() {
    try {
      setProducts(await get('/api/products'))
      setHistory(await get('/api/admin/stock'))
    } catch (err) { setMessage(err.message) }
  }
  useEffect(() => { load() }, [])

  async function save(e) {
    e.preventDefault()
    const form = e.target
    const { productId, type, quantity, reason } = Object.fromEntries(new FormData(form))
    try {
      await post('/api/admin/stock', { productId: Number(productId), quantity: Number(quantity) * Number(type), reason })
      form.reset()
      setMessage('Stock mis à jour')
      load()
    } catch (err) { setMessage(err.message) }
  }

  return (
    <>
      <form className="card" onSubmit={save}>
        <h2>Mouvement de stock</h2>
        <select name="productId" required>
          {products.map(p => <option key={p.id} value={p.id}>{p.name} (stock : {p.stock})</option>)}
        </select>
        <select name="type">
          <option value="1">Entrée</option>
          <option value="-1">Sortie</option>
        </select>
        <input name="quantity" type="number" min="1" step="1" placeholder="Quantité" required />
        <input name="reason" placeholder="Motif (livraison, casse...)" required />
        <button>Enregistrer</button>
        <p>{message}</p>
      </form>
      <table className="card">
        <thead><tr><th>Date</th><th>Produit</th><th>Variation</th><th>Stock restant</th><th>Motif</th></tr></thead>
        <tbody>{[...history].reverse().map(m => (
          <tr key={m.id}><td>{new Date(m.createdAt).toLocaleString('fr-FR')}</td><td>{m.productName}</td><td>{m.quantity > 0 ? '+' : ''}{m.quantity}</td><td>{m.stockAfter}</td><td>{m.reason}</td></tr>
        ))}</tbody>
      </table>
    </>
  )
}
