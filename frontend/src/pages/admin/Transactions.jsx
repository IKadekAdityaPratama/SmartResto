import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Search, Eye } from 'lucide-react';
import { transactionApi } from '../../api/api';
import ReceiptModal from '../../components/ReceiptModal';

export default function Transactions() {
  const [search, setSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);

  const { data: response, isLoading } = useQuery({
    queryKey: ['admin-transactions', search],
    queryFn: async () => {
      const params = {};
      if (search.trim()) params.search = search;
      return (await transactionApi.getAll(params)).data;
    },
  });

  const transactions = response?.data || [];

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <Helmet>
        <title>Riwayat Transaksi POS - SmartResto Admin</title>
      </Helmet>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Riwayat Transaksi & Struk Kasir
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Daftar seluruh pesanan pelanggan yang masuk dari kasir POS dan status pembayaran.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. nota / nama pelanggan..."
            className="w-full text-xs pl-9 pr-3 py-2.5 bg-white border border-stone-200 rounded-xl focus:outline-hidden focus:border-amber-500"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider border-b border-stone-200">
              <tr>
                <th className="py-3.5 px-4 font-bold">No. Nota</th>
                <th className="py-3.5 px-4 font-bold">Waktu</th>
                <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                <th className="py-3.5 px-4 font-bold">Tipe & Meja</th>
                <th className="py-3.5 px-4 font-bold">Total Belanja</th>
                <th className="py-3.5 px-4 font-bold">Metode Bayar</th>
                <th className="py-3.5 px-4 font-bold">Kasir</th>
                <th className="py-3.5 px-4 font-bold text-right">Struk Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-stone-400">
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-stone-400">
                    Belum ada data transaksi.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-amber-50/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-stone-900 font-mono">
                      {tx.invoice_code}
                    </td>
                    <td className="py-3.5 px-4 text-stone-500">
                      {new Date(tx.created_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-stone-800">
                      {tx.customer_name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 uppercase">
                        {tx.tipe_pesanan} {tx.table ? `(${tx.table.nomor_meja})` : ''}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-stone-900">
                      {formatRupiah(tx.total_harga)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-stone-100 text-stone-800">
                        {tx.metode_bayar}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-stone-500">
                      {tx.cashier?.name || 'Kasir'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Buka Struk</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Digital Receipt Modal View */}
      {selectedTx && (
        <ReceiptModal transaction={selectedTx} onClose={() => setSelectedTx(null)} />
      )}
    </div>
  );
}
