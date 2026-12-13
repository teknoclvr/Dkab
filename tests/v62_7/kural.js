// V62.7 Merak Köşesi günlük soru kuralı (depo kökünden): node tests/v62_7/kural.js
// android/.../MerakKurali.java (yalnız java.util) + tests/v62_7/kural/MerakTest.java masaüstü Java ile derlenir ve çalışır; ardından
// sayfadaki eşi (V62.Merak.kural, tools/v62_7/v627_merak.js) aynı 400 girdiyle karşılaştırılır.
// Bu, Android cihaz ya da emülatör testi DEĞİLDİR: AlarmManager, bildirim, yeniden başlatma burada yalnız kuralın kendisiyle sınanır.
const cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'kural627-'));
const J = 'android/app/src/main/java/tr/dkab/platform/';
cp.execFileSync('javac', ['-encoding', 'UTF-8', '-d', OUT, path.join(ROOT, J + 'HatirlatmaKurali.java'), path.join(ROOT, J + 'MerakKurali.java'), path.join(__dirname, 'kural/MerakTest.java')], {stdio: 'inherit'});
// yayındaki sorular (index.html'deki seed-merak627 — Android'de assets/merak627.json'a aynen çıkarılır)
const AC = require('../v51_3/ac513.js');
const H = JSON.parse(AC(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')).match(/<script[^>]*\bid="seed-merak627"[^>]*>([\s\S]*?)<\/script>/)[1]);
const TSV = path.join(OUT, 'yayin.tsv');
fs.writeFileSync(TSV, H.liste.filter((q) => q.y === 1).map((q) => [q.id, q.sl, q.a, q.s, q.sn].join('\t')).join('\n'));
const r = cp.spawnSync('java', ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', '-Duser.timezone=Europe/Istanbul', '-cp', OUT, 'tr.dkab.platform.MerakTest', TSV], {encoding: 'utf8'});
const satir = r.stdout.split('\n');
console.log(satir.filter((l) => !/^(JSON|ESLIK) /.test(l)).join('\n'));
if (r.stderr.trim()) console.log(r.stderr.split('\n').filter((l) => !/JAVA_TOOL_OPTIONS/.test(l)).join('\n'));
const sonuc = JSON.parse((satir.find((l) => l.startsWith('JSON ')) || 'JSON []').slice(5));
// sayfa eşi: v627_merak.js içindeki M.kural gövdesi olduğu gibi alınır
const js = fs.readFileSync(path.join(ROOT, 'tools/v62_7/v627_merak.js'), 'utf8');
const m = js.match(/M\.kural = (function \(bugun, simdiDk, saatDk, kGun, kN, boy\) \{[\s\S]*?\n {2}\});/);
const kural = m && eval('(' + m[1] + ')');
const E = JSON.parse((satir.find((l) => l.startsWith('ESLIK ')) || 'ESLIK []').slice(6));
let fark = 0;
E.forEach(([b, sd, st, kg, kn, boy, j]) => { const x = kural(b, sd, st, kg, kn, boy); if (JSON.stringify(x) !== JSON.stringify(j)) fark++; });
const es = !!kural && E.length === 400 && fark === 0;
console.log((es ? '✔' : '✘') + ' T13 sayfa (JavaScript) ve uygulama (Java) kuralı 400 rastgele girdide aynı sonucu veriyor — fark: ' + fark);
sonuc.push({ad: 'T13 JS–Java eşliği (400 girdi)', ok: es});
const SH = path.join(ROOT, 'docs', 'V62.7_ekran'); fs.mkdirSync(SH, {recursive: true});
fs.writeFileSync(path.join(SH, 'kural.json'), JSON.stringify({tarih: new Date().toISOString(), not: 'Masaüstü Java (JVM) + Node — Android cihaz/emülatör değil', sonuc}, null, 1));
process.exit(r.status || (es ? 0 : 1));
