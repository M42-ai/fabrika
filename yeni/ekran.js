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
const sayfa = (renk, ad, ic, geri = '#isler') => h`<header class="bas ${renk}"><div><a class="geri" href="${geri}">‹ Geri</a><h1 tabindex="-1">${ad}</h1></div></header><main>${ic}</main>`;
const btn = (i, ad, sinif = '', v = '') => h`<button type="button" class="btn ${sinif}" id="b-${i}-${v}" data-i="${i}" data-v="${v}">${ad}</button>`;
const alan = (k, ad, tip, birim, ipucu) => h`<div><label for="f-${k}">${ad}</label><div class="alan"><input id="f-${k}" data-f="${k}" inputmode="${tip === 'yazi' ? 'text' : 'decimal'}" autocomplete="off" value="${F[k] ?? ''}">${birim && h`<span>${birim}</span>`}</div>${ipucu && h`<p class="ipucu">${ipucu}</p>`}</div>`;
const sec = (k, ad, l) => h`<fieldset><legend>${ad}</legend><div class="sec">${l.map(x => { const [v, y] = Array.isArray(x) ? x : [x, x], on = Array.isArray(F[k]) ? F[k].includes(v) : F[k] === v; return h`<button type="button" id="s-${k}-${v}" data-i="sec" data-k="${k}" data-v="${v}" aria-pressed="${String(on)}" class="${on ? 'on' : ''}">${y}</button>`; })}</div></fieldset>`;
const gunSec = (ileri = 0) => h`<div class="gun"><button type="button" class="btn ac" id="g-geri" data-i="gun" data-v="-1" aria-label="Önceki gün">‹</button><span>${BAS(once(G))}${Math.abs(C.gunFark(G, bugun())) < 2 && ', ' + tarih(G)}</span><button type="button" class="btn ac" id="g-ileri" data-i="gun" data-v="1" aria-label="Sonraki gün"${C.gunFark(bugun(), G) >= ileri ? new Ham(' disabled') : ''}>›</button></div>`;
const kaydet = (i, ad) => h`${btn(i, F.id ? 'Değişikliği kaydet' : ad, 'kaydet')}${F.id && h`<div class="btns" style="margin-top:12px">${btn('vazgec', 'Vazgeç', 'ac')}${btn('sil', F.silOnay ? 'Evet, sil' : 'Bu kaydı sil', F.silOnay ? 'kir' : 'ac')}</div>`}`;
const duz = (t, k) => h`<button type="button" class="btn ac kck" id="d-${k.id}" data-i="duzelt" data-t="${t}" data-v="${k.id}">Düzelt</button>`;
const canli = () => h`<div class="canli" id="canli" aria-live="polite">${CANLI[R.ad] ? CANLI[R.ad]() : ''}</div>`;
const n0 = (k, tip) => { const x = C.sayiOku(F[k], tip); return x > 0 ? x : 0; };
const p = (...x) => h`<p>${x}</p>`;
const bugunku = (t, g = G) => C.hepsi(S[t]).filter(x => x.gun === g);
const teyitsiz = () => !ayar().teyitli && h`<div class="dikkat">Oranlar önceki projeden geldi, henüz doğrulanmadı. <a class="link" href="#oranlar">Oranlara bak</a></div>`;
const donSatir = d => `${d.gun === bugun() ? 'bugün yapıldı' : C.gunFark(d.gun, bugun()) + ' günlük'}${d.kg == null ? ', tartılmadı' : ''}`;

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
  if (u.tip === 'prim') { const t = F['pt-' + id] ?? u.h.oneri; return h`<section class="is"><h2>${u.p.isciler.join(' ve ')} ${kg(u.h.fark)} fazla et çıkardı</h2><p>${once(u.p.gun) !== 'bugün' && BAS(once(u.p.gun)) + '. '}Bu etin değeri ${tl(u.h.deger)}. Yüzde ${sayi(ayar().prim)} prim önerildi${u.p.isciler.length > 1 && ', eşit bölünür'}.</p>${F['pa-' + id] ? h`<div class="ayar"><button type="button" class="btn ac" id="az-${id}" data-i="primaz" data-v="${id}" aria-label="50 lira azalt">−</button><b aria-live="polite">${tl(t)}</b><button type="button" class="btn ac" id="cok-${id}" data-i="primcok" data-v="${id}" aria-label="50 lira artır">+</button></div>` : ''}<div class="btns">${btn('primver', t ? tl(t) + ' prim ver' : 'Prim yok', '', id)}${!F['pa-' + id] && [btn('primayar', 'Tutarı değiştir', 'ac', id), btn('primyok', 'Prim yok', 'ac', id)]}</div></section>`; }
  const k = (b, m, d) => h`<section class="is"><h2>${b}</h2><p>${m}</p><div class="btns">${d}</div></section>`, git = (a, y) => h`<a class="btn ac" href="#${a}">${y}</a>`;
  if (u.tip === 'eski') return k(`${u.d.kod} döneri ${u.gun} gündür dolapta`, `${kg(C.donerKg(u.d))}. ${ayar().kirmizi} günü geçti, önce bu gitmeli.`, git('dn-' + u.d.id, 'Bu dönere bak'));
  if (u.tip === 'sayim') { const e = u.fark.reduce((a, x) => a + x.kayit - x.sayilan, 0); return k(e > 0 ? `Sayımda ${e} döner eksik çıktı` : e < 0 ? `Sayımda ${-e} döner fazla çıktı` : 'Sayım kayda uymuyor', u.fark.map(x => `${x.kod}: kayıtta ${x.kayit}, sayımda ${x.sayilan}`).join('. ') + '.', [gor, git('doner', 'Dönerlere bak')]); }
  if (u.tip === 'terazi') return k(`${BAS(C.ET[u.et])} ${kg(Math.abs(u.fark))} ${u.fark < 0 ? 'eksik' : 'fazla'}`, `${BAS(once(u.gun))}${u.saat ? ' saat ' + u.saat : ''}: hesaba göre ${kg(u.olmali)} kalmalıydı, ${u.kalan ? kg(u.kalan) + ' kaldı' : 'bitti'}.`, [gor, git('gunsonu', 'Gün sonuna bak')]);
  if (u.tip === 'fiyatsiz') return k(`${u.mal.length} malın alış fiyatı yok`, u.mal.slice(0, 4).map(m => `${once(m.gun)} ${TUR[m.tur].ad} ${kg(m.kg)}`).join(', ') + '. Fiyat yazılmadan maliyet ve prim hesaplanmaz.', u.mal.slice(0, 4).map(m => h`<button type="button" class="btn ac" id="d-${m.id}" data-i="duzelt" data-t="mal" data-v="${m.id}">${TUR[m.tur].ad} fiyatını yaz</button>`));
  if (u.tip === 'mfiyat') return k(`${u.m.id} müşterisinin fiyatı yok`, 'Teslim edilen döner borcuna yazılamadı.', git('musteri-' + u.m.id, 'Fiyatı yaz'));
  if (u.tip === 'ham') return k(`${TUR[u.tur].ad}: gelenden fazla işlenmiş`, `${kg(u.kg)} için mal girişi yok. Gelen mal eksik yazılmış olabilir.`, git('girtavuk', 'Gelen tavuğu yaz'));
  if (u.tip === 'cig') return k(`${BAS(C.ET[u.et])}: çıkandan fazla soslanmış`, `${kg(u.kg)} için et girişi yok.`, git('giret', 'Çıkan eti yaz'));
  return k(`${u.siparis.length} eski sipariş yapılmadı`, u.siparis.slice(0, 6).map(s => `${s.kod} ${kg(s.kg)}`).join(', ') + '.', git('siparis', 'Siparişe bak'));
};
const chip = d => h`<a class="${C.yasRenk(d, bugun(), ayar())}" href="#dn-${d.id}"><b>${kg(C.donerKg(d))}</b>${donSatir(d)}${d.durum === 'liste' && ', ' + d.hedef + ' listesinde'}</a>`;
const grupla = (l, f) => [...new Set(l.map(d => d.kod))].sort(C.kodSira).map(k => h`<div class="grup"><strong>${k}</strong><div class="don">${l.filter(d => d.kod === k).map(f)}</div></div>`);
const sipDurum = s => h`<div class="sat"><div><strong>${s.kod}, ${kg(s.kg)}</strong>${s.gun < bugun() && h`<small>${tarih(s.gun)} siparişi</small>`}</div><button type="button" id="y-${s.id}" class="btn kck ${s.yapildi ? '' : 'ac'}" data-i="isaret" data-v="${s.id}" aria-pressed="${String(s.yapildi)}">${s.yapildi ? (F['ge-' + s.id] ? 'Geri al?' : 'Yapıldı ✓') : 'Yapılmadı'}</button></div>`;
const E = {
  ana() {
    const b = bugun(), m = bugunku('mal', b), sp = bugunku('siparis', b), dl = C.dolap(S, b), n = C.uyarilar(S, b).length;
    return h`<main class="ana"><div class="ust"><h1 tabindex="-1">${tarihUzun(b)}</h1>${V.deneme() && h`<p class="ornek">Deneme: rakamlar örnektir</p>`}</div>
    <a class="bak ${n ? '' : 'yok'}" id="git-bak" href="#bak"><span>${n ? `Bakman gereken ${n} şey var` : 'Bakman gereken bir şey yok'}</span><span aria-hidden="true">›</span></a>
    <nav class="dort"><a class="t" id="git-tavuk" href="#tavuk"><span>Gelen tavuk</span><b>${kg(C.r2(C.topla(m, x => x.kg)))}</b><small>${m.length ? `bugün ${m.length} kez geldi` : 'bugün gelmedi'}</small></a>
    <a class="s" id="git-siparis" href="#siparis"><span>Sipariş</span><b>${sp.filter(x => x.durum === 'yapildi').length} / ${sp.length}</b><small>döner yapıldı</small></a>
    <a class="d" id="git-doner" href="#doner"><span>Hazır döner</span><b>${dl.length} tane</b><small>${kg(C.r2(C.topla(dl, C.donerKg)))}</small></a>
    <a class="a" id="git-alacak" href="#alacak"><span>Alacak</span><b>${tl(C.alacak(S).borc)}</b><small>müşterilerin borcu</small></a></nav>
    <a class="bak is-git" id="git-isler" href="#isler"><span>Kayıt gir</span><span aria-hidden="true">›</span></a></main>`;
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
    return sayfa('s', 'Sipariş', l.length ? h`<div class="toplam">${y.length} yapıldı, ${n.length} kaldı</div><div class="cubuk"><i style="width:${y.length / l.length * 100}%"></i></div>${n.length > 0 && h`<h2>Yapılmayanlar</h2>${n.map(sipDurum)}`}${y.length > 0 && h`<h2>Yapılanlar</h2>${y.map(sipDurum)}`}` : h`<div class="toplam">Sipariş yok</div>`, '#ana');
  },
  doner() {
    const b = bugun(), l = C.dolap(S, b), s = C.soktakiler(S, b), a = ayar(), ar = C.hepsi(S.doner).filter(d => d.durum === 'arac');
    return sayfa('d', 'Hazır döner', h`<div class="toplam">${l.length} tane, ${kg(C.r2(C.topla(l, C.donerKg)))}</div><p class="alt">Yukarıdaki dolapta. Sarı: ${a.sari} günü geçti. Kırmızı: ${a.kirmizi} günü geçti.</p>${grupla(l, chip)}
    ${s.length > 0 && h`<h2>Şokta, yarın hazır: ${s.length} tane</h2>${grupla(s, chip)}`}${ar.length > 0 && h`<h2>Şoförde: ${ar.length} tane</h2>${grupla(ar, d => h`<a href="#dn-${d.id}"><b>${kg(C.donerKg(d))}</b>${d.hedef} için</a>`)}`}`, '#ana');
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
    return sayfa('a', 'Alacak', h`<div class="toplam">${tl(t.borc)}</div><p class="alt">Dokun, hesabını gör${t.fazla > 0 && '. Fazla ödeyenlere ' + tl(t.fazla) + ' borcumuz var'}</p>${l.map(({ m, x }) => h`<a class="kisi" id="git-${m.id}" href="#hesap-${m.id}"><span><strong>${m.id} ${m.ad}</strong><small>${x.sonOdeme ? 'Son ödeme ' + once(x.sonOdeme) : 'Ödeme yok'}</small></span><b>${x.borc > 0 ? tl(x.borc) : x.borc < 0 ? tl(-x.borc) + ' fazla' : 'Borcu yok'}</b></a>`)}`, '#ana');
  },
  hesap(k) {
    const m = S.musteri[k]; if (!m) return E.alacak(); const x = C.hesap(S, k), hep = F.hepsi, l = hep ? x.satirlar : x.satirlar.slice(0, 30);
    const ad = s => (s.tip === 'mal' ? kg(s.kg) + ' döner aldı' : s.tip === 'odeme' ? 'Para verdi' : s.tip === 'satis' ? (s.not || 'Başka mal') + (s.kg ? ' ' + kg(s.kg) : '') : s.not || 'Eski borç');
    return sayfa('a', k + ' ' + m.ad, h`<div class="toplam">${x.borc > 0 ? tlk(x.borc) + ' borcu var' : x.borc < 0 ? tlk(-x.borc) + ' alacağı var' : 'Borcu yok'}</div><p class="alt">${m.nakit ? 'Nakit ödüyor' : 'Hesaba gönderiyor'}${C.fiyatAt(m, bugun()) != null && ', kilosu ' + tlk(C.fiyatAt(m, bugun()))}</p><div class="btns"><a class="btn ac" href="#girpara-${k}">Para aldım</a>${btn('ozet', 'Hesabı kopyala', 'ac', k)}</div>
    <h2>Hareketler</h2>${l.map(s => h`<div class="sat"><div><strong>${ad(s)}</strong><small>${tarih(s.gun)}, ${once(s.gun)}${s.kimden && ', ' + s.kimden + ' stoğundan'}${s.yontem && ', ' + s.yontem}${s.kaynak === 'sofor' && ', şoför aldı'}</small></div><b>${s.tutar == null ? 'fiyat yok' : (s.tutar < 0 ? '− ' : '+ ') + tlk(Math.abs(s.tutar))}</b></div>`)}${!hep && x.satirlar.length > 30 && btn('hepsi', 'Hepsini göster', 'ac kaydet')}`, '#alacak');
  },
  isler() {
    const b = bugun(), t = C.dolap(S, b).filter(d => d.kg == null).length, l = (a, y, z) => h`<a class="kisi" id="git-${a}" href="#${a}"><span><strong>${y}</strong>${z && h`<small>${z}</small>`}</span><b aria-hidden="true">›</b></a>`;
    return sayfa('i', 'Kayıt gir', h`<h2 style="margin-top:6px">Her gün</h2><div class="iki">${l('girtavuk', 'Tavuk geldi')}${l('giret', 'Et çıkarıldı', 'işçi, kilo, prim')}${l('girsos', 'Et soslandı')}${l('girsiparis', 'Sipariş ver', 'usta listesi ve resmi')}${l('girtarti', 'Döner tart', t ? t + ' döner tartılmadı' : 'hepsi tartıldı')}${l('girsofor', 'Şoför listesi')}${l('girpara', 'Para aldım', 'başka satış, eski borç')}${l('gunsonu', 'Gün sonu', 'ne kadar et kaldı')}</div>
    <h2>Ara sıra</h2><div class="iki">${l('musteriler', 'Müşteriler', 'oran ve fiyat')}${l('maliyet', 'Maliyet ve kâr')}${l('isciler', 'İşçi ücretleri')}${l('sayimlar', 'Şoför sayımları')}${l('oranlar', 'Oranlar ve ücretler', ayar().teyitli ? '' : 'doğrulanmadı')}${l('kisiler', 'Usta, işçi, firma')}</div>${!V.deneme() && btn('cik', 'Çıkış yap', 'ac kaydet')}`, '#ana');
  },
  girtavuk() {
    if (!F.saat && !F.id) F.saat = V.saat(); const l = bugunku('mal');
    return sayfa('t', 'Tavuk geldi', h`${gunSec()}${sec('tur', 'Ne geldi?', Object.entries(TUR).map(([k, x]) => [k, x.ad]))}<div class="alanlar">${alan('kg', 'Kaç kilo?', 'buyuk', 'kg')}${alan('fiyat', 'Alış fiyatı', 'para', '₺/kg', 'KDV hariç. Sonra da yazabilirsin.')}${alan('saat', 'Saat', 'yazi')}</div>${sec('kimden', 'Kimden?', kisiler('firma'))}${alan('yenifirma', 'Listede yoksa adını yaz', 'yazi')}${canli()}${kaydet('maly', 'Kaydet')}
    ${l.length > 0 && h`<h2>${BAS(once(G))} gelenler</h2>${l.map(m => h`<div class="sat"><div><strong>${TUR[m.tur].ad}, ${kg(m.kg)}</strong><small>${m.saat}, ${m.kimden || '?'}, ${m.fiyat ? tlk(m.fiyat) + '/kg' : 'fiyat yok'}</small></div>${duz('mal', m)}</div>`)}`}`);
  },
  giret() {
    const l = bugunku('parti'), hs = C.hamStok(S, G), st = F.tur && C.standart(F.tur, C.ayarAt(S, G)); F.isciler = F.isciler || [];
    const g = F.tur !== 'kemikliBut', b = F.tur === 'butun' || F.tur === 'kemikliBut', k = F.tur === 'butun' || F.tur === 'kanatliGogus';
    return sayfa('t', 'Et çıkarıldı', h`${gunSec()}${sec('tur', 'Ne işlendi?', Object.keys(hs).map(t => [t, `${TUR[t].ad}${hs[t] > .05 ? ' (' + kg(hs[t]) + ' var)' : ''}`]))}${F.tur ? h`<div class="alanlar">${alan('kg', 'Kaç kilo işlendi?', 'buyuk', 'kg')}${g && alan('gogus', 'Çıkan göğüs', 'buyuk', 'kg')}${b && alan('but', 'Çıkan but', 'buyuk', 'kg')}${k && alan('kanat', 'Çıkan kanat', 'buyuk', 'kg')}</div>${sec('isciler', 'Kim yaptı? (birden fazla olabilir)', kisiler('isci'))}${alan('yeniisci', 'Listede yoksa adını yaz', 'yazi')}${canli()}${kaydet('partiy', 'Kaydet')}` : ''}
    ${l.length > 0 && h`<h2>${BAS(once(G))} işlenenler</h2>${l.map(x => [partiSatir(x), h`<div class="btns" style="margin-bottom:14px">${duz('parti', x)}${x.prim != null && btn('primgeri', 'Prim kararını geri al', 'ac kck', x.id)}</div>`])}`}`);
  },
  girsos() {
    const l = bugunku('marine'), c = C.cigStok(S, G);
    return sayfa('t', 'Et soslandı', h`${gunSec()}<p class="alt">Deri soslanmaz, buraya yazılmaz.</p>${sec('et', 'Hangi et?', [['gogus', `Göğüs (${kg(c.gogus)} var)`], ['but', `Kemiksiz but (${kg(c.but)} var)`]])}<div class="alanlar">${alan('cig', 'Soslanmadan önce', 'buyuk', 'kg')}${alan('cikan', 'Soslandıktan sonra', 'buyuk', 'kg', 'Tartmadıysan boş bırak, hesapla bulunur.')}</div>${canli()}${kaydet('marineny', 'Kaydet')}
    ${l.length > 0 && h`<h2>${BAS(once(G))} soslananlar</h2>${l.map(m => { const x = C.marineHesap(S, m); return h`<div class="sat"><div><strong>${BAS(C.ET[m.et])}, ${kg(m.cig)} → ${kg(x.cikan)}</strong><small>${x.fark == null ? 'tartılmadı, hesaplandı' : Math.abs(x.fark) < .05 ? 'tam' : kg(Math.abs(x.fark)) + (x.fark < 0 ? ' eksik' : ' fazla')}</small></div>${duz('marine', m)}</div>`; })}`}`);
  },
  girsiparis() {
    const l = C.ustaListe(S, G, '*'), u = kisiler('usta'); F.adet = F.adet || 1; if (F.usta == null) F.usta = ''; const o = Object.keys(S.siparis).map(k => S.siparis[k].gun).filter(g => g < G).sort().pop();
    return sayfa('s', 'Sipariş ver', h`${gunSec(1)}${sec('kod', 'Kim için?', kodlar())}<div class="alanlar">${alan('kg', 'Bir döner kaç kilo?', 'kg', 'kg')}<div><label>Kaç tane?</label><div class="ayar" style="margin:0"><button type="button" class="btn ac" id="ad-az" data-i="adet" data-v="-1" aria-label="Azalt">−</button><b>${F.adet}</b><button type="button" class="btn ac" id="ad-cok" data-i="adet" data-v="1" aria-label="Artır">+</button></div></div></div>${u.length > 1 && sec('usta', 'Hangi usta?', [['', 'Ayırma'], ...u])}${canli()}${btn('sipy', 'Siparişe ekle', 'kaydet')}
    ${l.length ? h`<h2>${BAS(once(G))} için ${l.length} döner</h2><a class="btn kaydet" style="margin:4px 0 12px" id="git-liste" href="#liste">Usta listesinin resmini yap</a>${l.map(s => h`<div class="sat"><div><strong>${s.kod}, ${kg(s.kg)}</strong><small>göğüs ${kg(s.gogus)}, but ${kg(s.but)}, deri ${kg(s.deri)}${s.usta && ', ' + s.usta}</small></div>${s.durum === 'yapildi' ? h`<span class="et ok">Yapıldı</span>` : btn('sipsil', F['so-' + s.id] ? 'Evet, sil' : 'Sil', F['so-' + s.id] ? 'kir kck' : 'ac kck', s.id)}</div>`)}` : o ? btn('kopya', `${BAS(tarih(o))} siparişinin aynısını getir`, 'ac kaydet', o) : ''}`);
  },
  liste() {
    const us = [...new Set(bugunku('siparis').map(s => s.usta || ''))].filter(Boolean).sort(); if (F.lu == null) F.lu = '*'; const l = C.ustaListe(S, G, F.lu), eksik = l.some(s => s.gogus == null);
    setTimeout(resimYap); return sayfa('s', 'Usta listesi', h`${us.length > 0 && sec('lu', 'Kimin listesi?', [['*', 'Hepsi tek liste'], ...us])}${eksik && h`<div class="dikkat">Bazı dönerlerin oranı girilmemiş.</div>`}${l.length ? h`<div class="btns" style="margin-top:16px">${btn('resimkaydet', 'Telefona kaydet')}${btn('resimpaylas', 'WhatsApp ile gönder', 'ac')}</div><p class="ipucu">Olmazsa resme uzun bas, kaydet. Müşteri adı ve fiyat yazmaz.</p><div id="resim"></div>` : h`<div class="toplam">Sipariş yok</div>`}`, '#girsiparis');
  },
  girtarti() {
    const l = C.dolap(S, bugun()).filter(d => d.kg == null), y = kodlar();
    return sayfa('d', 'Döner tart', h`${l.length ? h`<p class="alt">Şoktan çıkan ${l.length} döner tartılmayı bekliyor. Etiketteki kiloyu yaz. Yazmazsan şoför alırken yazar.</p>${l.map(d => h`<div class="sat"><div><strong>${d.kod}, istenen ${kg(d.hedefKg)}</strong><small>${once(d.gun)} yapıldı</small></div><div class="alan"><input style="width:150px" id="f-t-${d.id}" data-f="t-${d.id}" inputmode="decimal" autocomplete="off" aria-label="${d.kod} ${kg(d.hedefKg)} dönerin tartısı" value="${F['t-' + d.id] ?? ''}"><span>kg</span></div></div>`)}${btn('tarthepsi', 'Yazdıklarımı kaydet', 'kaydet')}` : h`<div class="toplam">Hepsi tartıldı</div>`}
    <h2>Dolapta olup kayıtta olmayan döner</h2>${sec('kod', 'Kimin döneri?', y)}<div class="alanlar">${alan('kg', 'Etiketteki kilo', 'kg', 'kg')}${alan('yas', 'Kaç gün önce yapıldı?', 'tam', 'gün')}</div>${btn('stokekle', 'Dolaba ekle', 'kaydet')}`);
  },
  girsofor() {
    const b = bugun(); if (G < b) G = b; const hep = C.hepsi(S.doner).filter(d => d.durum === 'liste' && d.sevkGun === G), m = S.musteri[F.kod], uz = d => (m && d.oran ? Math.abs(d.oran.gogus - m.gogus) + Math.abs(d.oran.but - m.but) + Math.abs(d.oran.deri - m.deri) : 999);
    const l = C.dolap(S, b).filter(d => d.durum === 'stok' || (d.sevkGun === G && d.hedef === F.kod)), kendi = l.filter(d => d.kod === F.kod), baska = l.filter(d => d.kod !== F.kod).sort((x, y) => uz(x) - uz(y));
    const c = d => h`<button type="button" id="v-${d.id}" data-i="sevk" data-v="${d.id}" aria-pressed="${String(d.durum === 'liste')}" class="${C.yasRenk(d, b, ayar())} ${d.durum === 'liste' ? 'on' : ''}"><b>${d.kod !== F.kod && d.kod + ': '}${kg(C.donerKg(d))}${d.durum === 'liste' && ' ✓'}</b>${donSatir(d)}${d.kod !== F.kod && (uz(d) <= 10 ? ', oranı yakın' : ', oranı farklı')}</button>`;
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
    return sayfa('t', 'Gün sonu', h`${gunSec()}<p class="alt">Soslu etten ve deriden ne kaldı? Tahmini yazabilirsin. Boş bırakılan, hesaptaki gibi ertesi güne geçer.</p>${['gogus', 'but', 'deri'].map(k => h`<section class="is"><h2>${k === 'deri' ? 'Deri' : 'Soslu ' + C.ET[k]}</h2><p>Dünden ${kg(x.devir[k])}, bugün giren ${kg(C.r2(x.gir[k]))}, dönere giden ${kg(C.r2(x.cik[k]))}. <strong>Kalması gereken ${kg(x.olmali[k])}</strong>${x.olmali[k] < -.05 && ' (eksi çıktı, giriş eksik yazılmış)'}</p><div class="btns"><div class="alan" style="flex:1 1 200px"><input id="f-${k}" data-f="${k}" inputmode="decimal" autocomplete="off" aria-label="Kalan ${C.ET[k]}" placeholder="Kalan" value="${F[k] ?? ''}"><span>kg</span></div>${btn('bitti', F.saat[k] ? 'Bitti, saat ' + F.saat[k] : 'Şimdi bitti', F.saat[k] ? '' : 'ac', k)}</div></section>`)}${canli()}${btn('teraziy', 'Kaydet', 'kaydet')}`);
  },
  musteriler() { const l = C.hepsi(S.musteri).sort((a, b) => C.kodSira(a.id, b.id)); return sayfa('a', 'Müşteriler', h`<div class="btns" style="margin-bottom:14px">${btn('myeni', 'Yeni dönerci', '', 'B')}${btn('myeni', 'Döner almayan müşteri', 'ac', 'K')}</div>${l.map(m => h`<a class="kisi" id="git-${m.id}" href="#musteri-${m.id}"><span><strong>${m.id} ${m.ad}</strong><small>${m.aktif === false && 'Kapalı. '}${m.id[0] === 'B' && `göğüs ${sayi(m.gogus)}, but ${sayi(m.but)}, deri ${sayi(m.deri)}. `}${m.nakit ? 'Nakit' : 'Hesaba'}</small></span><b>${m.id[0] === 'B' && tlk(C.fiyatAt(m, bugun()))}</b></a>`)}`); },
  musteri(k) {
    const m = S.musteri[k], b = k[0] === 'B'; if (!F.dolu) { F.dolu = 1; F.ad = m ? m.ad : ''; F.nakit = m && m.nakit ? 'e' : 'h'; F.aktif = m && m.aktif === false ? 'h' : 'e'; if (b) ['gogus', 'but', 'deri'].forEach(x => { F[x] = m ? sayi(m[x]) : ''; }); const f = m && C.fiyatAt(m, bugun()); F.fiyat = f != null ? sayi(f) : ''; F.fgun = m && m.fiyatlar && m.fiyatlar.length ? 'b' : 'g'; }
    return sayfa('a', m ? k + ' ' + m.ad : 'Yeni müşteri: ' + k, h`${alan('ad', 'Adı (sadece sen ve baban görür)', 'yazi')}${b && h`<div class="alanlar">${alan('gogus', 'Göğüs', 'oran', '%')}${alan('but', 'But', 'oran', '%')}${alan('deri', 'Deri', 'oran', '%')}</div>${canli()}<p class="ipucu">Oran değişirse sadece yeni siparişlere uygulanır.</p>${alan('fiyat', 'Dönerin kilo fiyatı', 'para', '₺/kg')}${m && m.fiyatlar && m.fiyatlar.length ? sec('fgun', 'Yeni fiyat ne zaman başlasın?', [['b', 'Bugün'], ['y', 'Yarın']]) : ''}<p class="ipucu">Verilmiş dönerlerin tutarı değişmez.</p>`}${sec('nakit', 'Nasıl ödüyor?', [['e', 'Nakit, şoför alıyor'], ['h', 'Hesaba gönderiyor']])}${m && sec('aktif', 'Çalışıyor muyuz?', [['e', 'Evet'], ['h', 'Hayır, listelerde çıkmasın']])}${btn('musteriy', 'Kaydet', 'kaydet', k)}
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
    <h2>Aylık giderler</h2>${F.giderler.map((_, i) => h`<div class="satir2">${g('ga' + i, 'Gider adı')}${g('gt' + i, 'Tutar')}</div>`)}${sec('teyitli', 'Bu değerler doğru mu?', [['e', 'Evet, doğruladım'], ['h', 'Henüz emin değilim']])}${btn('ayary', 'Kaydet', 'kaydet')}`);
  },
  kisiler() { return sayfa('a', 'Usta, işçi, firma', [['usta', 'Döner ustaları'], ['isci', 'Et çıkaran işçiler'], ['firma', 'Tavuk aldığımız firmalar']].map(([t, b]) => h`<h2>${b}</h2>${C.hepsi(S.kisi).filter(k => k.tip === t && k.aktif).map(k => h`<div class="sat"><div><strong>${k.ad}</strong></div>${btn('kisisil', F['ko-' + k.id] ? 'Evet, çıkar' : 'Listeden çıkar', F['ko-' + k.id] ? 'kir kck' : 'ac kck', k.id)}</div>`)}<div class="alan"><input id="f-k-${t}" data-f="k-${t}" aria-label="${b}, yeni ad" placeholder="Yeni ad" autocomplete="off" value="${F['k-' + t] ?? ''}">${btn('kisiekle', 'Ekle', 'kck', t)}</div>`)); }
};
const partiSatir = x => { const y = C.partiHesap(S, x); return h`<div class="sat"><div><strong>${x.isciler.join(' ve ') || 'İşçi yazılmadı'}, ${kg(y.et)} et</strong><small>${kg(x.kg)} ${TUR[x.tur].ad.toLocaleLowerCase('tr-TR')} işledi. ${y.bekle != null && 'Olması gereken ' + kg(y.bekle) + '.'} Ücret ${tlk(y.ucret)}${x.prim > 0 && ', prim ' + tlk(x.prim)}.${y.fark < 0 && (y.deger != null ? ` Eksiğin değeri ${tl(-y.deger)}, işçiden kesilmez.` : ' İşçiden kesilmez.')}${y.fark > 0 && y.deger != null && ` Fazlanın değeri ${tl(y.deger)}.`}</small></div><b>${y.fark == null ? '?' : Math.abs(y.fark) < .05 ? 'tam' : kg(Math.abs(y.fark)) + (y.fark > 0 ? ' fazla' : ' eksik')}</b></div>`; };
const ORAN = [['Tavuktan çıkan', [['kanat', 'Bütün tavukta kanat', '%'], ['gogusPay', 'Gövdede göğüs payı', '%'], ['butPay', 'Gövdede but payı', '%'], ['gogusEt', 'Kemikli göğüsten et', '%'], ['butEt', 'Kemikli buttan et', '%'], ['kgKanat', 'Kanatlı göğüsten kanat', '%'], ['kgGogus', 'Kanatlı göğüsten et', '%'], ['marineArtis', 'Sosla ağırlık artışı', '%']]],
  ['İşçi ücreti ve prim', [['ucParcala', 'Bütün tavuk parçalama', '₺/kg'], ['ucGogus', 'Göğüs çıkarma', '₺/kg'], ['ucBut', 'But çıkarma', '₺/kg'], ['ucKanat', 'Kanat', '₺/kg'], ['prim', 'Fazla etin prim payı', '%']]],
  ['Fiyatlar', [['kdv', 'Alış KDV', '%'], ['deriFiyat', 'Deri', '₺/kg'], ['kanatSatis', 'Kanat satış', '₺/kg'], ['kemikSatis', 'Kemik satış', '₺/kg'], ['aylikKg', 'Aylık döner üretimi', 'kg']]],
  ['Uyarılar', [['sari', 'Döner sarı olsun', 'gün'], ['kirmizi', 'Döner kırmızı olsun', 'gün'], ['tolerans', 'Gün sonu farkı uyarısı', 'kg']]]];

// ---- Şoför ve depocu ----
const SF = {
  sofor() {
    const al = U.liste.map(x => ({ ...x, donerler: x.donerler.filter(d => d.durum === 'liste') })).filter(x => x.donerler.length), ar = U.liste.map(x => ({ ...x, donerler: x.donerler.filter(d => d.durum === 'arac') })).filter(x => x.donerler.length), para = C.topla(U.verilen, x => x.para);
    const ad = (d, k) => h`<strong>${kg(d.kg)}</strong>${d.kod !== k ? h`<small><strong>${d.kod}</strong> dönerlerinden al</small>` : ''}`;
    return h`<main><div class="ust"><h1 tabindex="-1">Teslimat</h1><p class="ornek">${tarihUzun(bugun())}</p></div>
    ${ar.length > 0 && h`<h2>Araçta</h2>${ar.map(x => { const t = x.donerler.some(d => d.tutar == null) ? null : C.r2(C.topla(x.donerler, d => d.tutar)); return h`<section class="is"><h2>${x.hedef}: ${x.donerler.length} döner</h2>${x.donerler.map(d => h`<div class="sat"><div>${ad(d, x.hedef)}</div>${btn('birak', 'Almadım', 'ac kck', d.id)}</div>`)}
      ${x.nakit ? h`<div class="toplam">${t == null ? 'Fiyat girilmemiş' : tlk(t)}</div><p>${t == null ? 'Tutarı Mehmet\'e sor.' : 'Alacağın para'}</p>${F['pb-' + x.hedef] || t == null ? h`${alan('p-' + x.hedef, 'Aldığın para (almadıysan 0)', 'para', '₺')}${btn('teslimp', 'Teslim ettim', 'kaydet', x.hedef)}` : h`<div class="btns"><button type="button" class="btn" id="tt-${x.hedef}" data-i="teslimt" data-v="${x.hedef}" data-t="${t}">${tlk(t)} aldım, teslim ettim</button>${btn('baska', 'Farklı para verdi', 'ac', x.hedef)}</div>`}` : h`<p style="margin-top:12px">Para alma. Hesaba gönderiyor.</p>${btn('teslimp', 'Teslim ettim', '', x.hedef)}`}</section>`; })}`}
    <h2>Dolaptan alınacak</h2>${al.length ? al.map(x => h`<section class="is"><h2>${x.hedef} için</h2>${x.donerler.map(d => h`<div class="sat sof"><div>${ad(d, x.hedef)}${!d.tartildi && h`<small>etiketteki kiloyu yaz</small>`}</div>${!d.tartildi || F['kf-' + d.id] ? h`<div class="alan"><input id="f-e-${d.id}" data-f="e-${d.id}" inputmode="decimal" autocomplete="off" aria-label="Etiketteki kilo" value="${F['e-' + d.id] ?? ''}">${btn('al', 'Aldım', 'kck', d.id)}</div>` : h`<div class="btns">${btn('al', 'Aldım', 'kck', d.id)}${btn('kfark', 'Kilo farklı', 'ac kck', d.id)}</div>`}</div>`)}</section>`) : h`<p class="alt">${ar.length ? 'Hepsini aldın.' : 'Bugün için liste yok.'}</p>`}
    ${U.verilen.length > 0 && h`<h2>Bugün verdiklerin</h2>${U.verilen.map(x => h`<div class="sat"><div><strong>${x.hedef}, ${x.adet} döner</strong><small>${kg(x.kg)}</small></div><b>${x.para > 0 && tlk(x.para)}</b></div>`)}${para > 0 && h`<div class="sat"><div><strong>Üstündeki nakit</strong></div><b>${tlk(para)}</b></div>`}`}
    <a class="btn ac kaydet" href="#sayim">Dolabı say</a>${!V.deneme() && btn('cik', 'Çıkış yap', 'ac kaydet')}</main>`;
  },
  sayim() { return sayfa('d', 'Dolabı say', h`<p class="alt">Etikette yazan koda göre kaç döner var? Yoksa 0 yaz.</p>${U.kodlar.map(k => h`<div class="sat"><div><strong>${k}</strong></div><input style="width:130px" id="f-n-${k}" data-f="n-${k}" inputmode="numeric" autocomplete="off" aria-label="${k} adedi" value="${F['n-' + k] ?? ''}"></div>`)}${btn('sayy', 'Sayımı gönder', 'kaydet')}`, '#ana'); },
  depocu() {
    const n = U.siparis.filter(x => !x.yapildi).length;
    return h`<main><div class="ust"><h1 tabindex="-1">Siparişler</h1><p class="ornek">${tarihUzun(bugun())}</p></div><a class="btn kaydet" style="margin:14px 0" href="#gelen">Tavuk geldi, yaz</a><div class="toplam">${U.siparis.length ? (n ? n + ' döner kaldı' : 'Hepsi yapıldı') : 'Sipariş yok'}</div><p class="alt">Döner yapılınca düğmeye dokun.</p>${U.siparis.map(sipDurum)}${!V.deneme() && btn('cik', 'Çıkış yap', 'ac kaydet')}</main>`;
  },
  gelen() { if (!F.saat) F.saat = V.saat(); return sayfa('t', 'Tavuk geldi', h`${sec('tur', 'Ne geldi?', Object.entries(TUR).map(([k, x]) => [k, x.ad]))}<div class="alanlar">${alan('kg', 'Kaç kilo?', 'buyuk', 'kg')}${alan('saat', 'Saat', 'yazi')}</div>${sec('kimden', 'Kimden?', U.firmalar)}${alan('yenifirma', 'Listede yoksa adını yaz', 'yazi')}${btn('gelenyaz', 'Kaydet', 'kaydet')}${U.mal.length > 0 && h`<h2>Bugün yazdıkların</h2>${U.mal.map(m => h`<div class="sat"><div><strong>${TUR[m.tur].ad}, ${kg(m.kg)}</strong><small>${m.saat}, ${m.kimden}</small></div>${btn('gelensil', F['gs-' + m.id] ? 'Evet, sil' : 'Sil', F['gs-' + m.id] ? 'kir kck' : 'ac kck', m.id)}</div>`)}`}`, '#ana'); }
};
const giris = () => (V.deneme() ? h`<main><h1 tabindex="-1" style="margin:12px 0 4px">Kim gibi bakmak istersin?</h1><p class="alt">Deneme. Rakamlar örnek, kayıtlar sadece bu cihazda kalır ve ertesi gün baştan başlar.</p>${btn('rol', 'Mehmet ve babası', 'kaydet', 'sahip')}${btn('rol', 'Şoför', 'kaydet', 'sofor')}${btn('rol', 'Depocu', 'kaydet', 'depocu')}${btn('bastan', 'Örnekleri baştan yükle', 'ac kaydet')}</main>`
  : h`<main style="max-width:520px"><h1 tabindex="-1">Fabrika paneli</h1><form id="giris"><label for="eposta">E-posta</label><input id="eposta" type="email" autocomplete="username"><label for="sifre">Şifre</label><input id="sifre" type="password" autocomplete="current-password"><button class="btn kaydet">Gir</button></form></main>`);

// ---- Usta listesi resmi ----
let resimler = [];
function resimYap() {
  const yer = document.getElementById('resim'); if (!yer || R.ad !== 'liste') return;
  const l = C.ustaListe(S, G, F.lu), N = 16, W = 1080, say = Math.ceil(l.length / N); resimler = [];
  for (let s = 0; s < say; s++) {
    const p2 = l.slice(s * N, s * N + N), c = document.createElement('canvas'), x = c.getContext('2d'), U1 = 190, H = 96; c.width = W; c.height = U1 + p2.length * H + 24; x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height); x.fillStyle = '#111'; x.textBaseline = 'middle';
    const yaz = (t, a, y, f, al = 'left') => { x.font = f + ' Inter, Arial, sans-serif'; x.textAlign = al; x.fillText(t, a, y); }, K = [40, 420, 640, 850, 1040];
    yaz(tarihUzun(G), 40, 56, '700 46px'); yaz((F.lu === '*' ? '' : F.lu) + (say > 1 ? `  ${s + 1}/${say}` : ''), 1040, 56, '700 40px', 'right');
    yaz('Kod', K[0], 142, '400 34px'); ['Döner', 'Göğüs', 'But', 'Deri'].forEach((t, i) => yaz(t, K[i + 1], 142, '400 34px', 'right'));
    p2.forEach((d, i) => { const y = U1 + i * H; if (i % 2 === 0) { x.fillStyle = '#efefef'; x.fillRect(0, y - 8, W, H); } x.fillStyle = '#111'; yaz(d.kod, K[0], y + 40, '700 54px'); yaz(sayi(d.kg), K[1], y + 40, '700 54px', 'right');['gogus', 'but', 'deri'].forEach((k, j) => yaz(d[k] == null ? '?' : sayi(d[k]), K[j + 2], y + 40, '400 50px', 'right')); });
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
  async cik() { await V.cik(); rol = null; U = null; location.hash = 'ana'; }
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
