import { useState } from 'react'
import { api } from './api'
import { credit, dt } from './utils'

export default function Cart({ products, config, cart, setQty, method, setMethod, months, setMonths, user, needLogin, done }) {
  const [sector, setSector] = useState('')
  const [message, setMessage] = useState('')
  const lines = products.filter(p => cart[p.id])
  const cash = lines.reduce((s, p) => s + p.price * cart[p.id], 0)
  const plan = config.plans.find(x => x.months === months) || config.plans[config.plans.length - 1]
  const total = method === 'TRAITE' && plan ? credit(cash, plan) : cash
  const papers = config.docs.filter(d => d.sector === sector)

  async function order(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    data.set('method', method)
    data.set('months', method === 'TRAITE' && plan ? plan.months : 0)
    lines.forEach(p => { data.append('productId', p.id); data.append('quantity', cart[p.id]) })
    try {
      await api('/api/orders', { method: 'POST', body: data })
      done()
    } catch (err) { setMessage(err.message) }
  }

  if (!lines.length) return <div className="card"><h2>Votre panier est vide</h2><a href="#">Voir les produits</a></div>

  return (
    <div className="layout">
      <div className="card wide">
        <h2>Mon panier</h2>
        {lines.map(p => (
          <div className="line" key={p.id}>
            <span><a href={'#produit-' + p.id}>{p.name}</a><br /><b>{dt(p.price * cart[p.id])}</b></span>
            <span>
              <button onClick={() => setQty(p, cart[p.id] - 1)}>-</button>
              <b className="qty">{cart[p.id]}</b>
              <button onClick={() => setQty(p, cart[p.id] + 1)}>+</button>
            </span>
          </div>
        ))}
      </div>
      <div className="card side">
        <h2>Paiement</h2>
        <div className="pay">
          <button className={method === 'ESPECES' ? 'on' : ''} onClick={() => setMethod('ESPECES')}>Espèces</button>
          <button className={method === 'TRAITE' ? 'on' : ''} onClick={() => setMethod('TRAITE')}>Kembiala</button>
        </div>
        {method === 'TRAITE' && <div className="pay">
          {config.plans.map(x => <button key={x.months} className={plan === x ? 'on' : ''} onClick={() => setMonths(x.months)}>{x.months} mois<br />{dt(credit(cash, x) / x.months)}</button>)}
        </div>}
        <p className="price">Total : {dt(total)}</p>
        {!user ? <button onClick={needLogin}>Se connecter pour commander</button> : (
              <form onSubmit={order}>
                <input name="name" placeholder="Nom complet" required />
                <input name="phone" placeholder="Téléphone" required />
                <input name="address" placeholder="Adresse" required />
                {method === 'TRAITE' && <>
                  <select name="sector" required value={sector} onChange={e => setSector(e.target.value)}>
                    <option value="">Situation professionnelle</option>
                    <option value="PUBLIC">Secteur public</option>
                    <option value="PRIVATE">Secteur privé</option>
                    <option value="RETIRED">Retraité</option>
                  </select>
                  <input name="cinNumber" placeholder="Numéro CIN (8 chiffres)" pattern="[0-9]{8}" required />
                  <input name="job" placeholder="Employeur (ou ancien employeur)" required />
                  <input name="salary" type="number" min="1" placeholder="Salaire ou pension (DT)" required />
                  {sector && <p><b>Documents demandés :</b> {papers.map(d => d.label).join(', ')}</p>}
                  {papers.map(d => (
                    <label key={d.id}>{d.label}<input name={'doc' + d.id} type="file" accept=".pdf,.jpg,.jpeg,.png" required /></label>
                  ))}
                </>}
                <button>Envoyer la commande</button>
              </form>
        )}
        <p>{message}</p>
      </div>
    </div>
  )
}
