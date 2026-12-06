import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, Mail, Utensils, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const res = await login(email, password);
    if (res.success) {
      if (res.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/pos');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleQuickLogin = async (userEmail) => {
    setEmail(userEmail);
    setPassword('password');
    const res = await login(userEmail, 'password');
    if (res.success) {
      if (res.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/pos');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <Helmet>
        <title>Masuk Staff - SmartResto POS & Manajemen</title>
      </Helmet>

      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl border border-amber-200/80 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-red-500 text-white shadow-md shadow-orange-500/25">
            <Utensils className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-stone-900 tracking-tight">
            Masuk Staff SmartResto
          </h2>
          <p className="text-xs text-stone-500">
            Akses sistem Point of Sales (POS) dan Dashboard Manajemen Bisnis.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Email Staff / Kasir
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@smartresto.com"
                className="w-full bg-stone-50 text-xs pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:outline-hidden focus:border-amber-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-stone-50 text-xs pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:outline-hidden focus:border-amber-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-98 text-stone-950 font-black text-xs shadow-md shadow-amber-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>{loading ? 'Memverifikasi...' : 'Masuk ke Sistem'}</span>
          </button>
        </form>

        {/* Quick Demo Login Credentials (Perfect for Exam & Presentation) */}
        <div className="pt-4 border-t border-stone-200 space-y-3">
          <p className="text-[11px] font-bold text-stone-500 text-center uppercase tracking-wider">
            Akun Demo Pengujian (Sekali Klik)
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@smartresto.com')}
              className="p-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Admin / Owner</span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5 truncate">admin@smartresto.com</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('kasir@smartresto.com')}
              className="p-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-amber-200 text-xs font-bold">
                <Utensils className="w-3.5 h-3.5" />
                <span>Kasir (POS)</span>
              </div>
              <p className="text-[10px] text-amber-100 mt-0.5 truncate">kasir@smartresto.com</p>
            </button>
          </div>

          <p className="text-center text-xs text-stone-500 pt-2">
            Anda pelanggan SmartResto?{' '}
            <Link to="/customer/login" className="font-bold text-amber-600 hover:text-amber-700">
              Masuk dengan Nomor Telepon →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
