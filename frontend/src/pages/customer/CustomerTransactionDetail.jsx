import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Printer, Loader2, ShieldAlert, Award } from 'lucide-react';
import { customerApi } from '../../api/api';
import ReceiptModal from '../../components/ReceiptModal';

export default function CustomerTransactionDetail() {
  const { idOrInvoice } = useParams();
  const [showReceipt, setShowReceipt] = useState(false);

  const { data: tx, isLoading, isError, error } = useQuery({
    queryKey: ['customer-transaction-detail', idOrInvoice],
    queryFn: async () => (await customerApi.getTransactionDetail(idOrInvoice)).data,
  });

  const formatRupiah = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    );
  }

  if (isError || !tx) {
    const status = error?.response?.status;
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
        <h1 className="text-xl font-black text-stone-900">
          {status === 403 ? 'Akses Ditolak' : 'Transaksi Tidak Ditemukan'}
        </h1>
        <p className="text-sm text-stone-500">
          {error?.response?.data?.message || 'Anda tidak memiliki izin untuk melihat transaksi ini.'}
        </p>
        <Link
          to="/customer/transactions"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Riwayat Belanja
        </Link>
      </div>
    );
  }

  const subtotal = Number(tx.subtotal_harga) > 0 ? Number(tx.subtotal_harga) : Number(tx.total_harga);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Helmet>
        <title>Detail Transaksi {tx.invoice_code} - SmartResto</title>
      </Helmet>

      <div className="flex items-center justify-between gap-4">
        <Link
          to="/customer/transactions"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-amber-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Riwayat
        </Link>
        <button
          onClick={() => setShowReceipt(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm"
        >
          <Printer className="w-4 h-4" />
          Cetak Struk
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        {/* Header Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
          <div>
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Invoice Transaksi</span>
            <h1 className="text-2xl font-black text-stone-900 mt-0.5">{tx.invoice_code}</h1>
            <p className="text-xs text-stone-500 mt-1">
              Tanggal: {new Date(tx.created_at).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-700">
              {tx.status}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-stone-100 text-stone-700">
              {tx.tipe_pesanan} {tx.table ? `(Meja ${tx.table.nomor_meja})` : ''}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-100 text-amber-800">
              {tx.metode_bayar}
            </span>
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-stone-900">Daftar Produk yang Dibeli</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2.5 pr-4">Produk</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Harga Satuan</th>
                  <th className="py-2.5 pl-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {tx.details?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-stone-900">{item.menu?.nama_menu || 'Menu'}</p>
                      {item.catatan && <p className="text-[11px] text-stone-400 italic">Catatan: {item.catatan}</p>}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold">{item.qty}</td>
                    <td className="py-3 px-3 text-right text-stone-600">{formatRupiah(item.harga_satuan)}</td>
                    <td className="py-3 pl-3 text-right font-bold text-stone-900">{formatRupiah(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment & Discount Summary */}
        <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80 space-y-2.5 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Total Harga Awal (Subtotal)</span>
            <span className="font-bold text-stone-900">{formatRupiah(subtotal)}</span>
          </div>

          <div className="flex justify-between text-emerald-700">
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              Diskon Loyalitas {tx.loyalty_tier_name ? `(${tx.loyalty_tier_name} - ${Number(tx.discount_percentage)}%)` : ''}
            </span>
            <span className="font-bold">-{formatRupiah(tx.discount_amount)}</span>
          </div>

          <div className="pt-2.5 border-t border-stone-200 flex justify-between text-base font-black text-stone-900">
            <span>Total Pembayaran Akhir</span>
            <span className="text-amber-700">{formatRupiah(tx.total_harga)}</span>
          </div>

          <div className="pt-2 border-t border-stone-200/60 flex justify-between text-xs text-stone-500">
            <span>Dibayar ({tx.metode_bayar?.toUpperCase()})</span>
            <span>{formatRupiah(tx.uang_bayar)}</span>
          </div>
          {tx.metode_bayar === 'cash' && (
            <div className="flex justify-between text-xs text-stone-500">
              <span>Kembalian</span>
              <span>{formatRupiah(tx.uang_kembalian)}</span>
            </div>
          )}
        </div>
      </div>

      {showReceipt && <ReceiptModal transaction={tx} onClose={() => setShowReceipt(false)} />}
    </div>
  );
}
