import React, { useEffect } from 'react';
import { LadjuProvider, useLadju } from './context/LadjuContext';
import { AuthProvider } from './context/AuthContext';
import CustomerView from './components/CustomerView';
import StaffView from './components/StaffView';

function MainStage() {
  const { povMode, setPovMode } = useLadju();

  // Listen to browser popstate (back / forward buttons) for subfolder navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/mitra') || path.startsWith('/staff')) {
        setPovMode('staff');
      } else {
        setPovMode('customer');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setPovMode]);

  // Route: /mitra or /staff -> Full Desktop Staff / Mitra Workspace
  if (povMode === 'staff') {
    return (
      <main className="min-h-screen bg-[#f8fafc]">
        <StaffView isEmbeddedStage={false} />
      </main>
    );
  }

  // Default Route: / -> Mobile Responsive First Customer View
  return (
    <main className="min-h-screen bg-[#e2e8f0]/60 flex flex-col items-center justify-start">
      <CustomerView isEmbeddedStage={false} />
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LadjuProvider>
        <div className="min-h-screen flex flex-col bg-[#f8fafc]">
          <MainStage />
        </div>
      </LadjuProvider>
    </AuthProvider>
  );
}
