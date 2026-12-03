import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wrench,
  Truck,
  ForkKnife,
  Storefront,
  Sparkle,
  ArrowRight,
  X,
  CheckCircle,
  Clock,
  ShieldCheck
} from '@phosphor-icons/react';
import { useLadju } from '../../context/LadjuContext';

export default function CustomerIntroModal({ isOpen, onClose }) {
  const { setSelectedTicketId, setCustomerSection } = useLadju();
  const [doNotShowAgain, setDoNotShowAgain] = useState(false);

  const handleSelectPersona = (ticketId, section) => {
    if (doNotShowAgain) {
      localStorage.setItem('ladju_intro_seen', 'true');
    }
    setSelectedTicketId(ticketId);
    setCustomerSection(section);
    onClose();
  };

  const handleDismiss = () => {
    if (doNotShowAgain) {
      localStorage.setItem('ladju_intro_seen', 'true');
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        {/* Backdrop motion */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleDismiss}
          className="fixed inset-0"
        />

        {/* Modal Card Motion */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 my-auto"
        >
          {/* Header Graphic Gradient */}
          <div className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-6 overflow-hidden">
            {/* Ambient blur lights */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-blue-500/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-emerald-500/15 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />

            <div className="relative z-10 flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md text-amber-300">
                  <Sparkle size={22} weight="fill" />
                </div>
                <div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-blue-300">
                    Kawasan Bisnis Terpadu Ladju
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    Selamat Datang di Ladju Hub
                  </h2>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                title="Lewati"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed relative z-10">
              Ubah waktu tunggu Anda menjadi tenang & nyaman. Pantau servis kendaraan secara <strong>real-time</strong> dan nikmati kuliner hangat <strong>Dapoerku</strong> yang diantar langsung ke tempat duduk Anda!
            </p>

            {/* Quick 3 Value Props */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-300">
              <div className="flex items-center gap-1.5">
                <Clock size={14} className="text-emerald-400 shrink-0" weight="bold" />
                <span>Live Tracker Waktu</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ForkKnife size={14} className="text-amber-400 shrink-0" weight="bold" />
                <span>Pesan Antar ke Kursi</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-blue-400 shrink-0" weight="bold" />
                <span>Tanpa Ribet Login</span>
              </div>
            </div>
          </div>

          {/* Persona Selection Body */}
          <div className="p-4 sm:p-5 space-y-3 bg-slate-50/60">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Pilih Alur Kunjungan Anda (Simulasi Demo):
            </div>

            {/* Option 1: Mbak Sari */}
            <motion.button
              whileHover={{ scale: 1.01, backgroundColor: '#ffffff' }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleSelectPersona('SRV-209', 'WORKSHOP')}
              className="w-full text-left p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                  <Wrench size={22} weight="duotone" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100/70 text-blue-800">
                      Bengkel Motor
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono-tabular">N 3129 TBM</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 mt-0.5">
                    Mbak Sari — Servis Motor Honda Vario
                  </h4>
                  <p className="text-xs text-slate-500">
                    Pantau pit servis, estimasi menit, & panggil konfirmasi mekanik.
                  </p>
                </div>
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
            </motion.button>

            {/* Option 2: Pak Anton */}
            <motion.button
              whileHover={{ scale: 1.01, backgroundColor: '#ffffff' }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleSelectPersona('TRK-104', 'LOGISTICS')}
              className="w-full text-left p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                  <Truck size={22} weight="duotone" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-100/70 text-emerald-800">
                      Logistik Bangunan
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono-tabular">N 8842 UV</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 mt-0.5">
                    Pak Anton — Truk Bongkar Muat Semen
                  </h4>
                  <p className="text-xs text-slate-500">
                    Cek antrean dermaga, status Surat Jalan (DO), & pesan makan tunai.
                  </p>
                </div>
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
            </motion.button>

            {/* Option 3: Kuliner & Tamu Umum */}
            <motion.button
              whileHover={{ scale: 1.01, backgroundColor: '#ffffff' }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleSelectPersona('SRV-209', 'CULINARY')}
              className="w-full text-left p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors shrink-0">
                  <ForkKnife size={22} weight="duotone" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-100/70 text-amber-800">
                      Kuliner & Ritel
                    </span>
                    <span className="text-[11px] text-emerald-600 font-bold">Pesan Antar</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 mt-0.5">
                    Pengunjung Santap — Dapoerku & Jus Segar
                  </h4>
                  <p className="text-xs text-slate-500">
                    Jelajahi menu ayam kremes, aneka jus buah dingin & ritel perkakas.
                  </p>
                </div>
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
            </motion.button>
          </div>

          {/* Footer Controls */}
          <div className="p-4 bg-white border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={doNotShowAgain}
                onChange={(e) => setDoNotShowAgain(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Jangan tampilkan lagi</span>
            </label>
            <button
              onClick={handleDismiss}
              className="px-3.5 py-1.5 rounded-xl font-bold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Lewati & Masuk Beranda
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
