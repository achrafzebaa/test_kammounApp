import { useEffect, useState } from 'react'
import { get, post, setToken } from './api'
import { ICONS } from './utils'
import Shop from './Shop'
import Product from './Product'
import Cart from './Cart'
import Orders from './Orders'
import Admin from './Admin'
import Delivery from './Delivery'

export default function App() {
  const [user, setUser] = useState(null)
  const [route, setRoute] = useState(location.hash)
  const [login, setLogin] = useState(false)
  const [message, setMessage] = useState('')
  const [products, setProducts] = useState([])
  const [config, setConfig] = useState({ plans: [], docs: [] })
  const [cart, setCart] = useState({})
  const [method, setMethod] = useState('ESPECES')
  const [months, setMonths] = useState(0)

  useEffect(() => {
    const change = () => { setRoute(location.hash); window.scrollTo(0, 0) }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    get('/api/products').then(setProducts).catch(() => {})
    get('/api/config').then(setConfig).catch(() => {})
  }, [route, user])

  const staff = user && (user.admin || user.delivery)
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const setQty = (p, q) => setCart(c => ({ ...c, [p.id]: Math.max(0, Math.min(p.stock, q)) }))
  const logout = () => { setToken(null); setUser(null); setCart({}); location.hash = '' }

  async function submit(e) {
    e.preventDefault()
    const { email, password } = Object.fromEntries(new FormData(e.target))
    try {
      if (e.nativeEvent.submitter.value === 'register') await post('/api/register', { email, password })
      setToken(btoa(email + ':' + password))
      setUser(await get('/api/me'))
      setLogin(false)
      setMessage('')
    } catch (err) {
      setToken(null)
      setMessage(err.message)
    }
  }

  const [categories, setCategories] = useState([])
  useEffect(() => { get('/api/categories').then(setCategories).catch(() => {}) }, [user])
  const shared = { categories, products, config, cart, setQty, method, setMethod, months, setMonths }
  let page
  if (user?.admin) page = <Admin onLogout={logout} />
  else if (user?.delivery) page = <Delivery />
  else if (route.startsWith('#produit-')) page = <Product key={route} id={Number(route.slice(9))} {...shared} />
  else if (route === '#panier') page = <Cart {...shared} user={user} needLogin={() => setLogin(true)} done={() => { setCart({}); location.hash = 'commandes' }} />
  else if (route === '#commandes' && user) page = <Orders />
  else page = <Shop key={route} category={route.startsWith('#categorie-') ? decodeURIComponent(route.slice(11)) : ''} {...shared} />

  return (
    <>
      {!user?.admin && <header>
        <a className="logo" href="#">MA BOUTIQUE</a>
        {!staff && <a href="#">Accueil</a>}
        {user && !staff && <a href="#commandes">Mes commandes</a>}
        {user ? <button className="alt" onClick={logout}>Déconnexion</button>
          : <button className="alt" onClick={() => setLogin(true)}>Connexion</button>}
        {!staff && (
          <a className="cart" href="#panier" aria-label={`Panier, ${count} article(s)`}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 3h3l3 12h10l3-8H6" /><circle cx="9" cy="20" r="1.5" /><circle cx="17" cy="20" r="1.5" />
            </svg>
            {count > 0 && <span>{count}</span>}
          </a>
        )}
      </header>}
      {!staff && <nav className="cats">
        <a href="#" className={!route ? 'on' : ''}>Tout</a>
        {categories.map(c => {
          const link = '#categorie-' + encodeURIComponent(c.name)
          return <a key={c.id} href={link} className={decodeURIComponent(route) === '#categorie-' + c.name ? 'on' : ''}>{ICONS[c.name]} {c.name}</a>
        })}
      </nav>}
      <main>{page}</main>
      {!staff && <footer>
        <div><b>Ma Boutique</b><p>Vos achats en espèces ou par kembiala.</p></div>
        <div><b>Catégories</b>{categories.slice(0, 6).map(c => <a key={c.id} href={'#categorie-' + encodeURIComponent(c.name)}>{c.name}</a>)}</div>
        <div><b>Mon compte</b><a href="#panier">Mon panier</a><a href="#commandes" onClick={() => !user && setLogin(true)}>Mes commandes</a></div>
        <div><b>Services</b><p>Paiement échelonné</p><p>Livraison à domicile</p></div>
        <small>© {new Date().getFullYear()} Ma Boutique</small>
      </footer>}

      {login && !user && (
        <div className="overlay">
          <form className="card login" onSubmit={submit}>
            <h2>Connexion ou inscription</h2>
            <input name="email" type="email" placeholder="E-mail" required />
            <input name="password" type="password" placeholder="Mot de passe (8 caractères minimum)" required />
            <button value="login">Se connecter</button> <button value="register" className="alt">Créer un compte</button>{' '}
            <button type="button" className="link" onClick={() => setLogin(false)}>Annuler</button>
            <p>{message}</p>
          </form>
        </div>
      )}
    </>
  )
}
