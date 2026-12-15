"""Google Play görselleri (V62.16): python3 tools/v62_16/play/gorsel.py → docs/play/simge-512.png, docs/play/tanitim-1024x500.png
Simge: uygulamanın kendi Android simgesi (ic_launcher_foreground, 432 px) 512 px'e büyütülür (32 bit PNG).
Tanıtım görseli: koyu zemin, simge, ad ve iki gerçek ekran görüntüsü (docs/play/ekran/, önce magaza.js çalıştırılmalı).
V62.16: “Reklamsız” ifadesi kaldırıldı (Android sürümünde ana ekranlarda reklam var); yerine “Hesap gerekmez”."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
O = os.path.join(R, 'docs', 'play')
fg = Image.open(os.path.join(R, 'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.webp')).convert('RGBA')
fg.resize((512, 512), Image.LANCZOS).save(os.path.join(O, 'simge-512.png'))
W, H = 1024, 500
im = Image.new('RGB', (W, H))
d = ImageDraw.Draw(im)
for y in range(H):   # koyu lacivert → siyah dikey geçiş
    t = y / H; d.line([(0, y), (W, y)], fill=(int(20 - 10 * t), int(22 - 12 * t), int(34 - 20 * t)))
hale = Image.new('L', (W, H), 0); ImageDraw.Draw(hale).ellipse((40, 60, 420, 440), fill=90)
hale = hale.filter(ImageFilter.GaussianBlur(70))
im = Image.composite(Image.new('RGB', (W, H), (150, 100, 40)), im, hale)
ik = fg.resize((150, 150), Image.LANCZOS); m = Image.new('L', ik.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 149, 149), 34, fill=255)
im.paste(ik, (56, 58), m)
F = '/usr/share/fonts/opentype/inter/Inter-%s.otf'
d = ImageDraw.Draw(im)
d.text((56, 236), 'Din Kültürü', font=ImageFont.truetype(F % 'Bold', 44), fill=(246, 238, 222))
d.text((56, 288), 'Öğrenme Platformu', font=ImageFont.truetype(F % 'Bold', 44), fill=(246, 238, 222))
d.text((58, 356), '4–12. sınıf · Dersler, testler ve oyunlar', font=ImageFont.truetype(F % 'Medium', 22), fill=(226, 200, 140))
d.text((58, 392), 'Çevrimdışı çalışır · Hesap gerekmez', font=ImageFont.truetype(F % 'Regular', 20), fill=(190, 182, 168))
def telefon(f, x, y, w, a):
    s = Image.open(os.path.join(O, 'ekran', f)).convert('RGB'); h = int(w * s.height / s.width)
    s = s.resize((w, h), Image.LANCZOS)
    k = Image.new('RGBA', (w + 16, h + 16), (0, 0, 0, 0)); kd = ImageDraw.Draw(k)
    kd.rounded_rectangle((0, 0, w + 15, h + 15), 30, fill=(12, 12, 14, 255), outline=(120, 96, 52, 255), width=2)
    mm = Image.new('L', (w, h), 0); ImageDraw.Draw(mm).rounded_rectangle((0, 0, w - 1, h - 1), 24, fill=255)
    k.paste(s, (8, 8), mm); k = k.rotate(a, resample=Image.BICUBIC, expand=True)
    g = Image.new('RGBA', k.size, (0, 0, 0, 0)); g.paste((0, 0, 0, 150), (0, 0), k.split()[3]); g = g.filter(ImageFilter.GaussianBlur(14))
    im.paste(g, (x + 8, y + 14), g); im.paste(k, (x, y), k)
telefon('03-konu.png', 560, 40, 210, 4)
telefon('02-ana-sayfa.png', 770, 24, 220, -3)
im.save(os.path.join(O, 'tanitim-1024x500.png'))
print('tamam')
