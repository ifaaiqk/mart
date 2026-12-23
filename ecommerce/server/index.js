import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { auth, db } from './firebase.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
const app = express();
app.use(express.json());
const upload = multer({ limits: { fileSize: 4e6 }, fileFilter: (req, f, cb) => cb(null, f.mimetype.startsWith('image/')) });
const products = db.collection('products');
const orders = db.collection('orders');
const fail = (status, message) => Object.assign(new Error(message), { status });
const list = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));

async function signedIn(req, res, next) {
  try {
    req.user = await auth.verifyIdToken((req.headers.authorization || '').replace('Bearer ', ''));
  } catch { throw fail(401, 'Please sign in'); }
  next();
}
const admin = [signedIn, (req, res, next) => next(req.user.admin ? undefined : fail(403, 'Admins only'))];

// Search filters in memory: fine for a few thousand products
app.get('/api/products', async (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  const all = list(await products.orderBy('createdAt', 'desc').get());
  res.json(all.filter(p => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)));
});

const toImage = file => new Promise((ok, no) =>
  cloudinary.uploader.upload_stream({ folder: 'products' }, (e, r) => e ? no(e) : ok({ image: r.secure_url, imageId: r.public_id })).end(file.buffer));

function fields({ name, price, stock, category = '', description = '' }) {
  if (!name?.trim() || !(Number(price) > 0) || !(Number.isInteger(Number(stock)) && Number(stock) >= 0))
    throw fail(400, 'Enter a name, a price above 0 and a whole-number stock');
  return { name: name.trim(), price: Number(price), stock: Number(stock), category, description };
}

app.post('/api/products', admin, upload.single('image'), async (req, res) => {
  const data = fields(req.body);
  if (!req.file) throw fail(400, 'Add an image');
  const ref = await products.add({ ...data, ...(await toImage(req.file)), createdAt: Date.now() });
  res.status(201).json({ id: ref.id });
});
app.put('/api/products/:id', admin, upload.single('image'), async (req, res) => {
  const ref = products.doc(req.params.id);
  const old = (await ref.get()).data();
  if (!old) throw fail(404, 'Product not found');
  const image = req.file ? await toImage(req.file) : {};
  await ref.update({ ...fields(req.body), ...image });
  if (req.file) await cloudinary.uploader.destroy(old.imageId);
  res.json({ ok: true });
});
app.delete('/api/products/:id', admin, async (req, res) => {
  const ref = products.doc(req.params.id);
  const old = (await ref.get()).data();
  if (old) { await ref.delete(); await cloudinary.uploader.destroy(old.imageId); }
  res.json({ ok: true });
});

// Prices and stock come from the database, never from the browser
app.post('/api/orders', signedIn, async (req, res) => {
  const { items, address, phone } = req.body;
  if (!Array.isArray(items) || !items.length || !address || !phone) throw fail(400, 'Add items, address and phone');
  if (new Set(items.map(i => i.id)).size !== items.length || !items.every(i => Number.isInteger(i.qty) && i.qty > 0))
    throw fail(400, 'Invalid cart');
  const order = orders.doc();
  await db.runTransaction(async t => {
    const snaps = await t.getAll(...items.map(i => products.doc(String(i.id))));
    const lines = snaps.map((s, n) => {
      const p = s.data(), { qty } = items[n];
      if (!p || p.stock < qty) throw fail(409, `${p?.name || 'An item'} is out of stock`);
      t.update(s.ref, { stock: p.stock - qty });
      return { id: s.id, name: p.name, price: p.price, qty };
    });
    const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    t.set(order, { userId: req.user.uid, email: req.user.email, items: lines, total, address, phone, status: 'pending', createdAt: Date.now() });
  });
  res.status(201).json({ id: order.id });
});
app.get('/api/orders', admin, async (req, res) => res.json(list(await orders.orderBy('createdAt', 'desc').get())));
app.patch('/api/orders/:id', admin, async (req, res) => {
  if (!['pending', 'shipped', 'delivered'].includes(req.body.status)) throw fail(400, 'Invalid status');
  await orders.doc(req.params.id).update({ status: req.body.status });
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Image must be under 4 MB' });
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});
if (!process.env.VERCEL) app.listen(5000, () => console.log('API on port 5000'));
export default app;
