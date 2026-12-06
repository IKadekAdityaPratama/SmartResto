import React from 'react';
import { Printer, X, Utensils } from 'lucide-react';

export default function ReceiptModal({ transaction, onClose }) {
  if (!transaction) return null;

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="print:hidden absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Receipt Printable Card */}
        <div id="printable-receipt" className="text-stone-800 font-mono text-xs">
          {/* Header */}
          <div className="text-center pb-4 border-b border-dashed border-stone-300">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500 text-stone-950 mb-2">
              <Utensils className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-base tracking-tight font-sans text-stone-950">
              SMART RESTO
            </h2>
            <p className="text-[11px] text-stone-500">Jl. Gastronomi No. 88, Pusat Kuliner</p>
            <p className="text-[11px] text-stone-500">Telp: 0812-3456-7890</p>
          </div>

          {/* Meta Info */}
          <div className="py-3 border-b border-dashed border-stone-300 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-stone-500">No. Nota:</span>
              <span className="font-bold">{transaction.invoice_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Waktu:</span>
              <span>{new Date(transaction.created_at || Date.now()).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Kasir:</span>
              <span>{transaction.cashier?.name || 'Kasir Utama'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Pelanggan:</span>
              <span className="font-semibold">{transaction.customer_name || 'Walk-in'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Tipe / Meja:</span>
              <span className="font-bold text-amber-700 uppercase">
                {transaction.tipe_pesanan} {transaction.table ? `(${transaction.table.nomor_meja})` : ''}
              </span>
            </div>
          </div>

          {/* Items Table */}
          <div className="py-3 border-b border-dashed border-stone-300 space-y-2">
            {transaction.details?.map((item, idx) => (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between font-semibold">
                  <span className="truncate pr-2">{item.menu?.nama_menu || 'Menu'}</span>
                  <span>{formatRupiah(item.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-500 text-[10px]">
                  <span>{item.qty} x {formatRupiah(item.harga_satuan)}</span>
                  {item.catatan && <span className="italic text-stone-400">({item.catatan})</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Summary / Total */}
          <div className="py-3 border-b border-dashed border-stone-300 space-y-1 text-[11px]">
            {Number(transaction.discount_amount) > 0 && (
              <>
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal:</span>
                  <span>{formatRupiah(transaction.subtotal_harga)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>
                    Diskon {transaction.loyalty_tier_name || 'Member'} ({Number(transaction.discount_percentage)}%):
                  </span>
                  <span>-{formatRupiah(transaction.discount_amount)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between font-bold text-stone-900 text-sm pt-1">
              <span>TOTAL</span>
              <span className="text-amber-700">{formatRupiah(transaction.total_harga)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span className="uppercase">Metode ({transaction.metode_bayar}):</span>
              <span>{formatRupiah(transaction.uang_bayar)}</span>
            </div>
            {transaction.metode_bayar === 'cash' && (
              <div className="flex justify-between text-stone-600 font-semibold">
                <span>Kembalian:</span>
                <span>{formatRupiah(transaction.uang_kembalian)}</span>
              </div>
            )}
          </div>

          {/* Footer Receipt */}
          <div className="pt-4 text-center space-y-2">
            <div className="w-16 h-16 mx-auto bg-stone-100 rounded-lg p-1 border border-stone-200 flex items-center justify-center">
              <div className="grid grid-cols-4 gap-0.5 w-full h-full p-1 bg-stone-900 rounded"></div>
            </div>
            <p className="text-[10px] text-stone-500">
              Terima kasih atas pesanan Anda!<br />
              Struk Digital & Verifikasi SmartResto AI
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="print:hidden mt-6 flex gap-2.5">
          <button
            onClick={handlePrint}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Struk
          </button>
          <button
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-amber-500 text-stone-950 font-bold text-xs hover:bg-amber-600 transition-colors cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
