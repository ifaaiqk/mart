import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth, api } from './api';
import Admin from './Admin';
import './style.css';
import Silk from './Silk';
import { tilt, untilt, fly } from './fx';

function App() {
  const [user, setUser] = useState(null);
  const [isAdmin, setAdmin] = useState(false);
  const [view, setView] = useState('shop');
  const [q, setQ] = useState('');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => onAuthStateChanged(auth, async u => {
    setUser(u);
    setAdmin(!!u && !!(await u.getIdTokenResult()).claims.admin);
  }), []);
  const load = () => api(`/products?q=${encodeURIComponent(q)}`).then(setProducts).catch(e => setMsg(e.message));
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [q, view]);

  const add = p => setCart(c => ({ ...c, [p.id]: { ...p, qty: Math.min((c[p.id]?.qty || 0) + 1, p.stock) } }));
  const lines = Object.values(cart);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);

  async function order(e) {
    e.preventDefault();
    if (!user) return setMsg('Sign in to place your order');
    const form = Object.fromEntries(new FormData(e.target));
    try {
      await api('/orders', 'POST', { ...form, items: lines.map(({ id, qty }) => ({ id, qty })) });
      setCart({}); setMsg('Order placed'); load();
    } catch (err) { setMsg(err.message); }
  }

  return <>
    <Silk />
    <header>
      <button onClick={() => setView('shop')}>Shop</button>
      <input type="search" placeholder="Search products" value={q} onChange={e => { setQ(e.target.value); setView('shop'); }} />
      <button id="bag" onClick={() => document.querySelector('#cart')?.scrollIntoView({ behavior: 'smooth' })}>Cart {lines.reduce((n, l) => n + l.qty, 0)}</button>
      {isAdmin && <button onClick={() => setView('admin')}>Admin</button>}
      {user ? <button onClick={() => { signOut(auth); setView('shop'); }}>Sign out</button>
        : <button onClick={() => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => setMsg(e.message))}>Sign in</button>}
    </header>
    <p role="status">{msg}</p>
    {view === 'admin' && isAdmin ? <Admin products={products} reload={load} /> : <main>
      <h1>New in store</h1>
      <div className="grid">
        {!products.length && <p>No products found.</p>}
        {products.map(p => <article key={p.id} onPointerMove={tilt} onPointerLeave={untilt}>
          <img src={p.image.replace('/upload/', '/upload/w_500,f_auto,q_auto/')} alt={p.name} />
          <h3>{p.name}</h3><p>Rs {p.price}</p>
          <button disabled={!p.stock} onClick={e => { if ((cart[p.id]?.qty || 0) < p.stock) fly(e.currentTarget); add(p); }}>{p.stock ? 'Add to cart' : 'Sold out'}</button>
        </article>)}
      </div>
      {!!lines.length && <form id="cart" onSubmit={order}>
        <h2>Your cart</h2>
        {lines.map(l => <p key={l.id}>{l.name} × {l.qty} <button type="button" onClick={() => setCart(({ [l.id]: _, ...rest }) => rest)}>Remove</button></p>)}
        <strong>Total: Rs {total}</strong>
        <input name="phone" placeholder="Phone" required />
        <input name="address" placeholder="Delivery address" required />
        <button>Place order (cash on delivery)</button>
      </form>}
    </main>}
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
