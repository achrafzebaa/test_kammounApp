import { useEffect, useState } from 'react'
import { api, get, post } from './api'

import { SECTORS } from './utils'

export default function Settings() {
  const [config, setConfig] = useState({ plans: [], docs: [] })
  const [message, setMessage] = useState('')
  const load = () => get('/api/config').then(setConfig).catch(e => setMessage(e.message))
  useEffect(() => { load() }, [])

  const run = promise => promise.then(() => { setMessage('Enregistré'); load() }).catch(e => setMessage(e.message))
  const remove = url => run(api(url, { method: 'DELETE' }))
  function add(e, url) {
    e.preventDefault()
    const form = e.target
    run(post(url, Object.fromEntries(new FormData(form))).then(() => form.reset()))
  }

  return (
    <>
      <p>{message}</p>
      <div className="card">
        <h2>Plans de paiement</h2>
        {config.plans.map(p => (
          <div className="line" key={p.months}>
            <span>{p.months} mois : +{p.percent} % et +{p.amount || 0} DT</span>
            <button className="danger" onClick={() => remove('/api/admin/plans/' + p.months)}>Supprimer</button>
          </div>
        ))}
        <form onSubmit={e => add(e, '/api/admin/plans')}>
          <input name="months" type="number" min="2" max="36" placeholder="Nombre de mois" required />
          <label>Majoration en %<input name="percent" type="number" min="0" max="100" defaultValue="0" required /></label>
          <label>Majoration en DT (montant direct)<input name="amount" type="number" min="0" step="0.001" defaultValue="0" required /></label>
          <button>Enregistrer</button>
        </form>
      </div>
      <div className="card">
        <h2>Documents demandés</h2>
        {Object.entries(SECTORS).map(([key, title]) => (
          <div key={key}>
            <h3>{title}</h3>
            {config.docs.filter(d => d.sector === key).map(d => (
              <div className="line" key={d.id}>
                <span>{d.label}</span>
                <button className="danger" onClick={() => remove('/api/admin/docs/' + d.id)}>Supprimer</button>
              </div>
            ))}
          </div>
        ))}
        <form onSubmit={e => add(e, '/api/admin/docs')}>
          <select name="sector">{Object.entries(SECTORS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
          <input name="label" placeholder="Nom du document" required />
          <button>Ajouter</button>
        </form>
      </div>
    </>
  )
}
