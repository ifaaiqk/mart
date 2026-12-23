import { useEffect, useState } from 'react';
import { api } from './api';

export default function Admin({ products, reload }) {
  const [edit, setEdit] = useState(null);
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');
  const run = async fn => { try { await fn(); setMsg('Saved'); } catch (e) { setMsg(e.message); } };
  const loadOrders = () => api('/orders').then(setOrders).catch(e => setMsg(e.message));
  useEffect(() => { loadOrders(); }, []);

  const save = e => {
    e.preventDefault();
    const form = e.target;
    run(async () => {
      await api(edit ? `/products/${edit.id}` : '/products', edit ? 'PUT' : 'POST', new FormData(form));
      form.reset(); setEdit(null); reload();
    });
  };

  return <main>
    <form onSubmit={save} key={edit?.id || 'new'}>
      <h2>{edit ? 'Edit product' : 'Add product'}</h2>
      {['name', 'price', 'stock', 'category', 'description'].map(f =>
        <input key={f} name={f} placeholder={f} defaultValue={edit?.[f]} required={['name', 'price', 'stock'].includes(f)} />)}
      <input name="image" type="file" accept="image/*" required={!edit} />
      <button>Save product</button>
      {edit && <button type="button" onClick={() => setEdit(null)}>Cancel</button>}
      <p role="status">{msg}</p>
    </form>
    <section>
      <h2>Products</h2>
      {products.map(p => <p key={p.id}>{p.name} ({p.stock} left)
        <button onClick={() => setEdit(p)}>Edit</button>
        <button onClick={() => run(async () => { await api(`/products/${p.id}`, 'DELETE'); reload(); })}>Delete</button></p>)}
      <h2>Orders</h2>
      {orders.map(o => <p key={o.id}>{o.email}, {o.phone}, {o.address}<br />
        {o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}. Rs {o.total}
        <select value={o.status} onChange={e => run(async () => { await api(`/orders/${o.id}`, 'PATCH', { status: e.target.value }); await loadOrders(); })}>
          {['pending', 'shipped', 'delivered'].map(s => <option key={s}>{s}</option>)}
        </select></p>)}
    </section>
  </main>;
}
