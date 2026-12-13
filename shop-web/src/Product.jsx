import { useState } from 'react'
import { credit, DELIVERY, dt, lowest } from './utils'

export default function Product({ id, products, config, cart, setQty, setMethod, setMonths }) {
  const [choice, setChoice] = useState(0)
  const [added, setAdded] = useState(false)
  const [tab, setTab] = useState('desc')
  const p = products.find(x => x.id === id)
  if (!p) return <p>Chargement du produit… <a href="#">Retour</a></p>
  const plan = config.plans.find(x => x.months === choice)

  function add() {
    setQty(p, (cart[p.id] || 0) + 1)
    setMethod(plan ? 'TRAITE' : 'ESPECES')
    setMonths(choice)
    setAdded(true)
  }

  return (
    <>
      <p><a href="#">Accueil</a> / {p.category?.name} / {p.name}</p>
      <div className="detail">
        <div className="thumb product-detail-image">{p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : p.name[0].toUpperCase()}</div>
        <div className="card">
          <small className="brand">{p.brand}</small>
          <h1>{p.name}</h1>
          {config.plans.length > 0 && <div className="monthly-big"><span>à partir de</span><b>{dt(lowest(p.price, config.plans))}</b><span>par mois</span></div>}
          <p className="price">{dt(p.price)}</p>
          <p>{p.stock > 0 ? 'En stock' : 'Rupture de stock'}</p>
          <h3>Mode de paiement</h3>
          <label className={'option' + (!plan ? ' on' : '')}>
            <input type="radio" name="plan" checked={!plan} onChange={() => setChoice(0)} />
            <span>Espèces</span><b>{dt(p.price)}</b>
          </label>
          {config.plans.map(x => (
            <label key={x.months} className={'option' + (plan === x ? ' on' : '')}>
              <input type="radio" name="plan" checked={plan === x} onChange={() => setChoice(x.months)} />
              <span>Traite {x.months} mois<small>Total {dt(credit(p.price, x))}</small></span>
              <b>{dt(credit(p.price, x) / x.months)} / mois</b>
            </label>
          ))}
          <button disabled={p.stock < 1} onClick={add}>Ajouter au panier</button>
          {added && <p>Ajouté au panier. <a href="#panier">Voir le panier</a></p>}
        </div>
      </div>
      <div className="card">
        <div className="chips">
          <button className={tab === 'desc' ? 'on' : ''} onClick={() => setTab('desc')}>Description</button>
          <button className={tab === 'liv' ? 'on' : ''} onClick={() => setTab('liv')}>Livraison et retour</button>
        </div>
        {tab === 'desc' ? <>
          <p className="text">{p.description || 'Aucune description pour ce produit.'}</p>
          <table><tbody>
            <tr><th>Marque</th><td>{p.brand || 'Non précisée'}</td></tr>
            <tr><th>Garantie</th><td>{p.warranty || 'Non précisée'}</td></tr>
            <tr><th>Catégorie</th><td>{p.category?.name}</td></tr>
          </tbody></table>
        </> : <p className="text">{p.delivery || DELIVERY}</p>}
      </div>
    </>
  )
}
