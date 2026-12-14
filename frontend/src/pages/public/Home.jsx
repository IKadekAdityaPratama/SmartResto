import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Sparkles,
  Utensils,
  ArrowRight,
  Zap,
  Flame,
  Search,
} from 'lucide-react';
import { menuApi } from '../../api/api';
import MenuCard from '../../components/MenuCard';

export default function Home() {
  const { data: menus = [], isLoading } = useQuery({
    queryKey: ['menus-home'],
    queryFn: async () => {
      const res = await menuApi.getAll({ public_only: true });
      return res.data;
    },
  });

  const favorites = menus.filter((m) => m.is_favorite).slice(0, 4);

  return (
    <div className="space-y-20 pb-20">
      <Helmet>
        <title>SmartResto - Sistem POS Restoran Modern & AI Menu Recommender</title>
        <meta
          name="description"
          content="Nikmati sajian lezat Wagyu, Pasta Creamy, dan Kopi Susu Aren khas SmartResto dengan sistem rekomendasi berbasis AI cerdas."
        />
        <meta property="og:title" content="SmartResto - Kuliner Lezat Terintegrasi AI" />
        <meta
          property="og:description"
          content="Pilihan hidangan terbaik dengan pelayanan cepat POS dan asisten sommelier AI cerdas."
        />
      </Helmet>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 md:pt-14 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Smart Resto: Sistem POS & Asisten Kuliner Berbasis AI</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-stone-900 tracking-tight leading-[1.12]">
                Kelezatan Autentik,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-orange-600 to-red-600">
                  Didukung Cerdas oleh AI.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-stone-600 max-w-2xl leading-relaxed">
                Rasakan pengalaman bersantap premium dalam suasana elegan dengan pelayanan berkelas dan cita rasa istimewa. Didukung teknologi POS modern berkecepatan tinggi serta kecerdasan buatan yang menghadirkan rekomendasi personal untuk pengalaman bersantap yang lebih praktis, eksklusif, dan berkesan.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-stone-950 font-extrabold text-sm shadow-lg shadow-amber-500/25 transition-all"
                >
                  <Utensils className="w-4 h-4" />
                  Lihat Katalog Menu
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/catalog?ai=open"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-extrabold text-sm shadow-md transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Cari Rasa Lewat AI
                </Link>
              </div>

              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-amber-200/60 max-w-lg">
                <div>
                  <p className="text-2xl font-black text-stone-900">100%</p>
                  <p className="text-xs text-stone-500 font-medium">Bahan Segar Premium</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-amber-600">3 Detik</p>
                  <p className="text-xs text-stone-500 font-medium">Proses POS Kasir</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-orange-600">Dynamic</p>
                  <p className="text-xs text-stone-500 font-medium">SEO Google Ready</p>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative aspect-4/3 rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                  <img
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80"
                    alt="Restoran SmartResto"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
                      Suasana Restoran Modern
                    </span>
                    <h3 className="text-xl font-black">SmartResto Dining Experience</h3>
                    <p className="text-xs text-stone-300 mt-1">
                      Tempat nyaman untuk keluarga, rekan kerja, dan penikmat kuliner sejati.
                    </p>
                  </div>
                </div>

                {/* Floating AI Notification Card */}
                <div className="absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-amber-300 max-w-xs animate-pulse-subtle">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500 text-stone-950 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-extrabold text-stone-900 leading-tight">
                        AI Upselling Active
                      </p>
                      <p className="text-[10px] text-stone-500">
                        80% pelanggan Burger juga memilih Es Teh Melati!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chef's Favorites Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>Menu Favorit & Best Seller</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
              Pilihan Spesial Chef Hari Ini
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors"
          >
            Lihat Semua {menus.length} Menu
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-amber-100/50 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {favorites.map((menu) => (
              <MenuCard key={menu.id} menu={menu} showAddBtn={false} />
            ))}
          </div>
        )}
      </section>

      {/* 3 Keunggulan Fitur Sistem */}
      <section className="bg-gradient-to-br from-stone-900 via-stone-900 to-amber-950 text-white py-16 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 lg:px-12 border border-stone-800">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
            Kecanggihan Teknologi Restoran
          </span>
          <h2 className="text-3xl font-black tracking-tight mt-2">
            Mengapa SmartResto Menjadi Standar Baru?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-stone-800/80 p-6 rounded-2xl border border-stone-700/60 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-white">POS Kasir Secepat Kilat</h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              Input pesanan, ganti status meja, hitung kembalian otomatis, dan cetak struk nota belanja dalam hitungan detik.
            </p>
          </div>

          <div className="bg-stone-800/80 p-6 rounded-2xl border border-stone-700/60 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-white">AI Upselling & Recommender</h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              AI menganalisis pola pembelian keranjang secara live dan merekomendasikan menu pelengkap yang terbukti disukai pelanggan.
            </p>
          </div>

          <div className="bg-stone-800/80 p-6 rounded-2xl border border-stone-700/60 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-white">Dynamic SEO Ready</h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              Setiap halaman menu memiliki metadata dinamis, Open Graph sosial media, dan JSON-LD schema agar restoran mudah ditemukan di Google.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
