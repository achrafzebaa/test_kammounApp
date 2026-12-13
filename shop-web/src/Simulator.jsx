import { useState } from 'react'
import { credit, dt, SECTORS } from './utils'

const money = value => Number.isFinite(value) ? dt(Math.max(0, value)) : '0.000 DT'

export default function Simulator({ plans = [], products = [] }) {
  const [salary, setSalary] = useState('')
  const [commitments, setCommitments] = useState('0')
  const [sector, setSector] = useState('PUBLIC')
  const [productId, setProductId] = useState('')
  const [months, setMonths] = useState(plans[0]?.months ?? '')
  const selectedProduct = products.find(p => String(p.id) === String(productId))
  const selectedPlan = plans.find(p => Number(p.months) === Number(months || plans[0]?.months))
  const netSalary = Math.max(0, Number(salary) || 0)
  const currentPayments = Math.max(0, Number(commitments) || 0)
  // Reference-site guideline, shown as an estimate only; the administrator makes the final decision.
  const maxMonthly = Math.max(0, netSalary * 0.4 - currentPayments)
  const productMonthly = selectedProduct && selectedPlan
    ? credit(selectedProduct.price, selectedPlan) / selectedPlan.months : null
  const canFit = productMonthly !== null && productMonthly <= maxMonthly
  const totalCapacity = selectedPlan ? maxMonthly * selectedPlan.months : 0

  return (
    <section className="simulator" id="simulateur">
      <div className="simulator-copy">
        <span className="eyebrow">SIMULATEUR DE TRAITE</span>
        <h2>Votre budget mensuel, en toute clarté.</h2>
        <p>Renseignez votre salaire net et vos engagements mensuels pour obtenir une estimation indicative de votre capacité de paiement.</p>
        <div className="simulator-points"><span>✓ Estimation immédiate</span><span>✓ Basée sur les plans disponibles</span><span>✓ Sans validation automatique</span></div>
      </div>
      <div className="simulator-panel">
        <div className="sim-fields">
          <label>Situation professionnelle
            <select value={sector} onChange={e => setSector(e.target.value)}>{Object.entries(SECTORS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
          </label>
          <label>Salaire net mensuel (DT)
            <input type="number" min="0" step="0.001" value={salary} placeholder="Ex. 1800" onChange={e => setSalary(e.target.value)} inputMode="decimal" />
          </label>
          <label>Autres mensualités en cours (DT)
            <input type="number" min="0" step="0.001" value={commitments} onChange={e => setCommitments(e.target.value)} inputMode="decimal" />
          </label>
          <label>Produit à évaluer (facultatif)
            <select value={productId} onChange={e => setProductId(e.target.value)}>
              <option value="">Choisir un produit</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} — {dt(p.price)}</option>)}
            </select>
          </label>
          <label>Durée disponible
            <select value={months || plans[0]?.months || ''} onChange={e => setMonths(e.target.value)} disabled={!plans.length}>
              {plans.map(p => <option key={p.months} value={p.months}>{p.months} mois</option>)}
            </select>
          </label>
        </div>
        <div className="sim-results">
          <div className="sim-result-main"><small>Votre capacité mensuelle estimée</small><strong>{money(maxMonthly)}</strong><span>DT / mois</span></div>
          <div className="sim-result-grid">
            <div><small>Budget estimé sur {selectedPlan?.months || '—'} mois</small><b>{money(totalCapacity)}</b></div>
            <div><small>Repère de calcul</small><b>40% du salaire net</b></div>
          </div>
          {selectedProduct && selectedPlan && <div className={'sim-fit ' + (canFit ? 'fit' : 'not-fit')}>
            <b>{canFit ? 'Mensualité dans votre capacité estimée' : 'Mensualité supérieure à votre capacité estimée'}</b>
            <span>{money(productMonthly)} / mois pour {selectedProduct.name}</span>
          </div>}
          <p className="sim-disclaimer">Simulation indicative uniquement. Le taux de 40% est un repère d’affichage inspiré du site de référence, pas une règle d’acceptation contractuelle. Les conditions et l’accord final dépendent de l’étude du dossier par l’administration.</p>
          <a className="sim-cta" href="#">Voir les produits <span>→</span></a>
        </div>
      </div>
    </section>
  )
}
