import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Award,
  ShoppingBag,
  Receipt,
  Percent,
  Wallet,
  Sparkles,
  ChevronRight,
  User,
  CheckCircle2,
  Loader2,
  Phone,
} from 'lucide-react';
import { customerApi } from '../../api/api';

const TIER_STYLES = {
  stone: 'from-stone-700 to-stone-900 text-white border-stone-600',
  slate: 'from-slate-500 to-slate-700 text-white border-slate-400',
  amber: 'from-amber-500 to-orange-600 text-white border-amber-400',
  indigo: 'from-indigo-600 to-purple-700 text-white border-indigo-400',
};

export default function CustomerDashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => (await customerApi.getDashboard()).data,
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

  if (isError || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-red-600 font-semibold">Gagal memuat dashboard pelanggan.</p>
      </div>
    );
  }

  const { profile, loyalty, recent_transactions: recentTransactions } = data;
  const currentTier = loyalty?.current_tier;
  const nextTier = loyalty?.next_tier;
  const tierGradient = TIER_STYLES[currentTier?.badge_color] || TIER_STYLES.stone;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Helmet>
        <title>Dashboard Pelanggan - SmartResto</title>
      </Helmet>

      {/* Top Hero / Loyalty Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${tierGradient} shadow-xl border relative overflow-hidden`}>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold">
                <Award className="w-4 h-4" />
                Tingkatan {currentTier?.name || 'Regular'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Halo, {profile.name}!
              </h1>
              <p className="text-xs sm:text-sm opacity-90 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                {profile.phone}
              </p>
              <p className="text-xs sm:text-sm opacity-90 max-w-lg pt-1">
                {currentTier?.benefit_description || 'Nikmati kemudahan pesan menu dan kumpulkan transaksi untuk diskon otomatis.'}
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 sm:p-5 text-center border border-white/20 shrink-0 min-w-[150px]">
              <span className="text-[11px] uppercase tracking-wider font-bold opacity-85 block">
                Diskon Aktif Anda
              </span>
              <span className="text-4xl font-black block mt-1">
                {Number(loyalty?.discount_percentage || 0)}%
              </span>
              <span className="text-[11px] opacity-85">Otomatis saat checkout</span>
            </div>
          </div>

          {/* Progress to next tier */}
          {nextTier ? (
            <div className="relative z-10 mt-6 pt-5 border-t border-white/20 space-y-2">
              <div className="flex flex-wrap items-center justify-between text-xs font-semibold gap-2">
                <span>Menuju Tier {nextTier.name} (Diskon {Number(nextTier.discount_percentage)}%)</span>
                <span>
                  Butuh {loyalty.transactions_to_next} transaksi lagi atau belanja {formatRupiah(loyalty.spent_to_next)} lagi
                </span>
              </div>
              <div className="w-full h-2.5 bg-black/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        8,
                        Math.max(
                          nextTier.min_transactions > 0
                            ? (loyalty.total_transactions / nextTier.min_transactions) * 100
                            : 0,
                          Number(nextTier.min_spent) > 0
                            ? (loyalty.total_spent / Number(nextTier.min_spent)) * 100
                            : 0
                        )
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="relative z-10 mt-6 pt-4 border-t border-white/20 text-xs font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Selamat! Anda berada di tingkatan loyalitas tertinggi SmartResto.
            </div>
          )}
        </div>

        {/* Quick Actions Card */}
        <div className="bg-white rounded-3xl p-6 border border-amber-200/80 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-stone-900">Aksi Cepat Pelanggan</h2>
            <p className="text-xs text-stone-500">
              Pesan menu favorit Anda dan nikmati potongan harga otomatis sesuai tier loyalitas.
            </p>
          </div>
          <div className="space-y-2.5">
            <Link
              to="/customer/order"
              className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm flex items-center justify-between transition-all shadow-md shadow-amber-600/20"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                Pesan Menu & Checkout
              </span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              to="/customer/transactions"
              className="w-full py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-between transition-all"
            >
              <span className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-600" />
                Semua Riwayat Belanja
              </span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              to="/customer/profile"
              className="w-full py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-between transition-all"
            >
              <span className="flex items-center gap-2">
                <User className="w-4 h-4 text-amber-600" />
                Kelola Profil Akun
              </span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-500">Jumlah Transaksi</p>
            <p className="text-2xl font-black text-stone-900">{loyalty?.total_transactions || 0}x</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-500">Total Akumulasi Belanja</p>
            <p className="text-2xl font-black text-stone-900">{formatRupiah(loyalty?.total_spent)}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-500">Diskon Loyalitas</p>
            <p className="text-2xl font-black text-stone-900">{Number(loyalty?.discount_percentage || 0)}%</p>
          </div>
        </div>
      </div>

      {/* Bottom 2 Columns: Recent Transactions + Loyalty Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Purchases */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-stone-900">Riwayat Pembelian Terbaru</h2>
            <Link to="/customer/transactions" className="text-xs font-bold text-amber-600 hover:text-amber-700">
              Lihat Semua →
            </Link>
          </div>

          {recentTransactions?.length === 0 ? (
            <div className="text-center py-10 bg-stone-50 rounded-2xl border border-dashed border-stone-200 space-y-2">
              <p className="text-sm font-semibold text-stone-600">Belum ada transaksi.</p>
              <Link
                to="/customer/order"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold"
              >
                Buat Pesanan Pertama
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {recentTransactions.map((tx) => (
                <Link
                  key={tx.id}
                  to={`/customer/transactions/${tx.invoice_code}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-amber-50/40 px-2 rounded-xl transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-stone-900">{tx.invoice_code}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">
                        {tx.status}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {new Date(tx.created_at).toLocaleString('id-ID')} • {tx.details?.length || 0} item
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-extrabold text-sm text-stone-900">{formatRupiah(tx.total_harga)}</p>
                    {Number(tx.discount_amount) > 0 && (
                      <p className="text-[11px] font-semibold text-emerald-600">
                        Hemat {formatRupiah(tx.discount_amount)} ({Number(tx.discount_percentage)}%)
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* All Loyalty Tiers Info */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-stone-900">Keuntungan & Tingkatan</h2>
          <div className="space-y-3">
            {loyalty?.all_tiers?.map((tier) => {
              const isCurrent = currentTier?.id === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isCurrent
                      ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                      : 'border-stone-200 bg-stone-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-stone-900">{tier.name}</span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-600 text-white">
                          <CheckCircle2 className="w-3 h-3" />
                          Aktif
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-black text-amber-700">
                      {Number(tier.discount_percentage)}% Diskon
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">
                    {tier.min_transactions === 0 && Number(tier.min_spent) === 0
                      ? 'Tingkat awal seluruh member baru'
                      : `Min. ${tier.min_transactions}x transaksi atau belanja ${formatRupiah(tier.min_spent)}`}
                  </p>
                  {tier.benefit_description && (
                    <p className="text-[11px] text-stone-600 mt-1.5">{tier.benefit_description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
