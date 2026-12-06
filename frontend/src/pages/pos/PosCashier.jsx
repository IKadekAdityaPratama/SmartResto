import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import confetti from 'canvas-confetti';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  Banknote,
  Utensils,
  ChevronRight,
  X,
} from 'lucide-react';
import { menuApi, categoryApi, tableApi, transactionApi, aiApi } from '../../api/api';
import { useCart } from '../../context/CartContext';
import AiUpsellModal from '../../components/AiUpsellModal';
import ReceiptModal from '../../components/ReceiptModal';

export default function PosCashier() {
  const queryClient = useQueryClient();
  const {
    items,
    addToCart,
    updateQty,
    updateItemNotes,
    clearCart,
    customerName,
    setCustomerName,
    orderType,
    setOrderType,
    tableId,
    setTableId,
    subtotal,
    total,
  } = useCart();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [metodeBayar, setMetodeBayar] = useState('cash');
  const [uangBayar, setUangBayar] = useState('');
  const [checkoutResult, setCheckoutResult] = useState(null);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);

  // AI Upselling State
  const [aiUpsellRec, setAiUpsellRec] = useState(null);
  const lastQueriedIdsRef = useRef('');

  // Fetch Menus
  const { data: menus = [], isLoading: menusLoading } = useQuery({
    queryKey: ['pos-menus', search, selectedCat],
    queryFn: async () => {
      const params = { public_only: true };
      if (search.trim()) params.search = search;
      if (selectedCat !== 'all') params.category_id = selectedCat;
      return (await menuApi.getAll(params)).data;
    },
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ['pos-categories'],
    queryFn: async () => (await categoryApi.getAll()).data,
  });

  // Fetch Tables
  const { data: tables = [] } = useQuery({
    queryKey: ['pos-tables'],
    queryFn: async () => (await tableApi.getAll()).data,
  });

  // Effect: Trigger AI Upselling when items in cart change
  useEffect(() => {
    if (items.length === 0) {
      setAiUpsellRec(null);
      return;
    }

    const currentIds = items.map((i) => i.id).sort().join(',');
    if (currentIds === lastQueriedIdsRef.current) return;
    lastQueriedIdsRef.current = currentIds;

    const timer = setTimeout(async () => {
      try {
        const itemIds = items.map((i) => i.id);
        const res = await aiApi.upsell(itemIds);
        if (res.data?.success && res.data.data) {
          // If the recommended menu isn't already in cart, show recommendation
          const alreadyInCart = items.some((i) => i.id === res.data.data.menu.id);
          if (!alreadyInCart) {
            setAiUpsellRec(res.data.data);
          }
        }
      } catch (err) {
        console.error('AI Upsell error:', err);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [items]);

  const handleAddAiUpsell = (menu) => {
    addToCart(menu);
    setAiUpsellRec(null);
  };

  const handleOpenPayment = () => {
    if (items.length === 0) return;
    setUangBayar(String(total));
    setIsPayModalOpen(true);
  };

  const kembalian = Math.max(0, Number(uangBayar || 0) - total);

  const handleProcessCheckout = async () => {
    if (metodeBayar === 'cash' && Number(uangBayar) < total) {
      alert('Jumlah uang bayar kurang dari total belanja.');
      return;
    }

    setIsCheckoutLoading(true);
    try {
      const payload = {
        table_id: orderType === 'dine-in' ? tableId : null,
        customer_name: customerName || 'Pelanggan Walk-in',
        tipe_pesanan: orderType,
        metode_bayar: metodeBayar,
        uang_bayar: metodeBayar === 'cash' ? Number(uangBayar) : total,
        catatan: 'Pesanan POS',
        items: items.map((item) => ({
          menu_id: item.id,
          qty: item.qty,
          catatan: item.itemNotes || null,
        })),
      };

      const res = await transactionApi.checkout(payload);
      setCheckoutResult(res.data.data);
      setIsPayModalOpen(false);
      clearCart();

      // Refresh data
      queryClient.invalidateQueries(['pos-menus']);
      queryClient.invalidateQueries(['pos-tables']);
      queryClient.invalidateQueries(['admin-stats']);

      // Fire celebratory confetti!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses transaksi.');
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="h-[calc(100vh-4.5rem)] flex flex-col lg:flex-row overflow-hidden bg-stone-100">
      <Helmet>
        <title>Kasir POS Cepat - SmartResto AI</title>
      </Helmet>

      {/* LEFT PANE: Menus Grid (Fast Selection) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-stone-200">
        {/* Top Filter & Search Bar */}
        <div className="p-4 bg-white border-b border-stone-200 space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari menu cepat..."
                className="w-full text-xs pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
              />
            </div>

            <span className="text-xs font-bold text-stone-500 hidden sm:inline-block">
              {menus.length} Menu
            </span>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setSelectedCat('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 ${
                selectedCat === 'all'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              Semua
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 ${
                  selectedCat === c.id
                    ? 'bg-amber-500 text-stone-950 shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {c.nama_kategori}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Menus Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {menusLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-48 bg-stone-200 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {menus.map((menu) => (
                <div
                  key={menu.id}
                  onClick={() => addToCart(menu)}
                  className="group bg-white rounded-2xl p-3 border border-stone-200/90 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between cursor-pointer select-none active:scale-97"
                >
                  <div>
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-stone-100 mb-2.5">
                      <img
                        src={menu.gambar}
                        alt={menu.nama_menu}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {menu.is_favorite && (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[9px] font-extrabold bg-amber-500 text-stone-950 shadow-xs">
                          FAVORIT
                        </span>
                      )}
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-stone-900/80 text-white">
                        Stok {menu.stok_tersedia}
                      </span>
                    </div>

                    <h4 className="font-bold text-xs text-stone-900 line-clamp-1 group-hover:text-amber-600">
                      {menu.nama_menu}
                    </h4>
                  </div>

                  <div className="mt-2 flex items-center justify-between pt-1 border-t border-stone-100">
                    <span className="text-xs font-black text-amber-700">
                      {formatRupiah(menu.harga)}
                    </span>
                    <button className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 group-hover:bg-amber-500 group-hover:text-stone-950 flex items-center justify-center transition-colors">
                      <Plus className="w-4 h-4 stroke-[3]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANE: Sticky Cart / Order Checkout */}
      <div className="w-full lg:w-96 bg-white flex flex-col h-full border-t lg:border-t-0 lg:border-l border-stone-200 shadow-xl z-20">
        {/* Cart Header: Order Type & Customer */}
        <div className="p-4 border-b border-stone-200 space-y-3 bg-stone-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-600" />
              <h2 className="font-extrabold text-sm text-stone-900">Keranjang Kasir</h2>
            </div>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline"
              >
                Kosongkan
              </button>
            )}
          </div>

          {/* Dine-In / Take-Away Segmented Control */}
          <div className="grid grid-cols-2 p-1 bg-stone-200/80 rounded-xl text-xs font-bold">
            <button
              onClick={() => setOrderType('dine-in')}
              className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                orderType === 'dine-in' ? 'bg-white text-stone-950 shadow-xs' : 'text-stone-600'
              }`}
            >
              Dine-In (Makan di Tempat)
            </button>
            <button
              onClick={() => {
                setOrderType('take-away');
                setTableId(null);
              }}
              className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                orderType === 'take-away' ? 'bg-white text-stone-950 shadow-xs' : 'text-stone-600'
              }`}
            >
              Take-Away (Bungkus)
            </button>
          </div>

          {/* Customer Name & Table Picker */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">
                Pelanggan
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama Tamu"
                className="w-full p-2 bg-white border border-stone-200 rounded-lg text-xs focus:border-amber-500 focus:outline-hidden"
              />
            </div>

            {orderType === 'dine-in' && (
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">
                  Pilih Meja
                </label>
                <select
                  value={tableId || ''}
                  onChange={(e) => setTableId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full p-2 bg-white border border-stone-200 rounded-lg text-xs focus:border-amber-500 focus:outline-hidden"
                >
                  <option value="">Pilih Meja...</option>
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nomor_meja} ({t.status})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                <Utensils className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-stone-600">Keranjang masih kosong</p>
              <p className="text-[11px] text-stone-400 max-w-[200px]">
                Klik menu di sebelah kiri untuk menambahkan ke pesanan pelanggan.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="overflow-hidden pr-2">
                    <p className="font-bold text-xs text-stone-900 truncate">{item.nama_menu}</p>
                    <p className="text-[11px] text-amber-700 font-extrabold mt-0.5">
                      {formatRupiah(item.harga * item.qty)}
                    </p>
                  </div>

                  {/* Quantity Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0 bg-white p-1 rounded-lg border border-stone-200">
                    <button
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-stone-100 text-stone-600 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center font-bold text-xs">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-stone-100 text-stone-600 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Optional Item Notes (e.g. Pedas sedang, Es sedikit) */}
                <input
                  type="text"
                  value={item.itemNotes || ''}
                  onChange={(e) => updateItemNotes(item.id, e.target.value)}
                  placeholder="Catatan porsi (misal: pedas sedang / tanpa gula)..."
                  className="w-full text-[10px] p-1.5 bg-white border border-stone-200 rounded-md focus:border-amber-400 focus:outline-hidden"
                />
              </div>
            ))
          )}
        </div>

        {/* Cart Bottom Summary & Checkout Button */}
        <div className="p-4 border-t border-stone-200 bg-white space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} item)</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-500">
              <span>Pajak Restoran</span>
              <span className="text-emerald-600 font-bold">Termasuk</span>
            </div>
            <div className="flex justify-between font-black text-stone-900 text-base pt-1 border-t border-stone-100">
              <span>Total Tagihan</span>
              <span className="text-amber-600">{formatRupiah(total)}</span>
            </div>
          </div>

          <button
            onClick={handleOpenPayment}
            disabled={items.length === 0}
            className="w-full py-3.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 active:scale-98 text-white font-black text-xs shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Banknote className="w-4 h-4" />
            <span>Bayar Pesanan ({formatRupiah(total)})</span>
            <ChevronRight className="w-4 h-4 ml-auto" />
          </button>
        </div>
      </div>

      {/* AI Upselling Floating Notification */}
      <AiUpsellModal
        recommendation={aiUpsellRec}
        onAdd={handleAddAiUpsell}
        onClose={() => setAiUpsellRec(null)}
      />

      {/* Payment Checkout Modal */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-black text-base text-stone-900">Pembayaran Kasir POS</h3>
                <p className="text-[11px] text-stone-500">Total belanja: {formatRupiah(total)}</p>
              </div>
              <button onClick={() => setIsPayModalOpen(false)} className="p-1 text-stone-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-stone-700">Pilih Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'cash', label: 'Cash (Tunai)', icon: Banknote },
                  { id: 'qris', label: 'QRIS', icon: QrCode },
                  { id: 'debit', label: 'Kartu Debit', icon: CreditCard },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setMetodeBayar(m.id);
                      if (m.id !== 'cash') setUangBayar(String(total));
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      metodeBayar === m.id
                        ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <m.icon className="w-5 h-5 text-amber-600" />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Cash Inputs & Quick Buttons */}
            {metodeBayar === 'cash' && (
              <div className="space-y-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Uang Diterima dari Pelanggan
                  </label>
                  <input
                    type="number"
                    value={uangBayar}
                    onChange={(e) => setUangBayar(e.target.value)}
                    placeholder="Masukkan nominal tunai..."
                    className="w-full text-sm font-bold p-2.5 bg-white border border-stone-200 rounded-xl focus:border-amber-500 focus:outline-hidden"
                  />
                </div>

                {/* Quick Cash Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {[total, 50000, 100000, 200000].map((amt) => {
                    if (amt < total && amt !== total) return null;
                    return (
                      <button
                        key={amt}
                        onClick={() => setUangBayar(String(amt))}
                        className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:bg-amber-100 text-[11px] font-bold text-stone-700 cursor-pointer"
                      >
                        {amt === total ? 'Uang Pas' : formatRupiah(amt)}
                      </button>
                    );
                  })}
                </div>

                {/* Kembalian Live Calculation */}
                <div className="pt-2 border-t border-stone-200 flex justify-between items-center text-xs">
                  <span className="font-bold text-stone-600">Kembalian:</span>
                  <span className={`text-sm font-black ${kembalian > 0 ? 'text-emerald-600' : 'text-stone-800'}`}>
                    {formatRupiah(kembalian)}
                  </span>
                </div>
              </div>
            )}

            {metodeBayar === 'qris' && (
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-center space-y-2">
                <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl border border-stone-200 shadow-xs flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-stone-900" />
                </div>
                <p className="text-xs font-bold text-stone-800">Scan QRIS Dinamis SmartResto</p>
                <p className="text-[10px] text-stone-500">Mendukung BCA, GoPay, OVO, ShopeePay, Dana</p>
              </div>
            )}

            <button
              onClick={handleProcessCheckout}
              disabled={isCheckoutLoading}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-black text-xs shadow-md shadow-amber-500/25 transition-all cursor-pointer"
            >
              {isCheckoutLoading ? 'Memproses Transaksi...' : 'Konfirmasi & Selesaikan Pesanan'}
            </button>
          </div>
        </div>
      )}

      {/* Digital Receipt Modal View */}
      {checkoutResult && (
        <ReceiptModal
          transaction={checkoutResult}
          onClose={() => setCheckoutResult(null)}
        />
      )}
    </div>
  );
}
