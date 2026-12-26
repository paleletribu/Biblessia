package it.paleletribu.biblessia;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import android.database.Cursor;
import android.os.Build;
import android.provider.OpenableColumns;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;

/** Biblessia come app: apre il sito (che si aggiorna da solo) e aggiunge i tasti del volume. */
public class Principale extends Activity {
    static final String CASA = BuildConfig.CASA;
    WebView web;
    FrameLayout base;
    View pieno;
    WebChromeClient.CustomViewCallback finePieno;
    ValueCallback<Uri[]> scelta;
    volatile boolean tasti = false, legge = false;
    WebChromeClient cromo;
    TextToSpeech tts;
    volatile boolean ttsPronto = false;
    final List<Object[]> arrivi = new ArrayList<>();   // {Uri o null, nome, testo}

    static boolean mio(Uri u) {
        if (BuildConfig.DEBUG && u != null && "localhost".equals(u.getHost())) return true;
        return u != null && "https".equals(u.getScheme()) && "paleletribu.github.io".equals(u.getHost()) && u.getPath() != null && u.getPath().toLowerCase().startsWith("/biblessia");
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        base = new FrameLayout(this);
        web = new WebView(this) {   // a schermo spento la pagina deve continuare a lavorare, se sta leggendo
            @Override protected void onWindowVisibilityChanged(int v) { super.onWindowVisibilityChanged(legge && v != View.VISIBLE ? View.VISIBLE : v); }
        };
        base.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(base);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.addJavascriptInterface(new Ponte(), "BibApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || mio(r.getUrl())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { avviso("Nessuna app apre questo collegamento"); }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(CASA, "<meta name=viewport content='width=device-width'><body style='font:18px sans-serif;text-align:center;padding:30vh 24px;background:#fafafa'><h2>Serve la rete</h2><p>La prima volta Biblessia ha bisogno di internet. Poi funziona anche senza.</p><button style='font-size:18px;padding:12px 24px' onclick=\"location.href='" + CASA + "'\">Riprova</button>", "text/html", "utf-8", null);
            }
        });
        cromo = new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (scelta != null) scelta.onReceiveValue(null);
                scelta = c;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE);
                String[] t = p.getAcceptTypes();
                i.setType(t != null && t.length > 0 && t[0].startsWith("image/") ? "image/*" : "*/*");
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(Intent.createChooser(i, "Scegli"), 7); }
                catch (ActivityNotFoundException e) { scelta = null; c.onReceiveValue(null); avviso("Nessuna app per scegliere i file"); }
                return true;
            }
            @Override public void onShowCustomView(View v, CustomViewCallback c) {
                if (pieno != null) { c.onCustomViewHidden(); return; }
                pieno = v; finePieno = c;
                base.addView(v, new FrameLayout.LayoutParams(-1, -1));
                barre(true);
            }
            @Override public void onHideCustomView() {
                if (pieno == null) return;
                base.removeView(pieno); pieno = null; barre(false);
                if (finePieno != null) finePieno.onCustomViewHidden();
                finePieno = null;
            }
        };
        web.setWebChromeClient(cromo);
        tts = new TextToSpeech(this, st -> {
            if (st != TextToSpeech.SUCCESS) return;
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { fatto(id, true); }
                @Override public void onError(String id) { fatto(id, false); }
            });
            ttsPronto = true;
            js("window.bibVoci&&bibVoci()");
        });
        raccogli(getIntent());
        if (b != null) web.restoreState(b);
        if (web.getUrl() == null) web.loadUrl(indirizzo(getIntent()));
    }

    static String indirizzo(Intent i) {
        Uri u = i == null ? null : i.getData();
        return mio(u) ? u.toString() : CASA;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (raccogli(i)) { js("window.arrivoApk&&arrivoApk()"); return; }
        if (mio(i.getData())) { web.loadUrl("about:blank"); web.loadUrl(i.getData().toString()); }
    }

    void js(final String c) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(c, null); }); }
    void fatto(String id, boolean ok) { js("window.bibTts&&bibTts('" + id + "'," + ok + ")"); }

    /** Libri aperti o condivisi da altre app (WhatsApp, Telegram, gestione file…). */
    @SuppressWarnings("deprecation")
    boolean raccogli(Intent i) {
        if (i == null || i.getAction() == null) return false;
        List<Uri> l = new ArrayList<>();
        String testo = null;
        if (Intent.ACTION_SEND.equals(i.getAction())) {
            Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u != null) l.add(u); else testo = i.getStringExtra(Intent.EXTRA_TEXT);
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(i.getAction())) {
            ArrayList<Uri> m = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (m != null) l.addAll(m);
        } else if (Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null && "content".equals(i.getData().getScheme())) l.add(i.getData());
        if (l.isEmpty() && testo == null) return false;
        synchronized (arrivi) {
            for (Uri u : l) if ("content".equals(u.getScheme()) && !(getPackageName() + ".file").equals(u.getAuthority())) arrivi.add(new Object[]{u, nome(u), null});
            if (testo != null) arrivi.add(new Object[]{null, "", testo});
        }
        i.setAction(Intent.ACTION_MAIN);
        return true;
    }
    String nome(Uri u) {
        String n = null;
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (c != null && c.moveToFirst()) n = c.getString(0); } catch (Exception e) { }
        if (n == null) n = u.getLastPathSegment();
        if (n == null) n = "libro";
        if (!n.matches(".*\\.\\w{2,5}$")) { String t = getContentResolver().getType(u); n += "application/pdf".equals(t) ? ".pdf" : ".epub"; }
        return n;
    }

    void barre(boolean via) {
        getWindow().getDecorView().setSystemUiVisibility(via ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION : 0);
    }
    void avviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    @Override protected void onActivityResult(int n, int esito, Intent d) {
        if (n != 7 || scelta == null) return;
        Uri[] u = null;
        if (esito == RESULT_OK && d != null) {
            if (d.getClipData() != null) {
                u = new Uri[d.getClipData().getItemCount()];
                for (int i = 0; i < u.length; i++) u[i] = d.getClipData().getItemAt(i).getUri();
            } else if (d.getData() != null) u = new Uri[]{d.getData()};
        }
        scelta.onReceiveValue(u);
        scelta = null;
    }

    /** I tasti del volume girano pagina solo mentre si legge; con la lettura ad alta voce regolano il volume. */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (tasti && (k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_VOLUME_UP)) {
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0)
                web.evaluateJavascript("window.volKey&&volKey('" + (k == KeyEvent.KEYCODE_VOLUME_DOWN ? "down" : "up") + "')", null);
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override public void onBackPressed() {
        if (pieno != null) { cromo.onHideCustomView(); return; }
        web.evaluateJavascript("window.indietroApk?indietroApk():false", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onDestroy() { ((ViewGroup) web.getParent()).removeView(web); web.destroy(); if (tts != null) tts.shutdown(); stopService(new Intent(this, Lettura.class)); super.onDestroy(); }

    class Ponte {
        @JavascriptInterface public void tasti(boolean si) { tasti = si; }
        @JavascriptInterface public void schermo(final boolean acceso) {
            runOnUiThread(() -> { if (acceso) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
        @JavascriptInterface public void legge(final boolean si, final String titolo) {
            if (si == legge) return;
            legge = si;
            runOnUiThread(() -> {
                Intent i = new Intent(Principale.this, Lettura.class).putExtra("titolo", titolo);
                try { if (si) { if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i); } else stopService(i); } catch (Exception e) { }
            });
        }
        @JavascriptInterface public void sorveglia(String j) {
            getSharedPreferences("sorveglia", MODE_PRIVATE).edit().putString("biblioteche", j).apply();
            Sentinella.programma(Principale.this, !"[]".equals(j));
        }
        @JavascriptInterface public void chiediAvvisi() {
            if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 9));
        }
        @JavascriptInterface public void viaAvviso() { Sentinella.via(Principale.this); }
        @JavascriptInterface public String ttsVoci() {
            JSONArray r = new JSONArray();
            if (ttsPronto) try {
                for (Voice v : tts.getVoices()) if (!v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))
                    r.put(new JSONObject().put("voiceURI", v.getName()).put("name", v.getName()).put("lang", v.getLocale().toLanguageTag()).put("localService", !v.isNetworkConnectionRequired()).put("default", false));
            } catch (Exception e) { }
            return r.toString();
        }
        @JavascriptInterface public void ttsParla(String id, String testo, String voce, String lingua, float vel) {
            if (!ttsPronto) { fatto(id, false); return; }
            boolean messa = false;
            try { if (!voce.isEmpty()) for (Voice v : tts.getVoices()) if (v.getName().equals(voce)) { tts.setVoice(v); messa = true; break; } } catch (Exception e) { }
            if (!messa) tts.setLanguage(Locale.forLanguageTag(lingua));
            tts.setSpeechRate(vel);
            if (tts.speak(testo, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) fatto(id, false);
        }
        @JavascriptInterface public void ttsFerma() { if (ttsPronto) tts.stop(); }
        /** Solo un invito o un accesso di Biblessia copiato dalla persona: ogni altro testo negli appunti resta fuori. */
        @JavascriptInterface public String appunti() {
            try {
                android.content.ClipData c = ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
                CharSequence t = c == null || c.getItemCount() == 0 ? null : c.getItemAt(0).coerceToText(Principale.this);
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("https://paleletribu\\.github\\.io/Biblessia/#(invito|entra)=[A-Za-z0-9_-]+").matcher(t == null ? "" : t);
                return m.find() ? m.group() : "";
            } catch (Exception e) { return ""; }
        }
        /** Un'impronta che resta uguale se l'app viene cancellata e reinstallata su questo telefono. Vale solo per Biblessia. */
        @JavascriptInterface public String telefono() {
            try {
                String id = android.provider.Settings.Secure.getString(getContentResolver(), android.provider.Settings.Secure.ANDROID_ID);
                if (id == null || id.length() < 8) return "";
                StringBuilder r = new StringBuilder();
                for (byte x : java.security.MessageDigest.getInstance("SHA-256").digest(("biblessia|" + id).getBytes("UTF-8"))) r.append(String.format("%02x", x));
                return r.toString();
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public String arrivi() {
            JSONArray r = new JSONArray();
            synchronized (arrivi) {
                for (int i = 0; i < arrivi.size(); i++) try { r.put(new JSONObject().put("i", i).put("nome", arrivi.get(i)[1]).put("testo", arrivi.get(i)[2])); } catch (Exception e) { }
                presi.clear(); presi.addAll(arrivi); arrivi.clear();
            }
            return r.toString();
        }
        final List<Object[]> presi = new ArrayList<>();
        @JavascriptInterface public String leggiArrivo(int i) {
            if (i < 0 || i >= presi.size() || presi.get(i)[0] == null) return "";
            try (InputStream in = getContentResolver().openInputStream((Uri) presi.get(i)[0]); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
                byte[] b = new byte[65536]; int n;
                while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 120000000) return ""; }
                return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void condividiTesto(String t) {
            startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "Condividi"));
        }
        @JavascriptInterface public void condividiFile(String nome, String tipo, String b64) {
            try {
                File d = new File(getCacheDir(), "condivisi"); d.mkdirs();
                File[] v = d.listFiles(); if (v != null) for (File x : v) x.delete();
                File f = new File(d, nome.replaceAll("[\\\\/:*?\"<>|]", "_"));
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                Uri u = FileProvider.getUriForFile(Principale.this, "it.paleletribu.biblessia.file", f);
                startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType(tipo).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Condividi"));
            } catch (Exception e) { runOnUiThread(() -> avviso("Condivisione non riuscita")); }
        }
    }
}
