"""Tanıtım videosu 3 (V62.21, Google Play) müziği ve ses efektleri — tamamen kodla sentezlenir (telifsiz; örnek/kayıt yok;
uygulamanın yapay zekâ ile üretilmiş müzikleri KULLANILMAZ). Enstrümanlar muzik.py'den.

Kullanım (depo kökünden):  python3 tools/tanitim/muzik3.py   → tools/tanitim/.ses/muzik3_16x9.wav (62 sn, 44,1 kHz stereo)
Efekt zamanları sahne3.html'deki zaman çizelgesiyle eştir (sahne sınırları: 7.8, 10.8, 17.6, 21.2, 27.4, 40.6, 43.4, 50.4, 57.6).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import muzik as M
from muzik import Iz, pad, pad_bolum, sub, arp, bell, bas, davul, riser, whoosh, impact, click, parilti, koro, drone, tom, yaz

def yatay3():
    iz = Iz(63.5)
    # 0–4.3 bildirim: sakin açılış, bildirim sesi, dokunma
    sub(iz, 0, 4.6, 0.18); pad_bolum(iz, 0, 4.3, parlak=0.35, g=0.09)
    bell(iz, 0.85, 88, 0.06, pan=-.2); bell(iz, 1.0, 93, 0.05, pan=.2)                 # bildirim
    click(iz, 3.58, 0.10); riser(iz, 3.0, 4.3, 0.10); impact(iz, 4.3, 0.42); parilti(iz, 4.35, 0.06)
    # 4.3–7.8 uygulama açıldı
    pad_bolum(iz, 4.3, 7.8, parlak=0.7, g=0.09); arp(iz, 4.3, 7.8, 0.25, 1, 0.04, tau=0.18)
    whoosh(iz, 5.95, 0.6, 0.10); parilti(iz, 6.7, 0.04); whoosh(iz, 7.65, 0.8, 0.13)
    # 7.8–10.8 başlık
    impact(iz, 7.8, 0.5, buyuk=True); bell(iz, 7.8, 74, 0.06); bell(iz, 7.82, 81, 0.05); parilti(iz, 8.6, 0.05)
    pad_bolum(iz, 7.8, 10.8, parlak=1.0, g=0.11); sub(iz, 7.8, 10.9, 0.16); riser(iz, 9.6, 10.8, 0.09); whoosh(iz, 10.7, 0.8, 0.13)
    # 10.8–21.2 Elmas/Altın + arama: ritim başlar
    impact(iz, 10.8, 0.35); pad_bolum(iz, 10.8, 21.2, parlak=0.85, g=0.10); arp(iz, 10.8, 21.2, 0.25, 1, 0.045)
    bas(iz, 12.0, 21.2, 0.25, 0.15, desen=[0, 0, 1, 0]); davul(iz, 12.0, 21.2, clap_=True, hat8=True, g=0.7)
    whoosh(iz, 17.55, 0.7, 0.12)
    for t in np.arange(17.9, 19.4, 0.28): click(iz, t, 0.045)                           # harf harf yazma
    whoosh(iz, 21.15, 0.9, 0.14)
    # 21.2–27.4 Altın sınıf koridoru: sıcak, geniş
    drone(iz, 21.2, 27.6, 26, 0.18); sub(iz, 21.2, 27.6, 0.2); koro(iz, 21.4, 24.4, [50, 57, 62], 0.10); koro(iz, 24.4, 27.4, [46, 53, 58], 0.11)
    for k, t in enumerate(np.arange(22.0, 26.0, 1.0)): tom(iz, t, 40, 0.10 + 0.02 * k)
    parilti(iz, 25.6, 0.05); riser(iz, 25.8, 27.4, 0.10); whoosh(iz, 27.35, 0.9, 0.15)
    # 27.4–40.6 Kavram Haritası: odaklı, parlak
    impact(iz, 27.4, 0.45); pad_bolum(iz, 27.4, 40.6, parlak=1.0, g=0.10); arp(iz, 27.4, 40.6, 0.125, 2, 0.036, tau=0.1)
    bas(iz, 28.0, 40.6, 0.25, 0.15, desen=[0, 0, 1, 0]); davul(iz, 28.0, 40.6, hat8=True, g=0.75)
    parilti(iz, 30.1, 0.04); click(iz, 32.38, 0.10); whoosh(iz, 32.8, 0.5, 0.09); whoosh(iz, 34.2, 0.6, 0.07)
    click(iz, 36.43, 0.10); whoosh(iz, 37.0, 0.6, 0.11); parilti(iz, 37.9, 0.06); bell(iz, 37.9, 86, 0.04)
    whoosh(iz, 40.55, 0.8, 0.14)
    # 40.6–50.4 oyunlar ve Kütüphane: en enerjik
    impact(iz, 40.6, 0.5); pad_bolum(iz, 40.6, 50.4, parlak=1.25, g=0.09); arp(iz, 40.6, 50.4, 0.125, 2, 0.045, tau=0.08)
    bas(iz, 40.6, 50.4, 0.125, 0.17, desen=[0, 1, 0, 0, 1, 0, 1, 0]); davul(iz, 40.6, 50.4, hat8=True, hat16=True, acik=True, g=0.95)
    whoosh(iz, 43.35, 0.9, 0.15); impact(iz, 43.4, 0.3); whoosh(iz, 44.0, 1.6, 0.08)
    parilti(iz, 46.9, 0.05); bell(iz, 46.9, 81, 0.04); whoosh(iz, 48.4, 0.6, 0.10); impact(iz, 48.7, 0.25)
    whoosh(iz, 50.35, 0.9, 0.14)
    # 50.4–57.6 Öğretmen Modu: sakin, profesyonel
    pad_bolum(iz, 50.4, 57.6, parlak=0.6, g=0.10); arp(iz, 50.4, 57.6, 0.5, 1, 0.05, tau=0.25); bas(iz, 50.4, 57.6, 1.0, 0.13)
    davul(iz, 50.4, 57.6, kick_yari=True, clap_=False, hat8=False, g=0.5)
    click(iz, 52.38, 0.09); whoosh(iz, 52.9, 0.5, 0.08); click(iz, 54.38, 0.09); whoosh(iz, 54.9, 0.5, 0.08)
    riser(iz, 56.2, 57.6, 0.10); whoosh(iz, 57.55, 1.0, 0.15)
    # 57.6–62 kapanış
    impact(iz, 57.6, 0.6, buyuk=True); pad(iz, 57.6, 62.2, [50, 57, 62], parlak=0.9, g=0.13); sub(iz, 57.6, 62.3, 0.18)
    bell(iz, 57.6, 74, 0.06); bell(iz, 57.62, 81, 0.05); parilti(iz, 58.6, 0.04); bell(iz, 59.0, 86, 0.035)
    return iz, 62.0

if __name__ == '__main__':
    yaz('muzik3_16x9.wav', *yatay3())
