package it.paleletribu.biblessia;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** Ad app chiusa guarda ogni tanto se nelle biblioteche ci sono libri nuovi: notifica e numero sull'icona. */
public class Sentinella extends JobService {
    static final int LAVORO = 77, AVVISO = 78;

    static void programma(Context c, boolean si) {
        JobScheduler s = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
        if (!si) { s.cancel(LAVORO); via(c); return; }
        for (JobInfo j : s.getAllPendingJobs()) if (j.getId() == LAVORO) return;
        s.schedule(new JobInfo.Builder(LAVORO, new ComponentName(c, Sentinella.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(6 * 3600 * 1000L).build());
    }
    static void via(Context c) {
        ((NotificationManager) c.getSystemService(NOTIFICATION_SERVICE)).cancel(AVVISO);
        c.getSharedPreferences("sorveglia", MODE_PRIVATE).edit().remove("detti").apply();
    }

    @Override public boolean onStartJob(final JobParameters p) {
        new Thread(() -> { try { guarda(); } catch (Exception e) { } jobFinished(p, false); }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { return false; }

    void guarda() throws Exception {
        SharedPreferences sp = getSharedPreferences("sorveglia", MODE_PRIVATE);
        JSONArray l = new JSONArray(sp.getString("biblioteche", "[]"));
        int n = 0;
        StringBuilder dove = new StringBuilder();
        for (int i = 0; i < l.length(); i++) try {
            JSONObject b = l.getJSONObject(i);
            Set<String> visti = new HashSet<>();
            JSONArray v = b.getJSONArray("v");
            for (int k = 0; k < v.length(); k++) visti.add(v.getString(k));
            HttpURLConnection c = (HttpURLConnection) new URL(b.getString("u") + "?t=" + Uri.encode(b.getString("t")) + "&l=" + Uri.encode(b.getString("l"))).openConnection();
            c.setConnectTimeout(30000); c.setReadTimeout(120000);
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            try (InputStream in = c.getInputStream()) { byte[] q = new byte[16384]; int m; while ((m = in.read(q)) > 0) o.write(q, 0, m); }
            JSONArray f = new JSONObject(o.toString("UTF-8")).optJSONArray("files");
            int nuovi = 0;
            if (f != null) for (int k = 0; k < f.length(); k++) if (!visti.contains(f.getJSONObject(k).getString("id"))) nuovi++;
            if (nuovi > 0) { n += nuovi; if (dove.length() > 0) dove.append(", "); dove.append(b.optString("n")); }
        } catch (Exception e) { }
        if (n == 0 || sp.getInt("detti", 0) == n) return;
        sp.edit().putInt("detti", n).apply();
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("libri", "Libri nuovi", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setShowBadge(true); ch.setSound(null, null);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(this, "libri").setBadgeIconType(Notification.BADGE_ICON_SMALL);
        } else b = new Notification.Builder(this);
        nm.notify(AVVISO, b.setSmallIcon(android.R.drawable.ic_menu_agenda).setNumber(n).setContentTitle(n == 1 ? "Un libro nuovo" : n + " libri nuovi").setContentText("In " + dove).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(this, 1, new Intent(this, Principale.class), PendingIntent.FLAG_IMMUTABLE)).build());
    }
}
