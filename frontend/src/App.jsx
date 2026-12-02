import React, { useEffect, useState } from 'react';
import PosTerminal from './pages/PosTerminal';
import KitchenDisplay from './pages/KitchenDisplay';
import ShiftManager from './pages/ShiftManager';
import MenuAdmin from './pages/MenuAdmin';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState('POS');
  const [activeShift, setActiveShift] = useState(null);

  const loadShift = () => {
    fetch(`${API}/shifts/active`).then((r) => r.json()).then(setActiveShift);
  };

  useEffect(() => { loadShift(); }, []);

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      <header className="bg-zinc-900 text-white px-6 py-3 flex flex-wrap justify-between items-center gap-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg text-white">☕ Tepas POS</span>
          <span className="text-xs bg-zinc-800 px-2.5 py-1 rounded-full text-zinc-300 border border-zinc-700">
            {activeShift ? `Shift: ${activeShift.cashierName}` : 'Shift Belum Dibuka'}
          </span>
        </div>
        <nav className="flex gap-2 text-sm">
          {[
            { id: 'POS', label: 'Kasir (POS)' },
            { id: 'KDS', label: 'Layar Barista' },
            { id: 'SHIFT', label: 'Shift Kasir' },
            { id: 'MENU', label: 'Kelola Menu' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                tab === item.id ? 'bg-white text-zinc-950 font-bold shadow-sm' : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {tab === 'POS' && <PosTerminal activeShift={activeShift} />}
        {tab === 'KDS' && <KitchenDisplay />}
        {tab === 'SHIFT' && <ShiftManager activeShift={activeShift} onShiftChange={loadShift} />}
        {tab === 'MENU' && <MenuAdmin />}
      </main>
    </div>
  );
}
