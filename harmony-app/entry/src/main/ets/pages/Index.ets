import { webview } from '@kit.ArkWeb';

// EMP HarmonyOS NEXT shell: loads the LAN "connect to server" page from the
// HAP rawfile bundle, then navigates into the shared server web app with
// ?app=mobile so the phone/tablet layout is used. All business data stays on
// the company's own server, exactly like the Android/iOS clients.
@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  @State private showSwitch: boolean = false;

  build() {
    Stack({ alignContent: Alignment.TopEnd }) {
      Web({ src: $rawfile('connect.html'), controller: this.controller })
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(true)
        .imageAccess(true)
        .onlineImageAccess(true)
        .zoomAccess(false)
        .width('100%')
        .height('100%')
        .backgroundColor(Color.White)
        .onPageEnd((event) => {
          if (event && event.url && event.url.indexOf('app=mobile') >= 0) {
            this.showSwitch = true;
          }
        })

      if (this.showSwitch) {
        Button('切换服务端')
          .fontSize(12)
          .fontColor(Color.White)
          .backgroundColor('#990071E3')
          .height(32)
          .padding({ left: 14, right: 14 })
          .margin({ top: 12, right: 12 })
          .onClick(() => {
            this.showSwitch = false;
            this.controller.loadUrl('resource://rawfile/connect.html?reset=1');
          })
      }
    }
    .width('100%')
    .height('100%')
  }
}
