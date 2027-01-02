// Hesap çekirdeği. Ekrana ve veritabanına dokunmaz; test/cekirdek.test.js ile denenir.
(function (kok, yap) { const C = yap(); if (typeof module === 'object' && module.exports) module.exports = C; else kok.C = C; })(typeof self !== 'undefined' ? self : this, function () {
  const TABLOLAR = ['ayar', 'musteri', 'kisi', 'mal', 'parti', 'marine', 'siparis', 'doner', 'hareket', 'terazi', 'sayim', 'goruldu', 'baharat'];
  const TUR = {
    butun: { ad: 'Bütün tavuk', isle: true }, kanatliGogus: { ad: 'Kanatlı kemikli göğüs', isle: true },
    kemikliGogus: { ad: 'Kemikli göğüs', isle: true }, kemikliBut: { ad: 'Kemikli but', isle: true },
    kemiksizGogus: { ad: 'Kemiksiz göğüs' }, kemiksizBut: { ad: 'Kemiksiz but' }, kanat: { ad: 'Kanat' }, deri: { ad: 'Deri' }
  };
  const ET = { gogus: 'göğüs', but: 'but', deri: 'deri', kanat: 'kanat' };
  // Yüzdeler 100 üzerinden. Önceki projeden alındı, teyit edilene kadar "teyitli: false".
  const AYAR = {
    teyitli: false, kdv: 1, kanat: 10, gogusPay: 55, butPay: 45, gogusEt: 85, butEt: 68, kgKanat: null, kgGogus: null,
    marineArtis: 15.5, tarif: [{ ad: 'Su', kg: 12, fiyat: 0 }, { ad: 'Kombi', kg: 2.9, fiyat: 300 }, { ad: 'Lif', kg: .1, fiyat: 500 }, { ad: 'Paprika', kg: .07, fiyat: 3000 }],
    ucParcala: 1.5, ucGogus: 5, ucBut: 6.25, ucKanat: 0, kanatSatis: 130, kemikSatis: 0, deriFiyat: 10, prim: 50, sari: 7, kirmizi: 21, tolerans: 5, vade: 15,
    giderler: [{ ad: 'Kira', tutar: 135000 }, { ad: 'Personel', tutar: 80000 }, { ad: 'Elektrik', tutar: 1000 }, { ad: 'Doğalgaz', tutar: 1000 }, { ad: 'Yakıt', tutar: 20000 }, { ad: 'Muhasebe', tutar: 35000 }], aylikKg: 10000
  };
  const yuv = (x, n) => { const k = 10 ** n; return Math.sign(x) * Math.round((Math.abs(x) + 1e-9) * k) / k; };
  const r1 = x => yuv(x, 1), r2 = x => yuv(x, 2), r3 = x => yuv(x, 3);
  const s0 = x => Number(x) || 0;
  const topla = (l, f) => l.reduce((a, x) => a + s0(f(x)), 0);
  const hepsi = t => Object.values(t || {});
  const iki = n => String(n).padStart(2, '0');
  const isoOf = d => d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
  const gunEkle = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return isoOf(new Date(y, m - 1, d + n)); };
  const gunNo = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const gunFark = (a, b) => gunNo(b) - gunNo(a);

  // Yazılan sayıyı okur. Virgül ondalıktır. Sadece nokta varsa: döner kilosunda ondalık (41.230 = 41,23), para ve büyük kiloda binlik (1.250 = 1250).
  function sayiOku(y, tip) {
    let t = String(y ?? '').replace(/[\s₺]|kg/gi, '');
    if (!t) return null;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (tip !== 'kg' && /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^\d+(\.\d+)?$|^\.\d+$|^\d+\.$/.test(t) ? Number(t) : NaN;
  }
  const ayarAt = (S, gun) => { let en = null; hepsi(S.ayar).forEach(a => { if (a.gun <= gun && (!en || a.gun > en.gun)) en = a; }); return { ...AYAR, ...(en || {}) }; };
  const fiyatAt = (m, gun) => { let en = null; ((m && m.fiyatlar) || []).forEach(f => { if (f.gun <= gun && (!en || f.gun >= en.gun)) en = f; }); return en ? en.fiyat : null; };
  const fiyatYaz = (l, fiyat, gun) => [...(l || []).filter(f => f.gun !== gun), { gun, fiyat }].sort((a, b) => (a.gun < b.gun ? -1 : 1));

  // 1 kg maldan çıkması gereken et (standart)
  function standart(tur, a) {
    const k = a.kanat / 100, g = a.gogusEt / 100, b = a.butEt / 100;
    if (tur === 'butun') return { kanat: k, gogus: (1 - k) * a.gogusPay / 100 * g, but: (1 - k) * a.butPay / 100 * b };
    if (tur === 'kanatliGogus') return a.kgKanat != null && a.kgGogus != null ? { kanat: a.kgKanat / 100, gogus: a.kgGogus / 100, but: 0 } : null;
    if (tur === 'kemikliGogus') return { kanat: 0, gogus: g, but: 0 };
    if (tur === 'kemikliBut') return { kanat: 0, gogus: 0, but: b };
    if (tur === 'kemiksizGogus') return { kanat: 0, gogus: 1, but: 0 };
    if (tur === 'kemiksizBut') return { kanat: 0, gogus: 0, but: 1 };
    return null;
  }
  // O günün alış fiyatı (kiloya göre ortalama); o gün yoksa en yakın önceki gün
  function alisFiyat(S, tur, gun) {
    const l = hepsi(S.mal).filter(m => m.tur === tur && m.fiyat > 0 && m.gun <= gun);
    if (!l.length) return null;
    const son = l.reduce((a, m) => (m.gun > a ? m.gun : a), ''), o = l.filter(m => m.gun === son);
    return topla(o, m => m.kg * m.fiyat) / topla(o, m => m.kg);
  }
  // 1 kg kemiksiz etin maliyeti: alış + KDV + işçilik − kanat ve kemik geliri
  function etMaliyet(tur, fiyat, a) {
    const st = standart(tur, a); if (!st || fiyat == null) return null;
    const et = st.gogus + st.but, isle = TUR[tur].isle;
    const isc = isle ? (tur === 'butun' ? a.ucParcala : 0) + st.kanat * a.ucKanat + st.gogus * a.ucGogus + st.but * a.ucBut : 0;
    return (fiyat * (1 + a.kdv / 100) + isc - st.kanat * a.kanatSatis - Math.max(0, 1 - et - st.kanat) * a.kemikSatis) / et;
  }
  // İşçinin çıkardığı et: olması gereken, fark, ücret, prim önerisi. Eksik işçiden kesilmez.
  function partiHesap(S, p) {
    const a = ayarAt(S, p.gun), st = standart(p.tur, a), c = { gogus: s0(p.gogus), but: s0(p.but), kanat: s0(p.kanat) };
    const et = c.gogus + c.but, n = Math.max(1, (p.isciler || []).length);
    const ucret = r2((p.tur === 'butun' ? p.kg * a.ucParcala : 0) + c.gogus * a.ucGogus + c.but * a.ucBut + c.kanat * a.ucKanat);
    const bekle = st ? r2(p.kg * (st.gogus + st.but)) : null, fark = st ? r2(et - bekle) : null;
    const birim = etMaliyet(p.tur, alisFiyat(S, p.tur, p.gun), a), deger = fark != null && birim != null ? r2(fark * birim) : null;
    return { et, bekle, fark, kanatFark: st ? r2(c.kanat - p.kg * st.kanat) : null, birim, deger, ucret, kisiUcret: r2(ucret / n), oneri: deger > 0 ? Math.round(deger * a.prim / 100) : 0, olmaz: et + c.kanat > p.kg + .001 };
  }
  // İşlenmeyi bekleyen mal, türüne göre
  function hamStok(S, gun) {
    const o = {}; Object.keys(TUR).filter(t => TUR[t].isle).forEach(t => { o[t] = r2(topla(hepsi(S.mal).filter(m => m.tur === t && m.gun <= gun), m => m.kg) - topla(hepsi(S.parti).filter(p => p.tur === t && p.gun <= gun), p => p.kg)); });
    return o;
  }
  // Kemikten ayrılmış, henüz soslanmamış et
  function cigStok(S, gun) {
    const f = k => r2(topla(hepsi(S.parti).filter(p => p.gun <= gun), p => p[k]) + topla(hepsi(S.mal).filter(m => m.gun <= gun && m.tur === (k === 'gogus' ? 'kemiksizGogus' : 'kemiksizBut')), m => m.kg) - topla(hepsi(S.marine).filter(m => m.gun <= gun && m.et === k), m => m.cig));
    return { gogus: f('gogus'), but: f('but') };
  }
  // baharat: o partiye katılan kilo (su hariç). Yazılmadıysa tarifteki kadar sayılır.
  function marineHesap(S, m) {
    const a = ayarAt(S, m.gun), bekle = r2(m.cig * (1 + a.marineArtis / 100)), cikan = m.cikan != null ? m.cikan : bekle, k = tarifAyir(a), tarifKg = k.kg * m.cig / 100, baharat = m.baharat != null ? m.baharat : tarifKg;
    return { bekle, cikan, fark: m.cikan != null ? r2(m.cikan - bekle) : null, baharat: r3(baharat), baharatBekle: r3(tarifKg), baharatFark: m.baharat != null ? r3(m.baharat - tarifKg) : null, oran: m.cig > 0 ? r2(baharat / m.cig * 100) : null,
      malzeme: a.tarif.map(t => ({ mid: malzemeId(t), ad: t.ad, kg: (su => (su || !k.kg ? r3(s0(t.kg) * m.cig / 100) : r3(baharat * s0(t.kg) / k.kg)))(suMu(t)) })) };
  }
  // ---- Baharat: karışım, fiyat, stok ----
  // Tarif 100 kilo ete giren malzemedir. Su stokta tutulmaz ve baharat kilosuna girmez.
  const malzemeId = t => t.id || String(t.ad || '').trim().toLocaleLowerCase('tr-TR'), suMu = t => malzemeId(t) === 'su';
  function tarifAyir(a) { const l = a.tarif.filter(t => !suMu(t) && t.kg > 0); return { l, kg: topla(l, t => t.kg), su: topla(a.tarif.filter(suMu), t => t.kg) }; }
  // Malzemenin o günkü kilo fiyatı: en son alış ya da elle yazılan fiyat; ikisi de yoksa tarifteki
  function malzemeFiyat(S, t, gun) {
    const id = malzemeId(t); let en = null; hepsi(S.baharat).forEach(b => { if (b.mid === id && b.fiyat > 0 && b.gun <= gun && (!en || b.gun > en.gun || (b.gun === en.gun && s0(b.an) >= s0(en.an)))) en = b; });
    return en ? en.fiyat : t.fiyat > 0 ? t.fiyat : null;
  }
  // birim: 1 kilo baharatın maliyeti. tutar: 100 kilo ete giren baharatın maliyeti
  function karisim(S, gun) {
    const k = tarifAyir(ayarAt(S, gun)), l = k.l.map(t => ({ mid: malzemeId(t), ad: t.ad, kg: t.kg, pay: t.kg / k.kg * 100, fiyat: malzemeFiyat(S, t, gun) })), tutar = topla(l, x => x.kg * s0(x.fiyat));
    return { l, kg: k.kg, su: k.su, tutar, birim: k.kg ? tutar / k.kg : null, fiyatsiz: l.filter(x => x.fiyat == null).map(x => x.ad) };
  }
  // Alınan + sayım farkı − soslamada kullanılan. Hiç alış ya da sayım yazılmamış malzemenin stoğu bilinmez (kalan: null).
  function baharatStok(S, gun) {
    const o = {}, k = karisim(S, gun), al = (mid, ad) => (o[mid] = o[mid] || { mid, ad, kg: 0, kul: 0, son14: 0, ilk: null, var: false, tarifte: false, fiyat: null });
    k.l.forEach(x => { Object.assign(al(x.mid, x.ad), { tarifte: true, fiyat: x.fiyat, yuz: x.kg }); });
    hepsi(S.baharat).filter(b => b.gun <= gun && b.tip !== 'fiyat').sort((a, b) => s0(a.an) - s0(b.an)).forEach(b => { const x = al(b.mid, b.ad); x.var = true; x.kg += b.tip === 'sayim' ? b.fark : b.kg; if (!x.tarifte) x.ad = b.ad; });
    hepsi(S.marine).filter(m => m.gun <= gun).forEach(m => marineHesap(S, m).malzeme.forEach(y => { const x = o[y.mid]; if (!x || !y.kg) return; x.kul += y.kg; if (gunFark(m.gun, gun) < 14) { x.son14 += y.kg; if (!x.ilk || m.gun < x.ilk) x.ilk = m.gun; } }));
    const l = Object.values(o).map(x => { const sure = x.ilk ? gunFark(x.ilk, gun) + 1 : 0, kalan = x.var ? r3(x.kg - x.kul) : null, gunluk = sure >= 3 ? x.son14 / sure : null; return { mid: x.mid, ad: x.ad, tarifte: x.tarifte, fiyat: x.fiyat, hesap: r3(x.kg - x.kul), kalan, gunluk: gunluk == null ? null : r3(gunluk), yeter: kalan != null && gunluk > 0 ? Math.max(0, Math.floor(kalan / gunluk + 1e-9)) : null, et: kalan != null && x.yuz > 0 ? Math.max(0, kalan / x.yuz * 100) : null }; }).filter(x => x.tarifte || Math.abs(x.kalan) > .005);
    const t = l.filter(x => x.tarifte), tam = t.length > 0 && t.every(x => x.et != null), et = tam ? Math.min(...t.map(x => x.et)) : null;
    return { l, et: et == null ? null : Math.floor(et + 1e-6), baharat: et == null ? null : r2(et * k.kg / 100), ilkBiten: tam ? t.reduce((a, x) => (x.et < a.et ? x : a)).ad : null, eksik: t.filter(x => x.kalan == null).map(x => x.ad) };
  }
  // Son 14 günün soslaması: yazılan baharat ve tartılan ağırlık. Yazılmamışsa tarif ve ayar. Tarif değişince eski partiler sayılmaz.
  function sosOrani(S, et, gun) {
    const a = ayarAt(S, gun), l = hepsi(S.marine).filter(m => m.et === et && m.cig > 0 && m.gun <= gun && gunFark(m.gun, gun) < 14 && m.gun >= (a.tarifGun || '')), b = l.filter(m => m.baharat != null), w = l.filter(m => m.cikan != null);
    return { baharat: b.length ? topla(b, m => m.baharat) / topla(b, m => m.cig) : tarifAyir(a).kg / 100, artis: w.length ? topla(w, m => m.cikan) / topla(w, m => m.cig) : 1 + a.marineArtis / 100, yazilan: b.length, tartilan: w.length };
  }
  // Bir soslama partisinin maliyeti: et + baharat, çıkan kiloya bölünür
  function marineMaliyet(S, m, et) { const h = marineHesap(S, m), b = karisim(S, m.gun).birim, bt = h.baharat * s0(b), c = et === undefined ? maliyet(S, m.gun)[m.et] : et; return { baharat: r2(bt), et: c == null ? null : r2(c * m.cig), birim: c == null || !(h.cikan > 0) ? null : r2((c * m.cig + bt) / h.cikan) }; }
  // Sabit giderin kiloya düşen payı ve gerçekte yapılan döner
  function giderOzet(S, bugun) {
    const a = ayarAt(S, bugun), d = hepsi(S.doner).filter(x => !x.disaridan && x.gun <= bugun && gunFark(x.gun, bugun) < 30), t = topla(a.giderler, x => x.tutar), ilk = d.reduce((g, x) => (!g || x.gun < g ? x.gun : g), null);
    return { toplam: t, kg: a.aylikKg, pay: a.aylikKg > 0 ? t / a.aylikKg : null, uretim: r2(topla(d, donerKg)), gun: ilk ? gunFark(ilk, bugun) + 1 : 0 };
  }
  // Bir dönerin göğüs, but, deri kilosu. Toplamı döner kilosuna tam eşittir.
  function pay(kg, o) {
    const g = r1(kg * o.gogus / 100);
    if (!o.deri) return { gogus: g, but: r2(kg - g), deri: 0 };
    const b = r1(kg * o.but / 100); return { gogus: g, but: b, deri: r2(kg - g - b) };
  }
  const oranTamam = o => !!o && [o.gogus, o.but, o.deri].every(x => x >= 0 && x <= 100) && Math.abs(o.gogus + o.but + o.deri - 100) < .001;
  // Gün sonu: dünden kalan + bugün giren − dönere giden = kalması gereken. Yazılan kalan ertesi güne geçer.
  function gunSonu(S, gun) {
    const g = {}, al = d => (g[d] = g[d] || { gir: { gogus: 0, but: 0, deri: 0 }, cik: { gogus: 0, but: 0, deri: 0 } });
    hepsi(S.marine).forEach(m => { al(m.gun).gir[m.et] += marineHesap(S, m).cikan; });
    hepsi(S.mal).forEach(m => { if (m.tur === 'deri') al(m.gun).gir.deri += m.kg; });
    hepsi(S.doner).forEach(d => { if (d.disaridan || !d.oran) return; const p = pay(d.hedefKg, d.oran), c = al(d.gun).cik; c.gogus += p.gogus; c.but += p.but; c.deri += p.deri; });
    hepsi(S.terazi).forEach(t => al(t.gun)); al(gun);
    let devir = { gogus: 0, but: 0, deri: 0 }, son = null;
    Object.keys(g).filter(d => d <= gun).sort().forEach(d => {
      const t = (S.terazi || {})[d], x = { gun: d, devir, gir: g[d].gir, cik: g[d].cik, olmali: {}, kalan: {}, fark: {}, saat: (t && t.saat) || {}, yazildi: false };
      ['gogus', 'but', 'deri'].forEach(k => { x.olmali[k] = r2(devir[k] + g[d].gir[k] - g[d].cik[k]); const y = t && t[k] != null; x.kalan[k] = y ? t[k] : x.olmali[k]; x.fark[k] = y ? r2(t[k] - x.olmali[k]) : null; if (y) x.yazildi = true; });
      devir = x.kalan; son = x;
    });
    return son;
  }
  const donerKg = d => (d.kg != null ? d.kg : d.hedefKg);
  const sokta = (d, bugun) => d.durum === 'stok' && gunFark(d.gun, bugun) < 1;
  const yasRenk = (d, bugun, a) => { const y = gunFark(d.gun, bugun); return y >= a.kirmizi ? 'r' : y >= a.sari ? 'y' : ''; };
  const eskiOnce = (a, b) => (a.gun < b.gun ? -1 : a.gun > b.gun ? 1 : kodNo(a.kod) - kodNo(b.kod) || donerKg(a) - donerKg(b));
  // Dolapta duran dönerler (şoför listesine yazılan ama alınmayan da dolaptadır)
  const dolap = (S, bugun) => hepsi(S.doner).filter(d => d.durum === 'liste' || (d.durum === 'stok' && !sokta(d, bugun))).sort(eskiOnce);
  const soktakiler = (S, bugun) => hepsi(S.doner).filter(d => sokta(d, bugun)).sort((a, b) => kodNo(a.kod) - kodNo(b.kod));
  // Müşteri başına döner stoğu. gunluk: son 14 günde aldığı kilo / gün. En az 3 döner ve 2 ayrı gün yoksa hesaplanmaz.
  function stokTablo(S, bugun) {
    const t = {}, e = {};
    hepsi(S.doner).forEach(d => {
      if (d.durum === 'teslim' && d.teslimGun <= bugun) { const x = t[d.hedef] = t[d.hedef] || { ilk: d.teslimGun, adet: 0, kg: 0, gun: {} }; if (d.teslimGun < x.ilk) x.ilk = d.teslimGun; if (gunFark(d.teslimGun, bugun) < 14) { x.adet++; x.kg += donerKg(d); x.gun[d.teslimGun] = 1; } }
      if (d.durum === 'stok' || d.durum === 'liste') { const k = d.hedef || d.kod, x = e[k] = e[k] || { adet: 0, kg: 0, sokta: 0, liste: 0, enEski: 0 }; x.adet++; x.kg += donerKg(d); if (sokta(d, bugun)) x.sokta++; if (d.durum === 'liste') x.liste++; x.enEski = Math.max(x.enEski, gunFark(d.gun, bugun)); }
    });
    return hepsi(S.musteri).filter(m => m.id[0] === 'B' && (m.aktif !== false || e[m.id])).sort((p, q) => kodSira(p.id, q.id)).map(m => {
      const x = t[m.id], y = e[m.id] || { adet: 0, kg: 0, sokta: 0, liste: 0, enEski: null }, sure = x ? Math.min(14, gunFark(x.ilk, bugun) + 1) : 0, g = x && x.adet >= 3 && Object.keys(x.gun).length >= 2 && sure >= 3 ? x.kg / sure : null;
      return { ...y, kod: m.id, aktif: m.aktif !== false, kg: r2(y.kg), gunluk: g == null ? null : r1(g), tam: g == null ? null : y.kg / g, yeter: g == null ? null : Math.floor(y.kg / g + 1e-9) };
    });
  }
  // Az: 2 günden az yeter (yeni dönerin hazır olması 1 gün sürer). Fazla: sarı güne kadar bitmez.
  function stokDurum(S, bugun) {
    const a = ayarAt(S, bugun), l = stokTablo(S, bugun).filter(x => x.aktif && x.tam != null), s = (p, q) => p.yeter - q.yeter || kodSira(p.kod, q.kod);
    return { az: l.filter(x => x.tam < 2).sort(s), fazla: l.filter(x => x.tam > a.sari).sort((p, q) => s(q, p)) };
  }
  // Son n gün, yeniden eskiye
  function gunler(S, bugun, n) {
    const o = {}; for (let i = 0; i < n; i++) { const g = gunEkle(bugun, -i); o[g] = { gun: g, mal: 0, et: 0, doner: 0, donerKg: 0, teslim: 0, teslimKg: 0, satis: 0, eksikFiyat: false, tahsilat: 0 }; }
    hepsi(S.mal).forEach(m => { if (o[m.gun]) o[m.gun].mal += m.kg; }); hepsi(S.parti).forEach(p => { if (o[p.gun]) o[p.gun].et += s0(p.gogus) + s0(p.but); });
    hepsi(S.doner).forEach(d => {
      if (!d.disaridan && o[d.gun]) { o[d.gun].doner++; o[d.gun].donerKg += donerKg(d); }
      const x = d.durum === 'teslim' && o[d.teslimGun]; if (x) { const t = donerTutar(S, d); x.teslim++; x.teslimKg += donerKg(d); if (t == null) x.eksikFiyat = true; else x.satis += t; }
    });
    hepsi(S.hareket).forEach(h => { if (h.tip === 'odeme' && o[h.gun]) o[h.gun].tahsilat += h.tutar; if (h.tip === 'iade' && o[h.gun]) o[h.gun].satis -= h.tutar; });
    return Object.values(o).map(x => { ['mal', 'et', 'donerKg', 'teslimKg', 'satis', 'tahsilat'].forEach(k => { x[k] = r2(x[k]); }); return x; });
  }
  // Müşteri tablosu: borç, son 30 gün, kilo kârı
  function musteriOzet(S, bugun) {
    const ml = {}; maliyet(S, bugun).musteri.forEach(x => { ml[x.kod] = x; }); const son = g => g <= bugun && gunFark(g, bugun) < 30;
    return hepsi(S.musteri).sort((p, q) => kodSira(p.id, q.id)).map(m => {
      const x = hesap(S, m.id), mal = x.satirlar.filter(s => s.tip === 'mal' && son(s.gun)), y = ml[m.id] || {};
      return { kod: m.id, m, borc: x.borc, sonOdeme: x.sonOdeme, eksikFiyat: x.eksikFiyat, fiyat: fiyatAt(m, bugun), maliyet: y.maliyet ?? null, kar: y.kar ?? null, adet30: mal.length, kg30: r2(topla(mal, s => s.kg)), tutar30: r2(topla(x.satirlar.filter(s => (s.tip === 'mal' || s.tip === 'iade') && son(s.gun)), s => s.tutar)), odenen30: r2(-topla(x.satirlar.filter(s => s.tip === 'odeme' && son(s.gun)), s => s.tutar)) };
    });
  }
  // Bir ayın işçi toplamları. Birlikte yapılan iş eşit bölünür.
  function isciOzet(S, ay) {
    const o = {}; hepsi(S.parti).filter(x => x.gun.slice(0, 7) === ay).forEach(x => { const y = partiHesap(S, x), n = Math.max(1, x.isciler.length); x.isciler.forEach(a => { const z = o[a] = o[a] || { ad: a, is: 0, et: 0, ucret: 0, prim: 0, fazla: 0, eksik: 0, bek: 0 }; z.is++; z.et += y.et / n; z.ucret += y.ucret / n; z.prim += (x.prim || 0) / n; if (x.prim == null && y.oneri) z.bek++; if (y.fark > 0) z.fazla += y.fark / n; else if (y.fark) z.eksik -= y.fark / n; }); });
    return Object.values(o).sort((p, q) => p.ad.localeCompare(q.ad, 'tr'));
  }
  const kodNo = k => (String(k)[0] === 'B' ? 0 : 1e6) + (parseInt(String(k).slice(1), 10) || 0);
  const kodSira = (a, b) => kodNo(a) - kodNo(b);
  // Teslim edilen dönerin tutarı: ALAN müşterinin teslim günündeki fiyatı × tartılan kilo
  const donerTutar = (S, d, gun) => { const f = d.fiyat != null ? d.fiyat : fiyatAt((S.musteri || {})[d.hedef], d.teslimGun || gun); return f == null ? null : r2(donerKg(d) * f); };
  const dusen = tip => tip === 'odeme' || tip === 'iade'; // borcu azaltanlar; iade ve indirim tahsilat sayılmaz
  function hesap(S, kod) {
    const l = hepsi(S.doner).filter(d => d.durum === 'teslim' && d.hedef === kod).map(d => ({ id: d.id, tip: 'mal', gun: d.teslimGun, kg: donerKg(d), kimden: d.kod !== kod ? d.kod : null, tutar: donerTutar(S, d) }))
      .concat(hepsi(S.hareket).filter(h => h.kod === kod).map(h => ({ ...h, tutar: dusen(h.tip) ? -h.tutar : h.tutar })));
    l.sort((a, b) => (a.gun < b.gun ? 1 : a.gun > b.gun ? -1 : 0));
    return { satirlar: l, borc: r2(topla(l, x => x.tutar)), eksikFiyat: l.some(x => x.tutar == null), sonOdeme: (l.find(x => x.tip === 'odeme') || {}).gun || null };
  }
  const alacak = S => { const b = hepsi(S.musteri).map(m => hesap(S, m.id).borc); return { borc: r2(topla(b, x => Math.max(0, x))), fazla: r2(topla(b, x => Math.max(0, -x))) }; };
  // Şoförün gördüğü liste. Tutar SADECE nakit ödeyen müşteride vardır. Sunucudaki panel_sofor_liste ile aynı kural.
  function soforListe(S, bugun) {
    const by = {}; hepsi(S.doner).filter(d => d.durum === 'liste' && d.sevkGun <= bugun || d.durum === 'arac').sort(eskiOnce).forEach(d => {
      const m = S.musteri[d.hedef] || {}, x = by[d.hedef] = by[d.hedef] || { hedef: d.hedef, nakit: !!m.nakit, donerler: [] };
      x.donerler.push({ id: d.id, kod: d.kod, kg: donerKg(d), tartildi: d.kg != null, durum: d.durum, tutar: m.nakit ? donerTutar(S, d, bugun) : null });
    });
    return Object.values(by).sort((a, b) => kodSira(a.hedef, b.hedef));
  }
  function soforVeri(S, bugun) {
    // Her teslimat ayrı durur (teslimId); böylece yalnız yanlış olan geri alınır. Teslimata bağlı olmayan para ayrı listededir.
    const v = {}, paralar = []; hepsi(S.doner).filter(d => d.durum === 'teslim' && d.teslimGun === bugun).forEach(d => { const k = d.hedef + '|' + (d.teslimId || ''), x = v[k] = v[k] || { hedef: d.hedef, teslim: d.teslimId || null, adet: 0, kg: 0, para: 0 }; x.adet++; x.kg = r2(x.kg + donerKg(d)); });
    hepsi(S.hareket).filter(h => h.tip === 'odeme' && h.kaynak === 'sofor' && h.gun === bugun).forEach(h => { const x = h.teslimId && v[h.kod + '|' + h.teslimId]; if (x) x.para = r2(x.para + h.tutar); else paralar.push({ id: h.id, kod: h.kod, tutar: h.tutar }); });
    return { geriAl: true, paraAl: true, paralar, liste: soforListe(S, bugun), verilen: Object.values(v).sort((a, b) => kodSira(a.hedef, b.hedef)), kodlar: hepsi(S.musteri).filter(m => m.aktif !== false && m.id[0] === 'B').map(m => m.id).sort(kodSira) };
  }
  // Depocunun gördüğü: sadece kod, kilo, yapıldı mı
  const depocuListe = (S, bugun) => hepsi(S.siparis).filter(s => s.gun === bugun || (s.gun < bugun && s.durum !== 'yapildi') || (s.durum === 'yapildi' && (s.yapildiGun === bugun || s.isaretGun === bugun)))
    .map(s => ({ id: s.id, kod: s.kod, kg: s.kg, gun: s.gun, yapildi: s.durum === 'yapildi' })).sort((a, b) => a.yapildi - b.yapildi || (a.gun < b.gun ? -1 : a.gun > b.gun ? 1 : 0) || kodSira(a.kod, b.kod) || a.kg - b.kg);
  const ustaListe = (S, gun, usta) => hepsi(S.siparis).filter(s => s.gun === gun && (usta === '*' || (s.usta || '') === usta)).sort((a, b) => kodSira(a.kod, b.kod) || (a.sira || 0) - (b.sira || 0))
    .map(s => ({ ...s, ...(oranTamam(s.oran) ? pay(s.kg, s.oran) : { gogus: null, but: null, deri: null }) }));
  // Kilo maliyeti ve kâr
  function maliyet(S, gun) {
    const a = ayarAt(S, gun), et = k => {
      const l = hepsi(S.mal).filter(m => m.fiyat > 0 && m.gun <= gun && gunFark(m.gun, gun) <= 14 && (standart(m.tur, a) || {})[k] > 0);
      const w = topla(l, m => m.kg * standart(m.tur, a)[k]); return w ? topla(l, m => m.kg * standart(m.tur, a)[k] * etMaliyet(m.tur, m.fiyat, a)) / w : null;
    };
    const sos = karisim(S, gun), or = { gogus: sosOrani(S, 'gogus', gun), but: sosOrani(S, 'but', gun) }, mar = (x, o) => (x == null ? null : (x + o.baharat * s0(sos.birim)) / o.artis);
    const g = et('gogus'), b = et('but'), gider = a.aylikKg > 0 ? topla(a.giderler, x => x.tutar) / a.aylikKg : 0, mg = mar(g, or.gogus), mb = mar(b, or.but);
    const musteri = hepsi(S.musteri).filter(m => m.aktif !== false && oranTamam(m)).sort((x, y) => kodSira(x.id, y.id)).map(m => {
      const f = fiyatAt(m, gun), c = (m.gogus && mg == null) || (m.but && mb == null) ? null : r2(m.gogus / 100 * s0(mg) + m.but / 100 * s0(mb) + m.deri / 100 * a.deriFiyat + gider);
      return { kod: m.id, ad: m.ad, fiyat: f, maliyet: c, kar: f != null && c != null ? r2(f - c) : null };
    });
    return { gogus: g, but: b, marineGogus: mg, marineBut: mb, deri: a.deriFiyat, gider, sos, oran: or, musteri };
  }
  // Şoför sayımı: sayım anındaki kayıtla karşılaştırılır
  const sayimFark = s => Object.keys({ ...s.adet, ...s.beklenen }).map(k => ({ kod: k, sayilan: s0(s.adet[k]), kayit: s0((s.beklenen || {})[k]) })).filter(x => x.sayilan !== x.kayit).sort((a, b) => kodSira(a.kod, b.kod));
  const dolapAdet = (S, bugun) => dolap(S, bugun).reduce((o, d) => { o[d.kod] = (o[d.kod] || 0) + 1; return o; }, {});

  // ---- Benzer fabrika sistemlerinden alınanlar ----
  // Alışveriş: yapılmamış siparişler için ne lazım, elde ne var, ne alınmalı. Sıra: soslu et, soslanmamış et, işlenmemiş mal.
  function gereken(S, bugun, gun) {
    const a = ayarAt(S, bugun), l = hepsi(S.siparis).filter(s => s.durum !== 'yapildi' && s.gun <= gun), tam = l.filter(s => oranTamam(s.oran)), k = gunSonu(S, bugun).kalan, c = cigStok(S, bugun), h = hamStok(S, bugun), art = 1 + a.marineArtis / 100, p0 = x => Math.max(0, x), o = {};
    ['gogus', 'but'].forEach(e => {
      const lazim = r2(topla(tam, s => pay(s.kg, s.oran)[e])), soslu = r2(p0(k[e])), cigLazim = p0(lazim - soslu) / art, cig = p0(c[e]);
      const hamdan = topla(Object.keys(h), t => p0(h[t]) * ((standart(t, a) || {})[e] || 0)), eksik = p0(cigLazim - cig - hamdan);
      o[e] = { lazim, soslu, sosla: r2(cigLazim), cig: r2(cig), hamdan: r2(hamdan), eksik: r2(eksik), kemikli: Math.ceil(r2(eksik / ((e === 'gogus' ? a.gogusEt : a.butEt) / 100))) };
    });
    const d = r2(topla(tam, s => pay(s.kg, s.oran).deri)), e = r2(p0(k.deri)); o.deri = { lazim: d, soslu: e, eksik: r2(p0(d - e)) };
    return { ...o, adet: l.length, kg: r2(topla(l, s => s.kg)), oransiz: l.length - tam.length };
  }
  // Alışkanlık: son 4 haftanın aynı gününde en az 3 kez sipariş verip bu gün için henüz yazılmayanlar. Öneri: en son o günkü dönerleri.
  function beklenenSiparis(S, gun) {
    const v = {}; hepsi(S.siparis).forEach(s => { (v[s.kod + s.gun] = v[s.kod + s.gun] || []).push(s); });
    return hepsi(S.musteri).filter(m => m.aktif !== false && oranTamam(m) && !v[m.id + gun]).sort((p, q) => kodSira(p.id, q.id)).map(m => {
      const w = [7, 14, 21, 28].map(n => v[m.id + gunEkle(gun, -n)]).filter(Boolean); return w.length >= 3 ? { kod: m.id, kez: w.length, son: w[0][0].gun, donerler: w[0].slice().sort((p, q) => (p.sira || 0) - (q.sira || 0)).map(s => ({ kg: s.kg, usta: s.usta || '' })) } : null;
    }).filter(Boolean);
  }
  // Borcun yaşı: ödeme en eski borçtan düşer. Az az ödeyen de eski borcuyla görünür.
  function borcYas(S, kod, bugun) {
    const l = hesap(S, kod).satirlar.filter(s => s.tutar != null), v = l.filter(s => s.tutar > 0).sort((a, b) => (a.gun < b.gun ? -1 : a.gun > b.gun ? 1 : 0)); let o = -topla(l.filter(s => s.tutar < 0), s => s.tutar);
    const y = { yedi: 0, onbes: 0, otuz: 0, fazla: 0, enEski: null, acik: [] };
    v.forEach(s => { const d = Math.min(o, s.tutar), kal = r2(s.tutar - d); o -= d; if (kal < .005) return; const g = Math.max(0, gunFark(s.gun, bugun)), k = g <= 7 ? 'yedi' : g <= 15 ? 'onbes' : g <= 30 ? 'otuz' : 'fazla'; y[k] = r2(y[k] + kal); y.acik.push({ gun: s.gun, yas: g, kalan: kal }); if (y.enEski == null) y.enEski = g; });
    return y;
  }
  const geciken = (S, kod, bugun) => { const n = ayarAt(S, bugun).vade, l = borcYas(S, kod, bugun).acik.filter(x => x.yas > n); return { tutar: r2(topla(l, x => x.kalan)), gun: l.length ? l[0].yas : 0 }; };
  // Şoförün kasası: müşterilerden yazdığı nakit ile teslim ettiği. Teslim kaydı 'goruldu' tablosunda kasa-<gün> adıyla durur.
  function kasa(S, gun) {
    const beklenen = r2(topla(hepsi(S.hareket).filter(h => h.gun === gun && h.tip === 'odeme' && h.kaynak === 'sofor'), h => h.tutar)), k = (S.goruldu || {})['kasa-' + gun], alinan = k && k.alinan != null ? k.alinan : null;
    return { gun, beklenen, alinan, fark: alinan == null ? null : r2(alinan - beklenen) };
  }
  // Mal kimden geldi: yazılmışsa o; yazılmamışsa son 3 günde bu türü tek firma getirdiyse o
  const turFirma = (S, tur, gun) => [...new Set(hepsi(S.mal).filter(m => m.tur === tur && m.kimden && m.gun <= gun && gunFark(m.gun, gun) <= 3).map(m => m.kimden))];
  const partiFirma = (S, p) => { if (p.kimden) return p.kimden; const f = turFirma(S, p.tur, p.gun); return f.length === 1 ? f[0] : null; };
  // Firma karşılaştırması: kemiksiz etin GERÇEK kilo maliyeti. Ucuz tavuk az et verirse pahalıya gelir.
  function firmaOzet(S, bugun, sure = 60) {
    const o = {}, ic = g => g <= bugun && gunFark(g, bugun) < sure, al = (t, f) => (o[t + '|' + f] = o[t + '|' + f] || { tur: t, firma: f, kg: 0, tutar: 0, fkg: 0, pkg: 0, et: 0, kanat: 0, isc: 0, is: 0 });
    hepsi(S.mal).filter(m => ic(m.gun) && m.kimden && m.tur !== 'deri' && m.tur !== 'kanat').forEach(m => { const x = al(m.tur, m.kimden); x.kg += m.kg; if (m.fiyat > 0) { x.fkg += m.kg; x.tutar += m.kg * m.fiyat; } });
    hepsi(S.parti).filter(p => ic(p.gun)).forEach(p => { const f = partiFirma(S, p); if (!f || !(p.kg > 0)) return; const x = al(p.tur, f), h = partiHesap(S, p); x.pkg += p.kg; x.et += h.et; x.kanat += s0(p.kanat); x.isc += h.ucret + s0(p.prim); x.is++; });
    const a = ayarAt(S, bugun);
    return Object.values(o).map(x => {
      const isle = TUR[x.tur].isle, fiyat = x.fkg ? x.tutar / x.fkg : null, verim = isle ? (x.pkg && x.et ? x.et / x.pkg : null) : 1, st = standart(x.tur, a), n = x.pkg;
      const birim = fiyat == null || verim == null ? null : isle ? (fiyat * (1 + a.kdv / 100) * n + x.isc - x.kanat * a.kanatSatis - Math.max(0, n - x.et - x.kanat) * a.kemikSatis) / x.et : fiyat * (1 + a.kdv / 100);
      return { tur: x.tur, firma: x.firma, kg: r2(x.kg), fiyat: fiyat == null ? null : r2(fiyat), is: x.is, islenen: r2(n), verim: verim == null ? null : r1(verim * 100), standart: st ? r1((st.gogus + st.but) * 100) : null, birim: birim == null ? null : r2(birim) };
    }).sort((p, q) => Object.keys(TUR).indexOf(p.tur) - Object.keys(TUR).indexOf(q.tur) || (p.birim ?? 1e9) - (q.birim ?? 1e9) || p.firma.localeCompare(q.firma, 'tr'));
  }
  // Parti numarası: aynı gün yapılan dönerler bir partidir. P + gün, ay, yıl. Etikete yazılır.
  const partiNo = gun => 'P' + gun.slice(8) + gun.slice(5, 7) + gun.slice(2, 4);
  // Etikette ustanın listesindeki numara yazar; döner bir gün geç yapılsa da panel aynı numarayı gösterir
  const donerParti = (S, d) => { const s = String(d.id).startsWith('d-') && (S.siparis || {})[String(d.id).slice(2)]; return d.disaridan ? null : partiNo(s ? s.gun : d.gun); };
  // İz sürme: o gün yapılan döner hangi maldan? Önce gelen önce kullanılır sayılır. Kesin değil, en olası mal.
  // Yeniden eskiye yürür: gün sonunda elde kalan en yeni maldır, atlanır; ondan öncekiler o gün kullanılmıştır.
  function geriye(l, gun, atla, al) {
    const c = []; for (const x of l.filter(y => y.k.gun <= gun && y.kg > 0).sort((p, q) => (p.k.gun < q.k.gun ? 1 : p.k.gun > q.k.gun ? -1 : (p.k.saat || '') < (q.k.saat || '') ? 1 : -1))) { let v = x.kg; const t = Math.min(v, Math.max(0, atla)); atla -= t; v -= t; if (v <= .05) continue; if (al <= .05) break; c.push(x.k); al -= v; } return c;
  }
  function izGun(S, gun) {
    const s = gunSonu(S, gun), mal = {}, marine = {}, parti = {}, tek = o => Object.values(o).sort((p, q) => (p.gun < q.gun ? -1 : p.gun > q.gun ? 1 : 0));
    const ekleMal = (tur, g, atla, al) => geriye(hepsi(S.mal).filter(m => m.tur === tur).map(k => ({ k, kg: k.kg })), g, atla, al).forEach(m => { mal[m.id] = m; });
    if (s.cik.deri > 0) ekleMal('deri', gun, s.kalan.deri, s.cik.deri);
    ['gogus', 'but'].forEach(e => {
      if (!(s.cik[e] > 0)) return; const mg = new Set(); geriye(hepsi(S.marine).filter(m => m.et === e).map(k => ({ k, kg: marineHesap(S, k).cikan })), gun, s.kalan[e], s.cik[e]).forEach(m => { marine[m.id] = m; mg.add(m.gun); });
      mg.forEach(g => {
        const kaynak = hepsi(S.parti).map(k => ({ k, kg: s0(k[e]), p: 1 })).concat(hepsi(S.mal).filter(m => m.tur === (e === 'gogus' ? 'kemiksizGogus' : 'kemiksizBut')).map(k => ({ k, kg: k.kg })));
        const cik = topla(hepsi(S.marine).filter(m => m.et === e && m.gun === g), m => m.cig), pid = new Set(hepsi(S.parti));
        geriye(kaynak, g, cigStok(S, g)[e], cik).forEach(x => { if (!pid.has(x)) { mal[x.id] = x; return; } parti[x.id] = x; ekleMal(x.tur, x.gun, hamStok(S, x.gun)[x.tur], topla(hepsi(S.parti).filter(p => p.tur === x.tur && p.gun === x.gun), p => p.kg)); });
      });
    });
    return { mal: tek(mal), parti: tek(parti), marine: tek(marine) };
  }
  // Bir maldan yapılmış olabilecek dönerler ve kimde oldukları
  function malIz(S, id) {
    const m = (S.mal || {})[id]; if (!m) return []; const g = {}, d = hepsi(S.doner).filter(x => !x.disaridan && x.oran && x.gun >= m.gun && gunFark(m.gun, x.gun) <= 45);
    return d.filter(x => (g[x.gun] = g[x.gun] || new Set(izGun(S, x.gun).mal.map(y => y.id))).has(id)).filter(x => (m.tur === 'deri' ? x.oran.deri > 0 : true)).sort(eskiOnce);
  }

  // Bu müşterinin son 60 günde istediği en küçük ve en büyük döner
  function alisikKg(S, kod, bugun) { const l = hepsi(S.siparis).filter(s => s.kod === kod && Math.abs(gunFark(s.gun, bugun)) <= 60).map(s => s.kg).concat(hepsi(S.doner).filter(d => d.kod === kod && gunFark(d.gun, bugun) <= 60).map(d => d.hedefKg)); return l.length ? { enAz: Math.min(...l), enCok: Math.max(...l) } : null; }
  // saat verilirse akşam uyarıları da çıkar (18'den sonra)
  function uyarilar(S, bugun, saat = 0) {
    const l = [], a = ayarAt(S, bugun), son7 = g => g <= bugun && gunFark(g, bugun) < 7, gor = id => !(S.goruldu || {})[id];
    hepsi(S.parti).forEach(p => { if (p.prim != null) return; const h = partiHesap(S, p); if (h.oneri > 0) l.push({ id: 'prim-' + p.id, tip: 'prim', p, h }); });
    dolap(S, bugun).filter(d => yasRenk(d, bugun, a) === 'r').forEach(d => l.push({ id: 'eski-' + d.id, tip: 'eski', d, gun: gunFark(d.gun, bugun) }));
    const sy = hepsi(S.sayim).sort((x, y) => (x.zaman < y.zaman ? 1 : -1))[0];
    if (sy && gor('sayim-' + sy.id) && sayimFark(sy).length) l.push({ id: 'sayim-' + sy.id, tip: 'sayim', s: sy, fark: sayimFark(sy) });
    const t = Object.keys(S.terazi || {}).filter(son7).sort().reverse(); t.forEach(g => { const x = gunSonu(S, g); ['gogus', 'but', 'deri'].forEach(k => { if (x.fark[k] != null && Math.abs(x.fark[k]) > a.tolerans && gor('terazi-' + g + '-' + k)) l.push({ id: 'terazi-' + g + '-' + k, tip: 'terazi', gun: g, et: k, fark: x.fark[k], olmali: x.olmali[k], kalan: x.kalan[k], saat: x.saat[k] }); }); });
    const fy = hepsi(S.mal).filter(m => !(m.fiyat > 0)); if (fy.length) l.push({ id: 'fiyatsiz', tip: 'fiyatsiz', mal: fy });
    hepsi(S.musteri).forEach(m => { if (hesap(S, m.id).eksikFiyat) l.push({ id: 'mfiyat-' + m.id, tip: 'mfiyat', m }); });
    const h = hamStok(S, bugun); Object.keys(h).forEach(k => { if (h[k] < -.5) l.push({ id: 'ham-' + k, tip: 'ham', tur: k, kg: -h[k] }); });
    const c = cigStok(S, bugun); ['gogus', 'but'].forEach(k => { if (c[k] < -.5) l.push({ id: 'cig-' + k, tip: 'cig', et: k, kg: -c[k] }); });
    // Baharat: 5 günden az yetecek ya da kayıtta eksiye düşen malzeme
    const bh = baharatStok(S, bugun).l.filter(x => x.tarifte && x.kalan != null && (x.kalan < .005 || (x.yeter != null && x.yeter < 5))); if (bh.length && gor('baharat-' + bugun)) l.push({ id: 'baharat-' + bugun, tip: 'baharat', l: bh });
    const ge = hepsi(S.siparis).filter(s => s.gun < bugun && s.durum !== 'yapildi'); if (ge.length) l.push({ id: 'gec', tip: 'gec', siparis: ge });
    // Gün sonu: döner yapılan ya da et soslanan en son gün; bugün ancak akşam sorulur
    const uretim = g => hepsi(S.doner).some(d => d.gun === g && !d.disaridan) || hepsi(S.marine).some(m => m.gun === g), ug = [0, 1, 2, 3].filter(n => n || saat >= 18).map(n => gunEkle(bugun, -n)).find(uretim);
    if (ug && !(S.terazi || {})[ug] && gor('gunsonu-' + ug)) l.push({ id: 'gunsonu-' + ug, tip: 'gunsonu', gun: ug });
    // Geçen hafta aynı gün çalışılmışken bugün akşama kadar hiçbir şey yazılmadıysa
    const kayitVar = g => ['mal', 'parti', 'marine', 'siparis', 'hareket'].some(t => hepsi(S[t]).some(k => k.gun === g)) || hepsi(S.doner).some(d => d.teslimGun === g || d.gun === g);
    if (saat >= 18 && gor('kayitsiz-' + bugun) && !kayitVar(bugun) && kayitVar(gunEkle(bugun, -7))) l.push({ id: 'kayitsiz-' + bugun, tip: 'kayitsiz', gun: bugun });
    for (let n = 1; n <= 7; n++) { const k = kasa(S, gunEkle(bugun, -n)); if (k.beklenen > 0 && k.alinan == null) l.push({ id: 'kasa-' + k.gun, tip: 'kasa', k }); }
    return l;
  }
  return { malzemeId, suMu, malzemeFiyat, karisim, baharatStok, sosOrani, marineMaliyet, giderOzet, r3, TABLOLAR, TUR, ET, AYAR, r1, r2, topla, hepsi, isoOf, gunEkle, gunFark, sayiOku, ayarAt, fiyatAt, fiyatYaz, standart, alisFiyat, etMaliyet, partiHesap, hamStok, cigStok, marineHesap, pay, oranTamam, gunSonu, donerKg, sokta, yasRenk, stokDurum, stokTablo, gunler, musteriOzet, isciOzet, dolap, soktakiler, kodSira, donerTutar, hesap, alacak, soforListe, soforVeri, depocuListe, ustaListe, maliyet, sayimFark, dolapAdet, uyarilar, alisikKg, dusen, gereken, beklenenSiparis, borcYas, geciken, kasa, turFirma, partiFirma, firmaOzet, partiNo, donerParti, izGun, malIz };
});
