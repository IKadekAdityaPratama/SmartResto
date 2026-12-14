import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import {
  Search,
  Sparkles,
  Utensils,
  Send,
  Loader2,
  CheckCircle,
  ShoppingBag,
} from 'lucide-react';
import { menuApi, categoryApi, aiApi } from '../../api/api';
import MenuCard from '../../components/MenuCard';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Catalog() {
  const location = useLocation();
  const { isCustomer } = useAuth();
  const { items, addToCart, subtotal } = useCart();
  const searchParams = new URLSearchParams(location.search);
  const initialAiOpen = searchParams.get('ai') === 'open';

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiBoxOpen, setIsAiBoxOpen] = useState(initialAiOpen);
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await categoryApi.getAll();
      return res.data;
    },
  });

  // Fetch Menus
  const { data: menus = [], isLoading: menusLoading } = useQuery({
    queryKey: ['menus-catalog', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = { public_only: true };
      if (selectedCategory !== 'all') {
        params.category_id = selectedCategory;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery;
      }
      const res = await menuApi.getAll(params);
      return res.data;
    },
  });

  // Handle AI Search Submit
  const handleAiSearch = async (e) => {
    if (e) e.preventDefault();
    if (!aiQuery.trim()) return;

    setAiLoading(true);
    setAiResult(null);
    setAiError('');

    try {
      const res = await aiApi.recommendMenu(aiQuery.trim());
      setAiResult(res.data.data);
    } catch (err) {
      console.error('AI Recommend error:', err);
      setAiError(
        err.response?.data?.message ||
          'Gagal menghubungi asisten AI. Silakan coba lagi beberapa saat.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const sampleAiPills = [
    'Aku mau makan yang pedas dan murah',
    'Minuman segar pelepas dahaga manis',
    'Camilan renyah teman kopi santai',
    'Makan malam kenyang daging Wagyu',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Helmet>
        <title>Daftar Menu & Harga Lengkap - SmartResto</title>
        <meta
          name="description"
          content="Jelajahi seluruh daftar menu lezat SmartResto dari Burger Wagyu, Rice Bowl, Pasta, hingga Kopi Susu Aren dingin."
        />
        <meta property="og:title" content="Katalog Menu Restoran SmartResto" />
        <meta
          property="og:description"
          content="Pilihan hidangan berkualitas dengan harga terjangkau dan pemesanan cepat."
        />
      </Helmet>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-amber-200/60 pb-6">
        <div>
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
            Katalog Kuliner
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight mt-1">
            Daftar Menu & Sajian SmartResto
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Pilih hidangan favorit Anda dari bahan segar pilihan racikan chef profesional.
          </p>
        </div>

        {/* AI Toggle Button */}
        <button
          onClick={() => setIsAiBoxOpen(!isAiBoxOpen)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer ${
            isAiBoxOpen
              ? 'bg-amber-500 text-stone-950 shadow-amber-500/30'
              : 'bg-stone-900 hover:bg-stone-800 text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{isAiBoxOpen ? 'Tutup Asisten AI' : 'Buka Asisten Rekomendasi AI'}</span>
        </button>
      </div>

      {/* AI Sommelier / Menu Recommender Box */}
      {isAiBoxOpen && (
        <section className="bg-gradient-to-br from-stone-900 via-stone-900 to-amber-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-amber-500/40 space-y-5 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 fill-stone-950" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">
                AI Menu Recommender & Sommelier
              </h3>
              <p className="text-xs text-amber-200/80">
                Ketik selera Anda dalam bahasa alami. AI akan menganalisis menu terbaik untuk Anda!
              </p>
            </div>
          </div>

          <form onSubmit={handleAiSearch} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Contoh: Saya ingin makan yang berkuah atau pedas dan tidak terlalu mahal..."
                className="w-full bg-stone-800/90 text-white placeholder-stone-400 text-xs sm:text-sm px-4 py-3 rounded-xl border border-stone-700 focus:outline-hidden focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={aiLoading || !aiQuery.trim()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 font-bold text-xs shadow-md transition-all cursor-pointer shrink-0"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{aiLoading ? 'Menganalisis...' : 'Tanyakan AI'}</span>
            </button>
          </form>

          {/* Prompt Suggestion Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] text-stone-400 font-medium">Ide pertanyaan:</span>
            {sampleAiPills.map((pill, i) => (
              <button
                key={i}
                onClick={() => {
                  setAiQuery(pill);
                }}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-800/80 hover:bg-amber-500/20 text-stone-300 hover:text-amber-300 border border-stone-700 hover:border-amber-500/50 transition-colors cursor-pointer"
              >
                "{pill}"
              </button>
            ))}
          </div>

          {/* AI Error Box */}
          {aiError && (
            <div className="mt-4 p-4 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs">
              {aiError}
            </div>
          )}

          {/* AI Result Box */}
          {aiResult && (
            <div className="mt-4 p-5 rounded-2xl bg-stone-800/90 border border-amber-500/40 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Rekomendasi Chef Cerdas:
                  </h4>
                  <p className="text-xs sm:text-sm text-stone-200 mt-1 leading-relaxed italic">
                    "{aiResult.reasoning}"
                  </p>
                </div>
              </div>

              {/* Matched Menus or Empty State */}
              {aiResult.menus && aiResult.menus.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {aiResult.menus.map((m) => (
                    <div
                      key={m.id}
                      className="bg-stone-900/90 p-3 rounded-xl border border-stone-700/80 flex items-center gap-3"
                    >
                      <img
                        src={m.gambar}
                        alt={m.nama_menu}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="overflow-hidden">
                        <Link
                          to={`/menu/${m.slug}`}
                          className="text-xs font-bold text-white hover:text-amber-400 truncate block"
                        >
                          {m.nama_menu}
                        </Link>
                        <p className="text-[11px] text-amber-400 font-extrabold mt-0.5">
                          Rp {Number(m.harga).toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-400 pt-1">
                  Belum ada menu yang cocok dengan permintaan tersebut. Silakan coba kata kunci lain.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Filter Categories Bar & Search Input */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'bg-white text-stone-600 hover:bg-amber-100/50 border border-amber-200/80'
            }`}
          >
            Semua ({menus.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                  : 'bg-white text-stone-600 hover:bg-amber-100/50 border border-amber-200/80'
              }`}
            >
              {cat.nama_kategori}
            </button>
          ))}
        </div>

        {/* Regular Keyword Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau bahan menu..."
            className="w-full bg-white text-xs pl-9 pr-4 py-2.5 rounded-xl border border-amber-200/80 focus:outline-hidden focus:border-amber-400 shadow-2xs"
          />
        </div>
      </div>

      {/* Menus Grid */}
      {menusLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-amber-100/40 animate-pulse"></div>
          ))}
        </div>
      ) : menus.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-amber-200/80 p-8 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
            <Utensils className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-900 text-base">Tidak ada menu yang sesuai</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Coba ganti kata kunci pencarian atau pilih kategori menu lainnya.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {menus.map((menu) => (
            <MenuCard
              key={menu.id}
              menu={menu}
              showAddBtn={isCustomer}
              onAddToCart={(m) => {
                addToCart(m);
                toast.success(`${m.nama_menu} ditambahkan ke keranjang`);
              }}
            />
          ))}
        </div>
      )}

      {isCustomer && items.length > 0 && (
        <div className="fixed bottom-5 right-5 z-40">
          <Link
            to="/customer/order"
            className="inline-flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-2xl shadow-amber-600/40 transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>
              {items.reduce((sum, i) => sum + i.qty, 0)} Item •{' '}
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
              }).format(subtotal)}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/20 text-xs">Checkout →</span>
          </Link>
        </div>
      )}
    </div>
  );
}
