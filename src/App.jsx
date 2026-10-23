import React from 'react';
import {
  DeviceMobile,
  Desktop,
  Broadcast,
  WifiHigh,
  BatteryFull
} from '@phosphor-icons/react';
import { LadjuProvider, useLadju } from './context/LadjuContext';
import TopPovBar from './components/TopPovBar';
import CustomerView from './components/CustomerView';
import StaffView from './components/StaffView';

function MainStage() {
  const { povMode, selectedTicket, lastSyncEvent } = useLadju();

  if (povMode === 'customer') {
    return (
      <main className="min-h-[calc(100dvh-3.5rem)] bg-[#e2e8f0]/60 flex flex-col items-center justify-start">
        <CustomerView isEmbeddedStage={false} />
      </main>
    );
  }

  if (povMode === 'staff') {
    return (
      <main className="min-h-[calc(100dvh-3.5rem)] bg-[#f8fafc]">
        <StaffView isEmbeddedStage={false} />
      </main>
    );
  }

  // Asymmetric Keynote Stage Split-Screen (2 POV Simultaneous Demo Mode)
  return (
    <main className="min-h-[calc(100dvh-3.5rem)] bg-[#1e293b] p-3 sm:p-5">
      <div className="max-w-[1640px] mx-auto flex flex-col lg:flex-row items-stretch gap-5 lg:h-[calc(100dvh-6rem)]">
        {/* LEFT STAGE: Fixed 415px Customer Mobile Phone Mockup */}
        <section
          aria-label="POV 1: Layar Smartphone Pelanggan"
          className="w-full lg:w-[420px] shrink-0 flex flex-col items-center"
        >
          {/* Stage Label Above Phone */}
          <div className="w-full max-w-[420px] mb-2.5 px-3 py-1.5 rounded-xl bg-[#0f172a] border border-[#334155] text-white flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5 text-[#93c5fd]">
              <DeviceMobile size={16} weight="bold" />
              <span>POV 1: HP Pelanggan ({selectedTicket?.customerName})</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[#34d399] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              Sync Aktif
            </span>
          </div>

          {/* Physical Phone Mockup Frame */}
          <div className="w-full max-w-[420px] flex-1 bg-[#0f172a] rounded-[40px] p-2.5 border-2 border-[#475569] shadow-[0_24px_48px_-12px_rgba(2,6,23,0.55)] flex flex-col overflow-hidden max-h-[820px] lg:max-h-full">
            {/* Phone Status Bar + Dynamic Speaker Notch */}
            <div className="bg-[#0f172a] text-white px-5 pt-1.5 pb-2 flex items-center justify-between text-xs font-mono-tabular font-bold select-none shrink-0">
              <span>10:25</span>
              <div className="w-24 h-4 rounded-full bg-[#1e293b] border border-[#334155]" />
              <div className="flex items-center gap-1.5">
                <WifiHigh size={14} weight="bold" />
                <BatteryFull size={16} weight="fill" className="text-[#34d399]" />
              </div>
            </div>

            {/* Scrollable Mobile Viewport Inside Phone Frame */}
            <div className="flex-1 bg-[#f8fafc] rounded-[30px] overflow-y-auto stage-scroll">
              <CustomerView isEmbeddedStage={true} />
            </div>

            {/* Bottom Home Indicator Bar */}
            <div className="pt-2 pb-1 bg-[#0f172a] flex justify-center shrink-0">
              <div className="w-32 h-1 rounded-full bg-[#64748b]" />
            </div>
          </div>
        </section>

        {/* RIGHT STAGE: Flexible Wide Staff Desktop Command Center */}
        <section
          aria-label="POV 2: Layar Monitor Dashboard Karyawan"
          className="flex-1 min-w-0 flex flex-col"
        >
          {/* Stage Label Above Monitor */}
          <div className="w-full mb-2.5 px-4 py-1.5 rounded-xl bg-[#0f172a] border border-[#334155] text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="flex items-center gap-1.5 text-[#fde68a]">
              <Desktop size={16} weight="bold" />
              <span>POV 2: Monitor Kasir, Mekanik &amp; Staf Dapoerku (Desktop Dashboard)</span>
            </span>
            <span className="text-[#cbd5e1] flex items-center gap-1.5 font-medium truncate">
              <Broadcast size={15} weight="bold" className="text-[#f59e0b]" />
              <span>{lastSyncEvent.label}</span>
            </span>
          </div>

          {/* Monitor Screen Surface */}
          <div className="flex-1 bg-[#f8fafc] rounded-3xl border-2 border-[#475569] shadow-[0_24px_48px_-12px_rgba(2,6,23,0.45)] overflow-y-auto stage-scroll">
            <StaffView isEmbeddedStage={true} />
          </div>
        </section>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <LadjuProvider>
      <div className="min-h-[100dvh] flex flex-col bg-[#f8fafc]">
        <TopPovBar />
        <MainStage />
      </div>
    </LadjuProvider>
  );
}
