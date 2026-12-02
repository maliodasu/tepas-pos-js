import React, { useState } from 'react';

const API = '/api';

export default function ShiftManager({ activeShift, onShiftChange }) {
  const [cashierName, setCashierName] = useState('Barista 1');
  const [openingCash, setOpeningCash] = useState('300000');
  const [closingCash, setClosingCash] = useState('');

  const openShift = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/shifts/open`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cashierName, openingCash })
    });
    if (res.ok) onShiftChange();
  };

  const closeShift = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/shifts/close/${activeShift.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ closingCash })
    });
    if (res.ok) {
      alert('Shift kasir berhasil ditutup!');
      onShiftChange();
    }
  };

  const totalSales = activeShift?.transactions?.reduce((s, t) => s + t.totalAmount, 0) || 0;

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-sm border border-zinc-200">
      <h2 className="text-lg font-bold mb-4 text-zinc-900">Manajemen Shift Kasir</h2>
      {!activeShift ? (
        <form onSubmit={openShift} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-zinc-700">Nama Kasir</label>
            <input
              type="text"
              value={cashierName}
              onChange={(e) => setCashierName(e.target.value)}
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700">Modal Awal Laci (Rp)</label>
            <input
              type="number"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <button className="w-full bg-zinc-900 hover:bg-black text-white py-2.5 rounded-lg font-semibold text-sm transition shadow-sm">
            Buka Shift Kasir
          </button>
        </form>
      ) : (
        <form onSubmit={closeShift} className="space-y-4">
          <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-lg text-sm space-y-1 text-zinc-700">
            <p>Kasir Aktif: <strong className="text-zinc-900">{activeShift.cashierName}</strong></p>
            <p>Modal Awal: <strong className="text-zinc-900">Rp {activeShift.openingCash.toLocaleString('id-ID')}</strong></p>
            <p>Total Penjualan Shift Ini: <strong className="text-zinc-900">Rp {totalSales.toLocaleString('id-ID')}</strong></p>
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700">Uang Fisik Akhir di Laci (Rp)</label>
            <input
              type="number"
              required
              value={closingCash}
              onChange={(e) => setClosingCash(e.target.value)}
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <button className="w-full bg-zinc-900 hover:bg-black text-white py-2.5 rounded-lg font-semibold text-sm transition shadow-sm">
            Tutup Shift Kasir
          </button>
        </form>
      )}
    </div>
  );
}
