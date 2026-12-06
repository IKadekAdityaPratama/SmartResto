import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Search,
  Calendar,
  ArrowUpDown,
  Eye,
  Receipt,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from 'lucide-react';
import { customerApi } from '../../api/api';

export default function CustomerOrders() {
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['customer-transactions', search, dateFrom, dateTo, sort, page],
    queryFn: async () =>
      (
        await customerApi.getTransactions({
          search: search || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
          sort,
          page,
        })
      ).data,
    keepPreviousData: true,
  });

  const formatRupiah = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const transactions = data?.data || [];

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Helmet>
        <title>Riwayat Belanja Pelanggan - SmartResto</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-900">Riwayat Belanja Saya</h1>
          <p className="text-xs text-stone-500 mt-1">
            Daftar seluruh transaksi yang Anda lakukan di SmartResto beserta rincian diskon loyalitas.
          </p>
        </div>
        <Link
          to="/customer/order"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-all self-start"
        >
          <ShoppingBag className="w-4 h-4" />
          Pesan Menu Baru
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold text-stone-600 mb-1">Cari Nomor Invoice</label>
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Contoh: INV-20261204..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-xs focus:border-amber-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-stone-600 mb-1">Dari Tanggal</label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-xs focus:border-amber-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-stone-600 mb-1">Sampai Tanggal</label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-xs focus:border-amber-500 outline-none"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[11px] font-bold text-stone-600 mb-1">Urutkan</label>
            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-8 pr-2 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:border-amber-500 outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
              </select>
            </div>
          </div>
          {(search || dateFrom || dateTo || sort !== 'newest') && (
            <button
              onClick={handleReset}
              className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-600 self-end"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Transaction List */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
          <Receipt className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="text-sm font-bold text-stone-700">Belum ada riwayat transaksi yang sesuai.</p>
          <p className="text-xs text-stone-500">Coba ubah filter pencarian atau buat pesanan baru.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((tx) => {
            const subtotal = Number(tx.subtotal_harga) > 0 ? Number(tx.subtotal_harga) : Number(tx.total_harga);
            return (
              <div
                key={tx.id}
                className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs hover:border-amber-300 transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-black text-sm text-stone-900">{tx.invoice_code}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">
                      {tx.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-stone-100 text-stone-600">
                      {tx.metode_bayar}
                    </span>
                    {tx.loyalty_tier_name && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        Tier {tx.loyalty_tier_name}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-stone-500">
                    {new Date(tx.created_at).toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Items Preview */}
                <div className="space-y-1.5">
                  {tx.details?.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs">
                      <span className="text-stone-700">
                        <span className="font-bold">{item.qty}x</span> {item.menu?.nama_menu || 'Menu'}{' '}
                        <span className="text-stone-400">(@ {formatRupiah(item.harga_satuan)})</span>
                      </span>
                      <span className="font-semibold text-stone-800">{formatRupiah(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                {/* Summary & Detail Action */}
                <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
                    <div>
                      <span className="text-stone-500">Total Belanja: </span>
                      <span className="font-bold text-stone-800">{formatRupiah(subtotal)}</span>
                    </div>
                    <div>
                      <span className="text-stone-500">Diskon: </span>
                      <span className="font-bold text-emerald-600">
                        -{formatRupiah(tx.discount_amount)} ({Number(tx.discount_percentage || 0)}%)
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500">Total Akhir: </span>
                      <span className="font-black text-amber-700">{formatRupiah(tx.total_harga)}</span>
                    </div>
                  </div>

                  <Link
                    to={`/customer/transactions/${tx.invoice_code}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-amber-600 text-white text-xs font-bold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Lihat Detail
                  </Link>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {data?.last_page > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-stone-500">
                Halaman {data.current_page} dari {data.last_page} (Total {data.total} transaksi)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-xl border border-stone-200 bg-white disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page >= data.last_page}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-2 rounded-xl border border-stone-200 bg-white disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
