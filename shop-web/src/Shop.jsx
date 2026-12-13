import { useMemo, useState } from 'react'
import { dt, ICONS, lowest } from './utils'
import Simulator from './Simulator'

export default function Shop({ category, categories, products, config, cart, setQty }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')
  const q = search.trim().toLowerCase()
  const shown = useMemo(() => {
    const list = products.filter(p => (!category || p.category?.name === category)
      && `${p.name} ${p.brand || ''} ${p.description || ''}`.toLowerCase().includes(q))
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [products, category, q, sort])

  return (
    <>
      {!category && <>
        <section className="store-hero">
          <div className="store-hero-content">
            <span className="eyebrow">BIENVENUE DANS VOTRE BOUTIQUE</span>
            <h1>Le bon produit.<br /><em>Le paiement qui vous convient.</em></h1>
            <p>Découvrez notre sélection et choisissez entre le paiement en espèces ou par traite, selon les options disponibles.</p>
            <div className="hero-actions"><a className="primary-link" href="#catalogue">Découvrir les produits <span>→</span></a><a className="text-link" href="#simulateur">Simuler ma traite</a></div>
            <div className="hero-trust"><span>✓ Commande suivie</span><span>✓ Dossier étudié par notre équipe</span><span>✓ Livraison organisée après confirmation</span></div>
          </div>
          <div className="store-hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-art-card"><span>VOTRE SHOPPING</span><b>Simple.<br/>Clair.<br/><i>Flexible.</i></b><small>Espèces · Traite</small></div><div className="hero-floating hero-floating-top">Paiement flexible</div><div className="hero-floating hero-floating-bottom">Votre commande, votre rythme</div></div>
        </section>
        <div className="benefit-strip"><div><span>01</span><b>Choisissez</b><small>Parcourez les produits</small></div><div><span>02</span><b>Sélectionnez</b><small>Espèces ou traite</small></div><div><span>03</span><b>Envoyez</b><small>Votre demande à l’équipe</small></div></div>
        <section className="category-section">
          <div className="section-heading"><div><span className="eyebrow">TROUVEZ VOTRE UNIVERS</span><h2>Nos catégories</h2></div><span className="muted">{categories.length} catégories</span></div>
          <div className="category-grid">{categories.map(c => {
            const total = products.filter(p => p.category?.name === c.name).length
            return <a key={c.id} className="category-tile" href={'#categorie-' + encodeURIComponent(c.name)}><span className="category-icon">{ICONS[c.name] || '✦'}</span><b>{c.name}</b><small>{total} produit{total > 1 ? 's' : ''}</small><span className="tile-arrow">↗</span></a>
          })}</div>
        </section>
      </>}
      <section className="catalogue" id="catalogue">
        <div className="section-heading catalogue-heading"><div><span className="eyebrow">SÉLECTION DU MOMENT</span><h2>{category || 'Nos produits'}</h2><p className="muted">Découvrez les articles disponibles dans notre boutique.</p></div><span className="result-count">{shown.length} résultat{shown.length > 1 ? 's' : ''}</span></div>
        <div className="catalogue-tools"><label className="search-box"><span>⌕</span><input type="search" placeholder="Rechercher un produit, une marque…" aria-label="Rechercher" value={search} onChange={e => setSearch(e.target.value)} /></label><select aria-label="Trier les produits" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Tri : recommandé</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option><option value="name">Nom</option></select></div>
        <section className="shop-product-grid">
          {shown.map(p => {
            const month = lowest(p.price, config.plans)
            return <article className="shop-product-card" key={p.id}>
              <a href={'#produit-' + p.id} className="shop-product-image">{p.imageUrl ? <img src={p.imageUrl} alt={p.name} loading="lazy"/> : <span className="product-placeholder">{p.name?.[0]?.toUpperCase() || '✦'}</span>}<span className="image-label">{p.stock > 0 ? 'Disponible' : 'Indisponible'}</span></a>
              <div className="shop-product-info"><small className="brand">{p.brand || p.category?.name || 'BOUTIQUE'}</small><h3><a href={'#produit-' + p.id}>{p.name}</a></h3><div className="product-price-row"><b>{dt(p.price)}</b><span>TTC</span></div>{month !== null && <div className="product-monthly">ou à partir de <b>{dt(month)}</b> / mois</div>}<button className="product-add" disabled={p.stock < 1} onClick={() => setQty(p, (cart[p.id] || 0) + 1)}>{p.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock'} <span>＋</span></button></div>
            </article>
          })}
        </section>
        {!shown.length && <div className="empty-state"><span>⌕</span><h3>Aucun produit trouvé</h3><p>Essayez un autre mot-clé ou choisissez une catégorie.</p></div>}
      </section>
      {!category && <>
        <Simulator plans={config.plans} products={products}/>
        <section className="how-section"><div className="section-heading"><div><span className="eyebrow">COMMENT ÇA MARCHE ?</span><h2>Votre commande en 3 étapes</h2><p className="muted">Un parcours simple, de la sélection à la confirmation.</p></div></div><div className="steps-grid"><article><span>01</span><div className="step-icon">⌕</div><h3>Choisissez votre produit</h3><p>Parcourez le catalogue, consultez les détails et ajoutez vos articles au panier.</p></article><article><span>02</span><div className="step-icon">↗</div><h3>Choisissez le paiement</h3><p>Payez en espèces ou envoyez une demande de traite avec les informations et justificatifs requis.</p></article><article><span>03</span><div className="step-icon">✓</div><h3>Recevez la confirmation</h3><p>L’équipe examine votre commande et vous contacte pour confirmer les prochaines étapes.</p></article></div></section>
        <section className="requirements-section"><div className="section-heading"><div><span className="eyebrow">DOSSIER DE TRAITE</span><h2>Préparez votre demande</h2><p className="muted">Les justificatifs affichés correspondent aux documents configurés par l’administration.</p></div></div><div className="requirements-grid">{[['PUBLIC','Fonction publique'],['PRIVATE','Secteur privé'],['RETIRED','Retraité']].map(([key,label]) => <article key={key}><span className="requirements-mark">{key === 'PUBLIC' ? '01' : key === 'PRIVATE' ? '02' : '03'}</span><h3>{label}</h3><p>Documents demandés :</p><ul>{config.docs.filter(d => d.sector === key).length ? config.docs.filter(d => d.sector === key).map(d => <li key={d.id}>{d.label}</li>) : <li>À confirmer avec notre équipe.</li>}</ul></article>)}</div><p className="requirements-note">Les durées de traite et les majorations disponibles sont celles actuellement configurées par la boutique. Toute demande reste soumise à vérification et confirmation.</p></section>
        <section className="bottom-banner"><div><span className="eyebrow">BESOIN D’UN CONSEIL ?</span><h2>Prêt à trouver votre prochain produit ?</h2><p>Explorez le catalogue et choisissez le mode de paiement adapté à votre commande.</p></div><a className="primary-link" href="#catalogue">Voir le catalogue <span>→</span></a></section>
      </>}
    </>
  )
}
