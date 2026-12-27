# Telefonun "yazı boyutu" ayarını benzetir (WebView textZoom): index.html'deki bütün font boyutlarını Z ile çarpar.
# python3 tests/buyuk_yazi/yap.py  → tests/buyuk_yazi/.cikti/z<Z>.html ; sonra: node tests/buyuk_yazi/dene.js 1.6 411
import re, sys, os
K=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(K,'..','..'); O=os.path.join(K,'.cikti'); os.makedirs(O,exist_ok=True)
sys.path.insert(0,os.path.join(R,'tools','v51_3')); import paket513
h=paket513.ac(open(os.path.join(R,'index.html')).read())
num=r'(\d*\.?\d+)(px|rem)'
def sc(v): return re.sub(r'(?<![\w.#-])'+num, lambda m:'calc(%s%s*var(--TZ,1))'%(m[1],m[2]) , v)
def fs(m): return m[1]+sc(m[2])
def font(m):
    v=m[2]
    mm=re.match(r'^([^/;}"]*?)((?:clamp|min|max|calc)\(.*?\)|\d*\.?\d+(?:px|rem))(\s*/|\s)',v)
    if not mm: return m[0]
    return m[1]+mm[1]+sc(mm[2])+v[mm.end(2):]
# JSON verisine dokunma
parts=re.split(r'(<script[^>]*type="(?:application/json|text/plain)"[^>]*>.*?</script>)',h,flags=re.S)
n=0
for i in range(0,len(parts),2):
    p=parts[i]
    p,a=re.subn(r'((?<![\w-])font-size\s*:\s*)([^;}"\'`]+)',fs,p)
    p,b=re.subn(r'((?<![\w-])font\s*:\s*)([^;}"\'`]+)',font,p)
    p,c=re.subn(r'(--v-fs-[a-z0-9]+\s*:\s*)([^;}"\'`]+)',fs,p)
    n+=a+b+c; parts[i]=p
# ertelenen tema css (text/plain) de olceklensin
h=''.join(parts)
print(n)
h=h.replace('<head>','<head><style>:root{--TZ:__Z__}</style>',1)
for z in ['1','1.15','1.3','1.6','1.8','2.0']: open(os.path.join(O,'z%s.html'%z),'w').write(h.replace('__Z__',z))
