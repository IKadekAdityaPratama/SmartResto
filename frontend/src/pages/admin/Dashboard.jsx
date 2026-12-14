import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  TrendingUp,
  DollarSign,
  LayoutGrid,
  ArrowUpRight,
  Flame,
} from 'lucide-react';
import { dashboardApi } from '../../api/api';

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await dashboardApi.getStats();
      return res.data;
    },
    refetchInterval: 15000, // Auto refresh every 15s for live dashboard
  });

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  if (isLoading || !stats) {
    return (
      <div className="p-8 space-y-6">
        <div className="h-8 w-48 bg-stone-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-stone-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  // Find max daily revenue for chart scaling
  const maxRevenue = Math.max(...stats.daily_sales.map((d) => d.revenue), 100000);

  return (
    <div className="p-6 sm:p-8 space-y-8">
      <Helmet>
        <title>Dashboard Bisnis - SmartResto Admin</title>
      </Helmet>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Dashboard Manajemen Restoran
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Ringkasan pendapatan bisnis, kinerja menu terlaris, dan okupansi meja secara real-time.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Sistem POS Aktif (Sinkron Live)</span>
        </div>
      </div>

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Today Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500">Pendapatan Hari Ini</p>
            <h3 className="text-xl font-black text-stone-900 mt-1">
              {formatRupiah(stats.today_revenue)}
            </h3>
            <p className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{stats.today_orders} pesanan selesai</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Month Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500">Pendapatan Bulan Ini</p>
            <h3 className="text-xl font-black text-stone-900 mt-1">
              {formatRupiah(stats.month_revenue)}
            </h3>
            <p className="text-[11px] text-stone-500 font-medium mt-1">
              Total {stats.month_orders} transaksi
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Table Occupancy Rate */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500">Okupansi Meja</p>
            <h3 className="text-xl font-black text-stone-900 mt-1">
              {stats.tables.occupancy_rate}%
            </h3>
            <p className="text-[11px] text-stone-500 font-medium mt-1">
              {stats.tables.occupied} terisi / {stats.tables.total} total meja
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
            <LayoutGrid className="w-6 h-6" />
          </div>
        </div>

        {/* Top Product / Category */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-stone-500">Menu Terlaris</p>
            <h3 className="text-sm font-black text-stone-900 mt-1 truncate max-w-[140px]">
              {stats.top_menus[0]?.menu?.nama_menu || 'Belum ada data'}
            </h3>
            <p className="text-[11px] text-amber-600 font-bold mt-1">
              {stats.top_menus[0]?.total_sold || 0} porsi terjual
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center">
            <Flame className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid: 7-Day Revenue Chart & Table Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Revenue Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-stone-900">
                Tren Pendapatan 7 Hari Terakhir
              </h3>
              <p className="text-xs text-stone-500">Grafik omset harian kasir restoran</p>
            </div>
            <div className="text-xs font-bold text-stone-600 bg-stone-100 px-3 py-1.5 rounded-lg">
              Statistik POS
            </div>
          </div>

          {/* Interactive Bar Chart Visualization */}
          <div className="pt-4">
            <div className="h-56 flex items-end justify-between gap-3 sm:gap-6 border-b border-stone-200 pb-3">
              {stats.daily_sales.map((day, idx) => {
                const heightPercent = Math.max(8, Math.round((day.revenue / maxRevenue) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    {/* Tooltip value */}
                    <div className="text-[10px] font-bold text-stone-700 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-900 text-white px-2 py-1 rounded shadow-md pointer-events-none -mb-1 whitespace-nowrap z-10">
                      {formatRupiah(day.revenue)} ({day.orders} ord)
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[42px] rounded-t-xl bg-gradient-to-t from-amber-600 via-orange-500 to-amber-400 group-hover:from-amber-700 group-hover:to-orange-400 transition-all shadow-xs"
                    ></div>

                    {/* Label */}
                    <span className="text-[10px] sm:text-xs font-semibold text-stone-500 truncate w-full text-center">
                      {day.label.split(',')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Table Status Distribution */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-stone-900">
              Kondisi Denah Meja Saat Ini
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Kapasitas {stats.tables.total} meja makan
            </p>

            <div className="mt-6 space-y-3.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <span className="text-xs font-bold text-emerald-900">Meja Kosong</span>
                </div>
                <span className="text-sm font-extrabold text-emerald-800">
                  {stats.tables.empty} meja
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-red-50 border border-red-200">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  <span className="text-xs font-bold text-red-900">Meja Terisi (Dine-in)</span>
                </div>
                <span className="text-sm font-extrabold text-red-800">
                  {stats.tables.occupied} meja
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                  <span className="text-xs font-bold text-indigo-900">Meja Reservasi</span>
                </div>
                <span className="text-sm font-extrabold text-indigo-800">
                  {stats.tables.reserved} meja
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span>Metode Bayar Favorit:</span>
            <span className="font-bold text-stone-800">QRIS & Cash</span>
          </div>
        </div>
      </div>

      {/* Grid: Top Selling Menus & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Selling Menus */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-stone-900">
              5 Menu Terlaris (Leaderboard)
            </h3>
            <span className="text-[11px] text-stone-400 font-medium">Berdasarkan Total Porsi</span>
          </div>

          <div className="space-y-3">
            {stats.top_menus.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-2xl bg-stone-50/80 border border-stone-100 hover:border-amber-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-700 font-black text-xs flex items-center justify-center shrink-0">
                    #{index + 1}
                  </span>
                  <img
                    src={
                      item.menu?.gambar &&
                      !item.menu.gambar.startsWith('http') &&
                      !item.menu.gambar.startsWith('/')
                        ? `/storage/${item.menu.gambar}`
                        : item.menu?.gambar
                    }
                    alt={item.menu?.nama_menu}
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="overflow-hidden">
                    <p className="font-bold text-xs text-stone-900 truncate">
                      {item.menu?.nama_menu}
                    </p>
                    <p className="text-[10px] text-stone-400">
                      {item.menu?.category?.nama_kategori}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-extrabold text-xs text-stone-900">
                    {item.total_sold} Porsi
                  </p>
                  <p className="text-[11px] text-amber-600 font-bold">
                    {formatRupiah(item.total_revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-stone-900">
              Transaksi Terkini
            </h3>
            <span className="text-[11px] text-stone-400 font-medium">Auto-update POS</span>
          </div>

          <div className="space-y-2.5">
            {stats.recent_transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 rounded-2xl border border-stone-100 hover:bg-amber-50/30 transition-colors text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-stone-900">{tx.invoice_code}</p>
                  <p className="text-[11px] text-stone-500">
                    {tx.customer_name} • <span className="uppercase text-amber-700 font-semibold">{tx.tipe_pesanan}</span>
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-extrabold text-stone-900">{formatRupiah(tx.total_harga)}</p>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {tx.metode_bayar.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
