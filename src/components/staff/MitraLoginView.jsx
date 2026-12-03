import React, { useState } from 'react';
import {
  LockKey,
  User,
  Wrench,
  Truck,
  ForkKnife,
  Storefront,
  ShieldCheck,
  ArrowRight,
  Sparkle,
  WarningCircle,
  Eye,
  EyeSlash
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';

export default function MitraLoginView() {
  const { login, isLoading, authError, demoAccounts } = useAuth();
  const [username, setUsername] = useState('mitra_bengkel');
  const [password, setPassword] = useState('ladju123');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(username, password);
  };

  const handleSelectDemo = (acc) => {
    setUsername(acc.username);
    setPassword('ladju123');
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'WORKSHOP':
        return <Wrench size={18} weight="duotone" className="text-blue-500" />;
      case 'LOGISTICS':
        return <Truck size={18} weight="duotone" className="text-emerald-500" />;
      case 'DAPOERKU':
        return <ForkKnife size={18} weight="duotone" className="text-amber-500" />;
      case 'DISTRICT':
        return <Storefront size={18} weight="duotone" className="text-purple-500" />;
      default:
        return <ShieldCheck size={18} weight="duotone" className="text-indigo-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-2xl border border-slate-700/50 overflow-hidden relative z-10">
        {/* Left Side: Brand & Role Explanation */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 sm:p-8 text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-700">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkle size={14} weight="fill" />
              <span>Portal Mitra Kawasan</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Ladju Hub <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                Command Center
              </span>
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sistem terisolasi per unit bisnis keluarga. Setiap mitra hanya mengakses meja kerja dan antrean sesuai tanggung jawab operasionalnya.
            </p>
          </div>

          {/* Quick Demo Acc Guide */}
          <div className="mt-6 pt-5 border-t border-slate-700/80">
            <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mb-2.5">
              Pilih Cepat Akun Demo (1-Klik):
            </div>
            <div className="space-y-1.5">
              {demoAccounts.map((acc) => {
                const isSelected = username === acc.username;
                return (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => handleSelectDemo(acc)}
                    className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-all border ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-white font-bold'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {getRoleIcon(acc.role)}
                      <span>{acc.label}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono-tabular">{acc.username}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Pass Demo: <strong className="text-white font-mono-tabular">ladju123</strong></span>
            <a href="/" className="text-blue-400 hover:underline">
              ← Ke Halaman Pelanggan
            </a>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Masuk Meja Kerja Mitra
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Masukkan kredensial akun untuk membuka dashboard operasional unit Anda.
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <WarningCircle size={18} weight="bold" className="shrink-0 text-red-500" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Username Mitra
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User size={18} weight="bold" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="misal: mitra_bengkel"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium text-slate-800 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <LockKey size={18} weight="bold" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium text-slate-800 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
              >
                <span>{isLoading ? 'Memverifikasi...' : 'Buka Meja Kerja Unit'}</span>
                <ArrowRight size={16} weight="bold" />
              </button>
            </div>
          </form>

          {/* Quick Active Unit Preview */}
          <div className="mt-6 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-700 block mb-1">
              Unit Bisnis yang dipilih:
            </span>
            <div className="text-slate-600">
              {demoAccounts.find((d) => d.username === username)?.desc ||
                'Akses operasional spesifik unit bisnis keluarga Ladju.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
