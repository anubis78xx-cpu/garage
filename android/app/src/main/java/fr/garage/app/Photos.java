package fr.garage.app;

import android.content.Context;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.security.MessageDigest;
import java.util.Arrays;

/**
 * The user's own photos ("Mes photos" on a fiche or an exploded view), as JPEG files in the
 * app's private folder: files/photos/<hash of the key>/<time>.jpg. Nothing leaves the phone.
 * Called from the page as window.GaragePhotos (the page reduces each photo to 1600 px first).
 */
public class Photos {

    private final File root;

    Photos(Context c) {
        root = new File(c.getFilesDir(), "photos");
    }

    private static String hash(String key) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-1").digest(key.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 10; i++) sb.append(String.format("%02x", d[i]));
            return sb.toString();
        } catch (Exception e) {
            return "x" + Math.abs(key.hashCode());
        }
    }

    /** Ids ("folder/name") of the photos of this key, oldest first. */
    @JavascriptInterface
    public String list(String key) {
        File dir = new File(root, hash(key));
        String[] names = dir.list();
        JSONArray out = new JSONArray();
        if (names != null) {
            Arrays.sort(names);
            for (String n : names) if (n.endsWith(".jpg")) out.put(dir.getName() + "/" + n);
        }
        return out.toString();
    }

    /** Saves a photo given as base64 JPEG; returns its id, or "" on failure. */
    @JavascriptInterface
    public String add(String key, String base64) {
        try {
            File dir = new File(root, hash(key));
            if (!dir.isDirectory() && !dir.mkdirs()) return "";
            String name = System.currentTimeMillis() + ".jpg";
            try (FileOutputStream o = new FileOutputStream(new File(dir, name))) {
                o.write(Base64.decode(base64, Base64.DEFAULT));
            }
            android.util.Log.i("GaragePage", "photo enregistrée " + name);
            return dir.getName() + "/" + name;
        } catch (Exception e) {
            return "";
        }
    }

    /** The photo as base64 JPEG, or "" if it is gone. */
    @JavascriptInterface
    public String read(String id) {
        File f = file(id);
        if (f == null || !f.isFile()) return "";
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] b = new byte[(int) f.length()];
            int off = 0, n;
            while (off < b.length && (n = in.read(b, off, b.length - off)) > 0) off += n;
            return Base64.encodeToString(b, Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    @JavascriptInterface
    public boolean remove(String id) {
        File f = file(id);
        boolean ok = f != null && f.delete();
        android.util.Log.i("GaragePage", "photo supprimée " + id + " " + ok);
        return ok;
    }

    private File file(String id) {
        // only "<hex folder>/<digits>.jpg" inside our own folder
        if (id == null || !id.matches("[0-9a-fx]+/[0-9]+\\.jpg")) return null;
        return new File(root, id);
    }
}
