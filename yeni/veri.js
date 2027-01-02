// Veri katmanı. BAGLANTI doluysa Supabase, boşsa örnek verili deneme.
// Şoför ve depocu hiçbir tabloyu okuyamaz; sadece sema.sql'deki fonksiyonların verdiğini görür.
const V = (() => {
  // Gün ve saat her cihazda İstanbul'a göredir (sunucudaki panel_bugun ile aynı). Yurt dışında da gün kaymaz.
  const IST = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  let istAn = null, istP = null; const ist = () => { const s = Math.floor(Date.now() / 1000); if (s !== istAn) { istAn = s; istP = Object.fromEntries(IST.formatToParts(s * 1000).map(p => [p.type, p.value])); } return istP; };
  const bugun = () => { const p = ist(); return `${p.year}-${p.month}-${p.day}`; };
  const saat = () => { const p = ist(); return p.hour + '.' + p.minute; };
  const saatNo = () => Number(ist().hour);
  const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const S = {}; const bosalt = () => C.TABLOLAR.forEach(t => { S[t] = {}; }); bosalt();
  const hata = m => { throw Object.assign(new Error(m), { bizden: true }); };
  const deneme = () => !(window.BAGLANTI && BAGLANTI.url);

  // ---- Deneme ----
  const YER = 'fabrika-deneme-4';
  const sakla = () => { try { localStorage.setItem(YER, JSON.stringify({ gun: bugun(), S })); } catch (e) {} };
  function ornek() {
    bosalt(); const b = bugun(), g = n => C.gunEkle(b, -n), koy = (t, k) => { S[t][k.id] = k; return k; }; let n = 0; const id = () => 'o' + (++n);
    koy('ayar', { id: g(60), gun: g(60), ...C.AYAR });
    [['B1', 'Yıldız Döner', 1, 50, 40, 10, 180, 21400], ['B2', 'Merkez Döner', 0, 40, 50, 10, 165, 8200], ['B3', 'Köşe Büfe', 1, 51, 40, 9, 170, 0], ['B4', 'Çınar Döner', 0, 54, 40, 6, 175, 46500], ['B5', 'Lale Dürüm', 1, 66, 28, 6, 160, 5300], ['B6', 'Liman Döner', 0, 66, 29, 5, 185, 12750]].forEach(([k, ad, nakit, gogus, but, deri, f, devir]) => {
      koy('musteri', { id: k, ad, nakit: !!nakit, gogus, but, deri, aktif: true, fiyatlar: [{ gun: g(60), fiyat: f }] }); if (devir) koy('hareket', { id: id(), kod: k, gun: g(30), tip: 'devir', tutar: devir });
    });
    [['usta', 'Usta 1'], ['usta', 'Usta 2'], ['isci', 'Ahmet'], ['isci', 'Murat'], ['firma', '1. firma'], ['firma', '2. firma']].forEach(([tip, ad]) => koy('kisi', { id: id(), tip, ad, aktif: true }));
    const o = k => { const m = S.musteri[k]; return { gogus: m.gogus, but: m.but, deri: m.deri }; };
    [['B1', 29.1, 6], ['B1', 29.1, 6], ['B1', 61.4, 2], ['B1', 29.3, 1], ['B2', 45.7, 5], ['B2', 40.1, 3], ['B3', 25.2, 2], ['B4', 98.4, 4], ['B4', 72.6, 1], ['B5', 30.5, 9], ['B6', 35.8, 7]].forEach(([k, kg, d]) => koy('doner', { id: id(), kod: k, hedef: k, gun: g(d + 2), hedefKg: Math.round(kg), kg, oran: o(k), disaridan: true, durum: 'teslim', sevkGun: g(d), teslimGun: g(d), fiyat: S.musteri[k].fiyatlar[0].fiyat }));
    [['B1', 15000, 4], ['B2', 12000, 3], ['B3', 4284, 2], ['B4', 20000, 12], ['B5', 5000, 23], ['B6', 10000, 1]].forEach(([k, t, d]) => koy('hareket', { id: id(), kod: k, gun: g(d), tip: 'odeme', yontem: S.musteri[k].nakit ? 'Nakit' : 'Havale', tutar: t, ...(k === 'B3' ? { kaynak: 'sofor' } : {}) }));
    [['B1', 29.1, 2], ['B1', 30.4, 2], ['B1', 28.8, 4], ['B2', 44.6, 3], ['B2', 40.2, 3], ['B2', 39.7, 8], ['B3', 25.3, 2], ['B3', 24.9, 5], ['B4', 97.8, 2], ['B4', 50.6, 3], ['B4', 49.2, 9], ['B5', 30.2, 23], ['B6', 35.4, 4], ['B6', 34.9, 6]].forEach(([k, kg, d], i) => koy('doner', { id: id(), kod: k, hedef: i === 1 || i === 2 ? 'B1' : i === 5 ? 'B1' : i === 12 ? 'B6' : null, gun: g(d), hedefKg: Math.round(kg), kg: i === 2 ? null : kg, oran: o(k), disaridan: true, durum: [1, 2, 5, 12].includes(i) ? 'liste' : 'stok', sevkGun: [1, 2, 5, 12].includes(i) ? b : null }));
    koy('mal', { id: id(), gun: b, saat: '07.40', kimden: '1. firma', tur: 'kemikliGogus', kg: 520, fiyat: 112 }); koy('mal', { id: id(), gun: b, saat: '11.15', kimden: '2. firma', tur: 'kemikliBut', kg: 300, fiyat: 68 }); koy('mal', { id: id(), gun: g(1), saat: '09.00', kimden: '1. firma', tur: 'deri', kg: 60, fiyat: 10 });
    koy('parti', { id: id(), gun: b, tur: 'kemikliGogus', kg: 520, isciler: ['Ahmet'], gogus: 454, but: 0, kanat: 0, prim: null }); koy('parti', { id: id(), gun: b, tur: 'kemikliBut', kg: 300, isciler: ['Murat'], gogus: 0, but: 198, kanat: 0, prim: null });
    koy('marine', { id: id(), gun: b, et: 'gogus', cig: 180, cikan: null, baharat: 5.8 }); koy('marine', { id: id(), gun: b, et: 'but', cig: 120, cikan: 137.4, baharat: null });
    [['kombi', 'Kombi', 60, 300], ['lif', 'Lif', 3, 500], ['paprika', 'Paprika', 1, 3000]].forEach(([mid, ad, kg, fiyat], i) => koy('baharat', { id: id(), mid, ad, gun: g(12), an: i, tip: 'alis', kg, fiyat }));
    [['B1', 25, 1], ['B1', 30, 1], ['B1', 20, 1], ['B2', 45, 1], ['B2', 40, 0], ['B3', 25, 1], ['B4', 100, 1], ['B4', 50, 0], ['B5', 30, 1], ['B6', 35, 0]].forEach(([k, kg, y], i) => { const s = koy('siparis', { id: id(), gun: b, kod: k, kg, usta: i < 5 ? 'Usta 1' : 'Usta 2', oran: o(k), sira: i, durum: y ? 'yapildi' : 'bekliyor', yapildiGun: y ? b : null }); if (y) koy('doner', donerYap(s, b)); });
    // Geçmiş: iki firmanın aynı malı ve haftanın aynı günü tekrarlanan siparişler
    [['1. firma', 12, 112, 348], ['2. firma', 11, 106, 322]].forEach(([f, d, y, et]) => { koy('mal', { id: id(), gun: g(d), saat: '08.10', kimden: f, tur: 'kemikliGogus', kg: 400, fiyat: y }); koy('parti', { id: id(), gun: g(d), tur: 'kemikliGogus', kg: 400, isciler: ['Ahmet'], gogus: et, but: 0, kanat: 0, kimden: f, prim: 0 }); });
    koy('marine', { id: id(), gun: g(10), et: 'gogus', cig: 670, cikan: 774 }); koy('terazi', { id: g(10), gun: g(10), gogus: 0, saat: {} });
    [6, 13, 20].forEach(d => [['B3', 25], ['B3', 25], ['B6', 35]].forEach(([k, kg], i) => koy('siparis', { id: id(), gun: g(d), kod: k, kg, usta: '', oran: o(k), sira: i, durum: 'yapildi', yapildiGun: g(d) })));
    const adet = C.dolapAdet(S, b); koy('sayim', { id: id(), gun: b, zaman: b + 'T09:00', beklenen: adet, adet: { ...adet, B3: adet.B3 - 1 } });
  }
  const donerYap = (s, gun) => ({ id: 'd-' + s.id, siparis: s.id, kod: s.kod, hedef: null, gun, hedefKg: s.kg, kg: null, oran: s.oran, usta: s.usta || '', durum: 'stok' });
  function dYukle() { try { const x = JSON.parse(localStorage.getItem(YER)); if (x && x.gun === bugun()) { C.TABLOLAR.forEach(t => { S[t] = x.S[t] || {}; }); return; } } catch (e) {} ornek(); sakla(); }
  const D = {
    soforVeri: () => C.soforVeri(S, bugun()),
    soforAl(id, kg) { const d = S.doner[id]; if (!d || d.durum !== 'liste') hata('Bu döner artık listede değil.'); if (!(kg > 0 && kg <= 300)) hata('Kiloyu yaz.'); S.doner[id] = { ...d, kg, durum: 'arac' }; },
    soforBirak(id) { const d = S.doner[id]; if (!d || d.durum !== 'arac') hata('Bu döner araçta değil.'); S.doner[id] = { ...d, durum: 'liste' }; },
    soforTeslim(hedef, para) {
      const l = C.hepsi(S.doner).filter(d => d.durum === 'arac' && d.hedef === hedef), m = S.musteri[hedef] || {}; if (!l.length) hata('Araçta bu müşterinin döneri yok.');
      const teslimId = yeniId(); l.forEach(d => { S.doner[d.id] = { ...d, durum: 'teslim', teslimGun: bugun(), fiyat: C.fiyatAt(m, bugun()), teslimId }; });
      if (m.nakit && para > 0) { const id = yeniId(); S.hareket[id] = { id, kod: hedef, gun: bugun(), tip: 'odeme', yontem: 'Nakit', tutar: para, kaynak: 'sofor', teslimId }; }
    },
    soforGeri(teslimId) { // yalnız o teslimat ve onunla yazılan para
      const l = C.hepsi(S.doner).filter(d => teslimId && d.durum === 'teslim' && d.teslimId === teslimId && d.teslimGun === bugun()); if (!l.length) hata('Bu teslimat bulunamadı.');
      l.forEach(d => { S.doner[d.id] = { ...d, durum: 'arac', teslimGun: null, fiyat: null, teslimId: null }; });
      C.hepsi(S.hareket).filter(h => h.teslimId === teslimId && h.gun === bugun() && h.kaynak === 'sofor').forEach(h => { delete S.hareket[h.id]; });
    },
    soforPara(kod, tutar) { if (!S.musteri[kod]) hata('Müşteriyi seç.'); if (!(tutar > 0 && tutar <= 1e7)) hata('Tutarı yaz.'); const id = yeniId(); S.hareket[id] = { id, kod, gun: bugun(), tip: 'odeme', yontem: 'Nakit', tutar, kaynak: 'sofor' }; },
    soforParaSil(id) { const h = S.hareket[id]; if (!h || h.kaynak !== 'sofor' || h.gun !== bugun() || h.teslimId) hata('Bu kayıt silinemez.'); delete S.hareket[id]; },
    soforSayim(adet) { const id = yeniId(); S.sayim[id] = { id, gun: bugun(), zaman: new Date().toISOString(), adet, beklenen: C.dolapAdet(S, bugun()) }; },
    depocuVeri: () => ({ dunYap: true, siparis: C.depocuListe(S, bugun()), mal: C.hepsi(S.mal).filter(m => m.gun === bugun() && m.giren === 'depocu').map(({ id, tur, kg, kimden, saat }) => ({ id, tur, kg, kimden, saat })), firmalar: C.hepsi(S.kisi).filter(k => k.tip === 'firma' && k.aktif).map(k => k.ad) }),
    depocuIsaret(id, yapildi, dun) { V.isaretle(S.siparis[id], yapildi, dun ? C.gunEkle(bugun(), -1) : bugun()).forEach(([t, k, sil]) => { if (sil) delete S[t][k.id]; else S[t][k.id] = k; }); },
    depocuMal(k) { const id = yeniId(); S.mal[id] = { id, gun: bugun(), saat: k.saat, kimden: k.kimden, tur: k.tur, kg: k.kg, fiyat: null, giren: 'depocu' }; },
    depocuMalSil(id) { const m = S.mal[id]; if (!m || m.giren !== 'depocu' || m.gun !== bugun()) hata('Bu kayıt silinemez.'); delete S.mal[id]; }
  };
  const RPC = { soforVeri: ['panel_sofor_veri', []], soforAl: ['panel_sofor_al', ['p_id', 'p_kg']], soforBirak: ['panel_sofor_birak', ['p_id']], soforTeslim: ['panel_sofor_teslim', ['p_hedef', 'p_para']], soforGeri: ['panel_sofor_geri', ['p_teslim']], soforPara: ['panel_sofor_para', ['p_kod', 'p_tutar']], soforParaSil: ['panel_sofor_para_sil', ['p_id']], soforSayim: ['panel_sofor_sayim', ['p_adet']], depocuVeri: ['panel_depocu_veri', []], depocuIsaret: ['panel_depocu_isaret', ['p_id', 'p_yapildi', 'p_dun']], depocuMal: ['panel_depocu_mal', ['p_mal']], depocuMalSil: ['panel_depocu_mal_sil', ['p_id']] };

  // ---- Supabase ----
  let sb = null;
  const sbYap = () => { if (!sb) sb = supabase.createClient(BAGLANTI.url, BAGLANTI.anahtar, { global: { fetch: sureli } }); return sb; };
  const sureli = (u, o = {}) => { const c = new AbortController(), z = setTimeout(() => c.abort(), 10000); return fetch(u, { ...o, signal: c.signal }).finally(() => clearTimeout(z)); }; // donan bağlantı paneli kilitlemesin
  const cevir = e => { if (/^P:/.test(e.message)) hata(e.message.slice(2)); hata(navigator.onLine === false ? 'İnternet yok. Kaydedilmedi.' : 'Kaydedilemedi. İnterneti kontrol edip tekrar dene.'); };
  const cagir = async (ad, par) => { const { data, error } = await sbYap().rpc(ad, par); if (error) cevir(error); return data; };
  let sonNo = null, supheli = null, tamAn = 0; // sonNo: değişiklik geçmişinde en son görülen satır
  // Kayıtların kopyası telefonda durur (sadece sahip hesabında). Açılışta bütün geçmiş değil, son bakıştan beri değişenler iner.
  const depo = (() => {
    const ac = () => new Promise((r, x) => { const q = indexedDB.open('fabrika-panel', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); });
    const is = async (tur, f) => { const d = await ac(); try { return await new Promise((r, x) => { const t = d.transaction('k', tur), q = f(t.objectStore('k')); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => x(t.error); }); } finally { d.close(); } };
    const dene = p => Promise.race([p, new Promise(r => setTimeout(r, 2000))]).catch(() => null); // saklama bozuksa panel eskisi gibi hepsini indirir
    return { oku: () => dene(is('readonly', s => s.get('S'))), yaz: x => dene(is('readwrite', s => s.put(x, 'S'))), sil: () => dene(is('readwrite', s => s.delete('S'))) };
  })();
  const kimim = async () => { const { data } = await sbYap().auth.getSession(); return data.session ? data.session.user.id : null; };
  let saklaZ = null, sahipKim = null; const telefonaYaz = () => { clearTimeout(saklaZ); saklaZ = setTimeout(() => { if (sahipKim && sonNo != null) depo.yaz({ v: 1, kim: sahipKim, tamAn, sonNo, S }); }, 1500); };
  const kopyaKoy = x => { C.TABLOLAR.forEach(t => { S[t] = x.S[t] || {}; }); sonNo = x.sonNo; tamAn = x.tamAn; };
  async function sbAc() {
    sahipKim = await kimim(); const x = await depo.oku();
    if (!x || x.v !== 1 || x.kim !== sahipKim || !(Date.now() - x.tamAn < 30 * 864e5)) return sbYukle(); // ayda bir hepsi baştan
    kopyaKoy(x); await sbFark();
    const { count, error } = await sbYap().from('panel_kayit').select('id', { count: 'exact', head: true }); if (error || count !== C.topla(C.TABLOLAR, t => Object.keys(S[t]).length)) await sbYukle();
  }
  async function sbYukle() {
    const son = await sbYap().from('panel_gecmis').select('no').order('no', { ascending: false }).range(0, 0); if (son.error) cevir(son.error);
    const yeni = {}; C.TABLOLAR.forEach(t => { yeni[t] = {}; });
    for (let i = 0; ; i += 1000) { // sunucu bir seferde en çok 1000 satır verir
      const { data, error } = await sbYap().from('panel_kayit').select('tablo,id,veri').order('tablo').order('id').range(i, i + 999); if (error) cevir(error);
      data.forEach(r => { if (yeni[r.tablo]) yeni[r.tablo][r.id] = { ...r.veri, id: r.id }; }); if (data.length < 1000) break;
    }
    Object.assign(S, yeni); sonNo = son.data.length ? son.data[0].no : 0; tamAn = Date.now(); telefonaYaz();
  }
  // Sadece son bakıştan beri değişenler. Yan yana biten yazmalar atlanmasın diye 20 satır geriden okunur.
  async function sbFark() {
    if (sonNo == null) return sbYukle(); if (navigator.onLine === false) hata('İnternet yok.');
    const { data, error } = await sbYap().from('panel_gecmis').select('no,tablo,id,yeni').gt('no', sonNo - 20).order('no').range(0, 999); if (error) cevir(error);
    if (data.length >= 1000 || (sonNo > 0 && !data.some(r => r.no >= sonNo))) return sbYukle();
    if (data.some(r => r.no > sonNo)) telefonaYaz();
    data.forEach(r => { if (S[r.tablo]) { if (r.yeni) S[r.tablo][r.id] = { ...r.yeni, id: r.id }; else delete S[r.tablo][r.id]; } sonNo = Math.max(sonNo, r.no); });
  }
  const duzle = x => (Array.isArray(x) ? x.map(duzle) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => [k, duzle(x[k])])) : x), esit = (a, b) => JSON.stringify(duzle(a)) === JSON.stringify(duzle(b));
  const yazildi = l => l.every(([t, k, sil]) => (sil ? !S[t][k.id] : S[t][k.id] && esit(S[t][k.id], k))), ozet = l => JSON.stringify(l.map(([t, k, sil]) => [t, !!sil, duzle({ ...k, id: 0, sira: 0, saat: 0 })]));
  return {
    S, bugun, saat, saatNo, yeniId, deneme,
    // Döner yapıldı / yapılmadı: sipariş ve döner birlikte değişir
    isaretle(s, yapildi, gun = bugun()) { // gun: dönerin gerçekten yapıldığı gün; işaret geç konabilir
      if (!s) hata('Sipariş silinmiş.');
      const d = S.doner['d-' + s.id]; if (yapildi) return s.durum === 'yapildi' ? [] : [['siparis', { ...s, durum: 'yapildi', yapildiGun: gun, isaretGun: bugun() }], ['doner', donerYap(s, gun)]];
      if (d && (d.durum !== 'stok' || d.kg != null)) hata('Bu döner tartılmış ya da listeye girmiş. Geri alınamaz.');
      return [['siparis', { ...s, durum: 'bekliyor', yapildiGun: null, isaretGun: null }], ...(d ? [['doner', d, true]] : [])];
    },
    // islemler: [[tablo, kayıt, silinsin mi]] hepsi birlikte yazılır ya da hiçbiri
    async yaz(islemler) {
      if (!deneme()) {
        // Az önce sonucu belli olmayan kaydın aynısıysa ve o yazılmışsa ikinci kez yazma
        if (supheli && supheli.ozet === ozet(islemler) && Date.now() - supheli.an < 6e5) { await sbFark(); if (yazildi(supheli.l)) { supheli = null; return; } }
        try { await cagir('panel_yaz', { p_islemler: islemler.map(([tablo, k, sil]) => ({ tablo, id: k.id, veri: k, eski: S[tablo][k.id] || null, sil: !!sil })) }); supheli = null; }
        catch (e) { supheli = { l: islemler, ozet: ozet(islemler), an: Date.now() }; try { await Promise.race([sbFark(), new Promise((_, r) => setTimeout(r, 6000))]); } catch (_) { throw e; } if (yazildi(islemler)) { supheli = null; return; } throw e; }
      }
      islemler.forEach(([t, k, sil]) => { if (sil) delete S[t][k.id]; else S[t][k.id] = k; }); if (deneme()) sakla();
    },
    async yukle(rol) { if (deneme()) { if (!Object.keys(S.ayar).length) dYukle(); } else if (rol === 'sahip') await sbAc(); else await depo.sil(); },
    // İnternet yokken sahip, telefondaki son kopyaya bakar. Kopya yalnız sahip hesabında tutulur, çıkışta silinir.
    async yerel() { if (deneme()) return false; const x = await depo.oku(); if (!x || x.v !== 1) return false; kopyaKoy(x); sahipKim = x.kim; return true; },
    async tazele(rol) { if (!deneme() && rol === 'sahip') await sbFark(); },
    async cagir(ad, ...p) { if (deneme()) { const c = D[ad](...p); sakla(); return c; } const [f, a] = RPC[ad]; return cagir(f, Object.fromEntries(a.map((x, i) => [x, p[i]]))); },
    bastan() { ornek(); sakla(); },
    async oturum() { if (navigator.onLine === false) hata('İnternet yok.'); const { data, error } = await sbYap().auth.getSession(); if (error && !data.session) cevir(error); return data.session ? cagir('panel_rolum', {}) : null; },
    async gir(eposta, sifre) { const { error } = await sbYap().auth.signInWithPassword({ email: eposta, password: sifre }); if (error) hata(/invalid/i.test(error.message) ? 'E-posta ya da şifre yanlış.' : 'Girilemedi. İnterneti kontrol et.'); },
    async cik() { clearTimeout(saklaZ); sahipKim = null; sonNo = null; await depo.sil(); await sbYap().auth.signOut({ scope: 'local' }); bosalt(); }
  };
})();
