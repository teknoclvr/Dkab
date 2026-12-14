"""V62.10 · DKAB Merak Köşesi soru havuzu (genişletilmiş): kaynak denetimi + günlük sıra.
V62.7'nin merak627.py denetimi AYNEN (yayın koşulları aşağıda); iki fark:
  • Kaynak iki dosya: tools/v62_7/merak627_sorular.json (V62.7'nin 127 sorusu, DEĞİŞMEZ) + tools/v62_10/merak6210_yeni.json
    (V62.10'da eklenen sorular). Kararlar yine tools/v62_7/merak627_kararlar.json.
  • Günlük sıra: önceki sürümün yayındaki sırası (V62.9 seed-merak627) KORUNUR; yeni sorular bu sıranın ARALARINA yerleştirilir.
    Böylece telefonda kayıtlı “bugünkü soru” (kimlikle bulunur) yerinde kalır, daha önce görülen eski sorular kısa sürede
    yeniden gelmez; aynı konu/grup döngüsel 40 gün içinde tekrar etmez (yalnız yeni soruların yerleri değiştirilerek onarılır).

Derlemede:   build6210.py → uret(okunur_html, onceki_liste) → (blok, rapor)
Çıktı     : seed-merak627 bloğu (uygulama + Android aynı bloğu okur), tools/v62_10/merak6210_denetim.md

Bir soru YAYINA girer ancak şu koşulların hepsi sağlanırsa (biri bile eksikse “beklemede” kalır, telefonda hiç gösterilmez):
  1. Bağlı içerik uygulamada var (konu + anlatım bölümü başlığı tek; ya da Sureler ve Dualar kaydı + ayetler).
  2. Kaynak doğrulaması: anlatım bölümü V28/V31 otomatik kaynak denetimini geçmiş (kod “g”) ve V45 risk kuralına takılmıyor
     (hadis kaynağı adı, mezhep hükmü, ders kitabında geçmeyen ayet künyesi) = V45.KD sınıf A. Sureler ve Dualar: meal metni
     PDF'ten aynen (“pdf-metin-aynen”).
  3. Kısa cevabın her parçası kaynak metinde BİREBİR geçiyor.
  4. Kısa cevapta künyesiz ayet/hadis aktarımı yok (“Kur'an … bildirir”, “Hz. Peygamber … söylemiştir”, “aktarılır” vb.).
  5. Bölümde içerik notu yok (“eklenmelidir”, “okunamayan sayfa”, “tahminle doldurulmamıştır” …).
  6. Soru ile cevap örtüşmesi: sorunun anlamlı sözcüklerinden en az biri (gövde eşleşmesi) cevapta ya da bölüm başlığında geçiyor.
  7. Aynı soru metni ikinci kez yok; editör “red” kararı vermemiş.
Bu denetim ANLAM doğrulaması değildir; editör uygulamadaki “Merak Köşesi soruları” ekranından her soruyu kaynağıyla inceler.
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
V627 = os.path.join(ROOT, 'tools', 'v62_7')

ALANLAR = ["İnanç", "İbadetler", "Kur'an-ı Kerim", "Peygamberler Tarihi", "İslam Tarihi", "Ahlak ve Değerler", "Dinî Kavramlar",
           "Önemli Şahsiyetler", "İslam Medeniyeti", "Din ve Kültür", "Dünya Dinleri", "İslam Düşüncesi", "Din ve Toplum",
           "Din, Bilim ve Sanat"]
# ünite adı → alan (özelden genele; ilk eşleşen)
UNITE = [
    (r"PEYGAMBER KISSALARI", "Peygamberler Tarihi"),
    (r"HZ\. MUHAMMED|PEYGAMBERLİĞİNDEN ÖNCE|PEYGAMBER OLARAK|ANADOLU.DA İSLAM", "İslam Tarihi"),
    (r"KUR.AN", "Kur'an-ı Kerim"),
    (r"NAMAZ|ORUÇ|HAC|KURBAN|ZEKÂT|İBADET|TEMİZLİK", "İbadetler"),
    (r"DÜNYA DİNLERİ|YAHUDİLİK|HİNT VE ÇİN", "Dünya Dinleri"),
    (r"YORUM|TASAVVUF", "İslam Düşüncesi"),
    (r"FELSEFE, BİLİM VE SANAT", "Din, Bilim ve Sanat"),
    (r"MİMARİ|BİLİM|MEDENİYET", "İslam Medeniyeti"),
    (r"MOTİF|GÜNLÜK HAYAT", "Din ve Kültür"),
    (r"AHLAK|HAKLAR", "Ahlak ve Değerler"),
    (r"SOSYAL HAYAT|DİN VE HAYAT|ÇEVRE|EVRENSEL|AİLE|GÜNCEL", "Din ve Toplum"),
    (r"ALLAH|MELEK|KADER|İNANÇ|İMAN|VARLIK VE BİLGİ|İSLAM.I TANIYALIM|PEYGAMBER VE İLAHİ", "İnanç"),
]
HADIS = re.compile(r"Buh[âa]r[îi]|\bM[üu]slim\b|Tirmiz[îi]|Eb[ûu] D[âa]v[ûu]d|[İI]bn M[âa]ce|Nes[âa][îi]|Muvatta|M[üu]sned", re.I)
MEZHEP_AD = re.compile(r"Hanef[îi]|Ş[âa]fi[îi]|M[âa]lik[îi]|Hanbel[îi]|Cafer[îi]", re.I)
MEZHEP = re.compile(r"mezhep|mezheb", re.I)
HUKUM = re.compile(r"\bfarz|v[âa]cip|s[üu]nnet|m[üu]stehap|mekruh|haram|helal|hüküm|hükm|caiz|bozar|bozmaz|şart[ıi]", re.I)
KUNYE = re.compile(r"(?:([A-ZÂÎÛÇŞĞÖÜİ][a-zâîûçşğöüı’'\-]+)\s+suresi(?:nin|nde|nin)?\s+(\d{1,3})\.\s*ayet|\(([A-ZÂÎÛÇŞĞÖÜİ][a-zâîûçşğöüı’'\-]+)(?:\s+suresi)?,\s*(?:\d{1,3}\s*/\s*)?(\d{1,3})\))")
AKTARIM = re.compile(r"Kur.an[^.;:]*?(bildir|buyur|haber ver|emreder|öğütle)|Hz\. Peygamber[^.;:]*?(söylemiştir|buyur|müjdele|dediği|bildirmiştir|sözü)|hadis|rivayet|aktarılır|ayette", re.I)
NOT = re.compile(r"eklenmelidir|yeniden düzenlenmiş|tahminle|okunamayan|Kitabın bu bölümü|kaynak bekleniyor", re.I)
DURAK = set("bir bu şu o ve ile ya da de da mi mı mu mü ne neden niçin nasıl hangi hangileri kim kime nedir midir mıdır mudur müdür "
            "gibi için olarak olan olur oldu ise ama veya en çok daha her hiç değil göre kadar sonra önce aynı yalnız yalnızca neye "
            "neyi nereden nerede kendi aslında arasında arasındaki biri birinde başka diğer insanın insan insana insanlara".split())


def kat(s):
    s = str(s or '').replace('İ', 'i').replace('I', 'ı').lower()
    s = s.translate(str.maketrans('âàáîìûù', 'aaaiiuu'))
    return re.sub(r'\s+', ' ', re.sub(r'[^a-zçşğöüı0-9 ]', ' ', s)).strip()


def kokler(s):
    return {w[:5] for w in kat(s).split() if len(w) >= 4 and w not in DURAK}


def risk(s, t):
    if HADIS.search(s):
        return 'hadis kaynağı adı'
    if MEZHEP_AD.search(s) or (MEZHEP.search(s) and HUKUM.search(s)):
        return 'mezhep hükmü'
    L = [(kat(m.group(1) or m.group(3)), m.group(2) or m.group(4)) for m in KUNYE.finditer(s)]
    if L:
        K = []
        for v in ((t.get('sourceAnalysis') or {}).get('verseRefs') or []):
            m = re.match(r'^(.+?)\s+(\d{1,3})', str(v))
            if m:
                K.append((kat(m.group(1)), m.group(2)))
        if any(not any(x[1] == k[1] and (x[0].startswith(k[0][:4]) or k[0].startswith(x[0][:4])) for x in K) for k in L):
            return 'kitapta geçmeyen ayet künyesi'
    return ''


def blok(h, ad):
    m = re.search(r'<script type="application/json" id="%s">(.*?)</script>' % re.escape(ad), h, flags=re.S)
    assert m, ad + ' bloğu yok'
    return json.loads(m.group(1))


def sayfa(t):
    R = t.get('textbookPageRanges') or []
    if not R:
        return ''
    a = min(r.get('printedPageStart') or r.get('pdfPageStart') or 0 for r in R)
    b = max(r.get('printedPageEnd') or r.get('pdfPageEnd') or 0 for r in R)
    return ('s. %d' % a) if a == b else ('s. %d–%d' % (a, b))


def sinif_ad(t):
    return '%d. Sınıf' % t['grade']


def alan_bul(u):
    for r, a in UNITE:
        if re.search(r, u or ''):
            return a
    return 'Din ve Kültür'


def kaynaklar():
    S0 = json.load(open(os.path.join(V627, 'merak627_sorular.json'), encoding='utf-8'))['sorular']
    S1 = json.load(open(os.path.join(HERE, 'merak6210_yeni.json'), encoding='utf-8'))['sorular']
    ids = [q['id'] for q in S0 + S1]
    assert len(ids) == len(set(ids)), 'aynı kimlik iki kez'
    return S0, S1


def uret(h, onceki=None, kararlar=None):
    S0, S1 = kaynaklar()
    S = {'sorular': S0 + S1}
    YENI = {q['id'] for q in S1}
    if kararlar is None:
        kp = os.path.join(V627, 'merak627_kararlar.json')
        kararlar = json.load(open(kp, encoding='utf-8')) if os.path.exists(kp) else {'v': 1, 'k': {}}
    KR = kararlar.get('k') or {}
    C = blok(h, 'seed-curriculum')
    SD = blok(h, 'seed-sd')
    T = {t['id']: t for t in C['topicsV2']}
    U = {u['id']: u for u in C['units']}
    SDI = {i['id']: i for i in SD['items']}
    sorular, gorulen = [], {}
    for q in S['sorular']:
        sor, kayit = [], {'id': q['id'], 's': q['s'].strip(), 'g': q.get('g', '')}
        k = kat(q['s'])
        if k in gorulen:
            sor.append('aynı soru: ' + gorulen[k])
        gorulen[k] = q['id']
        if 't' in q:
            t = T.get(q['t'])
            if not t:
                sor.append('konu yok: ' + q['t'])
                kayit.update(sn=0, sl='?', a='?', c=q.get('c', []))
                sorular.append((kayit, sor, {}))
                continue
            A = (t.get('sections') or {}).get('anlatim') or []
            ix = [i for i, b in enumerate(A) if b.get('h') == q['h']]
            if len(ix) != 1:
                sor.append('anlatım bölümü bulunamadı ya da tek değil: ' + q['h'])
                b, i = {'h': q['h'], 'p': ''}, -1
            else:
                i = ix[0]
                b = A[i]
            harf = (((t.get('dogrulama') or {}).get('bolumler') or {}).get('anlatim') or '')
            harf = harf[i] if 0 <= i < len(harf) else ''
            kd = 'A' if harf == 'g' else 'C'
            if harf != 'g':
                sor.append('kaynak denetimi: bölüm kodu “%s” (g gerekli)' % (harf or '—'))
            r = risk(b.get('p', ''), t)
            if r:
                kd = 'C'
                sor.append('V45 risk: ' + r)
            for f in q['c']:
                if f not in b.get('p', ''):
                    sor.append('cevap parçası kaynakta birebir yok: ' + f[:60])
                if AKTARIM.search(f):
                    sor.append('cevapta künyesiz ayet/hadis aktarımı: ' + f[:60])
            if NOT.search(b.get('p', '')):
                sor.append('bölümde içerik notu var')
            if t.get('status') == 'archived':
                sor.append('konu arşivde')
            u = U.get(t.get('unitId')) or {}
            ort = len(kokler(q['s']) & (kokler(' '.join(q['c'])) | kokler(b.get('h', ''))))
            if ort < 1:
                sor.append('soru ile cevap örtüşmesi düşük (ortak sözcük yok)')
            kayit.update(sn=t['grade'], sl=sinif_ad(t), a=q.get('a') or alan_bul(u.get('title', '')), t=t['id'], b=i, h=q['h'],
                         c=q['c'], py=t.get('programYear'))
            kaynak = {'tur': 'kitap', 'konu': t['title'], 'unite': u.get('title', ''), 'sayfa': sayfa(t),
                      'program': ('TYMM 2026' if t.get('programYear') == '2026' else '2018 programı'), 'kd': kd, 'kod': harf,
                      'yontem': (t.get('dogrulama') or {}).get('yontem', ''), 'kitap': (t.get('dogrulama') or {}).get('kaynak', '')}
            meta = {'ortusme': ort}
        else:
            it = SDI.get(q['sd'])
            if not it:
                sor.append('Sureler ve Dualar kaydı yok: ' + q['sd'])
                it = {'meal': {'ayets': []}, 'title': '?'}
            meal = it.get('meal') or {}
            if meal.get('status') != 'pdf-metin-aynen':
                sor.append('meal metni PDF ile aynı değil')
            ay = {a['n']: a['text'] for a in meal.get('ayets', [])}
            c = []
            for n in q['ay']:
                if n not in ay:
                    sor.append('ayet yok: %s' % n)
                else:
                    c.append(ay[n])
            ort = len(kokler(q['s']) & (kokler(' '.join(c)) | kokler(it.get('title', ''))))
            if ort < 1:
                sor.append('soru ile cevap örtüşmesi düşük (ortak sözcük yok)')
            ad = it.get('title', '')
            kayit.update(sn=0, sl='Genel Bilgi', a=q.get('a') or "Kur'an-ı Kerim", sd=q['sd'], ay=q['ay'], c=c)
            src = (SD.get('sources') or [{}])[0]
            kaynak = {'tur': 'sd', 'sure': ad, 'ayet': '%s, %s. ayet%s' % (ad, '–'.join(str(x) for x in (q['ay'][0], q['ay'][-1])) if len(q['ay']) > 1 else q['ay'][0], 'ler' if len(q['ay']) > 1 else ''),
                      'pdf': src.get('title', ''), 'yayimci': src.get('publisher', ''), 'not': src.get('note', ''), 'kd': 'A' if meal.get('status') == 'pdf-metin-aynen' else 'C'}
            meta = {'ortusme': ort}
        if kayit['a'] not in ALANLAR and kayit['a'] != '?':
            sor.append('bilinmeyen alan: ' + kayit['a'])
        kr = KR.get(q['id']) or {}
        if kr.get('d') == 'red':
            sor.append('editör reddetti' + (': ' + kr['not'] if kr.get('not') else ''))
        elif kararlar.get('yalnizOnayli') and kr.get('d') != 'onay':
            sor.append('editör onayı bekleniyor (kararlar dosyasında “yalnız onaylılar” açık)')
        kayit['k'] = kaynak
        kayit['e'] = kr.get('d', '')
        kayit['y'] = 0 if sor else 1
        kayit['sorun'] = sor
        if not kayit['g']:
            kayit['g'] = kayit.get('t') or kayit.get('sd')
        sorular.append((kayit, sor, meta))
    # günlük sıra: önceki sürümün yayındaki sırası korunur, yeni sorular aralara yerleşir
    yay = [k for k, s, m in sorular if k['y']]
    sira = birlestir(yay, onceki or [], YENI)
    bekleyen = [k for k, s, m in sorular if not k['y']]
    L = []
    for k in sira + bekleyen:
        o = {x: k[x] for x in ('id', 's', 'sn', 'sl', 'a', 'c', 'g', 'y', 'k', 'e') if x in k}
        for x in ('t', 'b', 'h', 'py', 'sd', 'ay'):
            if x in k:
                o[x] = k[x]
        if k['sorun']:
            o['sorun'] = k['sorun']
        L.append(o)
    blk = {'v': 1, 'surum': 'V62.10', 'liste': L}
    return blk, rapor(sorular, sira, YENI, onceki or [])


def oz(k):
    return int(hashlib.md5(('dkab6210|' + k['id']).encode()).hexdigest()[:8], 16) / 0xffffffff


def birlestir(yay, onceki, YENI, P=40):
    """eski yayın sırası (kimlik listesi) aynen; yeni sorular eşit aralıklarla araya, her yerde en uygun yeni soru seçilir"""
    byid = {k['id']: k for k in yay}
    eski = [byid[i] for i in onceki if i in byid]
    es = {k['id'] for k in eski}
    kalan = sorted([k for k in yay if k['id'] not in es], key=lambda k: k['id'])   # yeni (ve önceki sırada olmayan) sorular
    N, O = len(kalan), len(eski)
    sira, ei = [], 0
    def puan(k):
        p = oz(k)
        if any(x['g'] == k['g'] for x in sira[-P:]):
            p -= 100
        if sira and sira[-1]['a'] == k['a']:
            p -= 10
        if any(x['a'] == k['a'] for x in sira[-3:]):
            p -= 4
        if sira and sira[-1]['sl'] == k['sl']:
            p -= 8
        if any(x['sl'] == k['sl'] for x in sira[-2:]):
            p -= 3
        return p
    toplam = O + N
    for n in range(toplam):
        # hedef: n. konumda yeni soru oranı N/toplam (eşit dağılım)
        yeni_mi = kalan and (ei >= O or (len(sira) - ei + 1) * toplam <= (n + 1) * N + toplam / 2)
        if yeni_mi:
            en = max(kalan, key=puan)
            sira.append(en); kalan.remove(en)
        else:
            sira.append(eski[ei]); ei += 1
    return onar_yeni(sira, es, P)


def onar_yeni(sira, es, P=40):
    """kalan grup çakışmalarını YALNIZ yeni soruların yerlerini değiştirerek giderir (eski soruların sırası değişmez)"""
    sira = list(sira)
    N = len(sira)
    yer = [i for i in range(N) if sira[i]['id'] not in es]
    for _ in range(N * 4):
        bad = [i for i in yer if cakisma(sira, i, P)]
        if not bad:
            break
        i = bad[-1]
        once = sum(cakisma(sira, k, P) for k in range(N))
        en = None
        for j in yer:
            if j == i:
                continue
            sira[i], sira[j] = sira[j], sira[i]
            sonra = sum(cakisma(sira, k, P) for k in range(N))
            sira[i], sira[j] = sira[j], sira[i]
            if sonra < once and (en is None or sonra < en[0]):
                en = (sonra, j)
        if en is None:
            break
        sira[i], sira[en[1]] = sira[en[1]], sira[i]
    return sira


def cakisma(sira, i, P=40):
    """i. günün sorusuyla aynı grubun döngüsel P gün içinde (ileri/geri) kaç kez geçtiği; sıra başa dönünce de geçerli"""
    N = len(sira)
    return sum(1 for d in range(1, min(P, N - 1) + 1) for j in ((i + d) % N, (i - d) % N) if j != i and sira[j]['g'] == sira[i]['g'])


def onar(sira, P=40):
    """açgözlü sıranın sonunda kalan grup çakışmalarını, çakışmayan bir günle yer değiştirerek giderir (deterministik)"""
    sira = list(sira)
    N = len(sira)
    for _ in range(N * 4):
        bad = [i for i in range(N) if cakisma(sira, i, P)]
        if not bad:
            break
        i = bad[-1]
        once = sum(cakisma(sira, k, P) for k in range(N))
        en = None
        for j in range(N):
            if j == i:
                continue
            sira[i], sira[j] = sira[j], sira[i]
            sonra = sum(cakisma(sira, k, P) for k in range(N))
            sira[i], sira[j] = sira[j], sira[i]
            if sonra < once and (en is None or sonra < en[0]):
                en = (sonra, j)
        if en is None:
            break
        sira[i], sira[en[1]] = sira[en[1]], sira[i]
    return sira


def rapor(sorular, sira, YENI=(), onceki=()):
    yay = [k for k, s, m in sorular if k['y']]
    bek = [(k, s) for k, s, m in sorular if not k['y']]
    say = lambda f: sorted(((v, sum(1 for k in yay if f(k) == v)) for v in {f(k) for k in yay}), key=lambda x: (-x[1], str(x[0])))
    r = ['# DKAB Merak Köşesi · soru havuzu denetimi (V62.10)', '',
         'Bu dosya derlemede (`python3 tools/v62_10/build6210.py`) yeniden yazılır. Kaynak: `tools/v62_7/merak627_sorular.json` (V62.7, değişmedi) + `tools/v62_10/merak6210_yeni.json` (V62.10), kararlar: `tools/v62_7/merak627_kararlar.json`.', '',
         '## Özet', '', '| | Sayı |', '|---|---|',
         '| Toplam soru | %d |' % len(sorular), '| — V62.9\'da olan | %d |' % (len(sorular) - len(YENI)), '| — V62.10\'da eklenen | %d |' % len(YENI), '| Yeni sorulardan yayında | %d |' % sum(1 for k in yay if k['id'] in YENI), '| Yayında (bildirimde gösterilebilir) | %d |' % len(yay), '| Beklemede (gösterilmez) | %d |' % len(bek),
         '| Editör onayı verilmiş | %d |' % sum(1 for k, s, m in sorular if k.get('e') == 'onay'),
         '| Editör kararı bekleyen (yayında, kaynak denetimini geçti) | %d |' % sum(1 for k in yay if not k.get('e')), '',
         'Yayındaki sorular tekrar etmeden **%d gün** sürer; sonra sıra başa döner. Döngüsel 40 gün içinde aynı konu/grubun tekrarı: **%d** gün. Eski soruların sırası korunmuştur: **%s**.' % (len(yay), sum(1 for i in range(len(sira)) if cakisma(sira, i)), 'evet' if [k['id'] for k in sira if k['id'] not in YENI] == [i for i in onceki if i in {k['id'] for k in sira}] else 'HAYIR'), '',
         '### Sınıf etiketine göre', '', '| Etiket | Soru |', '|---|---|'] + ['| %s | %d |' % x for x in say(lambda k: k['sl'])] + [
         '', '### Alana göre', '', '| Alan | Soru |', '|---|---|'] + ['| %s | %d |' % x for x in say(lambda k: k['a'])] + [
         '', '## Beklemede kalan sorular', '']
    r += ['- **%s** %s — %s' % (k['id'], k['s'], '; '.join(s)) for k, s in bek] or ['Yok.']
    r += ['', '## Günlük sıra ve kaynaklar', '', '| Gün | Kimlik | Etiket | Alan | Soru | Kaynak | Denetim |', '|---|---|---|---|---|---|---|']
    for n, k in enumerate(sira):
        kk = k['k']
        src = ('%s › %s › “%s” (%s, %s)' % (kk['unite'], kk['konu'], k['h'], kk['program'], kk['sayfa'] or 'sayfa yok')) if kk['tur'] == 'kitap' else ('Sureler ve Dualar › %s (meal)' % kk['ayet'])
        r.append('| %d | %s%s | %s | %s | %s | %s | %s |' % (n + 1, k['id'], ' (yeni)' if k['id'] in YENI else '', k['sl'], k['a'], k['s'].replace('|', '/'), src.replace('|', '/'), 'kaynak %s%s' % (kk['kd'], ' · editör: ' + k['e'] if k.get('e') else '')))
    return '\n'.join(r) + '\n'


if __name__ == '__main__':
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
    import paket513
    hh = paket513.ac(open(os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.9.html'), encoding='utf-8').read())
    on = [x['id'] for x in blok(hh, 'seed-merak627')['liste'] if x['y']]
    b, rp = uret(hh, on)
    open(os.path.join(HERE, 'merak6210_denetim.md'), 'w', encoding='utf-8').write(rp)
    L = b['liste']
    print('toplam', len(L), 'yayında', sum(1 for x in L if x['y']))
    for x in L:
        if not x['y']:
            print(x['id'], x.get('sorun'))
