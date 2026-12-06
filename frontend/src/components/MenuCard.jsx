import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Plus, Eye } from 'lucide-react';

export default function MenuCard({ menu, onAddToCart, showAddBtn = true }) {
  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-amber-200/70 shadow-xs hover:shadow-xl hover:border-amber-400 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Image Container with Badges */}
        <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
          <img
            src={menu.gambar || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'}
            alt={menu.nama_menu}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
            <Link
              to={`/menu/${menu.slug}`}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-white/95 text-stone-900 text-xs font-bold shadow-md hover:bg-amber-50 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-amber-600" />
              Detail & Dynamic SEO
            </Link>
          </div>

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {menu.category && (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-stone-900/80 backdrop-blur-md text-amber-300 border border-stone-700/60 shadow-xs">
                {menu.category.nama_kategori}
              </span>
            )}
            {menu.is_favorite && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-amber-500 text-stone-950 shadow-xs">
                <Star className="w-3 h-3 fill-stone-950" />
                Chef's Pick
              </span>
            )}
          </div>

          {/* Stock Tag */}
          <div className="absolute bottom-2.5 right-2.5">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold backdrop-blur-md shadow-xs ${
                menu.stok_tersedia > 10
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                  : menu.stok_tersedia > 0
                  ? 'bg-amber-950/80 text-amber-300 border border-amber-500/30'
                  : 'bg-red-950/80 text-red-300 border border-red-500/30'
              }`}
            >
              Stok: {menu.stok_tersedia}
            </span>
          </div>
        </div>

        {/* Content Info */}
        <div className="p-4">
          <Link to={`/menu/${menu.slug}`} className="block group-hover:text-amber-600 transition-colors">
            <h3 className="font-bold text-stone-900 text-base leading-snug line-clamp-1">
              {menu.nama_menu}
            </h3>
          </Link>
          <p className="mt-1.5 text-xs text-stone-500 line-clamp-2 leading-relaxed">
            {menu.deskripsi}
          </p>
        </div>
      </div>

      {/* Bottom Price & Add Action */}
      <div className="p-4 pt-0 border-t border-amber-100/60 mt-2 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-stone-400 font-medium block">Harga Menu</span>
          <span className="text-base font-extrabold text-stone-900 tracking-tight">
            {formatRupiah(menu.harga)}
          </span>
        </div>

        {showAddBtn && (
          <button
            onClick={() => onAddToCart && onAddToCart(menu)}
            disabled={menu.stok_tersedia <= 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 active:scale-95 text-stone-950 shadow-sm shadow-amber-500/30 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Tambah
          </button>
        )}
      </div>
    </div>
  );
}
