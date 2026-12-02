import React, { useEffect, useState } from 'react';

const API = '/api';

export default function PosTerminal({ activeShift }) {
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState('DINE_IN');
  const [tableNo, setTableNo] = useState('');

  // Modal Modifier Kopi
  const [modalProduct, setModalProduct] = useState(null);
  const [selectedMods, setSelectedMods] = useState({});

  // Modal QRIS
  const [qrisOrder, setQrisOrder] = useState(null);

  useEffect(() => {
    fetch(`${API}/products`).then((r) => r.json()).then(setCategories);
  }, []);

  const openProductModal = (product) => {
    if (!product.modifierGroups || product.modifierGroups.length === 0) {
      addToCart(product, []);
      return;
    }
    const defaults = {};
    product.modifierGroups.forEach((g) => {
      if (g.required && g.modifiers.length > 0) {
        defaults[g.id] = [g.modifiers[0]];
      } else {
        defaults[g.id] = [];
      }
    });
    setSelectedMods(defaults);
    setModalProduct(product);
  };

  const toggleModifier = (group, mod) => {
    setSelectedMods((prev) => {
      const current = prev[group.id] || [];
      if (!group.multiple) {
        return { ...prev, [group.id]: [mod] };
      }
      const exists = current.some((m) => m.id === mod.id);
      return {
        ...prev,
        [group.id]: exists ? current.filter((m) => m.id !== mod.id) : [...current, mod]
      };
    });
  };

  const confirmModalAdd = () => {
    const flatMods = Object.values(selectedMods).flat();
    addToCart(modalProduct, flatMods);
    setModalProduct(null);
  };

  const addToCart = (product, mods) => {
    const extra = mods.reduce((s, m) => s + m.extraPrice, 0);
    const unitPrice = product.price + extra;
    const modifiersText = mods
      .map((m) => (m.extraPrice > 0 ? `${m.name} (+${m.extraPrice / 1000}k)` : m.name))
      .join(', ');

    setCart((prev) => [
      ...prev,
      {
        uid: Date.now() + Math.random(),
        productName: product.name,
        qty: 1,
        unitPrice,
        modifiersText,
        subtotal: unitPrice
      }
    ]);
  };

  const updateQty = (uid, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.uid === uid
            ? { ...item, qty: item.qty + delta, subtotal: (item.qty + delta) * item.unitPrice }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const totalAmount = cart.reduce((s, i) => s + i.subtotal, 0);

  const handleCheckout = async (paymentMethod) => {
    if (cart.length === 0) return alert('Pilih menu terlebih dahulu!');
    const res = await fetch(`${API}/pos/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        orderType,
        tableNo,
        paymentMethod,
        items: cart,
        shiftId: activeShift?.id || null
      })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error);

    setCart([]);
    setCustomerName('');
    setTableNo('');

    if (paymentMethod === 'QRIS') {
      setQrisOrder(data);
    } else {
      alert(`Transaksi ${data.invoiceNo} LUNAS! Struk & Tiket Barista dicetak.`);
    }
  };

  const simulateQrisPaid = async () => {
    const res = await fetch(`${API}/webhooks/qris`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceNo: qrisOrder.invoiceNo })
    });
    if (res.ok) {
      alert(`QRIS ${qrisOrder.invoiceNo} LUNAS! Pesanan masuk ke Layar Barista.`);
      setQrisOrder(null);
    }
  };

  const allProducts = categories.flatMap((c) =>
    selectedCat === 'ALL' || selectedCat === c.id ? c.products : []
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kiri: Daftar Menu */}
      <div className="lg:col-span-2">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCat('ALL')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              selectedCat === 'ALL' ? 'bg-zinc-900 text-white shadow-sm' : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            Semua Menu
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                selectedCat === c.id ? 'bg-zinc-900 text-white shadow-sm' : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {allProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => openProductModal(p)}
              className="bg-white p-4 rounded-xl shadow-sm border border-zinc-200 hover:border-zinc-900 cursor-pointer transition group"
            >
              <h3 className="font-bold text-zinc-900 group-hover:text-black transition">{p.name}</h3>
              <p className="text-zinc-900 font-semibold mt-2">
                Rp {p.price.toLocaleString('id-ID')}
              </p>
              {p.modifierGroups?.length > 0 && (
                <span className="inline-block mt-2 text-xs bg-zinc-100 text-zinc-800 px-2 py-0.5 rounded font-medium border border-zinc-200">
                  + Pilih Varian
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kanan: Keranjang Kasir */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-zinc-200 flex flex-col justify-between">
        <div>
          <h2 className="font-bold text-lg border-b border-zinc-100 pb-3 mb-3 text-zinc-900">Pesanan Baru</h2>
          <div className="space-y-2 mb-4">
            <input
              type="text"
              placeholder="Nama Pelanggan..."
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
            <div className="flex gap-2">
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
                className="border border-zinc-300 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
              >
                <option value="DINE_IN">Dine-In</option>
                <option value="TAKEAWAY">Takeaway</option>
              </select>
              {orderType === 'DINE_IN' && (
                <input
                  type="text"
                  placeholder="No Meja"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                  className="border border-zinc-300 rounded-lg px-3 py-2 text-sm w-24 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              )}
            </div>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto border-t border-zinc-100 pt-3">
            {cart.length === 0 && (
              <p className="text-sm text-zinc-400 text-center py-6">Belum ada item dipilih</p>
            )}
            {cart.map((item) => (
              <div key={item.uid} className="flex justify-between items-start text-sm border-b border-zinc-50 pb-2">
                <div>
                  <p className="font-semibold text-zinc-900">{item.productName}</p>
                  {item.modifiersText && (
                    <p className="text-xs text-zinc-500">{item.modifiersText}</p>
                  )}
                  <p className="text-zinc-900 font-medium">
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQty(item.uid, -1)}
                    className="w-6 h-6 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded font-bold transition"
                  >
                    -
                  </button>
                  <span className="text-zinc-900 font-medium">{item.qty}</span>
                  <button
                    onClick={() => updateQty(item.uid, 1)}
                    className="w-6 h-6 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded font-bold transition"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-zinc-100 pt-4 mt-4">
          <div className="flex justify-between font-bold text-lg mb-4 text-zinc-900">
            <span>Total</span>
            <span>Rp {totalAmount.toLocaleString('id-ID')}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleCheckout('CASH')}
              className="bg-zinc-800 hover:bg-zinc-900 text-white py-2.5 rounded-lg font-semibold text-sm transition shadow-sm"
            >
              Bayar Tunai
            </button>
            <button
              onClick={() => handleCheckout('QRIS')}
              className="bg-zinc-900 hover:bg-black text-white py-2.5 rounded-lg font-semibold text-sm transition shadow-sm"
            >
              Bayar QRIS
            </button>
          </div>
        </div>
      </div>

      {/* Modal Pilih Modifiers */}
      {modalProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="font-bold text-lg mb-4 text-zinc-900">{modalProduct.name}</h3>
            {modalProduct.modifierGroups.map((group) => (
              <div key={group.id} className="mb-4">
                <p className="text-sm font-semibold text-zinc-600 mb-2">{group.name}</p>
                <div className="flex flex-wrap gap-2">
                  {group.modifiers.map((mod) => {
                    const active = (selectedMods[group.id] || []).some((m) => m.id === mod.id);
                    return (
                      <button
                        key={mod.id}
                        onClick={() => toggleModifier(group, mod)}
                        className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                          active ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm' : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        {mod.name} {mod.extraPrice > 0 && `(+Rp ${mod.extraPrice.toLocaleString('id-ID')})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModalProduct(null)} className="px-4 py-2 text-sm border border-zinc-300 rounded-lg text-zinc-700 hover:bg-zinc-50 transition">
                Batal
              </button>
              <button onClick={confirmModalAdd} className="px-4 py-2 text-sm bg-zinc-900 hover:bg-black text-white rounded-lg font-semibold transition shadow-sm">
                Tambah ke Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal QRIS Dinamis */}
      {qrisOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 text-center">
            <h3 className="font-bold text-lg text-zinc-900">Scan QRIS Dinamis</h3>
            <p className="text-sm text-zinc-500 mt-1">{qrisOrder.invoiceNo}</p>
            <p className="text-2xl font-bold text-zinc-900 my-3">
              Rp {qrisOrder.totalAmount.toLocaleString('id-ID')}
            </p>
            <div className="bg-zinc-100 p-4 rounded-lg text-xs break-all font-mono mb-4 text-zinc-700 border border-zinc-200">
              {qrisOrder.qrisPayload}
            </div>
            <button
              onClick={simulateQrisPaid}
              className="w-full bg-zinc-900 hover:bg-black text-white py-2.5 rounded-lg font-semibold text-sm mb-2 transition shadow-sm"
            >
              Simulasikan Pelanggan Sudah Bayar (Webhook)
            </button>
            <button onClick={() => setQrisOrder(null)} className="w-full text-sm text-zinc-500 hover:text-zinc-700 py-1 transition">
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
