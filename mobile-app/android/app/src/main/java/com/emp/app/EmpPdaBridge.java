package com.emp.app;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

/**
 * Vendor-neutral PDA hardware bridge for EMP.
 *
 * Industrial handhelds expose barcode data in three ways:
 *   1. Keyboard wedge (HID) - handled by the web layer, works on virtually every device.
 *   2. Broadcast intents - vendor-specific actions/extras, normalised here.
 *   3. Vendor soft-trigger intents - used when a physical/soft scan key is pressed.
 *
 * The bridge never consumes key events; it only reports them to the web layer,
 * where key codes are learned and mapped to actions by the operator.
 */
public class EmpPdaBridge {
  /** Common vendor broadcast actions. Users can add more via setScanActions(). */
  private static final String[] SCAN_ACTIONS = {
      "com.emp.app.SCAN",
      "com.symbol.datawedge.api.RESULT_ACTION",
      "com.symbol.datawedge.api.NOTIFICATION_ACTION",
      "com.android.server.scannerservice.broadcast",
      "android.intent.action.SCAN_RESULT",
      "com.honeywell.decode.intent.action.EDIT",
      "com.honeywell.scan.intent.action.SCAN",
      "com.datalogic.decode.intent.action.DECODE",
      "datalogic.scanning.intent.action.SCAN",
      "com.urovo.scan.intent.action.SCAN",
      "com.seuic.scan.intent.action.SCAN",
      "com.newland.scan.intent.action.SCAN",
      "com.idata.scan.intent.action.SCAN",
      "com.chipwing.scan.intent.action.SCAN",
      "scan.rcv.message",
      "com.zebra.scan.intent.action.SCAN"
  };

  /** Extra keys that carry the decoded value on mainstream devices. */
  private static final String[] SCAN_KEYS = {
      "com.symbol.datawedge.data_string", "decoded_string", "SCAN_RESULT",
      "barcode", "barcode_string", "barcodeData", "scanData", "data", "code",
      "com.datalogic.decode.intent.extra.BARCODE_DATA", "DecodeResult",
      "scan_result", "scanCode", "barcode_value", "result"
  };

  /** Keys that hold metadata (symbology, timestamps, status) rather than barcode data. */
  private static final String[] META_HINTS = {
      "format", "type", "label", "status", "time", "date", "source", "version",
      "length", "aim", "symbology", "charset", "notification", "action", "id",
      "name", "count", "mode", "result_code"
  };

  private final Activity activity;
  private final WebView webView;
  private final List<String> actions = new ArrayList<>(Arrays.asList(SCAN_ACTIONS));
  private BroadcastReceiver receiver;
  private boolean registered = false;
  private ToneGenerator tone;

  EmpPdaBridge(Activity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
    registerReceiver();
  }

  // ---------------------------------------------------------------- broadcast

  private void registerReceiver() {
    unregister();
    IntentFilter filter = new IntentFilter();
    for (String a : actions) filter.addAction(a);
    filter.addCategory(Intent.CATEGORY_DEFAULT);
    receiver = new BroadcastReceiver() {
      @Override public void onReceive(Context context, Intent intent) {
        String data = extractBarcode(intent);
        if (data != null) dispatch("barcode", data, intent.getAction() == null ? "" : intent.getAction());
      }
    };
    try {
      if (Build.VERSION.SDK_INT >= 33) {
        activity.registerReceiver(receiver, filter, Context.RECEIVER_EXPORTED);
      } else {
        activity.registerReceiver(receiver, filter);
      }
      registered = true;
    } catch (Exception ignored) {
      registered = false;
    }
  }

  void unregister() {
    if (registered && receiver != null) {
      try { activity.unregisterReceiver(receiver); } catch (Exception ignored) {}
    }
    registered = false;
    receiver = null;
  }

  private static String extractBarcode(Intent intent) {
    Bundle b = intent.getExtras();
    if (b == null) return null;
    for (String key : SCAN_KEYS) {
      String s = stringValue(b, key);
      if (looksLikeBarcode(s)) return s;
    }
    for (String key : b.keySet()) {
      if (looksLikeMetaKey(key)) continue;
      String s = stringValue(b, key);
      if (looksLikeBarcode(s)) return s;
    }
    return null;
  }

  private static String stringValue(Bundle b, String key) {
    Object v;
    try { v = b.get(key); } catch (Exception ignored) { return null; }
    if (v instanceof String) return ((String) v).trim();
    if (v instanceof byte[]) return new String((byte[]) v).trim();
    if (v instanceof CharSequence) return v.toString().trim();
    return null;
  }

  private static boolean looksLikeBarcode(String s) {
    if (s == null || s.length() < 1 || s.length() > 512) return false;
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      if (c < 0x20 && c != '\t') return false;
    }
    return true;
  }

  private static boolean looksLikeMetaKey(String key) {
    String k = key.toLowerCase(Locale.ROOT);
    for (String hint : META_HINTS) if (k.contains(hint)) return true;
    return false;
  }

  // ---------------------------------------------------------------- keys

  /** Report every physical key to the web layer for learning/mapping; never consume it. */
  void onKey(KeyEvent event) {
    if (event == null || event.getAction() != KeyEvent.ACTION_DOWN) return;
    try {
      JSONObject j = new JSONObject();
      j.put("keyCode", event.getKeyCode());
      j.put("label", KeyEvent.keyCodeToString(event.getKeyCode()));
      j.put("repeat", event.getRepeatCount());
      j.put("likelyScan", isLikelyScanKey(event.getKeyCode()));
      dispatch("key", j.toString(), "keyevent");
    } catch (Exception ignored) {}
  }

  /** Heuristic only - the operator can learn any key code in PDA settings. */
  private static boolean isLikelyScanKey(int k) {
    return (k >= 131 && k <= 142) || (k >= 280 && k <= 303) || k == 220 || k == 221 || k == 24 || k == 25;
  }

  // ---------------------------------------------------------------- JS dispatch

  private void dispatch(final String type, final String data, final String source) {
    activity.runOnUiThread(new Runnable() {
      @Override public void run() {
        try {
          String script = "window.EMP_PDA_DISPATCH&&window.EMP_PDA_DISPATCH(" +
              JSONObject.quote(type) + "," + JSONObject.quote(data) + "," + JSONObject.quote(source) + ")";
          webView.evaluateJavascript(script, null);
        } catch (Exception ignored) {}
      }
    });
  }

  // ---------------------------------------------------------------- JS API

  @JavascriptInterface
  public String getDeviceInfo() {
    JSONObject j = new JSONObject();
    try {
      j.put("brand", Build.BRAND);
      j.put("model", Build.MODEL);
      j.put("manufacturer", Build.MANUFACTURER);
      j.put("device", Build.DEVICE);
      j.put("android", Build.VERSION.RELEASE);
      j.put("sdk", Build.VERSION.SDK_INT);
      j.put("battery", batteryPercent());
      j.put("bridge", "EMPPda/1");
      j.put("receiver", registered);
      // String.join() requires API 26; keep a manual join for minSdk 22 devices.
      StringBuilder sb = new StringBuilder();
      for (String a : actions) {
        if (sb.length() > 0) sb.append(',');
        sb.append(a);
      }
      j.put("actions", sb.toString());
    } catch (Exception ignored) {}
    return j.toString();
  }

  @JavascriptInterface
  public void setScanActions(String csv) {
    if (csv == null) return;
    List<String> extra = new ArrayList<>();
    for (String s : csv.split(",")) {
      String a = s.trim();
      if (!a.isEmpty() && !actions.contains(a)) extra.add(a);
    }
    if (extra.isEmpty()) return;
    actions.addAll(extra);
    registerReceiver();
  }

  /** Trigger a scan without pressing a hardware key (DataWedge + common vendor intents). */
  @JavascriptInterface
  public void softScan(final boolean start) {
    activity.runOnUiThread(new Runnable() {
      @Override public void run() {
        try {
          Intent dw = new Intent("com.symbol.datawedge.api.ACTION");
          dw.putExtra("com.symbol.datawedge.api.SOFTSCANTRIGGER", start ? "START_SCANNING" : "STOP_SCANNING");
          activity.sendBroadcast(dw);
          Intent honeywell = new Intent("com.honeywell.decode.intent.action.SCAN");
          honeywell.putExtra("com.honeywell.decode.intent.extra.TRIGGER", start);
          activity.sendBroadcast(honeywell);
          Intent generic = new Intent(start ? "com.emp.app.SCAN_START" : "com.emp.app.SCAN_STOP");
          activity.sendBroadcast(generic);
        } catch (Exception ignored) {}
      }
    });
  }

  @JavascriptInterface
  public void beep(String kind) {
    try {
      if (tone == null) tone = new ToneGenerator(AudioManager.STREAM_NOTIFICATION, 85);
      int t = "error".equals(kind) ? ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD : ToneGenerator.TONE_PROP_BEEP;
      tone.startTone(t, "error".equals(kind) ? 260 : 90);
    } catch (Exception ignored) {}
  }

  @JavascriptInterface
  public void vibrate(int ms) {
    try {
      Vibrator v = (Vibrator) activity.getSystemService(Context.VIBRATOR_SERVICE);
      if (v != null && v.hasVibrator()) v.vibrate(Math.max(20, Math.min(ms, 800)));
    } catch (Exception ignored) {}
  }

  @JavascriptInterface
  public void setKeepAwake(final boolean on) {
    activity.runOnUiThread(new Runnable() {
      @Override public void run() {
        if (on) activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      }
    });
  }

  private int batteryPercent() {
    try {
      BatteryManager bm = (BatteryManager) activity.getSystemService(Context.BATTERY_SERVICE);
      if (bm != null) return bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
    } catch (Exception ignored) {}
    return -1;
  }
}
