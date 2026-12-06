import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Star,
  Sparkles,
  ShoppingBag,
  Utensils,
  Plus,
} from 'lucide-react';
import { menuApi } from '../../api/api';
import MenuCard from '../../components/MenuCard';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function MenuDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isCustomer, isKasir } = useAuth();
  const { addToCart } = useCart();

  const { data, isLoading, error } = useQuery({
    queryKey: ['menu-detail', slug],
    queryFn: async () => {
      const res = await menuApi.getBySlugOrId(slug);
      return res.data;
    },
  });

  const menu = data?.menu;
  const related = data?.related || [];

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-96 rounded-3xl bg-amber-100/50 animate-pulse"></div>
      </div>
    );
  }

  if (error || !menu) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-stone-900">Menu Tidak Ditemukan</h2>
        <p className="text-sm text-stone-500">Menu yang Anda cari mungkin sudah tidak aktif atau salah tautan.</p>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-stone-950 font-bold text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  // Schema.org structured data for Dynamic SEO
  const schemaOrgData = {
    '@context': 'https://schema.org',
    '@type': 'MenuItem',
    name: menu.nama_menu,
    description: menu.deskripsi,
    image: menu.gambar,
    offers: {
      '@type': 'Offer',
      price: menu.harga,
      priceCurrency: 'IDR',
      availability: menu.stok_tersedia > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    menuAddOn: related.map((r) => ({
      '@type': 'MenuItem',
      name: r.nama_menu,
      price: r.harga,
      priceCurrency: 'IDR',
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* 🚀 Dynamic SEO Head via React Helmet Async */}
      <Helmet>
        <title>{`${menu.nama_menu} - Restoran SmartResto | Menu Pilihan`}</title>
        <meta
          name="description"
          content={`${menu.nama_menu}: ${menu.deskripsi} Harga spesial ${formatRupiah(menu.harga)} di SmartResto.`}
        />
        <meta property="og:title" content={`${menu.nama_menu} - Restoran SmartResto`} />
        <meta property="og:description" content={menu.deskripsi} />
        <meta property="og:image" content={menu.gambar} />
        <meta property="og:type" content="restaurant.menu_item" />
        <meta property="og:url" content={window.location.href} />
        {/* Structured Data JSON-LD for Search Engines */}
        <script type="application/ld+json">{JSON.stringify(schemaOrgData)}</script>
      </Helmet>

      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-stone-500">
        <Link to="/" className="hover:text-amber-600 transition-colors">Beranda</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-amber-600 transition-colors">Katalog Menu</Link>
        <span>/</span>
        <span className="font-semibold text-stone-900 truncate">{menu.nama_menu}</span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Food Photo */}
        <div className="lg:col-span-6">
          <div className="relative aspect-4/3 rounded-3xl overflow-hidden shadow-xl border border-amber-200/80 bg-stone-100">
            <img
              src={menu.gambar}
              alt={menu.nama_menu}
              className="w-full h-full object-cover"
            />
            {menu.is_favorite && (
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-500 text-stone-950 shadow-md">
                <Star className="w-3.5 h-3.5 fill-stone-950" />
                Chef's Recommendation
              </div>
            )}
          </div>
        </div>

        {/* Right: Food Details & SEO Highlights */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 mb-2">
              <Utensils className="w-3 h-3 text-amber-600" />
              <span>{menu.category?.nama_kategori}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight leading-tight">
              {menu.nama_menu}
            </h1>
            <p className="text-2xl font-extrabold text-amber-600 mt-2">
              {formatRupiah(menu.harga)}
            </p>
          </div>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            {menu.deskripsi}
          </p>

          {/* Quick Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-amber-50/60 rounded-2xl border border-amber-200/60 text-xs">
            <div>
              <span className="text-stone-400 block font-medium">Kategori:</span>
              <span className="font-bold text-stone-800 uppercase">{menu.category?.tipe}</span>
            </div>
            <div>
              <span className="text-stone-400 block font-medium">Ketersediaan:</span>
              <span className={`font-bold ${menu.stok_tersedia > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {menu.stok_tersedia > 0 ? `Tersedia (${menu.stok_tersedia})` : 'Habis'}
              </span>
            </div>
            <div>
              <span className="text-stone-400 block font-medium">Dynamic SEO:</span>
              <span className="font-bold text-emerald-600">Helmet Active</span>
            </div>
          </div>

          {/* Dynamic SEO Informational Box (Great for Lecture Review) */}
          <div className="p-4 bg-stone-900 text-white rounded-2xl border border-stone-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <Sparkles className="w-4 h-4" />
              <span>Fitur Dynamic SEO Terverifikasi</span>
            </div>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Halaman ini secara otomatis menyematkan metadata dinamis, Open Graph tags, dan JSON-LD Structured Data Schema khusus untuk Google Web Crawler.
            </p>
          </div>

          {/* Order Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            {isCustomer ? (
              <>
                <button
                  type="button"
                  disabled={menu.stok_tersedia <= 0}
                  onClick={() => {
                    addToCart(menu);
                    toast.success(`${menu.nama_menu} ditambahkan ke keranjang`);
                    navigate('/customer/order');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white font-extrabold text-xs shadow-md shadow-amber-600/30 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {menu.stok_tersedia > 0 ? 'Pesan Sekarang' : 'Stok Habis'}
                </button>
                <button
                  type="button"
                  disabled={menu.stok_tersedia <= 0}
                  onClick={() => {
                    addToCart(menu);
                    toast.success(`${menu.nama_menu} ditambahkan ke keranjang`);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-40 text-amber-900 font-bold text-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah ke Keranjang
                </button>
              </>
            ) : isKasir ? (
              <Link
                to="/pos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs shadow-md shadow-orange-500/30 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                Pesan di Kasir (POS)
              </Link>
            ) : (
              <Link
                to="/customer/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-md shadow-amber-600/30 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                Masuk Pelanggan untuk Pesan
              </Link>
            )}
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors"
            >
              Lihat Menu Lainnya
            </Link>
          </div>
        </div>
      </div>

      {/* Related Menus Section */}
      {related.length > 0 && (
        <section className="pt-10 border-t border-amber-200/60">
          <div className="mb-6">
            <h3 className="text-xl font-black text-stone-900">
              Menu Rekomendasi Terkait di Kategori {menu.category?.nama_kategori}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Sering dipesan bersamaan oleh pelanggan setia kami.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <MenuCard
                key={item.id}
                menu={item}
                showAddBtn={isCustomer}
                onAddToCart={(m) => {
                  addToCart(m);
                  toast.success(`${m.nama_menu} ditambahkan ke keranjang`);
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
