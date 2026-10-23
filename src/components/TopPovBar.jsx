import React from 'react';
import {
  DeviceMobile,
  Desktop,
  Columns,
  ArrowCounterClockwise,
  Broadcast,
  ArrowSquareOut
} from '@phosphor-icons/react';
import { useLadju } from '../context/LadjuContext';

export default function TopPovBar() {
  const { povMode, setPovMode, lastSyncEvent, resetDemoData } = useLadju();

  const toneDotMap = {
    blue: 'bg-[#3b82f6]',
    amber: 'bg-[#f59e0b]',
    emerald: 'bg-[#10b981]',
    crimson: 'bg-[#ef4444]'
  };

  const openOppositeTab = () => {
    const targetPov = povMode === 'staff' ? 'customer' : 'staff';
    const url = new URL(window.location.href);
    url.searchParams.set('pov', targetPov);
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0f172a] text-[#f8fafc] border-b border-[#334155]">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-3">
        {/* Left: Brand & Live Storage Sync Status */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#1d4ed8] flex items-center justify-center text-white font-extrabold text-sm tracking-tight">
              LH
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-sm sm:text-base tracking-tight block">
                Ladju Hub
              </span>
              <span className="text-[11px] text-[#94a3b8] hidden sm:block">
                Ekosistem Kawasan Bisnis Keluarga
              </span>
            </div>
          </div>

          <div
            key={lastSyncEvent.id}
            className="hidden lg:flex items-center gap-2 bg-[#1e293b] border border-[#334155] rounded-full px-3 py-1 text-xs text-[#cbd5e1] max-w-[380px] truncate"
            title={lastSyncEvent.label}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 animate-pulse ${
                toneDotMap[lastSyncEvent.tone] || 'bg-[#3b82f6]'
              }`}
            />
            <Broadcast size={14} weight="bold" className="text-[#94a3b8] shrink-0" />
            <span className="truncate font-medium">{lastSyncEvent.label}</span>
          </div>
        </div>

        {/* Center: Floating POV Switcher Controls */}
        <nav
          aria-label="Pengalih Sudut Pandang (POV)"
          className="flex items-center bg-[#1e293b] p-1 rounded-xl border border-[#334155]"
        >
          <button
            type="button"
            onClick={() => setPovMode('customer')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              povMode === 'customer'
                ? 'bg-[#1d4ed8] text-white shadow-xs'
                : 'text-[#cbd5e1] hover:text-white hover:bg-[#334155]/60'
            }`}
          >
            <DeviceMobile size={16} weight="bold" />
            <span>Customer Mobile</span>
          </button>

          <button
            type="button"
            onClick={() => setPovMode('staff')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              povMode === 'staff'
                ? 'bg-[#1d4ed8] text-white shadow-xs'
                : 'text-[#cbd5e1] hover:text-white hover:bg-[#334155]/60'
            }`}
          >
            <Desktop size={16} weight="bold" />
            <span>Staff Desktop</span>
          </button>

          <button
            type="button"
            onClick={() => setPovMode('split')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              povMode === 'split'
                ? 'bg-[#d97706] text-white shadow-xs'
                : 'text-[#fde68a] hover:text-white hover:bg-[#334155]/60'
            }`}
          >
            <Columns size={16} weight="bold" />
            <span className="hidden md:inline">Split-Screen 2 POV</span>
            <span className="md:hidden">2 POV</span>
          </button>
        </nav>

        {/* Right: Multi-Tab Sync Helper & Demo Reset */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openOppositeTab}
            title="Buka POV lawan di tab baru untuk uji sinkronisasi localStorage lintas tab"
            className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1e293b] hover:bg-[#334155] text-[#cbd5e1] hover:text-white border border-[#334155] text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowSquareOut size={15} weight="bold" />
            <span>Tab Baru ({povMode === 'staff' ? 'Customer' : 'Staff'})</span>
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            title="Kembalikan data antrean dan pesanan ke kondisi awal (Initial Seed Data)"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#1e293b] hover:bg-[#dc2626] text-[#cbd5e1] hover:text-white border border-[#334155] hover:border-[#dc2626] text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowCounterClockwise size={15} weight="bold" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
