import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Award,
  Search,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { menuApi, tableApi, customerApi } from '../../api/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import ReceiptModal from '../../components/ReceiptModal';

export default function CustomerCheckout() {
  const { user, refreshProfile } = useAuth();
  const { items, addToCart, updateQty, removeFromCart, clearCart, subtotal } = useCart();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [orderType, setOrderType] = useState('take-away');
  const [tableId, setTableId] = useState('');
  const [metodeBayar, setMetodeBayar] = useState('qris');
  const [uangBayar, setUangBayar] = useState('');
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receiptTx, setReceiptTx] = useState(null);

  const { data: menus = [], isLoading: menusLoading } = useQuery({
    queryKey: ['customer-order-menus', search],
    queryFn: async () => (await menuApi.getAll({ active: 1, search: search || undefined })).data,
  });

  const { data: tables = [] } = useQuery({
    queryKey: ['customer-order-tables'],
    queryFn: async () => (await tableApi.getAll()).data,
  });

  const { data: dashboardData } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => (await customerApi.getDashboard()).data,
  });

  const formatRupiah = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const discountPct = Number(dashboardData?.loyalty?.discount_percentage ?? user?.loyalty_tier?.discount_percentage ?? 0);
  const tierName = dashboardData?.loyalty?.current_tier?.name ?? user?.loyalty_tier?.name ?? 'Regular';
  const estimatedDiscount = Math.round(subtotal * (discountPct / 100));
  const estimatedTotal = Math.max(0, subtotal - estimatedDiscount);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Keranjang masih kosong.');
      return;
    }
    if (orderType === 'dine-in' && !tableId) {
      toast.error('Silakan pilih meja untuk Dine-In.');
      return;
    }
    if (metodeBayar === 'cash' && Number(uangBayar || estimatedTotal) < estimatedTotal) {
      toast.error('Nominal uang bayar kurang dari total akhir.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        tipe_pesanan: orderType,
        table_id: orderType === 'dine-in' ? Number(tableId) : null,
        metode_bayar: metodeBayar,
        uang_bayar: metodeBayar === 'cash' ? Number(uangBayar || estimatedTotal) : estimatedTotal,
        catatan: catatan || null,
        items: items.map((item) => ({
          menu_id: item.id,
          qty: item.qty,
          catatan: item.itemNotes || null,
        })),
      };

      const res = await customerApi.checkout(payload);
      setReceiptTx(res.data.data);
      clearCart();
      setCatatan('');
      setUangBayar('');
      await refreshProfile();
      queryClient.invalidateQueries(['customer-dashboard']);
      queryClient.invalidateQueries(['customer-transactions']);
      queryClient.invalidateQueries(['customer-order-menus']);
      toast.success('Pesanan berhasil diproses!');
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memproses pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Helmet>
        <title>Pesan Menu & Checkout - SmartResto Pelanggan</title>
      </Helmet>

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-stone-900">Pesan Menu & Checkout</h1>
          <p className="text-xs text-stone-500 mt-1">
            Pilih menu favorit Anda. Diskon loyalitas dihitung otomatis oleh sistem saat checkout.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold self-start">
          <Award className="w-4 h-4 text-amber-600" />
          Tier {tierName} • Diskon {discountPct}%
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Menu List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu makanan atau minuman..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm focus:border-amber-500 outline-none"
            />
          </div>

          {menusLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-7 h-7 animate-spin text-amber-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {menus.map((menu) => (
                <div
                  key={menu.id}
                  className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex gap-3.5 items-center justify-between"
                >
                  <img
                    src={menu.gambar || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'}
                    alt={menu.nama_menu}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-stone-100"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-stone-900 truncate">{menu.nama_menu}</h3>
                    <p className="text-[11px] text-stone-500 line-clamp-1">{menu.category?.nama_kategori}</p>
                    <p className="font-black text-sm text-amber-700 mt-1">{formatRupiah(menu.harga)}</p>
                    <span className="text-[10px] text-stone-400">Stok: {menu.stok_tersedia}</span>
                  </div>
                  <button
                    type="button"
                    disabled={menu.stok_tersedia <= 0}
                    onClick={() => {
                      addToCart(menu);
                      toast.success(`${menu.nama_menu} ditambahkan`);
                    }}
                    className="p-2.5 rounded-xl bg-stone-900 hover:bg-amber-600 text-white disabled:opacity-40 transition-colors shrink-0"
                    title="Tambah ke keranjang"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart & Checkout Summary */}
        <form onSubmit={handleCheckout} className="bg-white rounded-3xl p-6 border border-amber-200 shadow-md space-y-5 sticky top-24">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-extrabold text-base text-stone-900 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-600" />
              Keranjang Pesanan
            </h2>
            <span className="text-xs font-bold text-stone-500">{items.length} menu</span>
          </div>

          {items.length === 0 ? (
            <p className="text-xs text-stone-500 text-center py-6">
              Keranjang masih kosong. Pilih menu di sebelah kiri untuk memesan.
            </p>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-stone-100">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-stone-900 truncate">{item.nama_menu}</p>
                    <p className="text-stone-500">{formatRupiah(item.harga)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="p-1 rounded-lg bg-stone-100 hover:bg-stone-200"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center font-bold">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="p-1 rounded-lg bg-stone-100 hover:bg-stone-200"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 rounded-lg text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Order Options */}
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              {['take-away', 'dine-in'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOrderType(type)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    orderType === type
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-600 border-stone-200'
                  }`}
                >
                  {type === 'take-away' ? 'Take Away' : 'Dine-In'}
                </button>
              ))}
            </div>

            {orderType === 'dine-in' && (
              <select
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white outline-none focus:border-amber-500"
              >
                <option value="">-- Pilih Meja Tersedia --</option>
                {tables
                  .filter((t) => t.status === 'kosong')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      Meja {t.nomor_meja} (Kapasitas {t.kapasitas} orang)
                    </option>
                  ))}
              </select>
            )}

            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Metode Pembayaran</label>
              <select
                value={metodeBayar}
                onChange={(e) => setMetodeBayar(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white outline-none focus:border-amber-500"
              >
                <option value="qris">QRIS</option>
                <option value="debit">Kartu Debit</option>
                <option value="cash">Tunai (Cash)</option>
              </select>
            </div>

            {metodeBayar === 'cash' && (
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Nominal Uang Tunai</label>
                <input
                  type="number"
                  min={estimatedTotal}
                  value={uangBayar}
                  onChange={(e) => setUangBayar(e.target.value)}
                  placeholder={`Minimal ${estimatedTotal}`}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-amber-500"
                />
              </div>
            )}

            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Catatan tambahan (opsional)..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-amber-500"
            />
          </div>

          {/* Price Breakdown */}
          <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200/80 space-y-2 text-xs">
            <div className="flex justify-between text-stone-600">
              <span>Harga Awal</span>
              <span className="font-bold text-stone-900">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Diskon Loyalitas ({tierName} {discountPct}%)</span>
              <span>-{formatRupiah(estimatedDiscount)}</span>
            </div>
            <div className="pt-2 border-t border-amber-200 flex justify-between text-sm font-black text-stone-900">
              <span>Total Akhir</span>
              <span className="text-amber-700">{formatRupiah(estimatedTotal)}</span>
            </div>
            <p className="text-[10px] text-stone-500 flex items-center gap-1 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Diskon diverifikasi & dihitung otomatis oleh server.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {submitting ? 'Memproses Pesanan...' : 'Bayar & Checkout Sekarang'}
          </button>
        </form>
      </div>

      {receiptTx && <ReceiptModal transaction={receiptTx} onClose={() => setReceiptTx(null)} />}
    </div>
  );
}
