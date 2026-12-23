package com.runeveil.offlinechess;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private static final String GAME_URL="file:///android_asset/index.html";
    private static final int SAVE_GAME=1001;
    private WebView game;
    private boolean foreground;
    private String pendingPGN;

    private boolean activeGame() {
        return foreground && !isFinishing() && game!=null && GAME_URL.equals(game.getUrl());
    }

    // Expose only local game actions. The JS interface runs on WebView's
    // bridge thread, so all Activity and View operations go to the main thread.
    public final class RuneDevice {
        @JavascriptInterface public void haptic() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (activeGame()) game.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
                }
            });
        }
        @JavascriptInterface public void exportPGN(final String pgn,final String name) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (activeGame() && pendingPGN==null) chooseDestination(pgn,name);
                }
            });
        }
    }

    private static boolean validPGN(String pgn) {
        if (pgn==null || pgn.length()>131072 || !pgn.startsWith("[Event \"") ||
                !pgn.contains("\n[Result \"")) return false;
        for (int i=0;i<pgn.length();i++) {
            char c=pgn.charAt(i);
            if (Character.isISOControl(c) && c!='\n' && c!='\r' && c!='\t') return false;
        }
        String trimmed=pgn.trim();
        return trimmed.endsWith("*") || trimmed.endsWith("1-0") ||
                trimmed.endsWith("0-1") || trimmed.endsWith("1/2-1/2");
    }

    private void chooseDestination(String pgn,String name) {
        if (!validPGN(pgn)) {
            Toast.makeText(this,"Invalid PGN. Nothing was saved.",Toast.LENGTH_LONG).show();
            return;
        }
        if (name==null || name.length()>96 || !name.matches("[A-Za-z0-9_-]+\\.pgn"))
            name="Runeveil-match.pgn";
        Intent create=new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/x-chess-pgn")
                .putExtra(Intent.EXTRA_TITLE,name)
                .putExtra(Intent.EXTRA_LOCAL_ONLY,true);
        pendingPGN=pgn;
        try {
            startActivityForResult(create,SAVE_GAME);
        } catch (RuntimeException unavailable) {
            pendingPGN=null;
            Toast.makeText(this,"Could not open the file picker.",Toast.LENGTH_LONG).show();
        }
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        if (pendingPGN!=null) out.putString("pendingPGN",pendingPGN);
        super.onSaveInstanceState(out);
    }

    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if (request!=SAVE_GAME) return;
        final String pgn=pendingPGN;
        pendingPGN=null;
        if (result==RESULT_CANCELED) return;
        final Uri uri=data==null?null:data.getData();
        if (result!=RESULT_OK || uri==null || !"content".equals(uri.getScheme()) || !validPGN(pgn)) {
            Toast.makeText(this,"Could not save the PGN file.",Toast.LENGTH_LONG).show();
            return;
        }
        final Context ctx=getApplicationContext();
        new Thread(new Runnable() {
            @Override public void run() {
                boolean saved=false;
                try {
                    try (OutputStream stream=ctx.getContentResolver().openOutputStream(uri,"wt")) {
                        if (stream==null) throw new IOException("Missing destination");
                        stream.write(pgn.getBytes(StandardCharsets.UTF_8));
                    }
                    saved=true;
                } catch (IOException | RuntimeException failure) {
                    // A document provider can disappear or revoke access.
                }
                final String message=saved?"PGN saved.":"Could not save the PGN file.";
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        Toast.makeText(ctx,message,Toast.LENGTH_LONG).show();
                    }
                });
            }
        },"Runeveil PGN writer").start();
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (saved!=null && validPGN(saved.getString("pendingPGN")))
            pendingPGN=saved.getString("pendingPGN");
        final FrameLayout box=new FrameLayout(this);
        box.setBackgroundColor(0xff041419);
        if (Build.VERSION.SDK_INT >= 35) {
            box.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                public WindowInsets onApplyWindowInsets(View v,WindowInsets wi) {
                    v.setPadding(wi.getSystemWindowInsetLeft(),wi.getSystemWindowInsetTop(),
                        wi.getSystemWindowInsetRight(),wi.getSystemWindowInsetBottom());
                    return wi.consumeSystemWindowInsets();
                }
            });
        }
        game=new WebView(this);
        game.setBackgroundColor(0xff041419);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        WebSettings settings=game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportZoom(false);
        game.addJavascriptInterface(new RuneDevice(),"RuneDevice");
        game.setWebChromeClient(new WebChromeClient());
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) { return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView view,String url) { return true; }
        });
        box.addView(game,new FrameLayout.LayoutParams(-1,-1));
        setContentView(box);
        game.loadUrl(GAME_URL);
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("typeof window.runeBack==='function' && window.runeBack()",new ValueCallback<String>() {
            @Override public void onReceiveValue(String reply) { if (!"true".equals(reply))finish(); }
        });
    }
    @Override protected void onPause() {
        foreground=false;
        if (game!=null) {
            game.evaluateJavascript("typeof window.runePause==='function' && window.runePause(true)",null);
            game.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        foreground=true;
        if (game!=null) {
            game.onResume();
            game.evaluateJavascript("typeof window.runePause==='function' && window.runePause(false)",null);
        }
    }
    @Override protected void onDestroy() {
        if (game!=null) {
            game.removeJavascriptInterface("RuneDevice");
            ((FrameLayout)game.getParent()).removeView(game);
            game.destroy();
            game=null;
        }
        super.onDestroy();
    }
}
