package it.paleletribu.biblessia;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** Tiene viva la lettura ad alta voce quando lo schermo e' spento o si usa un'altra app. */
public class Lettura extends Service {
    PowerManager.WakeLock sveglia;
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) {
        String t = i == null ? null : i.getStringExtra("titolo");
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("lettura", "Lettura ad alta voce", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            getSystemService(NotificationManager.class).createNotificationChannel(ch);
            b = new Notification.Builder(this, "lettura");
        } else b = new Notification.Builder(this);
        Notification n = b.setSmallIcon(android.R.drawable.ic_media_play).setContentTitle("Biblessia sta leggendo").setContentText(t == null ? "" : t).setOngoing(true)
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, Principale.class), PendingIntent.FLAG_IMMUTABLE)).build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(1, n);
        if (sveglia == null) { sveglia = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "biblessia:lettura"); sveglia.acquire(6 * 3600 * 1000L); }
        return START_NOT_STICKY;
    }
    @Override public void onDestroy() { if (sveglia != null && sveglia.isHeld()) sveglia.release(); super.onDestroy(); }
}
