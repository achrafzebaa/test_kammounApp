import { useEffect, useState } from 'react'

export default function Products() {
  const [products, setProducts] = useState([])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts)
  }, [])

  return (
    <>
      <h2>Products</h2>
      {products.map(p => (
        <p key={p.id}>
          {p.name}: {p.price} DT{' '}
          <button disabled={p.stock < 1} onClick={() => setSelected(p)}>Choose</button>
        </p>
      ))}
      {selected && <p>You chose <b>{selected.name}</b></p>}
    </>
  )
}