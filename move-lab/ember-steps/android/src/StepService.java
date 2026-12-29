package com.cianos88.embersteps;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.IBinder;
import android.os.SystemClock;
import java.time.Instant;
import java.time.ZoneId;

public final class StepService extends Service implements SensorEventListener {
    static final String STOP = "com.cianos88.embersteps.STOP";
    static volatile String status = "Motion counting is off.";
    static volatile boolean active;
    private static final String CHANNEL = "step_tracking";
    private SensorManager manager;

    @Override public int onStartCommand(Intent intent, int flags, int id) {
        if (intent != null && STOP.equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }
        NotificationManager notifications = getSystemService(NotificationManager.class);
        notifications.createNotificationChannel(new NotificationChannel(CHANNEL, "Walk tracking", NotificationManager.IMPORTANCE_LOW));
        PendingIntent open = PendingIntent.getActivity(this, 0,
            new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE);
        PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, StepService.class).setAction(STOP),
            PendingIntent.FLAG_IMMUTABLE);
        try {
            startForeground(61, new Notification.Builder(this, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_menu_directions)
                .setContentTitle("Ember Steps is counting")
                .setContentText("Your walk is feeding today’s dragon.")
                .setContentIntent(open).setOngoing(true)
                .addAction(new Notification.Action.Builder(null, "Stop counting", stop).build()).build());
        } catch (SecurityException exception) {
            status = "Physical activity permission is needed for live counting.";
            stopSelf();
            return START_NOT_STICKY;
        }

        if (active) return START_NOT_STICKY;
        manager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        Sensor detector = manager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
        if (detector == null || !manager.registerListener(this, detector, SensorManager.SENSOR_DELAY_NORMAL, 0)) {
            status = "No step detector was available. You can still add steps manually.";
            stopSelf();
            return START_NOT_STICKY;
        }
        active = true;
        status = "Counting in the background. Stop here or from the walk notification.";
        return START_NOT_STICKY;
    }

    @Override public void onSensorChanged(SensorEvent event) {
        if (!active || event.sensor.getType() != Sensor.TYPE_STEP_DETECTOR) return;
        long ageMillis = Math.max(0, (SystemClock.elapsedRealtimeNanos() - event.timestamp) / 1_000_000);
        String day = Instant.ofEpochMilli(System.currentTimeMillis() - ageMillis)
            .atZone(ZoneId.systemDefault()).toLocalDate().toString();
        StepStore.add(this, day, 1);
    }

    @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}
    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public void onDestroy() {
        if (manager != null) manager.unregisterListener(this);
        if (active) status = "Motion counting is off.";
        active = false;
        stopForeground(STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }
}
