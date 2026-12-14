package tr.dkab.platform;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/**
 * V62.12: sorun bildirimi e-postasına eklenen TEK dosyayı (cache/sorun/ekran.jpg) salt okunur verir.
 * Dışa kapalıdır (exported=false); e-posta uygulaması yalnız uygulamanın verdiği tek seferlik okuma izniyle açabilir.
 * Başka dosya, yazma, silme yoktur. (androidx FileProvider bağımlılığı eklememek için küçük, tek amaçlı sağlayıcı.)
 */
public class EkranSaglayici extends ContentProvider {
    static final String YOL = "ekran.jpg";

    static String yetki(Context c) { return c.getPackageName() + ".sorun"; }

    static Uri uri(Context c) { return Uri.parse("content://" + yetki(c) + "/" + YOL); }

    private File dosya() {
        Context c = getContext();
        return c == null ? null : new File(new File(c.getCacheDir(), "sorun"), YOL);
    }

    private boolean benim(Uri u) {
        return u != null && YOL.equals(u.getLastPathSegment()) && u.getPathSegments().size() == 1;
    }

    @Override public boolean onCreate() { return true; }

    @Override public String getType(Uri uri) { return benim(uri) ? "image/jpeg" : null; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = dosya();
        if (!benim(uri) || f == null || !f.isFile() || (mode != null && !"r".equals(mode))) throw new FileNotFoundException(String.valueOf(uri));
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        File f = dosya();
        if (!benim(uri) || f == null || !f.isFile()) return null;
        String[] cols = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols, 1);
        Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) row[i] = "dkab-ekran-goruntusu.jpg";
            else if (OpenableColumns.SIZE.equals(cols[i])) row[i] = f.length();
        }
        c.addRow(row);
        return c;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String selection, String[] selectionArgs) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) { throw new UnsupportedOperationException(); }
}
