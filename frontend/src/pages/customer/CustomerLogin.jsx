import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Phone, Lock, Utensils, AlertCircle, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function CustomerLogin() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { loginCustomer, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const res = await loginCustomer(phone, password);
    if (res.success) {
      const redirectTo = location.state?.from?.pathname || '/customer/dashboard';
      navigate(redirectTo, { replace: true });
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <Helmet>
        <title>Masuk Pelanggan - SmartResto Member</title>
      </Helmet>

      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl border border-amber-200/80 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-red-500 text-white shadow-md shadow-orange-500/25">
            <Utensils className="w-6 h-6" />
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
            <Sparkles className="w-3 h-3" />
            SmartResto Loyalty Member
          </div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight">
            Masuk Pelanggan
          </h1>
          <p className="text-xs text-stone-500">
            Login menggunakan nomor telepon untuk melihat poin loyalitas, diskon otomatis, dan riwayat pesanan.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Nomor Telepon
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="Contoh: 081234567890"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-stone-900 hover:bg-amber-600 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Masuk Pelanggan'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-4 border-t border-stone-100 text-center space-y-2 text-xs">
          <p className="text-stone-600">
            Belum punya akun pelanggan?{' '}
            <Link to="/customer/register" className="font-bold text-amber-600 hover:text-amber-700">
              Daftar Sekarang
            </Link>
          </p>
          <p className="text-stone-400">
            Anda Staff / Admin?{' '}
            <Link to="/login" className="font-semibold text-stone-600 hover:text-stone-900 underline">
              Login Staff POS
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
