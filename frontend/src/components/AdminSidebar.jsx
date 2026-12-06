import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  LayoutGrid,
  Receipt,
  Users,
  LogOut,
  ExternalLink,
  ChevronRight,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminSidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard Statistik', role: 'admin' },
    { to: '/pos', icon: ShoppingBag, label: 'Point of Sales (POS)', role: 'all' },
    { to: '/admin/menus', icon: UtensilsCrossed, label: 'Manajemen Menu', role: 'admin' },
    { to: '/admin/tables', icon: LayoutGrid, label: 'Denah & Status Meja', role: 'all' },
    { to: '/admin/transactions', icon: Receipt, label: 'Riwayat Transaksi', role: 'all' },
    { to: '/admin/loyalty', icon: Award, label: 'Loyalitas & Diskon', role: 'admin' },
    { to: '/admin/users', icon: Users, label: 'Manajemen User', role: 'admin' },
  ];

  return (
    <aside className="w-64 bg-stone-900 text-stone-300 min-h-screen flex flex-col justify-between shrink-0 border-r border-stone-800 select-none">
      <div>
        {/* Logo / Header */}
        <div className="p-5 border-b border-stone-800 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-orange-500 to-red-500 flex items-center justify-center text-white shadow-md">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-white text-base tracking-tight leading-tight">
                Smart<span className="text-amber-500">Resto</span>
              </h2>
              <span className="text-[10px] text-stone-400 font-medium">Panel Manajemen & POS</span>
            </div>
          </NavLink>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-3 bg-stone-800/80 rounded-xl border border-stone-700/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm border border-amber-500/30">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">{user?.name || 'Staff'}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${user?.role === 'admin' ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className="text-[10px] uppercase font-semibold text-stone-400 tracking-wider">
                {user?.role === 'admin' ? 'Owner / Admin' : 'Kasir'}
              </span>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            if (item.role === 'admin' && !isAdmin) return null;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-amber-500 text-stone-950 font-bold shadow-md shadow-amber-500/20'
                      : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-stone-800 space-y-2">
        <NavLink
          to="/catalog"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 text-xs font-medium text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-amber-500" />
            <span>Lihat Katalog Publik</span>
          </div>
          <span className="text-[10px] text-amber-500 font-bold">SEO Active</span>
        </NavLink>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-red-400 hover:text-white hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Akun</span>
        </button>
      </div>
    </aside>
  );
}
