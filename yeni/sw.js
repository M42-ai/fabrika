// Panelin sayfası telefonda saklanır, internet yokken de açılır. Kayıtlar (Supabase) buradan geçmez.
// SURUM ve DOSYALAR yayinla.py tarafından yazılır.
const SURUM = '11aee02d', DOSYALAR = ["./", "stil.css?s=11aee02d", "cekirdek.js?s=11aee02d", "veri.js?s=11aee02d", "ekran.js?s=11aee02d", "baglanti.js?s=11aee02d", "supabase.js", "manifest.webmanifest", "ikon-192.png", "ikon-512.png"], AD = 'panel-' + SURUM, YAZI = 'panel-yazi';
const yukle = () => caches.open(AD).then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' }))));
// Aynı adresteki eski panel bütün saklananları silebilir; silindiyse sonraki açılışta yeniden doldurulur
const doldur = () => caches.open(AD).then(c => c.match('./')).then(x => x || yukle()).catch(() => {});
self.addEventListener('install', e => e.waitUntil(yukle().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('panel-') && k !== AD && k !== YAZI).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(caches.open(YAZI).then(async c => (await c.match(r)) || fetch(r).then(y => { if (y.ok || y.type === 'opaque') c.put(r, y.clone()); return y; }))); return; }
  if (u.origin !== location.origin) return;
  // Sayfa önce internetten (yeni sürüm hemen gelsin); 4 saniyede gelmezse saklanan
  if (r.mode === 'navigate') { e.respondWith((async () => { const s = () => caches.open(AD).then(c => c.match('./')); try { const y = await Promise.race([fetch(r), new Promise((_, x) => setTimeout(x, 4000))]); e.waitUntil(doldur()); return y; } catch (_) { return (await s()) || fetch(r); } })()); return; }
  e.respondWith(caches.open(AD).then(async c => (await c.match(r)) || fetch(r)));
});
