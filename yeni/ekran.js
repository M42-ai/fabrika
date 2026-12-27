{
const { S, bugun } = V, TUR = C.TUR;
// ---- Yazı yardımcıları: kullanıcıdan gelen her şey kaçışlanır ----
class Ham { constructor(s) { this.s = s; } }
const kac = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const coz = x => (x == null || x === false || x === true ? '' : x instanceof Ham ? x.s : Array.isArray(x) ? x.map(coz).join('') : kac(x));
const h = (p, ...d) => new Ham(p.reduce((a, x, i) => a + x + (i < d.length ? coz(d[i]) : ''), ''));
const sayi = (x, n = 2) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: n });
const kg = x => (x == null ? '?' : sayi(x) + ' kg');
const tl = (x, n = 0) => (x == null ? 'fiyat yok' : Number(x).toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n }) + ' ₺');
const tlk = x => (x == null ? 'fiyat yok' : tl(x, Math.abs(x % 1) > .004 ? 2 : 0));
const dt = g => { const [y, m, d] = g.split('-').map(Number); return new Date(y, m - 1, d); };
const tarih = g => dt(g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
const tarihUzun = g => dt(g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
const once = g => { const n = C.gunFark(g, bugun()); return n === 0 ? 'bugün' : n === 1 ? 'dün' : n === -1 ? 'yarın' : n > 0 ? n + ' gün önce' : tarih(g); };
const BAS = x => x[0].toLocaleUpperCase('tr-TR') + x.slice(1);
// ---- Simgeler: Lucide (ISC lisansı); döner çizimi bizim ----
const IK = {
  doner: '<path d="M12 2v3M12 20v2"/><rect x="5" y="5" width="14" height="4" rx="2"/><rect x="5.5" y="9" width="13" height="4" rx="2"/><rect x="7" y="13" width="10" height="4" rx="2"/><rect x="8.5" y="17" width="7" height="3" rx="1.5"/>',
  tavuk: '<path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"/><path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"/>',
  bicak: '<path d="M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3"/><path d="m18.5 6 1.754 3.5a6.48 6.48 0 0 1-1.854 8.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/><circle cx="12.5" cy="8.5" r="2.5"/>',
  sos: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05"/><path d="M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
  siparis: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  tarti: '<path d="M12 3v18"/><path d="m19 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1"/><path d="m5 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M7 21h10"/>',
  sofor: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  para: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  aksam: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  musteri: '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
  grafik: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  ucret: '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/>',
  sayim: '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
  oran: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  kisi: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  ekle: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  ileri: '<path d="m9 18 6-6-6-6"/>',
  geri: '<path d="m15 18-6-6 6-6"/>',
  uyari: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',
  tamam: '<path d="M20 6 9 17l-5-5"/>',
  cuzdan: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  resim: '<path d="M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"/><path d="m14 19 3 3v-5.5"/><path d="m17 22 3-3"/><circle cx="9" cy="9" r="2"/>',
  gonder: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/><path d="M20.7 3.3 9.34 14.66"/>',
  sok: '<path d="m10 20-1.25-2.5L6 18"/><path d="M10 4 8.75 6.5 6 6"/><path d="m14 20 1.25-2.5L18 18"/><path d="m14 4 1.25 2.5L18 6"/><path d="m17 21-3-6h-4"/><path d="m17 3-3 6 1.5 3"/><path d="M2 12h6.5L10 9"/><path d="m20 10-1.5 2 1.5 2"/><path d="M22 12h-6.5L14 15"/><path d="m4 10 1.5 2L4 14"/><path d="m7 21 3-6-1.5-3"/><path d="m7 3 3 6h4"/>',
  saat: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  depo: '<path d="M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11"/><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z"/><path d="M6 13h12"/><path d="M6 17h12"/>'
};
const ik = ad => new Ham(`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[ad]}</svg>`);
const donerCiz = () => { // şişte üst üste dizilmiş yaprak et; ışık soldan gelir
  const n = 13, y0 = 46, h = 15.4, g = i => 74 - Math.max(0, i - 2) * 3.7 - (i < 2 ? (2 - i) * 6 : 0), r = ['#d9793a', '#b9531f', '#e6974c', '#c4602a', '#a8471b', '#dd8440'];
  let sag = '', sol = ''; for (let i = 0; i < n; i++) { const x = g(i), t = i % 3 === 1 ? 5 : i % 3 ? 2 : 3.5; sag += `Q${100 + x + t} ${y0 + (i + .5) * h} ${100 + g(i + 1) - 1} ${y0 + (i + 1) * h}`; sol = `Q${100 - x - t} ${y0 + (i + .5) * h} ${100 - g(i) + 1} ${y0 + i * h}` + sol; }
  const f = `M${101 - g(0)} ${y0}Q100 ${y0 - 14} ${99 + g(0)} ${y0}${sag}Q100 ${y0 + n * h + 12} ${101 - g(n)} ${y0 + n * h}${sol}z`;
  return new Ham(`<svg class="don-ciz" viewBox="0 0 200 270" aria-hidden="true"><defs><linearGradient id="dg"><stop offset=".1" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#3a0d00" stop-opacity="0"/><stop offset=".92" stop-color="#3a0d00" stop-opacity=".42"/></linearGradient><clipPath id="dc"><path d="${f}"/></clipPath></defs><rect x="95" y="2" width="10" height="262" rx="5" fill="#f6e6d8"/><ellipse cx="100" cy="258" rx="62" ry="9" fill="#f6e6d8"/><path d="${f}" fill="#c4602a"/><g clip-path="url(#dc)">${Array.from({ length: n + 1 }, (_, i) => `<path d="M10 ${y0 + i * h - 5}Q${70 + i * 23 % 60} ${y0 + i * h + 11} 190 ${y0 + i * h - 6 + i % 3 * 2}v24H10z" fill="${r[i % 6]}"/>`).join('')}<path d="M58 92q12 5 22 3M112 122q14 1 24-5M64 158q10 5 20 4M108 186q10 0 18-4M92 70q12 3 22 0" fill="none" stroke="#7a2c0c" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/><rect width="200" height="270" fill="url(#dg)"/></g><path d="M66 40c0-19 15-28 34-28s34 9 34 28c-10 7-58 7-68 0z" fill="#d8402b"/><path d="M78 27c4-5 9-7 15-7" fill="none" stroke="#ffb3a0" stroke-width="5" stroke-linecap="round"/><path d="M100 13c-7-5-14-5-19-1M100 13c7-5 14-5 19-1M100 14V3" fill="none" stroke="#5f8a3a" stroke-width="6" stroke-linecap="round"/></svg>`);
};
const golgeli = (id, sekil, ic) => new Ham(`<svg class="don-ciz" viewBox="0 0 200 270" aria-hidden="true"><defs><linearGradient id="${id}g"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#1c0a00" stop-opacity="0"/><stop offset="1" stop-color="#1c0a00" stop-opacity="${id === 's' ? .13 : .3}"/></linearGradient><clipPath id="${id}c">${sekil}</clipPath></defs>${ic}<g clip-path="url(#${id}c)"><rect width="200" height="270" fill="url(#${id}g)"/></g></svg>`);
const CIZ = {
  t: () => new Ham(`<svg class="don-ciz" viewBox="0 0 200 270" aria-hidden="true"><defs><linearGradient id="tg"><stop offset="0" stop-color="#e8954a"/><stop offset=".5" stop-color="#c9672a"/><stop offset="1" stop-color="#8f3f14"/></linearGradient></defs><g transform="rotate(24 100 135) translate(8 6)"><path d="M76 196h22v30a17 17 0 1 1-11 24 17 17 0 1 1-11-24z" fill="#fff8ec"/><path d="M70 14c46-14 92 12 100 58 7 42-18 76-44 98-12 10-20 22-28 36H74c-2-18-8-30-18-44C32 128 14 32 70 14z" fill="url(#tg)"/><path d="M52 78c0-22 12-38 30-42" fill="none" stroke="#ffc98f" stroke-width="10" stroke-linecap="round"/><path d="m92 98 44-26M96 128l44-26M94 158l30-18" stroke="#6f2c0b" stroke-opacity=".55" stroke-width="8" stroke-linecap="round"/></g></svg>`),
  s: () => golgeli('s', '<rect x="18" y="26" width="164" height="226" rx="18"/>', `<rect x="18" y="26" width="164" height="226" rx="18" fill="#c98a4b"/><rect x="32" y="46" width="136" height="192" rx="8" fill="#fff8ec"/><rect x="66" y="12" width="68" height="36" rx="12" fill="#f7bf3a"/>${[78, 118, 158, 198].map((y, i) => `<rect x="46" y="${y - 12}" width="24" height="24" rx="7" fill="${i < 3 ? '#1d7a55' : '#e3d3c1'}"/>${i < 3 ? `<path d="m51 ${y} 5 6 9-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}<rect x="82" y="${y - 6}" width="${[68, 54, 62, 44][i]}" height="12" rx="6" fill="#d9c4ae"/>`).join('')}`),
  d: () => donerCiz(),
  a: () => golgeli('a', [0, 1, 2, 3, 4, 5].map(i => `<rect x="${[30, 24, 34, 26, 32, 28][i]}" y="${86 + i * 32}" width="142" height="34" rx="15"/>`).join(''), `<circle cx="104" cy="46" r="44" fill="#f7bf3a"/><circle cx="104" cy="46" r="34" fill="#ffd976"/><path d="M97 24v42c16 1 25-8 25-22M86 46l28-12M86 58l28-12" fill="none" stroke="#a5661a" stroke-width="7" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${[30, 24, 34, 26, 32, 28][i]}" y="${86 + i * 32}" width="142" height="34" rx="15" fill="${i % 2 ? '#ffd15a' : '#e9a92a'}"/>`).join('')}`)
};
const kodu = k => h`<i class="kod">${k}</i>`;
const app = document.getElementById('app'), notK = document.getElementById('not');
let rol = null, F = {}, G = bugun(), R = { ad: '', p: '' }, mesgul = false, kirli = false, U = null, yukleniyor = true;
let notZ; const soyle = (m, hata) => { notK.textContent = m; notK.className = 'not' + (hata ? ' hata' : ''); notK.hidden = false; clearTimeout(notZ); notZ = setTimeout(() => { notK.hidden = true; }, hata ? 5000 : 2600); };
const dur = m => { throw Object.assign(new Error(m), { bizden: true }); };
const oku = (k, tip, ad, bos) => { const x = C.sayiOku(F[k], tip); if (x === null) { if (bos) return null; dur(ad + ' yazılmadı.'); } if (Number.isNaN(x)) dur(ad + ' yanlış yazılmış.'); return x; };
const kisiler = tip => C.hepsi(S.kisi).filter(k => k.tip === tip && k.aktif).map(k => k.ad).sort((a, b) => a.localeCompare(b, 'tr'));
const kodlar = (d = true) => C.hepsi(S.musteri).filter(m => m.aktif !== false && (!d || m.id[0] === 'B')).map(m => m.id).sort(C.kodSira);
const adi = k => (S.musteri[k] ? S.musteri[k].ad : '');
const ayar = () => C.ayarAt(S, bugun());

// ---- Parçalar ----
const sayfa = (renk, ad, ic, geri = '#isler') => { // ilk büyük sayı varsa renkli başlığa taşınır
  const t = coz(ic), m = t.match(/^\s*<div class="toplam">[\s\S]*?<\/div>(\s*<p class="alt">[\s\S]*?<\/p>)?/);
  return h`<header class="bas ${renk}"><div><div class="ser"><a class="geri" href="${geri}">${ik('geri')}Geri</a><h1 tabindex="-1">${ad}</h1></div>${m && new Ham(m[0])}${CIZ[renk] && h`<span class="iz ${m ? '' : 'kisa'}">${CIZ[renk]()}</span>`}</div></header><main>${new Ham(m ? t.slice(m[0].length) : t)}</main>`;
};
const btn = (i, ad, sinif = '', v = '') => h`<button type="button" class="btn ${sinif}" id="b-${i}-${v}" data-i="${i}" data-v="${v}">${ad}</button>`;
const alan = (k, ad, tip, birim, ipucu) => h`<div><label for="f-${k}">${ad}</label><div class="alan"><input id="f-${k}" data-f="${k}" inputmode="${tip === 'yazi' ? 'text' : 'decimal'}" autocomplete="off" value="${F[k] ?? ''}">${birim && h`<span>${birim}</span>`}</div>${ipucu && h`<p class="ipucu">${ipucu}</p>`}</div>`;
const sec = (k, ad, l) => h`<fieldset><legend>${ad}</legend><div class="sec ${(u => (u < 4 ? 'dar' : u > 15 ? 'gen' : ''))(Math.max(0, ...l.map(x => (Array.isArray(x) ? x[1] : x).length)))}">${l.map(x => { const [v, y] = Array.isArray(x) ? x : [x, x], on = Array.isArray(F[k]) ? F[k].includes(v) : F[k] === v; return h`<button type="button" id="s-${k}-${v}" data-i="sec" data-k="${k}" data-v="${v}" aria-pressed="${String(on)}" class="${on ? 'on' : ''}">${y}</button>`; })}</div></fieldset>`;
const gunSec = (ileri = 0) => h`<div class="gun"><button type="button" class="btn ac" id="g-geri" data-i="gun" data-v="-1" aria-label="Önceki gün">${ik('geri')}</button><span>${BAS(once(G))}${Math.abs(C.gunFark(G, bugun())) < 2 && ', ' + tarih(G)}</span><button type="button" class="btn ac" id="g-ileri" data-i="gun" data-v="1" aria-label="Sonraki gün"${C.gunFark(bugun(), G) >= ileri ? new Ham(' disabled') : ''}>${ik('ileri')}</button></div>`;
const kaydet = (i, ad) => h`${btn(i, F.id ? 'Değişikliği kaydet' : ad, 'kaydet yapis')}${F.id && h`<div class="btns" style="margin-top:12px">${btn('vazgec', 'Vazgeç', 'ac')}${btn('sil', F.silOnay ? 'Evet, sil' : 'Bu kaydı sil', F.silOnay ? 'kir' : 'ac')}</div>`}`;
const duz = (t, k) => h`<button type="button" class="btn ac kck" id="d-${k.id}" data-i="duzelt" data-t="${t}" data-v="${k.id}">Düzelt</button>`;
const canli = () => h`<div class="canli" id="canli" aria-live="polite">${CANLI[R.ad] ? CANLI[R.ad]() : ''}</div>`;
const n0 = (k, tip) => { const x = C.sayiOku(F[k], tip); return x > 0 ? x : 0; };
const p = (...x) => h`<p>${x}</p>`;
const bugunku = (t, g = G) => C.hepsi(S[t]).filter(x => x.gun === g);
const teyitsiz = () => !ayar().teyitli && h`<div class="dikkat">Oranlar önceki projeden geldi, henüz doğrulanmadı. <a class="link" href="#oranlar">Oranlara bak</a></div>`;
const donSatir = d => h`<span>${d.gun === bugun() ? 'bugün yapıldı' : C.gunFark(d.gun, bugun()) + ' günlük'}${C.yasRenk(d, bugun(), ayar()) && ', eski'}</span>${d.kg == null && h`<em>tartılmadı</em>`}`;

// ---- Yazarken güncellenen sonuç kutusu ----
const CANLI = {
  girtavuk() { const k = n0('kg'), f = n0('fiyat'), a = C.ayarAt(S, G); return k ? [p('Kilo: ', h`<b>${kg(k)}</b>`), f ? p('Tutar: ', h`<b>${tlk(C.r2(k * f))}</b>`, ', KDV dahil ', h`<b>${tlk(C.r2(k * f * (1 + a.kdv / 100)))}</b>`) : ''] : ''; },
  giret() {
    if (!F.tur || !n0('kg')) return ''; const x = C.partiHesap(S, { gun: G, tur: F.tur, kg: n0('kg'), gogus: n0('gogus'), but: n0('but'), kanat: n0('kanat'), isciler: F.isciler });
    return x.bekle == null ? p('Bu malın çıkış oranı girilmemiş. Oranlar ekranından yaz.') : [p('Çıkması gereken et: ', h`<b>${kg(x.bekle)}</b>`), x.et ? p('Çıkan: ', h`<b>${kg(x.et)}</b>`, x.fark >= 0 ? ', fazla ' : ', eksik ', h`<b>${kg(Math.abs(x.fark))}</b>`) : '', x.olmaz && p(h`<b>Çıkan et girenden fazla. Kiloları kontrol et.</b>`)];
  },
  girsos() { const k = n0('cig'); if (!k || !F.et) return ''; const m = C.marineHesap(S, { gun: G, et: F.et, cig: k, cikan: n0('cikan') || null }); return [p('Soslu olması gereken: ', h`<b>${kg(m.bekle)}</b>`), m.fark != null && p(m.fark >= 0 ? 'Fazla ' : 'Eksik ', h`<b>${kg(Math.abs(m.fark))}</b>`), p('Katılacak: ', m.malzeme.map(x => x.ad + ' ' + kg(x.kg)).join(', '))]; },
  girsiparis() { const k = n0('kg', 'kg'), m = S.musteri[F.kod]; if (!k || !m) return ''; if (!C.oranTamam(m)) return p(F.kod + ' için göğüs, but, deri oranı girilmemiş.'); const x = C.pay(k, m); return p('Göğüs ', h`<b>${kg(x.gogus)}</b>`, ', but ', h`<b>${kg(x.but)}</b>`, ', deri ', h`<b>${kg(x.deri)}</b>`); },
  girpara() { const t = n0('tutar', 'para'); if (!F.kod) return ''; const b = C.hesap(S, F.kod).borc, eski = F.id && S.hareket[F.id] && S.hareket[F.id].kod === F.kod ? S.hareket[F.id] : null, once2 = C.r2(b + (eski ? (eski.tip === 'odeme' ? 1 : -1) * eski.tutar : 0)), yeni = C.r2(once2 + (F.tip === 'odeme' ? -t : t)); return [p('Şu anki borcu: ', h`<b>${tlk(once2)}</b>`), t ? p('Kayıttan sonra: ', h`<b>${tlk(yeni)}</b>`, yeni < 0 ? ' (biz ona borçluyuz)' : '') : '']; },
  musteri() { const x = ['gogus', 'but', 'deri'].map(k => C.sayiOku(F[k])), t = C.r2(C.topla(x, y => y)); return t ? p('Oranların toplamı: ', h`<b>%${sayi(t)}</b>`, t === 100 ? '. Tamam.' : '. 100 olmalı.') : ''; },
  gunsonu() { const x = C.gunSonu(S, G); return ['gogus', 'but', 'deri'].map(k => { const y = C.sayiOku(F[k]); if (!(y >= 0) || y === null) return ''; const f = C.r2(y - x.olmali[k]); return p(BAS(C.ET[k]) + ': ', h`<b>${Math.abs(f) < .05 ? 'tam' : kg(Math.abs(f)) + (f < 0 ? ' eksik' : ' fazla')}</b>`); }); }
};

// ---- Sahip ekranları ----
const uyariKart = u => {
  const id = u.id, gor = btn('gordum', 'Gördüm', '', id);
  if (u.tip === 'prim') { const t = F['pt-' + id] ?? u.h.oneri; return h`<section class="is"><h2><i class="yuv">${ik('ucret')}</i>${u.p.isciler.join(' ve ')} ${kg(u.h.fark)} fazla et çıkardı</h2><p>${once(u.p.gun) !== 'bugün' && BAS(once(u.p.gun)) + '. '}Bu etin değeri ${tl(u.h.deger)}. Yüzde ${sayi(ayar().prim)} prim önerildi${u.p.isciler.length > 1 && ', eşit bölünür'}.</p>${F['pa-' + id] ? h`<div class="ayar"><button type="button" class="btn ac" id="az-${id}" data-i="primaz" data-v="${id}" aria-label="50 lira azalt">−</button><b aria-live="polite">${tl(t)}</b><button type="button" class="btn ac" id="cok-${id}" data-i="primcok" data-v="${id}" aria-label="50 lira artır">+</button></div>` : ''}<div class="btns">${btn('primver', t ? tl(t) + ' prim ver' : 'Prim yok', '', id)}${!F['pa-' + id] && [btn('primayar', 'Tutarı değiştir', 'ac', id), btn('primyok', 'Prim yok', 'sade', id)]}</div></section>`; }
  const SI = { eski: 'saat', sayim: 'sayim', terazi: 'tarti', fiyatsiz: 'para', mfiyat: 'para', ham: 'tavuk', cig: 'sos' }, RE = { eski: 'k', sayim: 'k', terazi: 't', ham: 't', cig: 't', fiyatsiz: 'para', mfiyat: 'para' }, k = (b, m, d) => h`<section class="is"><h2><i class="yuv ${RE[u.tip] || 's'}">${ik(SI[u.tip] || 'siparis')}</i>${b}</h2><p>${m}</p><div class="btns">${d}</div></section>`, git = (a, y, c = '') => h`<a class="btn ${c}" href="#${a}">${y}</a>`;
  if (u.tip === 'eski') return k(`${u.d.kod} döneri ${u.gun} gündür dolapta`, `${kg(C.donerKg(u.d))}. ${ayar().kirmizi} günü geçti, önce bu gitmeli.`, git('dn-' + u.d.id, 'Bu dönere bak'));
  if (u.tip === 'sayim') { const e = u.fark.reduce((a, x) => a + x.kayit - x.sayilan, 0); return k(e > 0 ? `Sayımda ${e} döner eksik çıktı` : e < 0 ? `Sayımda ${-e} döner fazla çıktı` : 'Sayım kayda uymuyor', u.fark.map(x => `${x.kod}: kayıtta ${x.kayit}, sayımda ${x.sayilan}`).join('. ') + '.', [gor, git('doner', 'Dönerlere bak', 'ac')]); }
  if (u.tip === 'terazi') return k(`${BAS(C.ET[u.et])} ${kg(Math.abs(u.fark))} ${u.fark < 0 ? 'eksik' : 'fazla'}`, `${BAS(once(u.gun))}${u.saat ? ' saat ' + u.saat : ''}: hesaba göre ${kg(u.olmali)} kalmalıydı, ${u.kalan ? kg(u.kalan) + ' kaldı' : 'bitti'}.`, [gor, git('gunsonu', 'Gün sonuna bak', 'ac')]);
  if (u.tip === 'fiyatsiz') return k(`${u.mal.length} malın alış fiyatı yok`, u.mal.slice(0, 4).map(m => `${once(m.gun)} ${TUR[m.tur].ad} ${kg(m.kg)}`).join(', ') + '. Fiyat yazılmadan maliyet ve prim hesaplanmaz.', u.mal.slice(0, 4).map(m => h`<button type="button" class="btn ac" id="d-${m.id}" data-i="duzelt" data-t="mal" data-v="${m.id}">${TUR[m.tur].ad} fiyatını yaz</button>`));
  if (u.tip === 'mfiyat') return k(`${u.m.id} müşterisinin fiyatı yok`, 'Teslim edilen döner borcuna yazılamadı.', git('musteri-' + u.m.id, 'Fiyatı yaz'));
  if (u.tip === 'ham') return k(`${TUR[u.tur].ad}: gelenden fazla işlenmiş`, `${kg(u.kg)} için mal girişi yok. Gelen mal eksik yazılmış olabilir.`, git('girtavuk', 'Gelen tavuğu yaz'));
  if (u.tip === 'cig') return k(`${BAS(C.ET[u.et])}: çıkandan fazla soslanmış`, `${kg(u.kg)} için et girişi yok.`, git('giret', 'Çıkan eti yaz'));
  return k(`${u.siparis.length} eski sipariş yapılmadı`, u.siparis.slice(0, 6).map(s => `${s.kod} ${kg(s.kg)}`).join(', ') + '.', git('siparis', 'Siparişe bak'));
};
const chip = (d, i, l, ad) => h`<a class="${C.yasRenk(d, bugun(), ayar())}" href="#dn-${d.id}"><b>${ad && h`<i>${d.kod}</i>`}${kg(C.donerKg(d))}</b>${donSatir(d)}${d.durum === 'liste' && h`<em>${d.hedef} için</em>`}</a>`;
const grupla = (l, f) => [...new Set(l.map(d => d.kod))].sort(C.kodSira).map(k => h`<div class="grup"><strong>${k}</strong><div class="don">${l.filter(d => d.kod === k).map(x => f(x))}</div></div>`);
const sipDurum = s => h`<div class="sat ${s.yapildi ? 'tamam' : ''}">${kodu(s.kod)}<div><strong class="buy">${kg(s.kg)}</strong>${(rol === 'sahip' || s.gun < bugun()) && h`<small>${[rol === 'sahip' && adi(s.kod), s.gun < bugun() && tarih(s.gun) + ' siparişi'].filter(Boolean).join(', ')}</small>`}</div><button type="button" id="y-${s.id}" class="btn kck ${s.yapildi ? 'bitti' : 'cizgi'}" data-i="isaret" data-v="${s.id}" aria-pressed="${String(s.yapildi)}">${s.yapildi ? (F['ge-' + s.id] ? 'Geri al?' : [ik('tamam'), 'Yapıldı']) : [new Ham('<i class="bos"></i>'), 'Bitti']}</button></div>`;
const E = {
  ana() {
    const b = bugun(), m = bugunku('mal', b), sp = bugunku('siparis', b), dl = C.dolap(S, b), n = C.uyarilar(S, b).length;
    const y = sp.filter(x => x.durum === 'yapildi').length, ay = ayar(), eski = dl.filter(d => C.yasRenk(d, b, ay)).length;
    return h`<main class="ana"><div class="ust"><h1 tabindex="-1">${tarihUzun(b)}</h1>${V.deneme() && h`<p class="ornek">Deneme: rakamlar örnektir</p>`}</div>
    <a class="bak ${n ? '' : 'yok'}" id="git-bak" href="#bak"><i>${ik(n ? 'uyari' : 'tamam')}</i><span>${n ? `${n} şeye bakman gerek` : 'Bakman gereken bir şey yok'}</span>${ik('ileri')}</a>
    <nav class="dort"><a class="t" id="git-tavuk" href="#tavuk">${CIZ.t()}<span>Gelen tavuk</span><b>${kg(C.r2(C.topla(m, x => x.kg)))}</b><small>${m.length ? `bugün ${m.length} kez geldi` : 'bugün gelmedi'}</small></a>
    <a class="s" id="git-siparis" href="#siparis">${CIZ.s()}<span>Sipariş</span><b>${y} / ${sp.length}</b><small>${sp.length > 0 && h`<em class="cubuk"><i style="width:${y / sp.length * 100}%"></i></em>`}döner yapıldı</small></a>
    <a class="d" id="git-doner" href="#doner">${donerCiz()}<span>Hazır döner</span><b>${dl.length} tane</b><small>${kg(C.r2(C.topla(dl, C.donerKg)))}${eski > 0 && h`<br>${eski} tanesi eski`}</small></a>
    <a class="a" id="git-alacak" href="#alacak">${CIZ.a()}<span>Alacak</span><b class="uzun">${tl(C.alacak(S).borc)}</b><small>müşterilerin borcu</small></a></nav>
    <aside class="yan"><h2>Bugünün siparişleri</h2>${sp.length ? sp.slice(0, 10).sort((x, y) => (x.durum === 'yapildi') - (y.durum === 'yapildi')).map(x => h`<div class="sat">${kodu(x.kod)}<span>${kg(x.kg)}</span><span class="et ${x.durum === 'yapildi' ? 'ok' : 'bek'}">${x.durum === 'yapildi' ? 'Yapıldı' : 'Bekliyor'}</span></div>`) : h`<p class="alt">Bugün sipariş yok.</p>`}</aside>
    <a class="btn yeni" id="git-isler" href="#isler">${ik('ekle')}Kayıt gir</a></main>`;
  },
  bak() { const l = C.uyarilar(S, bugun()); return sayfa('k', 'Bakman gerekenler', l.length ? l.map(uyariKart) : h`<div class="toplam">Hepsi tamam</div><p class="alt">Bakman gereken bir şey yok.</p>`, '#ana'); },
  tavuk() {
    const b = bugun(), m = bugunku('mal', b), pr = bugunku('parti', b), hs = C.hamStok(S, b), cs = C.cigStok(S, b), bekleyen = Object.keys(hs).filter(k => hs[k] > .05);
    return sayfa('t', 'Gelen tavuk', h`<div class="toplam">${kg(C.r2(C.topla(m, x => x.kg)))}</div><p class="alt">Bugün gelen toplam</p>${m.map(x => h`<div class="sat"><div><strong>${TUR[x.tur].ad}</strong><small>Saat ${x.saat || '?'}, ${x.kimden || 'kimden yazılmadı'}</small></div><b>${kg(x.kg)}</b></div>`)}
    <h2>Kemikten çıkan et</h2>${pr.length ? pr.map(partiSatir) : h`<p class="alt">Bugün kayıt yok.</p>`}
    <h2>Elde kalan</h2>${bekleyen.map(k => h`<div class="sat"><div><strong>${TUR[k].ad}</strong><small>işlenmeyi bekliyor</small></div><b>${kg(hs[k])}</b></div>`)}${['gogus', 'but'].map(k => h`<div class="sat"><div><strong>Kemiksiz ${C.ET[k]}</strong><small>soslanmayı bekliyor</small></div><b>${kg(cs[k])}</b></div>`)}`, '#ana');
  },
  siparis() {
    const l = C.depocuListe(S, bugun()), y = l.filter(x => x.yapildi), n = l.filter(x => !x.yapildi);
    return sayfa('s', 'Sipariş', l.length ? h`<div class="toplam">${y.length} yapıldı, ${n.length} kaldı</div><p class="alt"><em class="cubuk"><i style="width:${y.length / l.length * 100}%"></i></em></p>${n.length > 0 && h`<h2>Yapılmayanlar</h2>${n.map(sipDurum)}`}${y.length > 0 && h`<h2>Yapılanlar</h2>${y.map(sipDurum)}`}` : h`<div class="toplam">Sipariş yok</div>`, '#ana');
  },
  doner() {
    const b = bugun(), l = C.dolap(S, b), s = C.soktakiler(S, b), a = ayar(), esk = l.filter(d => C.yasRenk(d, b, a)).sort((x, y) => (x.gun < y.gun ? -1 : 1)), ar = C.hepsi(S.doner).filter(d => d.durum === 'arac');
    return sayfa('d', 'Hazır döner', h`<div class="toplam">${l.length} tane, ${kg(C.r2(C.topla(l, C.donerKg)))}</div><p class="alt">Dolapta${esk.length > 0 && `, ${esk.length} tanesi eski`}</p>${esk.length > 0 && h`<h2>Önce bunlar gitmeli</h2><div class="don tek">${esk.map(d => chip(d, 0, 0, 1))}</div><h2>Yeni dönerler</h2>`}${grupla(l.filter(d => !esk.includes(d)), chip)}
    ${s.length > 0 && h`<h2>Şokta, yarın hazır: ${s.length} tane</h2>${grupla(s, chip)}`}${ar.length > 0 && h`<h2>Şoförde: ${ar.length} tane</h2>${grupla(ar, d => h`<a href="#dn-${d.id}"><b>${kg(C.donerKg(d))}</b><span>${d.hedef} için</span></a>`)}`}`, '#ana');
  },
  dn(id) {
    const d = S.doner[id]; if (!d) return sayfa('d', 'Döner', h`<div class="toplam">Bu döner silinmiş</div>`, '#doner');
    const ad = { stok: C.sokta(d, bugun()) ? 'Şokta' : 'Dolapta', liste: d.hedef + ' için şoför listesinde', arac: 'Şoförde, ' + d.hedef + ' için', teslim: d.hedef + ' müşterisine verildi', cikarildi: 'Stoktan çıkarıldı' }[d.durum];
    return sayfa('d', d.kod + ' döneri', h`<div class="toplam">${kg(C.donerKg(d))}</div><p class="alt">${ad}. ${BAS(tarih(d.gun))} yapıldı${d.kg == null ? ', henüz tartılmadı' : d.kg !== d.hedefKg ? ', istenen ' + kg(d.hedefKg) : ''}.${d.sebep && ' Sebep: ' + d.sebep + '.'}</p>
    ${d.durum === 'stok' || d.durum === 'liste' ? h`${alan('kg', 'Etiketteki kilo', 'kg', 'kg')}${btn('tart', 'Kiloyu kaydet', 'kaydet', id)}${d.durum === 'liste' && btn('listeden', 'Şoför listesinden çıkar', 'ac kaydet', id)}<h2>Stoktan çıkar</h2>${sec('sebep', 'Neden?', ['Bozuldu', 'Eritildi', 'Kayıp', 'Yanlış kayıt'])}${F.sebep && btn('cikar', 'Evet, stoktan çıkar', 'kir kaydet', id)}` : ''}
    ${d.durum === 'teslim' ? h`<div class="sat"><div><strong>Tutar</strong></div><b>${tlk(C.donerTutar(S, d))}</b></div>${d.teslimGun === bugun() && btn('teslimgeri', 'Teslimi geri al', 'ac kaydet', id)}` : ''}${d.durum === 'cikarildi' && btn('listeden', 'Dolaba geri koy', 'ac kaydet', id)}`, '#doner');
  },
  alacak() {
    const l = C.hepsi(S.musteri).map(m => ({ m, x: C.hesap(S, m.id) })).filter(y => y.m.aktif !== false || Math.abs(y.x.borc) > .004).sort((a, b) => b.x.borc - a.x.borc), t = C.alacak(S);
    return sayfa('a', 'Alacak', h`<div class="toplam">${tl(t.borc)}</div><p class="alt">${l.filter(y => y.x.borc > .004).length} müşterinin borcu var${t.fazla > 0 && '. Fazla ödeyenlere ' + tl(t.fazla) + ' borcumuz var'}</p><div class="cift">${l.map(({ m, x }) => h`<a class="kisi" id="git-${m.id}" href="#hesap-${m.id}">${kodu(m.id)}<span><strong>${m.ad}</strong>${x.borc > 0 && x.sonOdeme && C.gunFark(x.sonOdeme, bugun()) > 15 ? h`<small class="gec">${C.gunFark(x.sonOdeme, bugun())} gündür ödeme yok</small>` : h`<small>${x.sonOdeme ? 'Son ödeme ' + once(x.sonOdeme) : 'Ödeme yok'}</small>`}</span><b>${x.borc > 0 ? tl(x.borc) : x.borc < 0 ? tl(-x.borc) + ' fazla' : 'Borcu yok'}</b></a>`)}</div>`, '#ana');
  },
  hesap(k) {
    const m = S.musteri[k]; if (!m) return E.alacak(); const x = C.hesap(S, k), hep = F.hepsi, l = hep ? x.satirlar : x.satirlar.slice(0, 30);
    const ad = s => (s.tip === 'mal' ? kg(s.kg) + ' döner aldı' : s.tip === 'odeme' ? 'Para verdi' : s.tip === 'satis' ? (s.not || 'Başka mal') + (s.kg ? ' ' + kg(s.kg) : '') : s.not || 'Eski borç');
    return sayfa('a', k + ' ' + m.ad, h`<div class="toplam">${x.borc > 0 ? tlk(x.borc) + ' borcu var' : x.borc < 0 ? tlk(-x.borc) + ' alacağı var' : 'Borcu yok'}</div><p class="alt">${m.nakit ? 'Nakit ödüyor' : 'Hesaba gönderiyor'}${C.fiyatAt(m, bugun()) != null && ', kilosu ' + tlk(C.fiyatAt(m, bugun()))}</p><div class="btns"><a class="btn" href="#girpara-${k}">${ik('para')}Para aldım</a>${btn('ozet', 'Hesabı kopyala', 'ac', k)}</div>
    <h2>Hareketler</h2>${l.map(s => h`<div class="sat har"><i class="yuv ${s.tutar < 0 ? 'para' : 'd'}">${ik(s.tutar < 0 ? 'para' : s.tip === 'mal' ? 'doner' : 'cuzdan')}</i><div><strong>${ad(s)}</strong><small>${tarih(s.gun)}, ${once(s.gun)}${s.kimden && ', ' + s.kimden + ' stoğundan'}${s.yontem && ', ' + s.yontem}${s.kaynak === 'sofor' && ', şoför aldı'}</small></div><b class="${s.tutar < 0 ? 'art' : ''}">${s.tutar == null ? 'fiyat yok' : (s.tutar < 0 ? '− ' : '+ ') + tlk(Math.abs(s.tutar))}</b></div>`)}${!hep && x.satirlar.length > 30 && btn('hepsi', 'Hepsini göster', 'ac kaydet')}`, '#alacak');
  },
  isler() {
    const b = bugun(), t = C.dolap(S, b).filter(d => d.kg == null).length, I = { girtavuk: 't tavuk', giret: 't bicak', girsos: 't sos', girsiparis: 's siparis', girtarti: 'd tarti', girsofor: 'd sofor', girpara: 'a para', gunsonu: 't aksam', musteriler: 'a musteri', maliyet: 'a grafik', isciler: 'a ucret', sayimlar: 'd sayim', oranlar: 'a oran', kisiler: 'a kisi' }, l = (a, y, z) => { const [r, i] = I[a].split(' '); return h`<a class="kisi" id="git-${a}" href="#${a}"><i class="yuv ${r}">${ik(i)}</i><span><strong>${y}</strong>${z && h`<small>${z}</small>`}</span>${ik('ileri')}</a>`; };
    return sayfa('i', 'Kayıt gir', h`<h2 style="margin-top:6px">Her gün</h2><div class="iki">${l('girtavuk', 'Tavuk geldi')}${l('giret', 'Et çıkarıldı', 'işçi, kilo, prim')}${l('girsos', 'Et soslandı')}${l('girsiparis', 'Sipariş ver', 'usta listesi ve resmi')}${l('girtarti', 'Döner tart', t ? t + ' döner tartılmadı' : 'hepsi tartıldı')}${l('girsofor', 'Şoför listesi')}${l('girpara', 'Para aldım', 'satış, eski borç')}${l('gunsonu', 'Gün sonu', 'ne kadar et kaldı')}</div>
    <h2>Ara sıra</h2><div class="iki">${l('musteriler', 'Müşteriler', 'oran ve fiyat')}${l('maliyet', 'Maliyet ve kâr')}${l('isciler', 'İşçi ücretleri')}${l('sayimlar', 'Şoför sayımları')}${l('oranlar', 'Oranlar ve ücretler', ayar().teyitli ? '' : 'doğrulanmadı')}${l('kisiler', 'Usta, işçi, firma')}</div>`, '#ana');
  },
  girtavuk() {
    if (!F.saat && !F.id) F.saat = V.saat(); const l = bugunku('mal');
    return sayfa('t', 'Tavuk geldi', h`${gunSec()}${sec('tur', 'Ne geldi?', Object.entries(TUR).map(([k, x]) => [k, x.ad]))}<div class="alanlar">${alan('kg', 'Kaç kilo?', 'buyuk', 'kg')}${alan('fiyat', 'Alış fiyatı', 'para', '₺/kg', 'KDV hariç. Sonra da yazabilirsin.')}${alan('saat', 'Saat', 'yazi')}</div>${sec('kimden', 'Kimden?', kisiler('firma'))}${alan('yenifirma', 'Listede yoksa adını yaz', 'yazi')}${canli()}${kaydet('maly', 'Kaydet')}
    ${l.length > 0 && h`<h2>${BAS(once(G))} gelenler</h2>${l.map(m => h`<div class="sat"><div><strong>${TUR[m.tur].ad}, ${kg(m.kg)}</strong><small>${m.saat}, ${m.kimden || '?'}, ${m.fiyat ? tlk(m.fiyat) + '/kg' : 'fiyat yok'}</small></div>${duz('mal', m)}</div>`)}`}`);
  },
  giret() {
    const l = bugunku('parti'), hs = C.hamStok(S, G), st = F.tur && C.standart(F.tur, C.ayarAt(S, G)); F.isciler = F.isciler || [];
    const g = F.tur !== 'kemikliBut', b = F.tur === 'butun' || F.tur === 'kemikliBut', k = F.tur === 'butun' || F.tur === 'kanatliGogus';
    return sayfa('t', 'Et çıkarıldı', h`${gunSec()}${sec('tur', 'Ne işlendi?', Object.keys(hs).map(t => [t, `${TUR[t].ad}${hs[t] > .05 ? ' (' + kg(hs[t]) + ' var)' : ''}`]))}${F.tur ? h`<div class="alanlar">${alan('kg', 'Kaç kilo işlendi?', 'buyuk', 'kg')}${g && alan('gogus', 'Çıkan göğüs', 'buyuk', 'kg')}${b && alan('but', 'Çıkan but', 'buyuk', 'kg')}${k && alan('kanat', 'Çıkan kanat', 'buyuk', 'kg')}</div>${sec('isciler', 'Kim yaptı? (birden fazla seçilir)', kisiler('isci'))}${alan('yeniisci', 'Listede yoksa adını yaz', 'yazi')}${canli()}${kaydet('partiy', 'Kaydet')}` : ''}
    ${l.length > 0 && h`<h2>${BAS(once(G))} işlenenler</h2>${l.map(x => [partiSatir(x), h`<div class="btns" style="margin-bottom:14px">${duz('parti', x)}${x.prim != null && btn('primgeri', 'Prim kararını geri al', 'ac kck', x.id)}</div>`])}`}`);
  },
  girsos() {
    const l = bugunku('marine'), c = C.cigStok(S, G);
    return sayfa('t', 'Et soslandı', h`${gunSec()}<p class="alt">Deri soslanmaz, buraya yazılmaz.</p>${sec('et', 'Hangi et?', [['gogus', `Göğüs (${kg(c.gogus)} var)`], ['but', `Kemiksiz but (${kg(c.but)} var)`]])}<div class="alanlar">${alan('cig', 'Soslanmadan önce', 'buyuk', 'kg')}${alan('cikan', 'Soslandıktan sonra', 'buyuk', 'kg', 'Tartmadıysan boş bırak, hesapla bulunur.')}</div>${canli()}${kaydet('marineny', 'Kaydet')}
    ${l.length > 0 && h`<h2>${BAS(once(G))} soslananlar</h2>${l.map(m => { const x = C.marineHesap(S, m); return h`<div class="sat"><div><strong>${BAS(C.ET[m.et])}, ${kg(m.cig)} → ${kg(x.cikan)}</strong><small>${x.fark == null ? 'tartılmadı, hesaplandı' : Math.abs(x.fark) < .05 ? 'tam' : kg(Math.abs(x.fark)) + (x.fark < 0 ? ' eksik' : ' fazla')}</small></div>${duz('marine', m)}</div>`; })}`}`);
  },
  girsiparis() {
    const l = C.ustaListe(S, G, '*'), u = kisiler('usta'); F.adet = F.adet || 1; if (F.usta == null) F.usta = ''; const o = Object.keys(S.siparis).map(k => S.siparis[k].gun).filter(g => g < G).sort().pop();
    return sayfa('s', 'Sipariş ver', h`${gunSec(1)}${sec('kod', 'Kim için?', kodlar())}<div class="alanlar">${alan('kg', 'Bir döner kaç kilo?', 'kg', 'kg')}<div><label>Kaç tane?</label><div class="ayar" style="margin:0"><button type="button" class="btn ac" id="ad-az" data-i="adet" data-v="-1" aria-label="Azalt">−</button><b>${F.adet}</b><button type="button" class="btn ac" id="ad-cok" data-i="adet" data-v="1" aria-label="Artır">+</button></div></div></div>${u.length > 1 && sec('usta', 'Hangi usta?', [['', 'Ayırma'], ...u])}${canli()}${btn('sipy', 'Siparişe ekle', 'kaydet yapis')}
    ${l.length ? h`<h2>${BAS(once(G))} için ${l.length} döner</h2><a class="btn kaydet" style="margin:4px 0 12px" id="git-liste" href="#liste">Usta listesinin resmini yap</a>${l.map(s => h`<div class="sat"><div><strong>${s.kod}, ${kg(s.kg)}</strong><small>göğüs ${kg(s.gogus)}, but ${kg(s.but)}, deri ${kg(s.deri)}${s.usta && ', ' + s.usta}</small></div>${s.durum === 'yapildi' ? h`<span class="et ok">Yapıldı</span>` : btn('sipsil', F['so-' + s.id] ? 'Evet, sil' : 'Sil', F['so-' + s.id] ? 'kir kck' : 'ac kck', s.id)}</div>`)}` : o ? btn('kopya', `${BAS(tarih(o))} siparişinin aynısını getir`, 'ac kaydet', o) : ''}`);
  },
  liste() {
    const us = [...new Set(bugunku('siparis').map(s => s.usta || ''))].filter(Boolean).sort(); if (F.lu == null) F.lu = '*'; const l = C.ustaListe(S, G, F.lu), eksik = l.some(s => s.gogus == null);
    setTimeout(resimYap); return sayfa('s', 'Usta listesi', h`${us.length > 0 && sec('lu', 'Kimin listesi?', [['*', 'Hepsi tek liste'], ...us])}${eksik && h`<div class="dikkat">Bazı dönerlerin oranı girilmemiş.</div>`}${l.length ? h`<div class="btns" style="margin-top:16px">${btn('resimkaydet', [ik('resim'), 'Telefona kaydet'])}${btn('resimpaylas', [ik('gonder'), 'WhatsApp ile gönder'], 'ac')}</div><p class="ipucu">Olmazsa resme uzun bas, kaydet. Müşteri adı ve fiyat yazmaz.</p><div id="resim"></div>` : h`<div class="toplam">Sipariş yok</div>`}`, '#girsiparis');
  },
  girtarti() {
    const l = C.dolap(S, bugun()).filter(d => d.kg == null), y = kodlar();
    return sayfa('d', 'Döner tart', h`${l.length ? h`<p class="alt">Şoktan çıkan ${l.length} döner tartılmayı bekliyor. Etiketteki kiloyu yaz. Yazmazsan şoför alırken yazar.</p>${l.map(d => h`<div class="sat"><div><strong>${d.kod}, istenen ${kg(d.hedefKg)}</strong><small>${once(d.gun)} yapıldı</small></div><div class="alan"><input style="width:150px" id="f-t-${d.id}" data-f="t-${d.id}" inputmode="decimal" autocomplete="off" aria-label="${d.kod} ${kg(d.hedefKg)} dönerin tartısı" value="${F['t-' + d.id] ?? ''}"><span>kg</span></div></div>`)}${btn('tarthepsi', 'Yazdıklarımı kaydet', 'kaydet')}` : h`<div class="toplam">Hepsi tartıldı</div>`}
    <h2>Dolapta olup kayıtta olmayan döner</h2>${sec('kod', 'Kimin döneri?', y)}<div class="alanlar">${alan('kg', 'Etiketteki kilo', 'kg', 'kg')}${alan('yas', 'Kaç gün önce yapıldı?', 'tam', 'gün')}</div>${btn('stokekle', 'Dolaba ekle', 'kaydet')}`);
  },
  girsofor() {
    const b = bugun(); if (G < b) G = b; const hep = C.hepsi(S.doner).filter(d => d.durum === 'liste' && d.sevkGun === G), m = S.musteri[F.kod], uz = d => (m && d.oran ? Math.abs(d.oran.gogus - m.gogus) + Math.abs(d.oran.but - m.but) + Math.abs(d.oran.deri - m.deri) : 999);
    const l = C.dolap(S, b).filter(d => d.durum === 'stok' || (d.sevkGun === G && d.hedef === F.kod)), kendi = l.filter(d => d.kod === F.kod), baska = l.filter(d => d.kod !== F.kod).sort((x, y) => uz(x) - uz(y));
    const c = d => h`<button type="button" id="v-${d.id}" data-i="sevk" data-v="${d.id}" aria-pressed="${String(d.durum === 'liste')}" class="${C.yasRenk(d, b, ayar())} ${d.durum === 'liste' ? 'on' : ''}"><b>${d.kod !== F.kod && d.kod + ': '}${kg(C.donerKg(d))}${d.durum === 'liste' && ' ✓'}</b>${donSatir(d)}${d.kod !== F.kod && h`<em>${uz(d) <= 10 ? 'oranı yakın' : 'oranı farklı'}</em>`}</button>`;
    return sayfa('d', 'Şoför listesi', h`${gunSec(1)}${sec('kod', 'Kime gidecek?', kodlar())}${F.kod ? h`<h2>${F.kod} için dolaptaki dönerler</h2>${kendi.length ? h`<div class="don">${kendi.map(c)}</div>` : h`<p class="alt">${F.kod} için hazır döner yok.</p>`}${baska.length > 0 && h`<h2>Başka müşterinin dönerinden ver</h2><div class="don">${baska.map(c)}</div>`}` : h`<p class="alt">Önce müşteriyi seç, sonra gidecek dönerlere dokun.</p>`}
    <h2>Şoförün göreceği liste</h2>${hep.length ? [...new Set(hep.map(d => d.hedef))].sort(C.kodSira).map(k => h`<div class="sat"><div><strong>${k}</strong><small>${hep.filter(d => d.hedef === k).map(d => (d.kod !== k ? d.kod + "'den " : '') + kg(C.donerKg(d))).join(', ')}</small></div><span class="et ${S.musteri[k].nakit ? 'hay' : 'ok'}">${S.musteri[k].nakit ? 'Nakit' : 'Para almaz'}</span></div>`) : h`<p class="alt">Liste boş.</p>`}`);
  },
  girpara(k) {
    if (!F.tip) { F.tip = 'odeme'; if (k) F.kod = k; } if (F.kod && !F.yontem) F.yontem = S.musteri[F.kod].nakit ? 'Nakit' : 'Havale'; const l = bugunku('hareket'), sf = C.topla(l.filter(x => x.kaynak === 'sofor' && x.tip === 'odeme'), x => x.tutar);
    return sayfa('a', 'Para ve borç', h`${gunSec()}${sec('tip', 'Ne oldu?', [['odeme', 'Para aldım'], ['satis', 'Başka mal sattım'], ['devir', 'Eski borç ekle']])}${sec('kod', 'Kim?', kodlar(false).map(x => [x, x + ' ' + adi(x)]))}<div class="alanlar">${alan('tutar', 'Tutar', 'para', '₺')}${F.tip === 'satis' && alan('skg', 'Kilo (istersen)', 'buyuk', 'kg')}${F.tip !== 'odeme' && alan('not', F.tip === 'satis' ? 'Ne sattın?' : 'Not', 'yazi')}</div>${F.tip === 'odeme' && sec('yontem', 'Nasıl verdi?', ['Nakit', 'Havale', 'Kart'])}${canli()}${kaydet('paray', 'Kaydet')}
    ${l.length > 0 && h`<h2>${BAS(once(G))} yazılanlar</h2>${sf > 0 && h`<p class="alt">Şoförün topladığı nakit: ${tlk(sf)}</p>`}${l.map(x => h`<div class="sat"><div><strong>${x.kod}, ${tlk(x.tutar)}</strong><small>${x.tip === 'odeme' ? 'para verdi, ' + x.yontem + (x.kaynak === 'sofor' ? ', şoför aldı' : '') : x.not || (x.tip === 'satis' ? 'başka mal' : 'eski borç')}</small></div>${duz('hareket', x)}</div>`)}`}`, k ? '#hesap-' + k : '#isler');
  },
  gunsonu() {
    const x = C.gunSonu(S, G), t = S.terazi[G] || {}; if (!F.dolu) { F.dolu = 1; ['gogus', 'but', 'deri'].forEach(k => { F[k] = t[k] != null ? sayi(t[k]) : ''; }); F.saat = { ...(t.saat || {}) }; }
    return sayfa('t', 'Gün sonu', h`${gunSec()}<p class="alt">Soslu etten ve deriden ne kaldı? Tahmini yazabilirsin. Boş bırakılan, hesaptaki gibi ertesi güne geçer.</p>${['gogus', 'but', 'deri'].map(k => h`<section class="is"><h2>${k === 'deri' ? 'Deri' : 'Soslu ' + C.ET[k]}</h2><p class="kalan"><b>${kg(x.olmali[k])}</b> kalmalı${x.olmali[k] < -.05 && ' (eksi çıktı, giriş eksik yazılmış)'}</p><p>Dünden ${kg(x.devir[k])}, bugün giren ${kg(C.r2(x.gir[k]))}, dönere giden ${kg(C.r2(x.cik[k]))}.</p><div class="btns"><div class="alan" style="flex:1 1 200px"><input id="f-${k}" data-f="${k}" inputmode="decimal" autocomplete="off" aria-label="Kalan ${C.ET[k]}" placeholder="Kalan" value="${F[k] ?? ''}"><span>kg</span></div>${btn('bitti', F.saat[k] ? 'Bitti, saat ' + F.saat[k] : 'Şimdi bitti', F.saat[k] ? '' : 'ac', k)}</div></section>`)}${canli()}${btn('teraziy', 'Kaydet', 'kaydet yapis')}`);
  },
  musteriler() { const l = C.hepsi(S.musteri).sort((a, b) => C.kodSira(a.id, b.id)); return sayfa('a', 'Müşteriler', h`<div class="btns" style="margin-bottom:14px">${btn('myeni', 'Yeni dönerci', '', 'B')}${btn('myeni', 'Döner almayan müşteri', 'ac', 'K')}</div>${l.map(m => h`<a class="kisi" id="git-${m.id}" href="#musteri-${m.id}">${kodu(m.id)}<span><strong>${m.ad}</strong><small>${m.aktif === false && 'Kapalı. '}${m.id[0] === 'B' && `göğüs ${sayi(m.gogus)}, but ${sayi(m.but)}, deri ${sayi(m.deri)}. `}${m.nakit ? 'Nakit' : 'Hesaba'}</small></span><b>${m.id[0] === 'B' && tlk(C.fiyatAt(m, bugun()))}</b></a>`)}`); },
  musteri(k) {
    const m = S.musteri[k], b = k[0] === 'B'; if (!F.dolu) { F.dolu = 1; F.ad = m ? m.ad : ''; F.nakit = m && m.nakit ? 'e' : 'h'; F.aktif = m && m.aktif === false ? 'h' : 'e'; if (b) ['gogus', 'but', 'deri'].forEach(x => { F[x] = m ? sayi(m[x]) : ''; }); const f = m && C.fiyatAt(m, bugun()); F.fiyat = f != null ? sayi(f) : ''; F.fgun = m && m.fiyatlar && m.fiyatlar.length ? 'b' : 'g'; }
    return sayfa('a', m ? k + ' ' + m.ad : 'Yeni müşteri: ' + k, h`${alan('ad', 'Adı (sadece sen ve baban görür)', 'yazi')}${b && h`<div class="alanlar">${alan('gogus', 'Göğüs', 'oran', '%')}${alan('but', 'But', 'oran', '%')}${alan('deri', 'Deri', 'oran', '%')}</div>${canli()}<p class="ipucu">Oran değişirse sadece yeni siparişlere uygulanır.</p>${alan('fiyat', 'Dönerin kilo fiyatı', 'para', '₺/kg')}${m && m.fiyatlar && m.fiyatlar.length ? sec('fgun', 'Yeni fiyat ne zaman başlasın?', [['b', 'Bugün'], ['y', 'Yarın']]) : ''}<p class="ipucu">Verilmiş dönerlerin tutarı değişmez.</p>`}${sec('nakit', 'Nasıl ödüyor?', [['e', 'Nakit, şoför alıyor'], ['h', 'Hesaba gönderiyor']])}${m && sec('aktif', 'Çalışıyor muyuz?', [['e', 'Evet'], ['h', 'Hayır, listelerde çıkmasın']])}${btn('musteriy', 'Kaydet', 'kaydet yapis', k)}
    ${m && (m.fiyatlar || []).length > 0 && h`<h2>Fiyat geçmişi</h2>${[...m.fiyatlar].reverse().map(f => h`<div class="sat"><div><strong>${tarih(f.gun)} ${f.gun.slice(0, 4)}</strong></div><b>${tlk(f.fiyat)}</b></div>`)}`}`, '#musteriler');
  },
  maliyet() {
    const x = C.maliyet(S, bugun()), s = (a, y) => h`<div class="sat"><div><strong>${a}</strong></div><b>${y == null ? 'alış yok' : tl(y, 2)}</b></div>`;
    return sayfa('a', 'Maliyet ve kâr', h`${teyitsiz()}<p class="alt">Bir kilonun maliyeti. Son 14 günün alış fiyatlarından hesaplanır.</p>${s('Kemiksiz göğüs', x.gogus)}${s('Kemiksiz but', x.but)}${s('Soslu göğüs', x.marineGogus)}${s('Soslu but', x.marineBut)}${s('Deri', x.deri)}${s('Kira, maaş, yakıt payı', x.gider)}<h2>Müşteriye göre 1 kilo</h2><div class="kaydir"><table><tr><th>Müşteri</th><th>Satış</th><th>Maliyet</th><th>Kâr</th></tr>${x.musteri.map(m => h`<tr><td><strong>${m.kod}</strong></td><td>${m.fiyat == null ? '?' : tlk(m.fiyat)}</td><td>${m.maliyet == null ? '?' : tl(m.maliyet, 2)}</td><td><strong>${m.kar == null ? '?' : (m.kar < 0 ? 'zarar ' : '') + tl(Math.abs(m.kar), 2)}</strong></td></tr>`)}</table></div>`);
  },
  isciler() {
    const ay = G.slice(0, 7), o = {}; C.hepsi(S.parti).filter(x => x.gun.slice(0, 7) === ay).forEach(x => { const y = C.partiHesap(S, x), n = Math.max(1, x.isciler.length); x.isciler.forEach(a => { const z = o[a] = o[a] || { ucret: 0, prim: 0, fazla: 0, eksik: 0, bek: 0 }; z.ucret += y.ucret / n; z.prim += (x.prim || 0) / n; if (x.prim == null && y.oneri) z.bek++; if (y.fark > 0) z.fazla += y.fark / n; else if (y.fark) z.eksik -= y.fark / n; }); });
    return sayfa('a', 'İşçi ücretleri', h`${gunSec()}<p class="alt">${dt(G).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}, ay toplamı</p>${Object.keys(o).length ? Object.entries(o).map(([a, z]) => h`<section class="is"><h2>${a}: ${tlk(C.r2(z.ucret + z.prim))}</h2><p style="margin:0">Kilo ücreti ${tlk(C.r2(z.ucret))}, prim ${tlk(C.r2(z.prim))}.${z.bek > 0 && ` ${z.bek} prim onay bekliyor.`}<br>Fazla çıkardığı ${kg(C.r2(z.fazla))}, eksik çıkardığı ${kg(C.r2(z.eksik))}. Eksik kesilmez.</p></section>`) : h`<div class="toplam">Kayıt yok</div>`}`);
  },
  sayimlar() { const l = C.hepsi(S.sayim).sort((a, b) => (a.zaman < b.zaman ? 1 : -1)).slice(0, 30); return sayfa('d', 'Şoför sayımları', l.length ? l.map(s => { const f = C.sayimFark(s); return h`<div class="sat"><div><strong>${tarih(s.gun)}: ${f.length ? 'uymuyor' : 'tamam'}</strong><small>${f.length ? f.map(x => `${x.kod}: kayıtta ${x.kayit}, sayımda ${x.sayilan}`).join('. ') : 'Sayım kayıtla aynı'}</small></div></div>`; }) : h`<div class="toplam">Sayım yok</div>`); },
  oranlar() {
    if (!F.dolu) { const a = ayar(); F.dolu = 1; ORAN.forEach(([, l]) => l.forEach(([k]) => { F[k] = a[k] == null ? '' : sayi(a[k], 3); })); F.teyitli = a.teyitli ? 'e' : 'h'; F.tarif = [...a.tarif, {}, {}]; F.giderler = [...a.giderler, {}, {}]; F.tarif.forEach((t, i) => { F['ta' + i] = t.ad || ''; F['tk' + i] = t.kg != null ? sayi(t.kg, 3) : ''; F['tf' + i] = t.fiyat != null ? sayi(t.fiyat) : ''; }); F.giderler.forEach((t, i) => { F['ga' + i] = t.ad || ''; F['gt' + i] = t.tutar != null ? sayi(t.tutar) : ''; }); }
    const g = (k, ad) => h`<input id="f-${k}" data-f="${k}" aria-label="${ad}" autocomplete="off" inputmode="${/^.a/.test(k) ? 'text' : 'decimal'}" value="${F[k]}">`;
    return sayfa('a', 'Oranlar ve ücretler', h`<p class="alt">Değişiklik bugünden başlar, eski günlerin hesabı bozulmaz.</p>${ORAN.map(([b, l]) => h`<h2>${b}</h2><div class="alanlar">${l.map(([k, ad, birim]) => alan(k, ad, 'para', birim))}</div>`)}
    <h2>100 kilo ete giren sos</h2><p class="alt">Malzeme, kilo, kilo fiyatı. Silmek için adını boşalt.</p>${F.tarif.map((_, i) => h`<div class="satir3">${g('ta' + i, 'Malzeme')}${g('tk' + i, 'Kilo')}${g('tf' + i, 'Kilo fiyatı')}</div>`)}
    <h2>Aylık giderler</h2>${F.giderler.map((_, i) => h`<div class="satir2">${g('ga' + i, 'Gider adı')}${g('gt' + i, 'Tutar')}</div>`)}${sec('teyitli', 'Bu değerler doğru mu?', [['e', 'Evet, doğruladım'], ['h', 'Henüz emin değilim']])}${btn('ayary', 'Kaydet', 'kaydet yapis')}`);
  },
  kisiler() { return sayfa('a', 'Usta, işçi, firma', [['usta', 'Döner ustaları'], ['isci', 'Et çıkaran işçiler'], ['firma', 'Tavuk aldığımız firmalar']].map(([t, b]) => h`<h2>${b}</h2>${C.hepsi(S.kisi).filter(k => k.tip === t && k.aktif).map(k => h`<div class="sat"><div><strong>${k.ad}</strong></div>${btn('kisisil', F['ko-' + k.id] ? 'Evet, çıkar' : 'Listeden çıkar', F['ko-' + k.id] ? 'kir kck' : 'ac kck', k.id)}</div>`)}<div class="alan"><input id="f-k-${t}" data-f="k-${t}" aria-label="${b}, yeni ad" placeholder="Yeni ad" autocomplete="off" value="${F['k-' + t] ?? ''}">${btn('kisiekle', 'Ekle', 'kck', t)}</div>`)); }
};
const partiSatir = x => { const y = C.partiHesap(S, x), tam = Math.abs(y.fark) < .05; return h`<div class="sat"><div><strong>${x.isciler.join(' ve ') || 'İşçi yazılmadı'}, ${kg(y.et)} et</strong><small>${kg(x.kg)} ${TUR[x.tur].ad.toLocaleLowerCase('tr-TR')}${y.bekle != null && ', olması gereken ' + kg(y.bekle)}<br>Ücret ${tlk(y.ucret)}${x.prim > 0 && ', prim ' + tlk(x.prim)}${y.fark < 0 && !tam && h`<br>${y.deger != null && `Eksiğin değeri ${tl(-y.deger)}, `}işçiden kesilmez`}${y.fark > 0 && !tam && y.deger != null && h`<br>Fazlanın değeri ${tl(y.deger)}`}</small></div><b class="${tam ? '' : y.fark > 0 ? 'art' : y.fark < 0 ? 'eks' : ''}">${y.fark == null ? '?' : tam ? 'tam' : kg(Math.abs(y.fark)) + (y.fark > 0 ? ' fazla' : ' eksik')}</b></div>`; };
const ORAN = [['Tavuktan çıkan', [['kanat', 'Bütün tavukta kanat', '%'], ['gogusPay', 'Gövdede göğüs payı', '%'], ['butPay', 'Gövdede but payı', '%'], ['gogusEt', 'Kemikli göğüsten et', '%'], ['butEt', 'Kemikli buttan et', '%'], ['kgKanat', 'Kanatlı göğüsten kanat', '%'], ['kgGogus', 'Kanatlı göğüsten et', '%'], ['marineArtis', 'Sosla ağırlık artışı', '%']]],
  ['İşçi ücreti ve prim', [['ucParcala', 'Bütün tavuk parçalama', '₺/kg'], ['ucGogus', 'Göğüs çıkarma', '₺/kg'], ['ucBut', 'But çıkarma', '₺/kg'], ['ucKanat', 'Kanat', '₺/kg'], ['prim', 'Fazla etin prim payı', '%']]],
  ['Fiyatlar', [['kdv', 'Alış KDV', '%'], ['deriFiyat', 'Deri', '₺/kg'], ['kanatSatis', 'Kanat satış', '₺/kg'], ['kemikSatis', 'Kemik satış', '₺/kg'], ['aylikKg', 'Aylık döner üretimi', 'kg']]],
  ['Uyarılar', [['sari', 'Döner sarı olsun', 'gün'], ['kirmizi', 'Döner kırmızı olsun', 'gün'], ['tolerans', 'Gün sonu farkı uyarısı', 'kg']]]];

// ---- Şoför ve depocu ----
const SF = {
  sofor() {
    const al = U.liste.map(x => ({ ...x, donerler: x.donerler.filter(d => d.durum === 'liste') })).filter(x => x.donerler.length), ar = U.liste.map(x => ({ ...x, donerler: x.donerler.filter(d => d.durum === 'arac') })).filter(x => x.donerler.length), para = C.topla(U.verilen, x => x.para);
    const ad = (d, k) => h`<strong class="buy">${kg(d.kg)}</strong>${d.kod !== k ? h`<small><strong>${d.kod}</strong> dönerlerinden al</small>` : ''}`;
    return h`<header class="bas d rol"><div><div class="ser"><h1 tabindex="-1">Teslimat</h1></div><p class="alt">${tarihUzun(bugun())}</p><span class="iz sf">${donerCiz()}</span></div></header><main>
    ${ar.length > 0 && h`<h2>Araçta</h2>${ar.map(x => { const t = x.donerler.some(d => d.tutar == null) ? null : C.r2(C.topla(x.donerler, d => d.tutar)); return h`<section class="is"><h2>${kodu(x.hedef)}${x.donerler.length} döner</h2>${x.donerler.map(d => h`<div class="sat"><div>${ad(d, x.hedef)}</div>${btn('birak', 'Geri koy', 'ac kck', d.id)}</div>`)}
      ${x.nakit ? h`<div class="toplam">${t == null ? 'Fiyat girilmemiş' : tlk(t)}</div><p>${t == null ? 'Tutarı Mehmet\'e sor.' : 'Alacağın para'}</p>${F['pb-' + x.hedef] || t == null ? h`${alan('p-' + x.hedef, 'Aldığın para (almadıysan 0)', 'para', '₺')}${btn('teslimp', 'Teslim ettim', 'kaydet', x.hedef)}` : h`<div class="btns"><button type="button" class="btn" id="tt-${x.hedef}" data-i="teslimt" data-v="${x.hedef}" data-t="${t}">Parayı aldım, teslim ettim</button>${btn('baska', 'Farklı para verdi', 'ac', x.hedef)}</div>`}` : h`<p style="margin-top:12px">Para alma. Hesaba gönderiyor.</p>${btn('teslimp', 'Teslim ettim', '', x.hedef)}`}</section>`; })}`}
    <h2>Dolaptan alınacak</h2>${al.length ? al.map(x => h`<section class="is"><h2>${kodu(x.hedef)}için</h2>${x.donerler.map(d => h`<div class="sat sof"><div>${ad(d, x.hedef)}${!d.tartildi && h`<small>etiketteki kiloyu yaz</small>`}</div>${!d.tartildi || F['kf-' + d.id] ? h`<div class="alan"><input id="f-e-${d.id}" placeholder="Kilo" data-f="e-${d.id}" inputmode="decimal" autocomplete="off" aria-label="Etiketteki kilo" value="${F['e-' + d.id] ?? ''}"><span>kg</span>${btn('al', 'Aldım', 'kck', d.id)}</div>` : h`<div class="btns">${btn('kfark', 'Kilo farklı', 'sade kck', d.id)}${btn('al', 'Aldım', 'kck', d.id)}</div>`}</div>`)}</section>`) : h`<p class="alt">${ar.length ? 'Hepsini aldın.' : 'Bugün için liste yok.'}</p>`}
    ${U.verilen.length > 0 && h`<h2>Bugün verdiklerin</h2>${U.verilen.map(x => h`<div class="sat"><div><strong>${x.hedef}, ${x.adet} döner</strong><small>${kg(x.kg)}</small></div><b>${x.para > 0 && tlk(x.para)}</b></div>`)}${para > 0 && h`<div class="sat"><div><strong>Üstündeki nakit</strong></div><b>${tlk(para)}</b></div>`}`}
    <a class="btn ac kaydet" href="#sayim">Dolabı say</a></main>`;
  },
  sayim() { return sayfa('d', 'Dolabı say', h`<p class="alt">Etikette yazan koda göre kaç döner var? Yoksa 0 yaz.</p>${U.kodlar.map(k => h`<div class="sat"><div><strong>${k}</strong></div><input style="width:130px" id="f-n-${k}" data-f="n-${k}" inputmode="numeric" autocomplete="off" aria-label="${k} adedi" value="${F['n-' + k] ?? ''}"></div>`)}${btn('sayy', 'Sayımı gönder', 'kaydet')}`, '#ana'); },
  depocu() {
    const n = U.siparis.filter(x => !x.yapildi).length;
    return h`<header class="bas s rol"><div><div class="ser"><h1 tabindex="-1">Siparişler</h1></div><div class="toplam">${U.siparis.length ? (n ? n + ' döner kaldı' : 'Hepsi yapıldı') : 'Sipariş yok'}</div><p class="alt">${tarihUzun(bugun())}. Döner yapılınca Bitti'ye dokun.</p><span class="iz">${CIZ.s()}</span></div></header><main><a class="btn yeni" href="#gelen">${ik('tavuk')}Tavuk geldi, yaz</a>${n > 0 && h`<h2>Yapılacaklar</h2>${U.siparis.filter(x => !x.yapildi).map(sipDurum)}`}${n < U.siparis.length && h`<h2>Yapılanlar</h2>${U.siparis.filter(x => x.yapildi).map(sipDurum)}`}</main>`;
  },
  gelen() { if (!F.saat) F.saat = V.saat(); return sayfa('t', 'Tavuk geldi', h`${sec('tur', 'Ne geldi?', Object.entries(TUR).map(([k, x]) => [k, x.ad]))}<div class="alanlar">${alan('kg', 'Kaç kilo?', 'buyuk', 'kg')}${alan('saat', 'Saat', 'yazi')}</div>${sec('kimden', 'Kimden?', U.firmalar)}${alan('yenifirma', 'Listede yoksa adını yaz', 'yazi')}${btn('gelenyaz', 'Kaydet', 'kaydet yapis')}${U.mal.length > 0 && h`<h2>Bugün yazdıkların</h2>${U.mal.map(m => h`<div class="sat"><div><strong>${TUR[m.tur].ad}, ${kg(m.kg)}</strong><small>${m.saat}, ${m.kimden}</small></div>${btn('gelensil', F['gs-' + m.id] ? 'Evet, sil' : 'Sil', F['gs-' + m.id] ? 'kir kck' : 'ac kck', m.id)}</div>`)}`}`, '#ana'); }
};
const giris = () => (V.deneme() ? h`<main class="giris"><div class="afis">${donerCiz()}</div><section><h1 tabindex="-1">Kim gibi bakmak istersin?</h1><p class="alt">Deneme. Rakamlar örnek, kayıtlar sadece bu cihazda kalır ve ertesi gün baştan başlar.</p>${btn('rol', 'Mehmet ve babası', 'kaydet', 'sahip')}${btn('rol', 'Şoför', 'kaydet', 'sofor')}${btn('rol', 'Depocu', 'kaydet', 'depocu')}${btn('bastan', 'Örnekleri baştan yükle', 'ac kaydet')}</section></main>`
  : h`<main class="giris"><div class="afis">${donerCiz()}</div><section><h1 tabindex="-1">Fabrika paneli</h1><form id="giris"><label for="eposta">E-posta</label><input id="eposta" type="email" autocomplete="username"><label for="sifre">Şifre</label><input id="sifre" type="password" autocomplete="current-password"><button class="btn kaydet">Gir</button></form></section></main>`);

// ---- Usta listesi resmi ----
let resimler = [];
function resimYap() {
  const yer = document.getElementById('resim'); if (!yer || R.ad !== 'liste') return;
  const l = C.ustaListe(S, G, F.lu), N = 16, W = 1080, say = Math.ceil(l.length / N); resimler = [];
  for (let s = 0; s < say; s++) {
    const p2 = l.slice(s * N, s * N + N), c = document.createElement('canvas'), x = c.getContext('2d'), U1 = 190, H = 96; c.width = W; c.height = U1 + p2.length * H + 24; x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height); x.fillStyle = '#241712'; x.textBaseline = 'middle';
    const yaz = (t, a, y, f, al = 'left') => { x.font = f + ' Onest, Arial, sans-serif'; x.textAlign = al; x.fillText(t, a, y); }, K = [40, 420, 640, 850, 1040];
    yaz(tarihUzun(G), 40, 56, '700 46px'); yaz((F.lu === '*' ? '' : F.lu) + (say > 1 ? `  ${s + 1}/${say}` : ''), 1040, 56, '700 40px', 'right');
    yaz('Kod', K[0], 142, '400 34px'); ['Döner', 'Göğüs', 'But', 'Deri'].forEach((t, i) => yaz(t, K[i + 1], 142, '400 34px', 'right'));
    p2.forEach((d, i) => { const y = U1 + i * H; if (i % 2 === 0) { x.fillStyle = '#f3e8dc'; x.fillRect(0, y - 8, W, H); } x.fillStyle = '#241712'; yaz(d.kod, K[0], y + 40, '700 54px'); yaz(sayi(d.kg), K[1], y + 40, '700 54px', 'right');['gogus', 'but', 'deri'].forEach((k, j) => yaz(d[k] == null ? '?' : sayi(d[k]), K[j + 2], y + 40, '400 50px', 'right')); });
    resimler.push({ url: c.toDataURL('image/png'), c, ad: `usta-listesi-${G}${F.lu === '*' ? '' : '-' + F.lu.replace(/[^\p{L}\p{N}]+/gu, '-')}${say > 1 ? '-' + (s + 1) : ''}.png` });
  }
  yer.replaceChildren(...resimler.map(r => { const i = new Image(); i.src = r.url; i.className = 'onizle'; i.alt = 'Usta listesi: ' + l.map(d => `${d.kod} ${kg(d.kg)}, göğüs ${kg(d.gogus)}, but ${kg(d.but)}, deri ${kg(d.deri)}`).join('; '); return i; }));
}
const blobYap = r => { const b = atob(r.url.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: 'image/png' }); };

// ---- İşlemler ----
const kisiSec = async (k, yeni, tip) => { const y = (F[yeni] || '').trim(); if (y && !C.hepsi(S.kisi).some(x => x.tip === tip && x.aktif && x.ad === y)) await V.yaz([['kisi', { id: V.yeniId(), tip, ad: y, aktif: true }]]); return y || F[k]; };
const bitti = m => { F = {}; kirli = false; soyle(m || 'Kaydedildi'); };
const ikiKere = k => { if (F[k]) return true; F = { ...F, [k]: 1 }; return false; };
const primYaz = async (id, t) => { const x = S.parti[id.slice(5)]; await V.yaz([['parti', { ...x, prim: t }]]); soyle(t ? tl(t) + ' prim verildi' : 'Prim verilmedi'); };
const A = {
  sec(v, b) { const k = b.dataset.k; if (Array.isArray(F[k])) F[k] = F[k].includes(v) ? F[k].filter(x => x !== v) : [...F[k], v]; else F[k] = v; if (k === 'kod' && R.ad === 'girpara') F.yontem = null; if (k === 'lu' || k === 'sebep') return; kirli = true; },
  gun(v) { G = C.gunEkle(G, Number(v)); const { kod, tur } = F; F = { kod, tur }; }, adet(v) { F.adet = Math.min(30, Math.max(1, F.adet + Number(v))); }, hepsi() { F.hepsi = 1; }, vazgec() { F = {}; kirli = false; },
  duzelt(id, b) { const t = b.dataset.t, k = S[t][id], s = x => (x == null ? '' : sayi(x, 3)); G = k.gun; F = { ...k, kg: s(k.kg), fiyat: s(k.fiyat), gogus: s(k.gogus), but: s(k.but), kanat: s(k.kanat), cig: s(k.cig), cikan: s(k.cikan), tutar: s(k.tutar), skg: s(k.kg), tb: t }; const h2 = { mal: 'girtavuk', parti: 'giret', marine: 'girsos', hareket: 'girpara' }[t]; if (R.ad !== h2) { tasi = F; location.hash = h2; } else scrollTo(0, 0); },
  async sil() { if (!ikiKere('silOnay')) return; await V.yaz([[F.tb, S[F.tb][F.id], true]]); bitti('Silindi'); },
  async maly() { if (!F.tur) dur('Ne geldiğini seç.'); const k = oku('kg', 'buyuk', 'Kilo'), f = oku('fiyat', 'para', 'Fiyat', true); if (!(k > 0)) dur('Kiloyu yaz.'); const kimden = await kisiSec('kimden', 'yenifirma', 'firma'), id = F.id || V.yeniId(); await V.yaz([['mal', { ...(S.mal[id] || {}), id, gun: G, saat: (F.saat || '').slice(0, 5), kimden: kimden || '', tur: F.tur, kg: k, fiyat: f || null }]]); bitti(); },
  async partiy() {
    if (!F.tur) dur('Ne işlendiğini seç.'); const g = F.tur !== 'kemikliBut', b = F.tur === 'butun' || F.tur === 'kemikliBut', kn = F.tur === 'butun' || F.tur === 'kanatliGogus', x = { gun: G, tur: F.tur, kg: oku('kg', 'buyuk', 'İşlenen kilo'), gogus: g ? oku('gogus', 'buyuk', 'Çıkan göğüs') : 0, but: b ? oku('but', 'buyuk', 'Çıkan but') : 0, kanat: kn ? oku('kanat', 'buyuk', 'Çıkan kanat') : 0 };
    if (!(x.kg > 0)) dur('Kiloyu yaz.'); if (C.partiHesap(S, x).olmaz) dur('Çıkan et girenden fazla. Kiloları kontrol et.'); const y = (F.yeniisci || '').trim(); if (y) { await kisiSec('_', 'yeniisci', 'isci'); if (!F.isciler.includes(y)) F.isciler = [...F.isciler, y]; F.yeniisci = ''; } if (!F.isciler.length) dur('Kimin yaptığını seç.');
    const e = S.parti[F.id], ayni = e && ['tur', 'kg', 'gogus', 'but', 'kanat'].every(k => e[k] === x[k]) && e.isciler.join() === F.isciler.join(), k = { ...x, id: F.id || V.yeniId(), isciler: F.isciler, prim: ayni ? e.prim : null }; await V.yaz([['parti', k]]); const o = C.partiHesap(S, k); bitti(o.oneri && k.prim == null ? 'Kaydedildi. Prim onayını bekliyor.' : 'Kaydedildi');
  },
  async marineny() { if (!F.et) dur('Hangi et olduğunu seç.'); const c = oku('cig', 'buyuk', 'Soslanmadan önceki kilo'), k = oku('cikan', 'buyuk', 'Soslandıktan sonraki kilo', true); if (!(c > 0)) dur('Kiloyu yaz.'); await V.yaz([['marine', { id: F.id || V.yeniId(), gun: G, et: F.et, cig: c, cikan: k || null }]]); bitti(); },
  async sipy() {
    const m = S.musteri[F.kod]; if (!m) dur('Kim için olduğunu seç.'); const k = oku('kg', 'kg', 'Kilo'); if (!(k > 0 && k <= 300)) dur('Döner kilosu 1 ile 300 arasında olmalı.'); if (!C.oranTamam(m)) dur(F.kod + ' için oran girilmemiş. Müşteriler ekranından yaz.');
    const son = Date.now(), { kod, usta, adet } = F; await V.yaz(Array.from({ length: adet }, (_, i) => ['siparis', { id: V.yeniId(), gun: G, kod, kg: k, usta: usta || '', oran: { gogus: m.gogus, but: m.but, deri: m.deri }, sira: son + i, durum: 'bekliyor', yapildiGun: null }])); bitti(`${kod}: ${adet} döner eklendi`); F = { kod, usta };
  },
  async sipsil(id) { if (ikiKere('so-' + id)) { await V.yaz([['siparis', S.siparis[id], true]]); soyle('Silindi'); } },
  async kopya(g) { const l = C.ustaListe(S, g, '*').filter(s => S.musteri[s.kod] && S.musteri[s.kod].aktif !== false && C.oranTamam(S.musteri[s.kod])), son = Date.now(); if (!l.length) dur('Getirilecek sipariş yok.'); await V.yaz(l.map((s, i) => { const m = S.musteri[s.kod]; return ['siparis', { id: V.yeniId(), gun: G, kod: s.kod, kg: s.kg, usta: s.usta || '', oran: { gogus: m.gogus, but: m.but, deri: m.deri }, sira: son + i, durum: 'bekliyor', yapildiGun: null }]; })); soyle(l.length + ' döner eklendi'); },
  async isaret(id) { const y = rol === 'depocu' ? U.siparis.find(x => x.id === id).yapildi : S.siparis[id].durum === 'yapildi'; if (y && !ikiKere('ge-' + id)) return; if (rol === 'depocu') await V.cagir('depocuIsaret', id, !y); else await V.yaz(V.isaretle(S.siparis[id], !y)); delete F['ge-' + id]; soyle(y ? 'Geri alındı' : 'Yapıldı'); },
  async tart(id) { const k = oku('kg', 'kg', 'Kilo'); if (!(k > 0 && k <= 300)) dur('Kiloyu yaz.'); await V.yaz([['doner', { ...S.doner[id], kg: k }]]); bitti(); },
  async tarthepsi() { const l = Object.keys(F).filter(k => k.startsWith('t-') && String(F[k]).trim()).map(k => { const d = S.doner[k.slice(2)], x = oku(k, 'kg', d.kod + ' kilosu'); if (!(x > 0 && x <= 300)) dur(d.kod + ' kilosu yanlış.'); return ['doner', { ...d, kg: x }]; }); if (!l.length) dur('Hiç kilo yazmadın.'); const uz = l.find(([, d]) => Math.abs(d.kg - d.hedefKg) > d.hedefKg * .2); if (uz && !F.uzakOnay) { F.uzakOnay = 1; dur(`${uz[1].kod}: istenen ${kg(uz[1].hedefKg)}, yazdığın ${kg(uz[1].kg)}. Doğruysa tekrar kaydet.`); } await V.yaz(l); bitti(l.length + ' döner tartıldı'); },
  async stokekle() { const m = S.musteri[F.kod]; if (!m) dur('Kimin döneri olduğunu seç.'); const k = oku('kg', 'kg', 'Kilo'), y = oku('yas', 'tam', 'Kaç gün önce yapıldığı'); if (!(k > 0 && k <= 300)) dur('Kiloyu yaz.'); if (!Number.isInteger(y) || y < 1 || y > 365) dur('Gün 1 ile 365 arasında olmalı.'); await V.yaz([['doner', { id: V.yeniId(), kod: F.kod, hedef: null, gun: C.gunEkle(bugun(), -y), hedefKg: k, kg: k, oran: C.oranTamam(m) ? { gogus: m.gogus, but: m.but, deri: m.deri } : null, disaridan: true, durum: 'stok' }]]); bitti('Dolaba eklendi'); },
  async listeden(id) { await V.yaz([['doner', { ...S.doner[id], durum: 'stok', hedef: null, sevkGun: null, sebep: null }]]); soyle('Dolapta'); },
  async cikar(id) { await V.yaz([['doner', { ...S.doner[id], durum: 'cikarildi', hedef: null, sevkGun: null, sebep: F.sebep, cikisGun: bugun() }]]); bitti('Stoktan çıkarıldı'); },
  async teslimgeri(id) { await V.yaz([['doner', { ...S.doner[id], durum: 'arac', teslimGun: null, fiyat: null }]]); soyle('Teslim geri alındı. Aldığın para yazılıysa onu ayrıca düzelt.'); },
  async sevk(id) { const d = S.doner[id]; if (d.durum === 'liste') await V.yaz([['doner', { ...d, durum: 'stok', hedef: null, sevkGun: null }]]); else await V.yaz([['doner', { ...d, durum: 'liste', hedef: F.kod, sevkGun: G }]]); },
  async paray() { if (!F.kod) dur('Kim olduğunu seç.'); const t = oku('tutar', 'para', 'Tutar'); if (!(t > 0)) dur('Tutarı yaz.'); const e = S.hareket[F.id] || {}, sk = F.tip === 'satis' ? oku('skg', 'buyuk', 'Kilo', true) : null; await V.yaz([['hareket', { ...e, id: F.id || V.yeniId(), gun: G, kod: F.kod, tip: F.tip, tutar: C.r2(t), yontem: F.tip === 'odeme' ? F.yontem : null, kg: sk, not: F.tip === 'odeme' ? '' : (F.not || '').trim() }]]); bitti(); },
  bitti(k) { if (F.saat[k]) { delete F.saat[k]; F[k] = ''; } else { F.saat[k] = V.saat(); F[k] = '0'; } kirli = true; },
  async teraziy() { const x = { id: G, gun: G, saat: {} };['gogus', 'but', 'deri'].forEach(k => { x[k] = oku(k, 'buyuk', BAS(C.ET[k]), true); if (x[k] === 0 && F.saat[k]) x.saat[k] = F.saat[k]; }); const bos = x.gogus == null && x.but == null && x.deri == null; if (bos && !S.terazi[G]) dur('Hiçbir şey yazmadın.'); await V.yaz([...(bos ? [['terazi', S.terazi[G], true]] : [['terazi', x]]), ...C.hepsi(S.goruldu).filter(g => g.id.startsWith('terazi-' + G)).map(g => ['goruldu', g, true])]); bitti(); },
  myeni(t) { const n = Math.max(0, ...Object.keys(S.musteri).filter(k => k[0] === t).map(k => Number(k.slice(1)))) + 1; location.hash = 'musteri-' + t + n; },
  async musteriy(k) {
    const m = S.musteri[k] || { id: k, fiyatlar: [] }, b = k[0] === 'B', y = { ...m, ad: (F.ad || '').trim(), nakit: F.nakit === 'e', aktif: F.aktif === 'e' }; if (!y.ad) dur('Adını yaz.');
    if (b) { ['gogus', 'but', 'deri'].forEach(x => { y[x] = oku(x, 'oran', BAS(C.ET[x])); }); if (!C.oranTamam(y)) dur('Oranların toplamı 100 olmalı.'); const f = oku('fiyat', 'para', 'Fiyat', true); if (f === 0) dur('Fiyat 0 olamaz.'); const g = F.fgun === 'g' ? '2020-01-01' : F.fgun === 'y' ? C.gunEkle(bugun(), 1) : bugun(); if (f != null && f !== C.fiyatAt(m, g)) y.fiyatlar = C.fiyatYaz(m.fiyatlar, f, g); }
    await V.yaz([['musteri', y]]); bitti(); location.hash = 'musteriler';
  },
  async ayary() {
    const y = { id: bugun(), gun: bugun(), teyitli: F.teyitli === 'e' }; ORAN.forEach(([, l]) => l.forEach(([k, ad]) => { y[k] = oku(k, 'para', ad, k === 'kgKanat' || k === 'kgGogus'); }));
    if (Math.abs(y.gogusPay + y.butPay - 100) > .001) dur('Göğüs ve but payı toplamı 100 olmalı.'); ['kanat', 'gogusEt', 'butEt', 'kgKanat', 'kgGogus', 'prim', 'marineArtis', 'kdv'].forEach(k => { if (y[k] > 100) dur('Yüzdeler 100\'ü geçemez.'); }); if (!y.gogusEt || !y.butEt || (y.kgKanat || 0) + (y.kgGogus || 0) > 100) dur('Et oranlarını kontrol et.'); if (y.kgGogus === 0) y.kgGogus = null; if (y.kirmizi <= y.sari) dur('Kırmızı gün, sarı günden büyük olmalı.');
    y.tarif = F.tarif.map((_, i) => (F['ta' + i].trim() ? { ad: F['ta' + i].trim(), kg: oku('tk' + i, 'kg', F['ta' + i] + ' kilosu'), fiyat: oku('tf' + i, 'para', F['ta' + i] + ' fiyatı') } : null)).filter(Boolean); y.giderler = F.giderler.map((_, i) => (F['ga' + i].trim() ? { ad: F['ga' + i].trim(), tutar: oku('gt' + i, 'para', F['ga' + i] + ' tutarı') } : null)).filter(Boolean);
    await V.yaz([['ayar', y]]); bitti('Oranlar bugünden geçerli');
  },
  async kisiekle(t) { const a = (F['k-' + t] || '').trim(); if (!a) dur('Adını yaz.'); if (C.hepsi(S.kisi).some(k => k.tip === t && k.aktif && k.ad === a)) dur('Bu ad zaten var.'); await V.yaz([['kisi', { id: V.yeniId(), tip: t, ad: a, aktif: true }]]); bitti('Eklendi'); },
  async kisisil(id) { if (ikiKere('ko-' + id)) { await V.yaz([['kisi', { ...S.kisi[id], aktif: false }]]); bitti('Listeden çıkarıldı'); } },
  primayar(id) { const u = C.uyarilar(S, bugun()).find(x => x.id === id); F['pa-' + id] = 1; F['pt-' + id] = u.h.oneri; }, primaz(id) { F['pt-' + id] = Math.max(0, F['pt-' + id] - 50); }, primcok(id) { F['pt-' + id] += 50; },
  primver(id) { const u = C.uyarilar(S, bugun()).find(x => x.id === id); return primYaz(id, F['pt-' + id] ?? u.h.oneri); }, primyok: id => primYaz(id, 0), primgeri: async id => { await V.yaz([['parti', { ...S.parti[id], prim: null }]]); soyle('Prim yeniden onay bekliyor'); },
  gordum: id => V.yaz([['goruldu', { id, gun: bugun() }]]),
  ozet(k) { const x = C.hesap(S, k), y = `${tarih(bugun())} hesap özeti\n${x.satirlar.slice(0, 15).reverse().map(s => `${tarih(s.gun)}: ${s.tip === 'mal' ? kg(s.kg) + ' döner' : s.tip === 'odeme' ? 'ödeme' : s.not || 'diğer'} ${tlk(s.tutar)}`).join('\n')}\nKalan borç: ${tlk(x.borc)}`; return navigator.clipboard.writeText(y).then(() => soyle('Kopyalandı. WhatsApp\'a yapıştır.'), () => soyle('Kopyalanamadı.', true)); },
  resimkaydet() { resimler.forEach((r, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(blobYap(r)); a.download = r.ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }, i * 400)); soyle('Kaydedilmediyse resme uzun basıp kaydet.'); },
  async resimpaylas() { const f = resimler.map(r => new File([blobYap(r)], r.ad, { type: 'image/png' })); if (!(navigator.canShare && navigator.canShare({ files: f }))) dur('Bu cihaz doğrudan göndermiyor. Resmi kaydedip WhatsApp\'tan gönder.'); try { await navigator.share({ files: f }); } catch (e) { if (e.name !== 'AbortError') dur('Gönderilemedi. Resmi kaydedip WhatsApp\'tan gönder.'); } },
  async al(id) { const d = U.liste.flatMap(x => x.donerler).find(x => x.id === id); let k = d.kg; if (!d.tartildi || F['kf-' + id]) { k = oku('e-' + id, 'kg', 'Etiketteki kilo'); if (!(k > 0 && k <= 300)) dur('Etiketteki kiloyu yaz.'); if (Math.abs(k - d.kg) > d.kg * .2 && !F['eo-' + id]) { F['eo-' + id] = 1; dur(`Listede ${kg(d.kg)}, yazdığın ${kg(k)}. Doğruysa tekrar Aldım'a bas.`); } } await V.cagir('soforAl', id, k); },
  kfark(id) { F['kf-' + id] = 1; }, birak: id => V.cagir('soforBirak', id), baska(k) { F['pb-' + k] = 1; },
  async teslimt(k, b) { await V.cagir('soforTeslim', k, Number(b.dataset.t)); soyle(k + ' teslim edildi'); },
  async teslimp(k) { const n = U.liste.find(x => x.hedef === k).nakit; await V.cagir('soforTeslim', k, n ? oku('p-' + k, 'para', 'Aldığın para') : 0); soyle(k + ' teslim edildi'); },
  async sayy() { const o = {}; U.kodlar.forEach(k => { const n = oku('n-' + k, 'tam', k); if (!Number.isInteger(n)) dur(k + ' tam sayı olmalı.'); o[k] = n; }); await V.cagir('soforSayim', o); bitti('Sayım gönderildi'); location.hash = 'ana'; },
  async gelenyaz() { if (!F.tur) dur('Ne geldiğini seç.'); const k = oku('kg', 'buyuk', 'Kilo'), f = (F.yenifirma || '').trim() || F.kimden; if (!(k > 0)) dur('Kiloyu yaz.'); if (!f) dur('Kimden geldiğini seç.'); await V.cagir('depocuMal', { tur: F.tur, kg: k, kimden: f, saat: F.saat || V.saat() }); bitti(); },
  async gelensil(id) { if (ikiKere('gs-' + id)) { await V.cagir('depocuMalSil', id); bitti('Silindi'); } },
  async rol(v) { rol = v; await V.yukle(rol); location.hash = 'ana'; }, bastan() { V.bastan(); soyle('Örnekler yenilendi'); },
  bos() {}
};

// ---- Çizim ----
let tasi = null, sonHash = null;
const rolVeri = async () => { if (rol === 'sofor') U = await V.cagir('soforVeri'); if (rol === 'depocu') U = await V.cagir('depocuVeri'); };
function ciz(odak) {
  let ic; const i = R.ad.length;
  if (yukleniyor) ic = h`<main><div class="toplam">Açılıyor</div></main>`; else if (!rol) ic = giris();
  else if (rol === 'sofor') ic = SF[R.ad === 'sayim' ? 'sayim' : 'sofor'](); else if (rol === 'depocu') ic = SF[R.ad === 'gelen' ? 'gelen' : 'depocu']();
  else if (R.ad === 'dn' && F.kg == null && S.doner[R.p]) { F.kg = S.doner[R.p].kg != null ? sayi(S.doner[R.p].kg, 3) : ''; ic = E.dn(R.p); } else ic = (E[R.ad] || E.ana)(R.p);
  app.innerHTML = ic.s + (V.deneme() && rol && (rol !== 'sahip' || R.ad === 'isler') ? `<main style="padding-top:0"><button type="button" class="btn ac kaydet" data-i="kisidegis" id="kisidegis">Denemede kişi değiştir</button></main>` : '');
  if (odak === 'sayfa') { scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }); } else if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
}
A.kisidegis = () => { rol = null; };
async function git() {
  const [ad, ...q] = decodeURIComponent(location.hash.slice(1)).split('-'); if (sonHash === location.hash && !tasi) return; sonHash = location.hash; R = { ad: ad || 'ana', p: q.join('-') };
  if (R.ad === 'cik' && !V.deneme()) { await V.cik(); rol = null; U = null; location.hash = 'ana'; return; } // düğmesi yok: başka hesaba geçmek için adrese #cik yazılır
  if (R.ad === 'ana' || R.ad === 'isler') G = bugun(); F = tasi || {}; tasi = null; kirli = false; if (!yukleniyor) { try { await rolVeri(); } catch (e) { soyle(e.message, true); } ciz('sayfa'); }
}
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-i]'); if (!b || mesgul) return; mesgul = true; const y = scrollY, ad = R.ad;
  try { await A[b.dataset.i](b.dataset.v, b); await rolVeri(); } catch (x) { soyle(x.bizden ? x.message : 'Bir sorun oldu. Tekrar dene.', true); if (!x.bizden) console.error(x); }
  mesgul = false; if (ad === R.ad && (location.hash === sonHash || !sonHash)) { ciz(b.id); if (b.dataset.i !== 'duzelt') scrollTo(0, y); }
});
app.addEventListener('input', e => { const k = e.target.dataset.f; if (!k) return; F[k] = e.target.value; kirli = true; const c = document.getElementById('canli'); if (c && CANLI[R.ad]) c.innerHTML = coz(CANLI[R.ad]()); });
app.addEventListener('submit', async e => { e.preventDefault(); if (mesgul) return; mesgul = true; try { await V.gir(document.getElementById('eposta').value.trim(), document.getElementById('sifre').value); rol = await V.oturum(); if (!rol) dur('Bu hesaba yetki verilmemiş.'); await V.yukle(rol); await rolVeri(); ciz('sayfa'); } catch (x) { soyle(x.bizden ? x.message : 'Girilemedi.', true); } mesgul = false; });
addEventListener('hashchange', git);
// Başka cihazdaki değişiklikler: ekrana dönünce ve dakikada bir. Yazı yazılırken yenilenmez.
const tazele = async () => { if (V.deneme() || !rol || kirli || mesgul || document.hidden || Object.keys(F).some(k => k !== 'dolu' && F[k] && /^(id|silOnay|p-|e-|n-|t-)/.test(k)) || document.activeElement?.tagName === 'INPUT') return; try { await V.yukle(rol); await rolVeri(); if (!kirli && !mesgul) { const y = scrollY; F = R.ad === 'oranlar' || R.ad === 'musteri' || R.ad === 'gunsonu' ? {} : F; ciz(); scrollTo(0, y); } } catch (e) {} };
setInterval(tazele, 60000); document.addEventListener('visibilitychange', tazele);
(async () => {
  const d = await new Promise(r => { const w = window.claude?.hot; w?.ready ? w.ready(r) : r(w?.data); }); window.claude?.hot?.snapshot?.(() => ({ rol, F, G }));
  try { if (V.deneme()) { rol = d?.rol || null; await V.yukle(rol); } else { rol = await V.oturum(); if (rol) await V.yukle(rol); } if (rol) await rolVeri(); } catch (e) { soyle(e.message, true); }
  yukleniyor = false; if (d?.F && Object.keys(d.F).length) tasi = d.F; await git(); if (d?.G) G = d.G; ciz();
})();
}
