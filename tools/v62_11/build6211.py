"""V62.11'i V62.10'dan üretir: sınıf–müfredat eşlemesi (4/8/12 → 2018, 5–7/9–11 → 2026 TYMM), “2024 Programı” seçeneğinin
kaldırılması, oyun görünürlüğünün ders program seçiminden ayrılması, oyun denetimi + bellekte yayın, iki modda oyun merkezi sınıf
seçici, Tabu tek kişi modu, öğrenci ekranlarından üretim notlarının kaldırılması (“Bu konu hakkında” dahil), kavram haritası
açıklamasının yerleşimi, seçim ekranı tanıtım metinleri.

Çalıştırma (depo kökünden):  python3 tools/v62_11/build6211.py
Girdi : surumler/din-kulturu-platformu-v62.10.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_11/v6211.js, v6211.css.
Çıktı : surumler/din-kulturu-platformu-v62.11.html ve index.html; tools/v62_11/.okunur/v62.11-okunur.html (depoya eklenmez).
HİÇBİR veri bloğu değişmez (müfredat, ilişkiler, oyunlar, Merak …; derleme denetler). Oyunların yayın durumu yalnız bellekte değişir.
"""
import hashlib, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.10.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.11.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.11-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.11' not in f]
md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
keep = {f: md(f) for f in OLD}
h = paket513.ac(open(SRC, encoding='utf-8').read())
LOG = []


def rep(a, b, cnt=1, what=''):
    global h
    n = h.count(a)
    assert n == cnt, (what, n, a[:160])
    h = h.replace(a, b)
    LOG.append(f'{what}: {n} yer')


def seeds(s):
    return {m.group(1): hashlib.sha256(m.group(2).encode()).hexdigest()
            for m in re.finditer(r'<script type="(?:application/json|text/plain)" id="([^"]+)">(.*?)</script>', s, flags=re.S)}


def oku(*p):
    return open(os.path.join(*p), encoding='utf-8').read()


SEED0 = seeds(h)
rep('V31.VER="V62.10"', 'V31.VER="V62.11"', cnt=h.count('V31.VER="V62.10"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.10">', '<meta name="app-version" content="V62.11">', what='sürüm metaverisi')

# ================= 1) Müfredat: 2024 seçeneği kaldırılır, her sınıf kendi programı =================
rep('"config/versions.json":[{id:"2024",ad:"2024 Programı"},{id:"2018",ad:"2018 Programı"},{id:"2026",ad:"2026 Türkiye Yüzyılı Maarif Modeli"},{id:"all",ad:"Tümü"}]',
    '"config/versions.json":[{id:"2018",ad:"2018 Öğretim Programı"},{id:"2026",ad:"2026 Türkiye Yüzyılı Maarif Modeli"},{id:"all",ad:"Tümü (iki program)"}]',
    what='yapılandırma: 2024 programı kaldırıldı')
rep('const PROGL={"2018":"2018 Programı","2024":"2024 Programı","2026":"2026 TYMM"}',
    'const PROGL={"2018":"2018 Programı","2026":"2026 TYMM"}', what='program adları: 2024 kaldırıldı')
rep('const pvOf=g=>{if(S.prog==="all")return "all";const bk=Store.all("textbooks").find(t=>t.grade==g);return(!S.pset&&bk&&bk.programVersion==="CV-2018")?"2018":S.prog};',
    '/* V62.11: her sınıfın kendi programı (öğretmenin verdiği eşleme; 2026-2027). Seçilen program o sınıfta yoksa sınıfın programı. */\n'
    'const MUF62={4:"2018",5:"2026",6:"2026",7:"2026",8:"2018",9:"2026",10:"2026",11:"2026",12:"2018"};\n'
    'const pvOf=g=>{if(S.prog==="all")return "all";const m=MUF62[+g];if(!m){const bk=Store.all("textbooks").find(t=>t.grade==g);return(!S.pset&&bk&&bk.programVersion==="CV-2018")?"2018":S.prog}'
    'if(!S.pset||S.prog===m)return m;return Store.all("units").some(u=>u.grade==g&&u.programYear===S.prog)?S.prog:m};',
    what='pvOf: sınıfın kendi programı')
rep('const ctl=(pv)=>`<div class="row ctl"><select style="flex:1" onchange="S.prog=this.value;S.pset=1;FC.S={};draw()">${SEED["config/versions.json"].map(p=>`<option value="${p.id}" ${p.id==(pv||S.prog)?"selected":""}>${esc(p.ad)}</option>`).join("")}</select><label class="mut"><input type="checkbox" style="width:auto" ${S.prev?"checked":""} onchange="S.prev=this.checked;draw()"> Taslakları göster (önizleme)</label></div>`;',
    'const ctl=(pv)=>`<div class="row ctl"><select style="flex:1" aria-label="Program" onchange="if(this.value===\'oto\'){S.prog=\'2026\';S.pset=0}else{S.prog=this.value;S.pset=1}FC.S={};draw()">'
    '${[["oto","Her sınıf kendi programı (4, 8, 12: 2018 · diğerleri: 2026 TYMM)"]].concat(SEED["config/versions.json"].map(p=>[p.id,p.ad])).map(([k,a])=>`<option value="${k}" ${k===(!S.pset&&S.prog!=="all"?"oto":S.prog)?"selected":""}>${esc(a)}</option>`).join("")}</select></div>`;',
    what='program seçimi: 2024 yok, “her sınıf kendi programı”, taslak anahtarı öğrenciden kaldırıldı')
rep('${o("p",[["","Tümü"],["2018","2018 Programı"],["2024","2024 Programı"],["2026","2026 TYMM"]],"Program")}',
    '${o("p",[["","Tümü"],["2018","2018 Programı"],["2026","2026 TYMM"]],"Program")}', what='kavram/kişi süzgeci: 2024 kaldırıldı')
rep('${L.length} kayıt · tanımlar kitap ve konu anlatımından alınmıştır; tüm kayıtlar editör doğrulaması bekliyor.${s.p==="2024"?" 2024 programı için kayıt yok.":""}</p>',
    '${L.length} kayıt · tanımlar kitap ve konu anlatımından alınmıştır.</p>', what='kavram/kişi notu (2024 + editör)')
rep('${S.prog==="2024"?"2024 programı için kayıt yok.":"Bu süzgeçle oyun yok.', '${"Bu süzgeçle oyun yok.', what='oyun boş iletisi (2024) 1')
rep('UI.empty("cards",S.prog==="2024"?"2024 programı için kayıt yok":"Bu süzgeçle oyun yok",', 'UI.empty("cards","Bu süzgeçle oyun yok",', what='oyun boş iletisi (2024) 2')
rep('${pv==="2024"?"2024 programı için sistemde kayıt yok; bu program için veri eklenmedi ve başka programdan kayıt ödünç alınmadı.":"Bu sınıf/sürüm için veri yok. Yönetim → İçe aktar ile resmî MEB verisi ekle."}',
    'Bu sınıf için seçilen programda veri bulunmuyor.', what='sınıf ekranı boş iletisi (2024)')
rep('<summary>Program sürümü ve taslak görünümü</summary>', '<summary>Program sürümü</summary>', cnt=h.count('<summary>Program sürümü ve taslak görünümü</summary>'), what='Profil/ana sayfa program özeti')

# ================= 2) Oyun görünürlüğü: ders program seçiminden bağımsız =================
rep('const gvis=g=>g&&GT[g.gameType]&&vis(g)&&PM(pvOf(g.grade||0),g.programYear);',
    'const gvis=g=>g&&GT[g.gameType]&&vis(g)&&(window.V62&&V62.Oyun11?V62.Oyun11.gorunur(g):PM(pvOf(g.grade||0),g.programYear));',
    what='gvis: sınıfın programı + oynanabilirlik (V62.Oyun11)')
rep('const gList=()=>Store.all("games").filter(gvis);',
    'const gList=()=>{const L=Store.all("games").filter(gvis);return window.V62&&V62.Oyun11&&V62.Oyun11.kapsam?V62.Oyun11.kapsam(L):L};',
    what='gList: oyun merkezinde seçili sınıf')
rep('<p>${GL.length} oyun · 6 farklı tür</p>', '<p>${GL.length} oyun · ${new Set(GL.map(x=>x.gameType)).size} farklı tür</p>', what='eski ana sayfa oyun kartı tür sayısı')

# ================= 3) Öğrenci ekranlarından üretim notları =================
rep('${g.dogrulama?`<p class="mut small">${dvTag("kaynak-kontrolunden-gecti")} <span>içerik otomatik kaynak kontrolünden geçti; editör onayı bekliyor</span></p>`:""}', '', what='oyun kartı notu 1')
rep('${g.dogrulama?`<p class="mut small">${dvTag("kaynak-kontrolunden-gecti")} <span>otomatik kaynak kontrolü; editör onayı bekliyor</span></p>`:""}', '', what='oyun kartı notu 2')
rep('${g.dogrulama?`<span class="mut small" style="display:block">${dvTag("kaynak-kontrolunden-gecti")} otomatik kaynak kontrolü; editör onayı bekliyor</span>`:""}', '', what='oyun kartı notu 3 (V30)')
rep(' Oyunlar editör onayı beklemektedir; içerik kaynak kontrolünden geçmiş öğelerden seçilir.</p>', ' İçerik ders kayıtlarından seçilir.</p>', what='oyun listesi notu')
rep(' Yalnızca kaynak kontrolünden geçmiş içerikten üretilir; editör onayı bekler.</p>', '</p>', what='oyun merkezi başlık notu')
rep('<p class="fixed">Kavramlar ve yasaklı sözcükler, kaynak kontrolünden geçen konu anlatımı cümlelerinden otomatik üretilir; editör onayı bekler.</p>',
    '<p class="fixed">Kavramlar ve yasaklı sözcükler ders anlatımındaki cümlelerden seçilmiştir.</p>', what='Tabu kurulum notu')
rep('<p class="note">Bu konunun kaynak kontrolünden geçmiş verilerinden üretilen oyunlar. Editör kontrolü gereken etkinlik varsa kartında yazar.</p>',
    '<p class="note">Bu konunun oyunları.</p>', what='konu Oyun sekmesi notu')
rep('${X?`<details class="card"><summary>Bu konu hakkında</summary><p class="note">${esc(t.description)}</p><p class="note">Taslak içerik: editör incelemesi bekliyor. · profil: ${esc((t.contentProfile||[]).join(", "))}${(t.unusedTools||[]).length?`<br>Bu konuda kullanılmayan araçlar: ${t.unusedTools.map(u=>esc(u.tool)+" ("+esc(u.reason)+")").join(" · ")}`:""}</p></details>`:""}',
    '', what='konu ekranı “Bu konu hakkında” bölümü (veri duruyor)')
rep('${X?`<p class="mut">Taslak içerik: editör incelemesi bekliyor. · profil: ${esc(t.contentProfile||"")}</p>${(t.unusedTools||[]).length?`<p class="mut">Bu konuda kullanılmayan araçlar: ${t.unusedTools.map(u=>esc(u.tool)+" ("+esc(u.reason)+")").join(" · ")}</p>`:""}`:',
    '${X?``:', what='eski konu ekranı (topicV2) üretim notları')
# V51 öğrenme alanı süzgeci: ek kalıplar (metin düğümü düzeyi, bütün öğrenci ekranları)
rep("/^Olası konular \\(doğrulanmadı\\)/, /^Bağlantı inceleme bekliyor$/];",
    "/^Olası konular \\(doğrulanmadı\\)/, /^Bağlantı inceleme bekliyor$/,\n"
    "    /* V62.11 */ /^Bu konuda kullanılmayan araçlar/i, /tamamlandıktan sonra hazırlanacak/i, /Veri üretim durumu/i, /İçerik kalite kontrol/i, /Kaynak doğrulaması bekliyor/i,\n"
    "    /^İnsan editör onayı bekliyor\\.?$/i, /^Taslak içerik/i, /^Editör incelemesi bekliyor\\.?$/i];",
    what='V51 süzgeci: kaldırılacak metinler')
rep("[/^Program sürümü ve taslak görünümü$/, 'Program seçimi'], [/^Öğretmen ve editör$/, 'Öğretmen modu']];",
    "[/^Program sürümü ve taslak görünümü$/, 'Program seçimi'], [/^Öğretmen ve editör$/, 'Öğretmen modu'],\n"
    "    /* V62.11 */ [/\\s*Gerekçe kayıtlı değil, editör onayı bekliyor\\./, ''], [/[;,]?\\s*(insan )?editör (onayı|doğrulaması|incelemesi) (bekliyor|bekler|beklemektedir)\\.?/i, ''],\n"
    "    [/\\s*Editör kontrolü gereken etkinlik varsa kartında yazar\\./, ''], [/\\s*·\\s*profil:.*$/, '']];",
    what='V51 süzgeci: kısmen silinecek metinler')

# ================= 4) Kavram haritası açıklaması: ayrı çipler (simge / yazı ayrı) =================
rep('KMAP.legend=()=>`<details class="km-leg"><summary>Bağlantı türleri ve durumlar</summary><div class="km-leg-in">${Object.entries(KMAP.TY).map(([k,t])=>`<span class="lg ty-${k}"><svg width="40" height="12" aria-hidden="true"><path d="M2 6H38" class="ln"/></svg>${t.ic} ${esc(t.l)}</span>`).join("")}<span class="lg"><i class="std st-verified"></i>Kaynaklı (kaynak kaydı + otomatik kontrol; editör onayı değil)</span><span class="lg"><i class="std st-review"></i>İnceleme bekliyor</span><span class="lg"><i class="std st-suggested"></i>Öneri (doğrulanmamış)</span><p class="mut small">',
    'KMAP.legend=()=>`<details class="km-leg"><summary>Bağlantı türleri ve durumlar</summary><div class="km-leg-in">${Object.entries(KMAP.TY).map(([k,t])=>`<span class="lg ty-${k}"><svg width="40" height="12" viewBox="0 0 40 12" aria-hidden="true"><path d="M2 6H38" class="ln"/></svg><i class="lg-ic" aria-hidden="true">${t.ic}</i><span class="lg-t">${esc(t.l)}</span></span>`).join("")}<span class="lg"><i class="std st-verified" aria-hidden="true"></i><span class="lg-t">Kaynaklı: kaynak kaydı ve otomatik kontrol</span></span><span class="lg"><i class="std st-review" aria-hidden="true"></i><span class="lg-t">Kesinleşmemiş: kesin bilgi değil</span></span><span class="lg"><i class="std st-suggested" aria-hidden="true"></i><span class="lg-t">Öneri: doğrulanmamış</span></span><p class="mut small lg-not">',
    what='kavram haritası açıklaması (çipler)')

# Kesinleşmemiş (review) bağlantılar: öğrenci süzgeci "İnceleme bekliyor" ifadesini iç not sayıp siliyordu;
# haritada bu bağlantılar açıklamasız kalıyordu. Durum değeri (review) aynen; yalnız görünen ad.
rep('KMAP.ST={verified:"Kaynaklı",review:"İnceleme bekliyor",', 'KMAP.ST={verified:"Kaynaklı",review:"Kesinleşmemiş",', what='harita durum adı (KMAP)')
rep('V34.ST={verified:"Kaynaklı",review:"İnceleme bekliyor",', 'V34.ST={verified:"Kaynaklı",review:"Kesinleşmemiş",', what='harita durum adı (V34)')
rep('<span><i class="lg r"></i>İnceleme bekliyor</span>', '<span><i class="lg r"></i>Kesinleşmemiş (kesin bilgi değil)</span>', what='bağlantılar göstergesi')

# Dikey (telefon) harita düzeni: "Dersle ilişkili kavramlar" başlığının alt yazısı dar ekranda iki satıra iniyor,
# kartlar ise sabit 46 px aşağıdan başlıyordu → alt yazı ilk kartın üstüne biniyordu. Başlık payı artık yazının
# ölçülen genişliğinden hesaplanır (V62.Harita.basPay, v6211.js).
rep('RS.forEach((x,i)=>{P.set(x.key,{x:12,y:zy+46+i*(ch+10),w:W-24,h:ch,rel:1})});let zh=46+RS.length*(ch+10)+6;',
    'const hp=(window.V62&&V62.Harita)?V62.Harita.basPay(W,(KMAP.REL||[]).length):46;RS.forEach((x,i)=>{P.set(x.key,{x:12,y:zy+hp+i*(ch+10),w:W-24,h:ch,rel:1})});let zh=hp+RS.length*(ch+10)+6;',
    what='harita dikey düzen başlık payı')
# Öğrenci haritasında "editör" iç notu yerine açıklama
rep('${nTree?nTree+" · editör onaylı hiyerarşi":"editör onaylı hiyerarşi"}', '${nTree?nTree+" · onaylı hiyerarşi":"onaylı hiyerarşi"}', what='harita alt kavram başlığı')
rep('<small>Otomatik bağlantılar alt kavram olarak gösterilmez. Editör hiyerarşik ilişki ekleyip onaylayınca burada görünür.</small>',
    '<small>Otomatik bağlantılar alt kavram olarak gösterilmez; onaylı bir alt kavram ilişkisi olduğunda burada görünür.</small>', what='harita boş alt kavram metni')
# Öğrenci haritasında kalan "editör" iş akışı ifadeleri -> nötr açıklama (anlam aynı: onaylanmamış = kesin bilgi değil)
rep('ilişkinin niteliği editörce belirlenmemiştir', 'ilişkinin niteliği onaylanmamıştır', what='harita gösterge notu')
rep('İlişkinin niteliği editörce belirlenmedi', 'İlişkinin niteliği onaylanmadı', what='harita bağlantı açıklaması')
rep('kapsamın aynı olup olmadığı editör karşılaştırması gerektirir.', 'kapsamın aynı olup olmadığı doğrulanmadı.', what='harita program karşılaştırması')
rep('yalnızca editörün onayladığı hiyerarşi', 'yalnızca onaylı hiyerarşi', cnt=2, what='harita giriş metni (alt kavram)')
rep('alt kavram = editör onaylı dal', 'alt kavram = onaylı dal', cnt=2, what='harita giriş metni (sayılar)')
rep('Editörün onayladığı hiyerarşik ilişki.', 'Onaylı hiyerarşik ilişki.', what='harita alt kavram açıklaması')
rep('Hiyerarşik tür seçilmiş ama editör onayı yok', 'Hiyerarşik tür önerilmiş ama onaylanmadı', what='harita hiyerarşi önerisi açıklaması')
rep('<span class="kmb">editör onayı yok</span>', '<span class="kmb">onaylanmadı</span>', what='harita kavram kartı')

# ================= 5) Seçim ekranı tanıtım metinleri =================
HK = ('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/><circle cx="12" cy="11" r="1.6" fill="currentColor" stroke="none"/></svg>')
rep('<h2 id="o42-kn-h">Elmas Öğrenme Alanı</h2><p>Sade, ferah ve hızlı: sınıflar, konular, kartlar ve testler düzenli ve anlaşılır ekranlarda.</p>\n    <ul class="o42-oz"><li>Az hareket, hızlı açılış</li><li>Her araca tek dokunuşla ulaşım</li></ul>',
    '<h2 id="o42-kn-h">Elmas Öğrenme Alanı</h2><p>Derslerine hızlıca ulaş, konuları keşfet ve öğrendiklerini pekiştir. Sade arayüzüyle konu anlatımları, özetler, kartlar, testler ve oyunlar bir arada.</p>\n'
    '    <ul class="o42-oz"><li>Az hareket, hızlı açılış.</li><li>Derslere ve öğrenme araçlarına kolay erişim.</li><li>Düzenli ve sade öğrenme deneyimi.</li></ul>',
    what='seçim ekranı Elmas metni')
rep('<span>Elmas Öğrenme Alanı’na gir</span>', '<span>Elmas Öğrenme Alanı’na gir.</span>', what='seçim ekranı Elmas düğmesi')
rep('<h2 id="o42-kp-h">Altın Öğrenme Alanı</h2><p>Atmosferik ve keşif odaklı: 3B okul koridorunda yürü, sınıfının kapısını aç; dersler ve Oyun Dünyası seni bekliyor.</p>\n    <ul class="o42-oz"><li>3B koridor ve derinlikli sınıf merkezleri</li><li>Özenle hazırlanmış geçişler ve animasyonlar</li></ul>',
    '<h2 id="o42-kp-h">Altın Öğrenme Alanı</h2><p>Öğrenmeyi bir keşif yolculuğuna dönüştür! 3B okul koridorlarında ilerle, sınıf merkezlerini keşfet, özel harita keşif alanında bilgi bağlantılarının izini sür ve farklı oyun dünyalarına katıl.</p>\n'
    '    <ul class="o42-oz"><li>3B okul koridorları ve sınıf merkezleri.</li><li class="o42-hk">' + HK + '<span><b>Harita üzerinden bilgi ve kavram keşfi.</b></span></li><li>Farklı temalara sahip oyun dünyaları ve etkinlikler.</li><li>Özel öğrenme deneyimleri ve ödül sistemi.</li></ul>',
    what='seçim ekranı Altın metni + harita keşfi vurgusu')
rep('<span>Altın Öğrenme Alanı’na gir</span>', '<span>Altın Öğrenme Alanı’na gir.</span>', what='seçim ekranı Altın düğmesi')

# ================= 6) CSS + JS =================
css = oku(HERE, 'v6211.css')
assert '</style' not in css.lower()
rep('</head>', '<style id="v6211-css">' + css + '</style>\n</head>', what='V62.11 CSS (head sonu)')
js = oku(HERE, 'v6211.js')
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v6211 js (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
assert '"2024 Programı"' not in h and "'2024 Programı'" not in h, '2024 Programı seçeneği kaldı'
assert '2024 programı için' not in h, '2024 iletisi kaldı'
assert 'Talim ve Terbiye Kurulu Kararı, 23.05.2024' in h, 'gerçek 2024 tarihi silinmemeli'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|'):
    assert yasak not in h, ('kaldırılan altyapı HTML içinde', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde!'
assert 'PRIVATE KEY' not in h, 'özel anahtar HTML içinde!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

print('V62.11 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
