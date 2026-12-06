import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Utensils,
  Sparkles,
  LayoutDashboard,
  ShoppingBag,
  LogIn,
  LogOut,
  User,
  Award,
  Receipt,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isKasir, isAdmin, isCustomer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-amber-200/60 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-orange-500 to-red-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-stone-900 group-hover:text-amber-600 transition-colors">
                Smart<span className="text-amber-600">Resto</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                AI POS
              </span>
            </div>
            <p className="text-[11px] text-stone-600 font-medium -mt-0.5 hidden sm:block">Sistem Restoran Cerdas</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-semibold text-stone-600 hover:text-amber-600 transition-colors">
            Beranda
          </Link>
          <Link to="/catalog" className="text-sm font-semibold text-stone-600 hover:text-amber-600 transition-colors">
            Katalog Menu
          </Link>
          <Link
            to="/catalog?ai=open"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-full border border-amber-200 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            AI Menu Recommender
          </Link>
        </nav>

        {/* Right Action / Auth Button */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              {isCustomer && (
                <>
                  <Link
                    to="/customer/order"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-amber-600 text-white hover:bg-amber-700 shadow-sm transition-all"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Pesan Menu</span>
                  </Link>
                  <Link
                    to="/customer/transactions"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-stone-100 text-stone-800 hover:bg-stone-200 transition-all"
                  >
                    <Receipt className="w-3.5 h-3.5 text-amber-600" />
                    <span className="hidden sm:inline">Riwayat</span>
                  </Link>
                  <Link
                    to="/customer/dashboard"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-all"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>{user.loyalty_tier?.name || 'Member'}</span>
                  </Link>
                  <Link
                    to="/customer/profile"
                    title="Profil Pelanggan"
                    className="p-2 text-stone-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <User className="w-4 h-4" />
                  </Link>
                </>
              )}

              {isKasir && !isCustomer && (
                <Link
                  to="/pos"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-orange-500 text-white hover:bg-orange-600 shadow-sm shadow-orange-500/30 transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Buka Kasir (POS)
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-all"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                title="Keluar"
                className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/customer/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-all"
              >
                <User className="w-3.5 h-3.5" />
                Masuk Pelanggan
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-stone-900 hover:bg-stone-800 text-white shadow-xs transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Staff</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
