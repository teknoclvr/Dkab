import java.util.Properties

plugins {
    id("com.android.application")
}

// Uygulamanın kendisi: deponun kökündeki index.html (güncel sürüm).
val webIndex = rootProject.file("../index.html")

// Sürüm numarası index.html içindeki V31.VER="VXX.Y" değerinden okunur.
val surum: Pair<Int, String> = run {
    val m = Regex("""V31\.VER="V(\d+)\.(\d+)"""").find(webIndex.readText(Charsets.UTF_8))
        ?: error("index.html içinde V31.VER bulunamadı")
    val (ana, alt) = m.destructured
    Pair(ana.toInt() * 100 + alt.toInt(), "$ana.$alt")
}

// İmza bilgisi depoya konmaz: android/keystore.properties (git'e eklenmez) veya ortam değişkenleri.
val imza = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun imzaDegeri(anahtar: String, ortam: String): String? = imza.getProperty(anahtar) ?: System.getenv(ortam)

abstract class WebVarliklariniKopyala : DefaultTask() {
    @get:InputFile abstract val kaynak: RegularFileProperty
    @get:OutputDirectory abstract val hedef: DirectoryProperty
    @TaskAction fun calistir() {
        val d = hedef.get().asFile
        d.deleteRecursively(); d.mkdirs()
        val html = kaynak.get().asFile.readText(Charsets.UTF_8)
        kaynak.get().asFile.copyTo(d.resolve("index.html"))
        // V62.7: DKAB Merak Köşesi soru havuzu — sayfa ile bildirim aynı kaynaktan okusun diye index.html'deki
        // seed-merak627 bloğu olduğu gibi ayrı bir varlığa çıkarılır (yerel bildirim WebView açılmadan da çalışır).
        val m = Regex("""<script[^>]*\bid="seed-merak627"[^>]*>(.*?)</script>""", RegexOption.DOT_MATCHES_ALL).find(html)
            ?: error("index.html içinde seed-merak627 bulunamadı")
        d.resolve("merak627.json").writeText(m.groupValues[1], Charsets.UTF_8)
    }
}
// V62.16: AdMob ayarları (gizli değil) tools/v62_16/reklam.json'dan. Google'ın TEST yayıncı kimliği dışındaki bir kimlik,
// "gercekReklamOnay": true yazılmadan derlemeye giremez (Families uyumu doğrulanmadan gerçek reklam açılmasın diye).
val reklam: Map<*, *> = groovy.json.JsonSlurper().parse(rootProject.file("../tools/v62_16/reklam.json")) as Map<*, *>
val REKLAM_TEST_YAYINCI = "ca-app-pub-3940256099942544"
val reklamUygulama = reklam["uygulamaKimligi"] as String
val reklamBanner = reklam["bannerBirimi"] as String
// V62.21: "etkin": false → reklamsız derleme: Google Mobile Ads SDK bağımlılığı, AdMob kimliği ve gerçek Reklam sınıfı
// uygulamaya HİÇ girmez (Google Play SDK'yı uygulamada bulup "reklam içeriyor" saymasın). Kaynak: src/reklam/ ya da src/reklamsiz/.
val reklamEtkin = reklam["etkin"] == true
val reklamKlasor = if (reklamEtkin) "src/reklam" else "src/reklamsiz"
val reklamTest = reklamUygulama.startsWith("$REKLAM_TEST_YAYINCI~") && reklamBanner.startsWith("$REKLAM_TEST_YAYINCI/")
if (!reklamTest && reklam["gercekReklamOnay"] != true) {
    throw GradleException("V62.16: gerçek AdMob kimliği gercekReklamOnay=true olmadan kullanılamaz (tools/v62_16/reklam.json)")
}
if (!Regex("""ca-app-pub-\d{16}~\d{10}""").matches(reklamUygulama) || !Regex("""ca-app-pub-\d{16}/\d{10}""").matches(reklamBanner)) {
    throw GradleException("V62.16: AdMob kimlik biçimi geçersiz (tools/v62_16/reklam.json)")
}

val webKopyala = tasks.register<WebVarliklariniKopyala>("webVarliklariniKopyala") {
    kaynak.set(webIndex)
}

android {
    namespace = "tr.dkab.platform"
    compileSdk = 36

    defaultConfig {
        applicationId = "tr.dkab.platform"
        minSdk = 24
        targetSdk = 36
        versionCode = surum.first
        versionName = surum.second
        // V62.16: AdMob uygulama kimliği (manifest meta-data) ve banner birimi
        manifestPlaceholders["admobUygulama"] = reklamUygulama
        buildConfigField("String", "REKLAM_BANNER", "\"$reklamBanner\"")
        buildConfigField("boolean", "REKLAM_ETKIN", reklamEtkin.toString())
        buildConfigField("boolean", "REKLAM_TEST", reklamTest.toString())
    }

    buildFeatures {
        buildConfig = true
    }

    // V62.21: reklamlı / reklamsız kaynak seçimi (Reklam.java + AdMob kimliği bildirimi)
    sourceSets {
        getByName("main") { java.srcDir("$reklamKlasor/java") }
        getByName("debug") { manifest.srcFile("$reklamKlasor/AndroidManifest.xml") }
        getByName("release") { manifest.srcFile("$reklamKlasor/AndroidManifest.xml") }
    }

    signingConfigs {
        create("surum") {
            val dosya = imzaDegeri("storeFile", "DK_KEYSTORE")
            if (dosya != null) {
                storeFile = rootProject.file(dosya)
                storePassword = imzaDegeri("storePassword", "DK_KEYSTORE_PASSWORD")
                keyAlias = imzaDegeri("keyAlias", "DK_KEY_ALIAS")
                keyPassword = imzaDegeri("keyPassword", "DK_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            // V60: R8 kod küçültme + kullanılmayan kaynakların atılması (APK boyutu). Korunan sınıflar: proguard-rules.pro
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (imzaDegeri("storeFile", "DK_KEYSTORE") != null) {
                signingConfig = signingConfigs.getByName("surum")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // 12 MB'lık HTML sıkıştırılmadan değil, sıkıştırılarak paketlensin (APK boyutu).
    androidResources {
        noCompress.clear()
    }
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(webKopyala, WebVarliklariniKopyala::hedef)
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    // V62.16: Google Mobile Ads SDK (AdMob) — Google Play "Families Self-Certified Ads SDK" listesinde
    // (play-services-ads 19.0.0 ve üstü). Yalnız banner; aracılık (mediation) bağdaştırıcısı YOK, UMP YOK.
    // V62.21: yalnız reklamlı derlemede (tools/v62_16/reklam.json "etkin": true).
    if (reklamEtkin) implementation("com.google.android.gms:play-services-ads:25.6.0")
    // V62.9: Google girişi kaldırıldı (credentials / googleid bağımlılıkları yok).
}
