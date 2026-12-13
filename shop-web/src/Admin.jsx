import { useEffect, useMemo, useState } from 'react'
import { STATUS, dt } from './utils'
import { api, get, post } from './api'
import Orders from './Orders'
import Stock from './Stock'
import Settings from './Settings'

const NAV = [
  { id: 'overview', label: 'Vue d’ensemble', icon: '▦' },
  { id: 'orders', label: 'Commandes', icon: '▤' },
  { id: 'products', label: 'Produits', icon: '◇' },
  { id: 'stock', label: 'Gestion du stock', icon: '▥' },
  { id: 'settings', label: 'Réglages traite', icon: '⚙' },
]

export default function Admin({ onLogout }) {
  const [tab, setTab] = useState('overview')
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null)
  const [categories, setCategories] = useState([])
  const [newCategory, setNewCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const loadCategories = () => get('/api/categories').then(setCategories).catch(e => setMessage(e.message))
  const loadOrders = () => get('/api/admin/orders').then(setOrders).catch(e => setMessage(e.message))
  const loadProducts = () => get('/api/products').then(setProducts).catch(e => setMessage(e.message))
  const refresh = async () => { await Promise.all([loadOrders(), loadProducts(), loadCategories()]) }
  useEffect(() => {
    Promise.all([get('/api/admin/orders'), get('/api/products'), get('/api/categories')])
      .then(([orderData, productData, categoryData]) => { setOrders(orderData); setProducts(productData); setCategories(categoryData) })
      .catch(err => setMessage(err.message))
      .finally(() => setLoading(false))
  }, [])

  const pending = orders.filter(o => o.status === 'PENDING')
  const confirmed = orders.filter(o => o.status === 'CONFIRMED')
  const lowStock = products.filter(p => Number(p.stock) <= 3)
  const confirmedValue = confirmed.reduce((sum, o) => sum + Number(o.total || 0), 0)
  const recent = useMemo(() => [...orders].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 6), [orders])

  async function addCategory() {
    if (!newCategory.trim()) return
    try { await post('/api/categories', { name: newCategory.trim() }); setNewCategory(''); await loadCategories(); setMessage('Catégorie ajoutée.') }
    catch (err) { setMessage(err.message) }
  }
  async function add(e) {
    e.preventDefault()
    const form = e.target
    try {
      const data = Object.fromEntries(new FormData(form))
      const image = data.image
      delete data.image
      data.category = { id: Number(data.categoryId) }
      delete data.categoryId
      const saved = editing
        ? await (await api('/api/products/' + editing.id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).json()
        : await (await post('/api/products', data)).json()
      if (image?.size) { const upload = new FormData(); upload.append('image', image); await api('/api/products/' + saved.id + '/image', { method: 'POST', body: upload }) }
      form.reset(); setMessage(editing ? 'Produit modifié avec succès.' : 'Produit ajouté avec succès.'); setEditing(null); await loadProducts()
    } catch (err) { setMessage(err.message) }
  }
  async function remove(p) {
    if (!window.confirm('Supprimer ' + p.name + ' ?')) return
    try { await api('/api/products/' + p.id, { method: 'DELETE' }); if (editing?.id === p.id) setEditing(null); await loadProducts(); setMessage('Produit supprimé.') }
    catch (err) { setMessage(err.message) }
  }

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="#"><span className="admin-brand-mark">M</span><span><b>MA BOUTIQUE</b><small>ESPACE ADMINISTRATION</small></span></a>
      <div className="admin-nav-label">ESPACE DE GESTION</div>
      <nav className="admin-nav">{NAV.map(item => <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => { setTab(item.id); if (item.id === 'overview') refresh() }}><span className="admin-nav-icon">{item.icon}</span>{item.label}{item.id === 'orders' && pending.length > 0 && <i>{pending.length}</i>}</button>)}</nav>
      <div className="admin-sidebar-bottom"><div className="admin-help-icon">?</div><b>Besoin d’aide ?</b><small>Consultez les commandes et gérez votre boutique depuis cet espace.</small><a href="mailto:contact@example.com">Contacter le support ↗</a></div>
      <a className="admin-back-shop" href="#">← Retour à la boutique</a>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><small>ADMINISTRATION / {NAV.find(x => x.id === tab)?.label.toUpperCase()}</small><h1>{NAV.find(x => x.id === tab)?.label}</h1></div><div className="admin-top-actions"><button className="admin-refresh" onClick={refresh} title="Actualiser">↻</button><div className="admin-user-avatar">A</div><div><b>Administrateur</b><small>Gestionnaire de boutique</small></div><button className="admin-logout" onClick={onLogout}>Déconnexion</button></div></header>
      {message && <div className="admin-message" role="status">{message}<button onClick={() => setMessage('')}>×</button></div>}
      {tab === 'overview' && <>
        <div className="admin-welcome"><div><span className="eyebrow">TABLEAU DE BORD</span><h2>Bonjour, bienvenue dans votre espace.</h2><p>Voici un aperçu de l’activité de votre boutique.</p></div><button onClick={() => setTab('products')}>＋ Ajouter un produit</button></div>
        <div className="admin-kpi-grid">
          <article className="admin-kpi"><div className="kpi-top"><span>Commandes reçues</span><i>▤</i></div><strong>{orders.length}</strong><small>Toutes les commandes</small></article>
          <article className="admin-kpi"><div className="kpi-top"><span>À traiter</span><i className="kpi-warn">◷</i></div><strong>{pending.length}</strong><small>Demandes en attente</small></article>
          <article className="admin-kpi"><div className="kpi-top"><span>Commandes confirmées</span><i className="kpi-good">✓</i></div><strong>{confirmed.length}</strong><small>Commandes validées</small></article>
          <article className="admin-kpi"><div className="kpi-top"><span>Valeur confirmée</span><i>◈</i></div><strong>{dt(confirmedValue)}</strong><small>Total des commandes confirmées</small></article>
        </div>
        <div className="admin-overview-grid"><section className="admin-panel admin-recent"><div className="admin-panel-heading"><div><h3>Commandes récentes</h3><p>Suivez les dernières demandes reçues.</p></div><button className="admin-quiet-button" onClick={() => setTab('orders')}>Voir toutes les commandes →</button></div>
          {loading ? <p className="admin-empty">Chargement…</p> : recent.length ? <div className="admin-recent-list">{recent.map(o => <div className="admin-recent-row" key={o.id}><div className="order-avatar">{(o.name || 'C').trim().charAt(0).toUpperCase()}</div><div className="recent-customer"><b>{o.name || 'Client'}</b><small>Commande #{o.id} · {o.method === 'TRAITE' ? 'Kembiala / traite' : 'Espèces'}</small></div><div className="recent-total"><b>{dt(Number(o.total || 0))}</b><small>{o.items?.length || 0} article(s)</small></div><span className={'admin-status ' + String(o.status).toLowerCase()}>{STATUS[o.status] || o.status}</span></div>)}</div> : <p className="admin-empty">Aucune commande pour le moment.</p>}
        </section><section className="admin-panel admin-quick"><div className="admin-panel-heading"><div><h3>État de la boutique</h3><p>Indicateurs du catalogue.</p></div></div><div className="store-health-row"><span className="health-icon">◇</span><div><b>{products.length} produits</b><small>Dans votre catalogue</small></div></div><div className="store-health-row"><span className="health-icon health-alert">!</span><div><b>{lowStock.length} produits à surveiller</b><small>Stock inférieur ou égal à 3</small></div></div><div className="store-health-row"><span className="health-icon">▦</span><div><b>{categories.length} catégories</b><small>Pour organiser les produits</small></div></div><button className="admin-wide-button" onClick={() => setTab('stock')}>Ouvrir la gestion du stock →</button></section></div>
        <div className="admin-shortcuts"><button onClick={() => setTab('orders')}><span>▤</span><b>Gérer les commandes</b><small>Examiner, confirmer ou refuser</small><i>→</i></button><button onClick={() => setTab('products')}><span>◇</span><b>Gérer les produits</b><small>Catalogue, prix et photos</small><i>→</i></button><button onClick={() => setTab('settings')}><span>⚙</span><b>Paramètres de traite</b><small>Durées et documents requis</small><i>→</i></button></div>
      </>}
      {tab === 'orders' && <div className="admin-content-panel"><div className="admin-section-intro"><h2>Gestion des commandes</h2><p>Consultez les demandes, vérifiez les dossiers et traitez les décisions.</p></div><Orders admin /></div>}
      {tab === 'stock' && <div className="admin-content-panel"><div className="admin-section-intro"><h2>Gestion du stock</h2><p>Suivez les quantités et les mouvements de stock.</p></div><Stock /></div>}
      {tab === 'settings' && <div className="admin-content-panel"><div className="admin-section-intro"><h2>Paramètres de traite</h2><p>Gérez les durées disponibles et les documents demandés selon la situation.</p></div><Settings /></div>}
      {tab === 'products' && <div className="admin-content-panel"><div className="admin-section-intro"><h2>Catalogue produits</h2><p>Ajoutez, modifiez et organisez les produits affichés dans la boutique.</p></div>
        <div className="admin-products-layout"><div className="admin-panel admin-category-panel"><h3>Catégories</h3><p>Organisez les produits par univers.</p><div className="category-chips">{categories.map(c => <span key={c.id}>{c.name}</span>)}</div><div className="inline-add"><input placeholder="Nouvelle catégorie" value={newCategory} onChange={e => setNewCategory(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCategory()}/><button onClick={addCategory}>＋</button></div></div>
        <form className="admin-panel admin-product-form" onSubmit={add} key={editing?.id ?? 'new'}><div className="admin-panel-heading"><div><h3>{editing ? 'Modifier le produit' : 'Ajouter un produit'}</h3><p>Les champs marqués sont obligatoires.</p></div>{editing && <button type="button" className="admin-quiet-button" onClick={() => setEditing(null)}>Annuler</button>}</div>
          <label>Nom du produit *<input name="name" defaultValue={editing?.name ?? ''} placeholder="Ex. Smartphone…" required/></label><div className="admin-form-two"><label>Marque *<input name="brand" defaultValue={editing?.brand ?? ''} placeholder="Marque" required/></label><label>Catégorie *<select name="categoryId" required defaultValue={editing?.category?.id ?? ''}><option value="">Choisir</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
          <div className="admin-form-two"><label>Prix (DT) *<input name="price" defaultValue={editing?.price ?? ''} type="number" step="0.001" min="0" required/></label>{!editing && <label>Stock initial *<input name="stock" type="number" min="0" placeholder="Quantité" required/></label>}</div>
          <label>Photo du produit<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/>{editing?.imageUrl && <small>Photo actuelle conservée si aucun nouveau fichier n’est choisi.</small>}</label>{editing?.imageUrl && <img src={editing.imageUrl} alt={editing.name} className="admin-product-preview"/>}
          <label>Description<textarea name="description" defaultValue={editing?.description ?? ''} rows="3" maxLength="1000" placeholder="Description du produit"/></label><div className="admin-form-two"><label>Garantie<input name="warranty" defaultValue={editing?.warranty ?? ''} placeholder="Ex. 1 an"/></label><label>Livraison<input name="delivery" defaultValue={editing?.delivery ?? ''} placeholder="Informations livraison"/></label></div><button className="admin-submit-button">{editing ? 'Enregistrer les modifications' : '＋ Ajouter le produit'}</button>
        </form></div>
        <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><h3>Produits de la boutique</h3><p>{products.length} référence(s) au catalogue</p></div><button className="admin-quiet-button" onClick={loadProducts}>↻ Actualiser</button></div><div className="admin-table-wrap"><table className="admin-products-table"><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Actions</th></tr></thead><tbody>{products.map(p => <tr key={p.id}><td><div className="table-product"><span>{p.imageUrl ? <img src={p.imageUrl} alt=""/> : p.name?.[0]}</span><div><b>{p.name}</b><small>{p.brand}</small></div></div></td><td>{p.category?.name || '—'}</td><td><b>{dt(Number(p.price || 0))}</b></td><td><span className={'stock-pill ' + (p.stock <= 3 ? 'low' : '')}>{p.stock} unité(s)</span></td><td><button className="table-action" onClick={() => { setEditing(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Modifier</button><button className="table-action delete" onClick={() => remove(p)}>Supprimer</button></td></tr>)}</tbody></table></div></section>
      </div>}
    </section>
  </div>
}
