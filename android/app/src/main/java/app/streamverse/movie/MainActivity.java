package app.streamverse.movie;

import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import java.util.concurrent.atomic.AtomicBoolean;

public class MainActivity extends BridgeActivity {
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private FrameLayout fullscreenContainer;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WebView webView = this.getBridge().getWebView();
        if (webView != null) {
            setupShield(webView);
        }

        // Hardware Back Button: navigate backwards within the streaming app
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (customView != null) {
                    hideFullscreen();
                    return;
                }
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv != null && wv.canGoBack()) {
                    wv.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });
    }

    private void setupShield(WebView webView) {
        WebSettings settings = webView.getSettings();

        // Enable multi-window routing so legitimate Adsterra ad clicks reach onCreateWindow,
        // while keeping unprompted background JS popups blocked.
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);

        // Custom BridgeWebChromeClient: smart popup filter + native fullscreen video
        webView.setWebChromeClient(new BridgeWebChromeClient(this.getBridge()) {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                // Always block automatic/non-gesture popups
                if (!isUserGesture || resultMsg == null) {
                    return false;
                }

                // Capture the target URL in an invisible off-screen WebView first
                final WebView tempWebView = new WebView(MainActivity.this);
                tempWebView.getSettings().setJavaScriptEnabled(true);
                final AtomicBoolean handled = new AtomicBoolean(false);
                final Handler cleanupHandler = new Handler(Looper.getMainLooper());

                Runnable destroyTemp = () -> {
                    try {
                        tempWebView.stopLoading();
                        tempWebView.destroy();
                    } catch (Exception ignored) {}
                };

                cleanupHandler.postDelayed(() -> {
                    if (handled.compareAndSet(false, true)) {
                        destroyTemp.run();
                    }
                }, 3000);

                tempWebView.setWebViewClient(new WebViewClient() {
                    private boolean processUrl(WebView v, String url) {
                        if (url == null || url.isEmpty() || "about:blank".equalsIgnoreCase(url)) {
                            return false;
                        }
                        if (!url.startsWith("http://") && !url.startsWith("https://")) {
                            return false;
                        }
                        if (!handled.compareAndSet(false, true)) {
                            return true;
                        }

                        v.stopLoading();
                        cleanupHandler.removeCallbacksAndMessages(null);

                        // Check if focus is currently inside a third-party video player iframe
                        view.evaluateJavascript(
                            "(function(){var a=document.activeElement;return a&&a.getAttribute&&a.getAttribute('data-video-player')==='true'?'VIDEO':'ALLOW';})()",
                            activeState -> {
                                destroyTemp.run();
                                boolean isFromVideoPlayer = activeState != null && activeState.contains("VIDEO");
                                if (!isFromVideoPlayer) {
                                    // Legitimate user click on Adsterra banner / Social Bar / external link: open in browser
                                    try {
                                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                                        startActivity(intent);
                                    } catch (Exception ignored) {}
                                }
                                // If from video player iframe, silently drop the unwanted popup!
                            }
                        );
                        return true;
                    }

                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                        return processUrl(v, request.getUrl().toString());
                    }

                    @Override
                    public void onPageStarted(WebView v, String url, Bitmap favicon) {
                        processUrl(v, url);
                    }
                });

                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(tempWebView);
                resultMsg.sendToTarget();
                return true;
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) {
                    callback.onCustomViewHidden();
                    return;
                }
                customView = view;
                customViewCallback = callback;

                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);

                ViewGroup decorView = (ViewGroup) getWindow().getDecorView();
                fullscreenContainer = new FrameLayout(MainActivity.this);
                fullscreenContainer.setBackgroundColor(0xFF000000);
                fullscreenContainer.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                ));
                decorView.addView(fullscreenContainer, new ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                ));
            }

            @Override
            public void onHideCustomView() {
                hideFullscreen();
            }
        });
    }

    private void hideFullscreen() {
        if (customView == null) return;

        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);

        ViewGroup decorView = (ViewGroup) getWindow().getDecorView();
        if (fullscreenContainer != null) {
            decorView.removeView(fullscreenContainer);
            fullscreenContainer = null;
        }

        if (customViewCallback != null) {
            customViewCallback.onCustomViewHidden();
            customViewCallback = null;
        }
        customView = null;
    }
}
