package com.cianos88.noglutennocry;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final Map<String, String> ASSETS = Map.of(
        "index.html", "text/html", "style.css", "text/css",
        "app.js", "text/javascript", "catalog.json", "application/json"
    );

    private static String assetName(Uri url) {
        String name = url.getLastPathSegment();
        return name != null && "https".equals(url.getScheme()) && HOST.equals(url.getHost()) &&
            ("/assets/" + name).equals(url.getPath()) && ASSETS.containsKey(name) ? name : null;
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        WebView browser = new WebView(this);
        browser.setBackgroundColor(0xfffbe6ee);
        browser.getSettings().setJavaScriptEnabled(true);
        browser.getSettings().setDomStorageEnabled(true);
        browser.getSettings().setAllowFileAccess(false);
        browser.getSettings().setAllowContentAccess(false);
        browser.addJavascriptInterface(new ClipboardBridge(), "NoGlutenAndroid");
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (assetName(url) != null) return false;
                if (request.isForMainFrame() && request.hasGesture() && "https".equals(url.getScheme())
                        && ("www2.hse.ie".equals(url.getHost()) || "coeliac.ie".equals(url.getHost()))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                    catch (ActivityNotFoundException ignored) {}
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String asset = assetName(request.getUrl());
                if (asset == null) return null;
                try {
                    return new WebResourceResponse(ASSETS.get(asset), "UTF-8", getAssets().open(asset));
                } catch (IOException ignored) {
                    return null;
                }
            }
        });
        browser.setOnApplyWindowInsetsListener((view, insets) -> {
            android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return insets;
        });
        setContentView(browser);
        browser.loadUrl("https://" + HOST + "/assets/index.html");
    }

    public final class ClipboardBridge {
        @JavascriptInterface public void copyShopping(String text) {
            if (text == null || text.length() > 16000) return;
            runOnUiThread(() -> getSystemService(ClipboardManager.class)
                .setPrimaryClip(ClipData.newPlainText("No Gluten No Cry shopping list", text)));
        }
    }
}
