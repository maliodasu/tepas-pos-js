import React, { useEffect, useState } from 'react';

const API = '/api';

export default function MenuAdmin() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const load = () => {
    fetch(`${API}/products`).then((r) => r.json()).then((data) => {
      setCategories(data);
      if (data.length > 0 && !categoryId) setCategoryId(data[0].id);
    });
  };

  useEffect(() => { load(); }, []);

  const addProduct = async (e) => {
    e.preventDefault();
    await fetch(`${API}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, price, categoryId })
    });
    setName('');
    setPrice('');
    load();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <form onSubmit={addProduct} className="bg-white p-5 rounded-xl shadow-sm border border-zinc-200 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Nama Menu Baru (misal: Caramel Macchiato)"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-zinc-300 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-zinc-900"
        />
        <input
          type="number"
          placeholder="Harga (Rp)"
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border border-zinc-300 rounded-lg px-3 py-2 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-zinc-900"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="border border-zinc-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button className="bg-zinc-900 hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-sm">
          + Tambah
        </button>
      </form>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-zinc-200">
        <h3 className="font-bold mb-3 text-zinc-900">Daftar Menu Saat Ini</h3>
        {categories.map((c) => (
          <div key={c.id} className="mb-4">
            <h4 className="text-xs font-bold uppercase text-zinc-400 mb-2">{c.name}</h4>
            <div className="divide-y divide-zinc-100">
              {c.products.map((p) => (
                <div key={p.id} className="py-2 flex justify-between text-sm text-zinc-700">
                  <span className="text-zinc-900 font-medium">{p.name}</span>
                  <span className="font-semibold text-zinc-900">Rp {p.price.toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
