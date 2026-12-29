package com.cianos88.embersteps;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.WindowInsets;
import java.io.IOException;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int ACTIVITY_PERMISSION = 20;
    private static final int NOTIFICATION_PERMISSION = 21;
    private static final Map<String,String> ASSETS = Map.of(
        "index.html","text/html","style.css","text/css","dragon.js","text/javascript",
        "steps.js","text/javascript","sanctuary.js","text/javascript","icon-192.png","image/png",
        "icon-512.png","image/png","manifest.webmanifest","application/manifest+json");

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        WebView browser = new WebView(this);
        browser.setBackgroundColor(0xff16111c);
        browser.getSettings().setJavaScriptEnabled(true);
        browser.getSettings().setAllowFileAccess(false);
        browser.getSettings().setAllowContentAccess(false);
        browser.getSettings().setBlockNetworkLoads(true);
        browser.addJavascriptInterface(new SanctuaryBridge(), "EmberAndroid");
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !localPage(request.getUrl());
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!localPage(request.getUrl())) return null;
                String asset = request.getUrl().getLastPathSegment();
                try {
                    return new WebResourceResponse(ASSETS.get(asset), "UTF-8", getAssets().open(asset));
                } catch (IOException ignored) {
                    return null;
                }
            }
        });
        if (Build.VERSION.SDK_INT >= 30) {
            browser.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        }
        setContentView(browser);
        browser.loadUrl("https://" + HOST + "/assets/index.html");
    }

    private static boolean localPage(Uri url) {
        String asset = url.getLastPathSegment();
        return asset != null && "https".equals(url.getScheme()) && HOST.equals(url.getHost()) &&
            ("/assets/" + asset).equals(url.getPath()) && ASSETS.containsKey(asset);
    }

    private final class SanctuaryBridge {
        @JavascriptInterface public String getState() { return StepStore.read(MainActivity.this); }
        @JavascriptInterface public String addSteps(String day, int count) { return StepStore.add(MainActivity.this, day, count); }
        @JavascriptInterface public String status() { return StepService.status; }
        @JavascriptInterface public boolean active() { return StepService.active; }
        @JavascriptInterface public void start() { runOnUiThread(() -> askPermission()); }
        @JavascriptInterface public void stop() { runOnUiThread(() -> stopService(new Intent(MainActivity.this, StepService.class))); }
    }

    private void askPermission() {
        if (checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.ACTIVITY_RECOGNITION}, ACTIVITY_PERMISSION);
            return;
        }
        askNotifications();
    }

    private void askNotifications() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED &&
                !getPreferences(MODE_PRIVATE).getBoolean("asked_notifications", false)) {
            getPreferences(MODE_PRIVATE).edit().putBoolean("asked_notifications", true).apply();
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATION_PERMISSION);
            return;
        }
        beginCounting();
    }

    private void beginCounting() {
        try {
            StepService.status = "Starting phone step detector…";
            startForegroundService(new Intent(this, StepService.class));
        } catch (IllegalStateException | SecurityException exception) {
            StepService.status = "Counting could not start. Open Ember Steps and try again.";
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == ACTIVITY_PERMISSION) {
            if (results.length == 1 && results[0] == PackageManager.PERMISSION_GRANTED) askNotifications();
            else StepService.status = "Physical activity permission was declined. Manual steps still work.";
        } else if (code == NOTIFICATION_PERMISSION) beginCounting();
    }
}
