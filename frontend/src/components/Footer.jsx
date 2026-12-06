import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils, MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400 text-sm border-t border-stone-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white">
                <Utensils className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-xl text-white">
                Smart<span className="text-amber-500">Resto</span>
              </span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Sistem Manajemen Restoran Modern Terintegrasi POS Cepat, Dynamic SEO, dan AI Upselling & Sommelier Cerdas.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-stone-800 text-amber-400 border border-stone-700">
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Navigasi Publik</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors">Beranda Restoran</Link>
              </li>
              <li>
                <Link to="/catalog" className="hover:text-amber-400 transition-colors">Daftar Menu & Harga</Link>
              </li>
              <li>
                <Link to="/catalog?category=makanan-utama" className="hover:text-amber-400 transition-colors">Makanan Utama Wagyu</Link>
              </li>
              <li>
                <Link to="/catalog?category=minuman-segar" className="hover:text-amber-400 transition-colors">Minuman Segar & Kopi</Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Operasional Resto</h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Jl. Gastronomi No. 88, Pusat Kuliner Kota</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Setiap Hari: 10.00 - 22.00 WIB</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>+62 812-3456-7890</span>
              </li>
            </ul>
          </div>

          {/* System Spec & UAS Info */}
          <div>
            <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Arsitektur Proyek</h4>
            <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700/60 text-xs space-y-1.5">
              <div className="flex justify-between text-stone-300">
                <span className="text-stone-400">Frontend:</span>
                <span className="font-medium">React 19 + Tailwind v4</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span className="text-stone-400">Backend:</span>
                <span className="font-medium">Laravel 12 + Sanctum</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span className="text-stone-400">Database:</span>
                <span className="font-medium">MySQL (Relasi Many-to-Many)</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span className="text-stone-400">Dynamic SEO:</span>
                <span className="font-medium text-emerald-400">React Helmet Async</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400">
          <p>© 2026 SmartResto Inc. Hak Cipta Dilindungi.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Sistem POS & AI Terverifikasi Sempurna</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
