package com.emp.app;

import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Enumeration;
import java.util.List;

public class MainActivity extends BridgeActivity {
  private EmpPdaBridge pdaBridge;

  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    if (this.bridge != null && this.bridge.getWebView() != null) {
      WebView webView = this.bridge.getWebView();
      webView.addJavascriptInterface(new EMPLanBridge(), "EMPLan");
      pdaBridge = new EmpPdaBridge(this, webView);
      webView.addJavascriptInterface(pdaBridge, "EMPPda");
    }
  }

  /** Physical keys (scan trigger, PTT, F-keys, volume, nav) are reported to the
   *  web layer for learning/mapping, but never consumed here so text inputs and
   *  the system back key keep working on every vendor device. */
  @Override
  public boolean dispatchKeyEvent(KeyEvent event) {
    if (pdaBridge != null) pdaBridge.onKey(event);
    return super.dispatchKeyEvent(event);
  }

  @Override
  protected void onDestroy() {
    if (pdaBridge != null) pdaBridge.unregister();
    super.onDestroy();
  }

  public static class EMPLanBridge {
    @JavascriptInterface
    public String getWifiPrefix() {
      try {
        Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
        while (ifaces.hasMoreElements()) {
          NetworkInterface nif = ifaces.nextElement();
          if (nif.isLoopback() || !nif.isUp()) continue;
          for (InterfaceAddress ia : nif.getInterfaceAddresses()) {
            InetAddress addr = ia.getAddress();
            if (addr instanceof Inet4Address && !addr.isLoopbackAddress()) {
              String ip = addr.getHostAddress();
              if (ip != null) {
                int dot = ip.lastIndexOf('.');
                if (dot > 0) return ip.substring(0, dot + 1);
              }
            }
          }
        }
      } catch (Exception ignored) {}
      return "";
    }

    @JavascriptInterface
    public String discoverServer(int timeoutMs) {
      DatagramSocket sock = null;
      try {
        sock = new DatagramSocket();
        sock.setBroadcast(true);
        sock.setSoTimeout(Math.max(400, Math.min(timeoutMs, 4000)));
        byte[] req = "EMP_DISCOVER_V1".getBytes(StandardCharsets.UTF_8);

        List<InetAddress> targets = new ArrayList<>();
        targets.add(InetAddress.getByName("255.255.255.255"));
        Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
        while (ifaces.hasMoreElements()) {
          NetworkInterface nif = ifaces.nextElement();
          if (nif.isLoopback() || !nif.isUp()) continue;
          for (InterfaceAddress ia : nif.getInterfaceAddresses()) {
            if (ia.getBroadcast() != null) targets.add(ia.getBroadcast());
          }
        }
        for (InetAddress t : targets) {
          try {
            sock.send(new DatagramPacket(req, req.length, t, 41234));
          } catch (Exception ignored) {}
        }

        byte[] buf = new byte[2048];
        DatagramPacket resp = new DatagramPacket(buf, buf.length);
        long deadline = System.currentTimeMillis() + Math.max(400, Math.min(timeoutMs, 4000));
        while (System.currentTimeMillis() < deadline) {
          try {
            sock.receive(resp);
            String msg = new String(resp.getData(), 0, resp.getLength(), StandardCharsets.UTF_8).trim();
            JSONObject json = new JSONObject(msg);
            if ("EMP_HOST_V1".equals(json.optString("magic"))) {
              int port = json.optInt("port", 8080);
              String ip = resp.getAddress() != null ? resp.getAddress().getHostAddress() : "";
              if (ip != null && !ip.isEmpty()) {
                JSONObject out = new JSONObject();
                out.put("url", "http://" + ip + ":" + port);
                out.put("hostname", json.optString("hostname", ip));
                return out.toString();
              }
            }
          } catch (Exception e) {
            break;
          }
        }
      } catch (Exception ignored) {
      } finally {
        if (sock != null) try { sock.close(); } catch (Exception ignored) {}
      }
      return "";
    }
  }
}
