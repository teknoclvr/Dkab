package tr.dkab.platform;

import android.app.Activity;
import android.widget.LinearLayout;

/**
 * V62.21: reklamsız derleme (tools/v62_16/reklam.json "etkin": false). Google Mobile Ads SDK uygulamaya HİÇ girmez;
 * bu sınıf yalnız MainActivity'nin derlenmesi için boş bir yer tutucudur: alan oluşturmaz, ağ isteği yapmaz.
 * Reklamlı derlemede app/src/reklam/java/…/Reklam.java kullanılır (build.gradle.kts seçer).
 */
final class Reklam {
    Reklam(Activity a, LinearLayout govde) { }
    static boolean etkin() { return false; }
    void goster(boolean g) { }
    void tamEkran(boolean t) { }
    void durakla() { }
    void surdur() { }
    void bitir() { }
}
