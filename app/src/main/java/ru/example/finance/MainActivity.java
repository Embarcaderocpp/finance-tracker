package ru.example.finance;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class MainActivity extends Activity {
    private WebView screen;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff090a09);
        getWindow().setNavigationBarColor(0xff101110);
        screen = new WebView(this);
        screen.setBackgroundColor(0xff090a09);
        screen.getSettings().setJavaScriptEnabled(true);
        screen.getSettings().setDomStorageEnabled(true);
        screen.getSettings().setAllowContentAccess(false);
        screen.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        setContentView(screen);
        screen.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        screen.evaluateJavascript("window.goBack ? window.goBack() : false", result -> {
            if (!"true".equals(result)) super.onBackPressed();
        });
    }
}
