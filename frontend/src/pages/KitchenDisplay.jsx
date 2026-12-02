import React, { useEffect, useState } from 'react';

const API = '/api';

export default function KitchenDisplay() {
  const [tickets, setTickets] = useState([]);

  const loadTickets = () => {
    fetch(`${API}/kitchen`).then((r) => r.json()).then(setTickets);
  };

  useEffect(() => {
    loadTickets();
    const timer = setInterval(loadTickets, 4000);
    return () => clearInterval(timer);
  }, []);

  const updateStatus = async (id, status) => {
    await fetch(`${API}/kitchen/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    loadTickets();
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4 text-zinc-900">Layar Antrean Barista (Kitchen Display)</h2>
      {tickets.length === 0 ? (
        <div className="bg-white p-10 rounded-xl text-center text-zinc-400 border border-zinc-200 shadow-sm">
          Belum ada pesanan masuk ke bar.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tickets.map((t) => (
            <div key={t.id} className="bg-white rounded-xl shadow-sm border border-zinc-200 border-t-4 border-t-zinc-900 p-5">
              <div className="flex justify-between items-center border-b border-zinc-100 pb-2 mb-3">
                <div>
                  <span className="font-bold text-lg text-zinc-900">#{t.transaction.id} — {t.transaction.customerName}</span>
                  <p className="text-xs text-zinc-500">
                    {t.transaction.orderType} {t.transaction.tableNo && `• Meja ${t.transaction.tableNo}`}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-800 font-semibold border border-zinc-200">
                  {t.status}
                </span>
              </div>
              <ul className="space-y-2 mb-4">
                {t.transaction.details.map((d) => (
                  <li key={d.id} className="text-sm text-zinc-700">
                    <span className="font-bold text-zinc-900">{d.qty}x {d.productName}</span>
                    {d.modifiersText && (
                      <p className="text-xs text-zinc-500 ml-4">→ {d.modifiersText}</p>
                    )}
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                {t.status === 'WAITING' && (
                  <button
                    onClick={() => updateStatus(t.id, 'PREPARING')}
                    className="flex-1 bg-zinc-800 hover:bg-zinc-900 text-white py-2 rounded-lg text-xs font-bold transition shadow-sm"
                  >
                    Mulai Racik
                  </button>
                )}
                <button
                  onClick={() => updateStatus(t.id, 'READY')}
                  className="flex-1 bg-zinc-900 hover:bg-black text-white py-2 rounded-lg text-xs font-bold transition shadow-sm"
                >
                  Selesai / Siap Saji
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
