import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outputDir = path.resolve(rootDir, 'renders');

const chromePaths = [
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];

const executablePath = chromePaths.find((p) => fs.existsSync(p));

if (!executablePath) {
  console.error('Error: No supported Chromium/Edge executable found on this system.');
  process.exit(1);
}

const targets = [
  // 1. Dual-POV Keynote Split-Screen
  {
    category: '01-split-screen',
    filename: 'split-screen-keynote.png',
    url: '/?pov=split',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Keynote Dual-POV Stage (HP Pelanggan + Monitor Staf)'
  },

  // 2. Customer Mobile Screens (Super Retina HD 430x932 @ 3x = 1290x2796 px)
  {
    category: '02-customer-mobile',
    filename: '01-customer-beranda-kawasan.png',
    url: '/?pov=customer&section=HOME&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Beranda Portal Kawasan (Pak Anton TRK-104)'
  },
  {
    category: '02-customer-mobile',
    filename: '02-customer-bengkel-motor.png',
    url: '/?pov=customer&section=WORKSHOP&ticket=SRV-209',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Fasilitas Bengkel Motor & Stepper Servis'
  },
  {
    category: '02-customer-mobile',
    filename: '03-customer-logistik-bongkarmuat.png',
    url: '/?pov=customer&section=LOGISTICS&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Dermaga Logistik & Cek Surat Jalan DO'
  },
  {
    category: '02-customer-mobile',
    filename: '04-customer-dapoerku-jus.png',
    url: '/?pov=customer&section=CULINARY&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Katalog Kuliner Dapoerku & Jus Segar'
  },
  {
    category: '02-customer-mobile',
    filename: '05-customer-toko-ritel.png',
    url: '/?pov=customer&section=DISTRICT&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Katalog Ritel Kawasan (Material, Telur, Air, Alat)'
  },
  {
    category: '02-customer-mobile',
    filename: '06-customer-pesanan-keranjang.png',
    url: '/?pov=customer&section=ORDERS&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Live Tracker Pesanan & Keranjang Belanja'
  },
  {
    category: '02-customer-mobile',
    filename: '07-customer-persona-mbak-sari.png',
    url: '/?pov=customer&section=HOME&ticket=SRV-209',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: false,
    description: 'Customer Mobile: Beranda Persona 2 (Mbak Sari SRV-209 Vario)'
  },

  // 3. Staff Desktop Views (4K UHD 1920x1080 @ 2x = 3840x2160 px)
  {
    category: '03-staff-desktop',
    filename: '01-staff-logistik-bongkarmuat.png',
    url: '/?pov=staff&role=LOGISTICS&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Desktop: Meja Kerja Toko Bahan Bangunan & Logistik'
  },
  {
    category: '03-staff-desktop',
    filename: '02-staff-bengkel-motor.png',
    url: '/?pov=staff&role=WORKSHOP&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Desktop: Meja Kerja Mekanik Bengkel Motor'
  },
  {
    category: '03-staff-desktop',
    filename: '03-staff-dapoerku-jus.png',
    url: '/?pov=staff&role=DAPOERKU&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Desktop: Meja Kerja Dapur Dapoerku & Toko Jus Buah'
  },
  {
    category: '03-staff-desktop',
    filename: '04-staff-toko-ritel.png',
    url: '/?pov=staff&role=DISTRICT&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Desktop: Meja Kerja Toko Ritel & Material Bangunan'
  },
  {
    category: '03-staff-desktop',
    filename: '05-staff-manajer-kawasan-overview.png',
    url: '/?pov=staff&role=ALL&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Desktop: Manajer Kawasan - Metrik Sinergi Ekonomi'
  },

  // 4. Staff Modals / Interactive Forms
  {
    category: '04-staff-forms',
    filename: '01-staff-form-input-do-logistik.png',
    url: '/?pov=staff&role=LOGISTICS&form=logistics&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Form: Input Surat Jalan (DO) Bongkar Muat Truk'
  },
  {
    category: '04-staff-forms',
    filename: '02-staff-form-input-work-order-bengkel.png',
    url: '/?pov=staff&role=WORKSHOP&form=workshop&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Form: Input Work Order Servis Motor Bengkel'
  },
  {
    category: '04-staff-forms',
    filename: '03-staff-form-tambah-menu-dapoerku.png',
    url: '/?pov=staff&role=DAPOERKU&form=culinary&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Form: Tambah Menu Kuliner Dapoerku & Jus'
  },
  {
    category: '04-staff-forms',
    filename: '04-staff-form-tambah-produk-ritel.png',
    url: '/?pov=staff&role=DISTRICT&form=district&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: false,
    description: 'Staff Form: Tambah Produk Toko Ritel Kawasan'
  },

  // 5. Full-Height Captures (Top-to-Bottom Ultra HD)
  {
    category: '05-fullpage',
    filename: 'fullpage-customer-beranda.png',
    url: '/?pov=customer&section=HOME&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: true,
    description: 'Full Page HD: Customer Mobile Beranda Kawasan (Lengkap)'
  },
  {
    category: '05-fullpage',
    filename: 'fullpage-customer-dapoerku.png',
    url: '/?pov=customer&section=CULINARY&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: true,
    description: 'Full Page HD: Customer Mobile Katalog Dapoerku (Lengkap)'
  },
  {
    category: '05-fullpage',
    filename: 'fullpage-customer-toko-ritel.png',
    url: '/?pov=customer&section=DISTRICT&ticket=TRK-104',
    viewport: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    fullPage: true,
    description: 'Full Page HD: Customer Mobile Katalog Ritel (Lengkap)'
  },
  {
    category: '05-fullpage',
    filename: 'fullpage-staff-manajer-all.png',
    url: '/?pov=staff&role=ALL&autoAlign=false',
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    fullPage: true,
    description: 'Full Page HD: Staff Desktop Manajer Kawasan Overview (Lengkap)'
  }
];

async function main() {
  console.log('🚀 Starting Vite local server...');
  const server = await createServer({
    server: {
      port: 5188,
      strictPort: true
    },
    logLevel: 'error'
  });
  await server.listen();
  const serverUrl = 'http://localhost:5188';
  console.log(`✅ Vite server listening at ${serverUrl}`);

  console.log(`🌐 Launching Chromium via puppeteer-core (${executablePath})...`);
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--font-render-hinting=max',
      '--force-device-scale-factor=1'
    ]
  });

  const page = await browser.newPage();

  // Create category directories
  for (const t of targets) {
    const dir = path.join(outputDir, t.category);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  console.log(`📸 Capturing ${targets.length} HD screens...`);
  const results = [];

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const outPath = path.join(outputDir, t.category, t.filename);
    const targetUrl = `${serverUrl}${t.url}`;

    console.log(`[${i + 1}/${targets.length}] Rendering: ${t.category}/${t.filename}`);

    await page.setViewport(t.viewport);
    await page.goto(targetUrl, { waitUntil: ['load', 'networkidle0'], timeout: 30000 });

    // Wait for fonts & rendering
    await page.evaluate(async () => {
      if (document.fonts) {
        await document.fonts.ready;
      }
    });
    // Brief sleep to allow transitions/DOM to settle
    await new Promise((res) => setTimeout(res, 500));

    await page.screenshot({
      path: outPath,
      fullPage: t.fullPage,
      type: 'png'
    });

    const stats = fs.statSync(outPath);
    results.push({
      category: t.category,
      filename: t.filename,
      fullPath: outPath,
      sizeKB: Math.round(stats.size / 1024),
      description: t.description,
      viewport: `${t.viewport.width}x${t.viewport.height} @ ${t.viewport.deviceScaleFactor}x`
    });

    console.log(`   -> Saved ${t.filename} (${Math.round(stats.size / 1024)} KB)`);
  }

  await browser.close();
  await server.close();

  console.log('\n🎉 ALL HD SCREENSHOTS RENDERED SUCCESSFULLY!');
  console.log(`📁 Target folder: ${outputDir}`);
  console.table(
    results.map((r) => ({
      File: `${r.category}/${r.filename}`,
      Resolution: r.viewport,
      Size: `${r.sizeKB} KB`,
      Label: r.description
    }))
  );
}

main().catch((err) => {
  console.error('Fatal error during HD rendering:', err);
  process.exit(1);
});
