declare const __EMP_CN_GEO_JSON__: Record<string, unknown>;

/** Dynamically shaped persisted record (user-defined Chinese column names). */
type Row = { [key: string]: any };
/** Explicit compatibility alias for legacy dynamic values at untyped boundaries.
 *  Structural boundaries (State, AppEl, bridges, accounts) use named interfaces. */
type Dyn = any;
interface AppEl extends HTMLElement {
  value: any; textContent: any;
  play(): void; readyState: number; checked: boolean; disabled: boolean; readOnly: boolean;
  selectedIndex: number; files: FileList | null; src: string; href: string;
  scrollTop: number; scrollHeight: number; scrollLeft: number; scrollWidth: number;
  clientHeight: number; clientWidth: number; offsetHeight: number; offsetWidth: number;
  parentElement: AppEl | null; firstElementChild: AppEl | null; lastElementChild: AppEl | null;
  nextElementSibling: AppEl | null; previousElementSibling: AppEl | null;
  children: HTMLCollectionOf<AppEl>;
  indeterminate: boolean; srcObject: MediaProvider | null; placeholder: string;
  focus(): void; blur(): void; click(): void; select(): void;
  closest(selector: string): AppEl | null;
  querySelector(selector: string): AppEl | null;
  querySelectorAll(selector: string): NodeListOf<AppEl>;
  contains(node: Node | null): boolean;
}
interface DesktopBridge {
  platform: string; execPath: string; mode: string; hostUrl: string;
  getConfig(): Promise<Row>; saveConfig(cfg: Row): Promise<Row>;
  openModeDialog(): Promise<Row>; discoverHosts(): Promise<Row[]>;
  localBindHost(): Promise<Row>; setShareLan(enabled: boolean): Promise<Row>;
  copyText(text: string): Promise<Row>; getAiKey(): Promise<string>;
  saveAiKey(key: string): Promise<Row>; aiQuickTools(): Promise<Row>;
  aiQuickSetup(opts: Row): Promise<Row>;
  pickDataDir(path: string): Promise<Row>; openLocalPath(path: string): Promise<Row>;
  getUpdateConfig(): Promise<Row>;
  onServerStatus(cb: (st: Row) => void): () => void;
  setLanguage(lang: string): Promise<string>;
  setTitleBarTheme(dark: boolean): Promise<boolean>;
  winControl(action: string): Promise<Row>;
  getWinState(): Promise<Row>; onWinState(cb: (st: Row) => void): () => void;
}
interface HostBridge {
  getStatus(): Promise<Row>; refreshCode(): Promise<Row>;
  resetAdminPassword(password: string): Promise<Row>;
  toggleAutostart(enabled: boolean): Promise<Row>;
  openData(): Promise<Row>; copyText(text: string): Promise<Row>;
}
interface Window {
  BarcodeDetector?: new (opts: unknown) => { detect(v: unknown): Promise<Array<{ rawValue?: string }>> };
  Capacitor?: unknown;
  EMP_DESKTOP?: DesktopBridge;
  EMP_HOST?: HostBridge;
  ZXingBrowser?: { BrowserMultiFormatReader: new () => { decodeFromVideoDevice(deviceId: string | null, el: Element, cb: (result: unknown, err: unknown, controls: unknown) => void): Promise<unknown>; reset(): void } };
}
interface EventTarget {
  closest(selector: string): AppEl | null; tagName: string; click(): void;
  value: any; checked: boolean; disabled: boolean; files: FileList | null;
  getAttribute(name: string): string | null; hasAttribute(name: string): boolean;
  id: string; path: any; canceled: boolean; ok: any; error: any;
  token: any; user: any; lanUrl: any; restart: any; name: any;
  _skuRows: any; _t: any; type: any;
}
interface Element { hidden: boolean; style: CSSStyleDeclaration; click(): void; }
interface PdaBridgeApi {
  getDeviceInfo(): string;
  setScanActions(csv: string): void;
  softScan(start: boolean): void;
  beep(kind: string): void;
  vibrate(ms: number): void;
  setKeepAwake(on: boolean): void;
}
interface Window { EMPLan?: unknown; EMPPda?: PdaBridgeApi; EMP_PDA_DISPATCH?: (type?: string, data?: string, source?: string) => void; }
interface AppEl { type: string; alt: string; open: boolean; }

interface ParentNode { classList: DOMTokenList; }
interface Navigator { bluetooth?: { requestDevice(opts: unknown): Promise<{ name?: string; gatt?: { connect(): Promise<{ getPrimaryServices(): Promise<Array<{ getCharacteristics(): Promise<unknown[]> }>> }> }; addEventListener(t: string, cb: () => void): void }> }; standalone?: boolean; }
interface AccountRecord { account: string; name: string; no: string; phone: string; password: string; avatar?: string; role: any; [key: string]: any; }
interface State {
  pageId: string; all: Row[]; filtered: Row[]; meta: Row; audit: Row[];
  orders: Row[]; orderItems: Row[]; importRows: Row[]; formSkuRows: Row[];
  lbItems: Row[]; scanLogs: Row[]; formSpuOrigKeys: string[]; formTagIds: string[];
  pendingDeleteCodes: string[]; selected: Set<string>; expandedSpus: Set<string>;
  page: number; pageSize: number; lbIndex: number; formSkuUploadIdx: number;
  accountEditorIndex: number; billPayDue: number;
  loading: boolean; submitting: boolean;
  [key: string]: any;
}


(function(){
  "use strict";

  var BRAND_ASSETS = {
    mark: "{{LOGO_MARK_DATA_URI}}",
    full: "{{LOGO_FULL_DATA_URI}}",
    fullDark: "{{LOGO_FULL_DARK_DATA_URI}}"
  };

  var TABLE_META = {
    databaseId: "emp",
    title: "产品管理数据库",
    required: ["产品货号", "产品中文名称", "SKU号", "产品规格", "产品成本价", "成本货币", "成本单位"],
    currencyOptions: ["RMB", "USD", "EUR", "GBP", "JPY"]
  };
  var BUSINESS_FIELDS = ["产品货号","产品主图","产品中文名称","SKU号","产品规格","产品SKU图","产品成本价","成本货币","成本单位","负责人","备注","小包装","装箱规格"];
  var EXPORT_FIELDS = BUSINESS_FIELDS.concat(["录入账号","更新时间"]);
  var REQUIRED_FIELDS = ["产品货号","产品中文名称","产品规格","成本货币","成本单位"];
  function recordKeyOf(r?: Dyn){
    var code = String((r && r["产品货号"]) || "").trim();
    var sku = String((r && r["SKU号"]) || "").trim();
    return sku ? (code + "::" + sku) : code;
  }
  function noteLinkHtml(note?: Dyn){
    var s = String(note || "").trim();
    if(!s) return "";
    var m = /(https?:\/\/[^\s<>"']+)/i.exec(s);
    if(!m) return "";
    var label = /1688\.com/i.test(m[1]) ? "1688 链接 ↗" : "采购链接 ↗";
    return '<a class="ext-link-pill" href="'+esc(m[1])+'" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">'+label+'</a>';
  }
  var TAG_COLORS = ["#0071E3","#34C759","#FF9500","#FF3B30","#AF52DE","#5856D6","#00C7BE","#8E8E93"];

  var SERVER_MODE = false;
  var AUTH_TOKEN_KEY = "emp_auth_token_" + TABLE_META.databaseId;
  var REMEMBER_KEY = "emp_remember_" + TABLE_META.databaseId;
  var LAST_ACCT_KEY = "emp_last_acct_" + TABLE_META.databaseId;
  var ACCOUNTS_KEY = "emp_employees_" + TABLE_META.databaseId;
  var SESSION_KEY = "emp_session_" + TABLE_META.databaseId;
  var STORAGE_KEY = "emp_products_" + TABLE_META.databaseId;
  var META_KEY = "emp_meta_" + TABLE_META.databaseId;
  var AUDIT_KEY = "emp_audit_" + TABLE_META.databaseId;
  var ORDERS_KEY = "emp_orders_" + TABLE_META.databaseId;
  var DRAFT_KEY_PREFIX = "emp_form_draft_" + TABLE_META.databaseId + "_";
  var DEFAULT_COMPANY: Record<string, Dyn> = {
    name: "示例企业有限公司",
    enName: "Example Enterprise Co., Ltd.",
    address: "",
    contact: "",
    phone: "",
    email: "",
    warehouseText: "",
    warehouseContact: "",
    logos: []
  };
  var LOGO_SLOTS = [
    { id:"auto", label:"自动匹配" },
    { id:"mark", label:"方形图标 (侧栏/标签页)" },
    { id:"full_light", label:"浅色横版主标" },
    { id:"full_dark", label:"深色模式反白标" },
    { id:"print", label:"单据打印抬头" },
    { id:"hero", label:"登录与开屏大图" }
  ];
  function getCompanyProfile(){
    var raw = (typeof state !== "undefined" && state && state.meta && state.meta.company && typeof state.meta.company === "object") ? state.meta.company : {};
    var co = Object.assign({}, DEFAULT_COMPANY, raw);
    co.logos = Array.isArray(co.logos) ? co.logos.slice(0, 5) : [];
    return co;
  }
  function resolveAssetUrl(u?: Dyn){
    var s = String(u || "").trim();
    if(!s) return "";
    if(/^(?:data:|blob:|https?:)/i.test(s)) return s;
    try{ return new URL(s, window.location.href).href; }catch(e){ return s; }
  }
  function matchBrandLogos(logos: Dyn, isDark?: Dyn){
    var list = Array.isArray(logos) ? logos.filter(function(l){ return l && l.url; }) : [];
    var usageMap: Record<string, Dyn> = {};
    list.forEach(function(l){ usageMap[l.id] = []; });
    if(!list.length){
      return {
        mark: BRAND_ASSETS.mark,
        full: isDark ? BRAND_ASSETS.fullDark : BRAND_ASSETS.full,
        lightFull: BRAND_ASSETS.full,
        darkFull: BRAND_ASSETS.fullDark,
        print: BRAND_ASSETS.full,
        hero: isDark ? BRAND_ASSETS.fullDark : BRAND_ASSETS.full,
        assignments: {},
        usageMap: usageMap
      };
    }
    var assignments: Record<string, Dyn> = { mark: null, full_light: null, full_dark: null, print: null, hero: null };
    ["mark", "full_light", "full_dark", "print", "hero"].forEach(function(slot){
      var pinned = list.find(function(l){ return l.slot === slot; });
      if(pinned) assignments[slot] = pinned;
    });
    function pickBest(scoreFn: Dyn): Dyn {
      var best = null, bestScore = -1e9;
      list.forEach(function(l){
        var sc = scoreFn(l);
        if(sc > bestScore){ bestScore = sc; best = l; }
      });
      return best;
    }
    if(!assignments.mark){
      assignments.mark = pickBest(function(l: Dyn){
        var a = Number(l.aspect) || 1;
        var lum = Number(l.luminance); if(!isFinite(lum)) lum = 0.35;
        var sq = (a >= 0.65 && a <= 1.45) ? (100 - Math.abs(1 - a) * 20) : (-Math.abs(Math.log(Math.max(0.1, a))) * 15);
        return sq + (lum < 0.80 ? 12 : -8);
      });
    }
    if(!assignments.full_light){
      assignments.full_light = pickBest(function(l: Dyn){
        var a = Number(l.aspect) || 1;
        var lum = Number(l.luminance); if(!isFinite(lum)) lum = 0.35;
        var wide = a >= 1.35 ? (60 + Math.min(a, 5) * 2) : (a * 20);
        var ink = lum < 0.78 ? 50 : -45;
        var diffBonus = (list.length > 1 && l !== assignments.mark) ? 6 : 0;
        return wide + ink + diffBonus;
      });
    }
    if(!assignments.full_dark){
      var brightCandidates = list.filter(function(l){ return Number(l.luminance) >= 0.70; });
      if(brightCandidates.length){
        assignments.full_dark = brightCandidates.reduce(function(acc, cur){
          var scCur = (Number(cur.aspect) >= 1.35 ? 40 : 0) + Number(cur.luminance) * 30 + (cur !== assignments.full_light ? 10 : 0);
          var scAcc = !acc ? -1 : ((Number(acc.aspect) >= 1.35 ? 40 : 0) + Number(acc.luminance) * 30 + (acc !== assignments.full_light ? 10 : 0));
          return scCur > scAcc ? cur : acc;
        }, null);
      }else{
        assignments.full_dark = assignments.full_light;
      }
    }
    if(!assignments.print){
      assignments.print = pickBest(function(l: Dyn){
        var a = Number(l.aspect) || 1;
        var lum = Number(l.luminance); if(!isFinite(lum)) lum = 0.35;
        var wide = a >= 1.35 ? 60 : (a * 20);
        var darkInk = lum < 0.75 ? 60 : -55;
        return wide + darkInk + (l === assignments.full_light ? 5 : 0);
      });
    }
    if(!assignments.hero){
      var unusedWide = list.find(function(l){
        var a = Number(l.aspect) || 1;
        var lum = Number(l.luminance); if(!isFinite(lum)) lum = 0.35;
        return a >= 1.35 && lum < 0.78 && l !== assignments.mark && l !== assignments.full_light && l !== assignments.full_dark;
      });
      assignments.hero = unusedWide || (isDark ? assignments.full_dark : assignments.full_light);
    }
    var slotTagNames: Record<string, Dyn> = {
      mark: "侧栏/标签图标",
      full_light: "浅色主标",
      full_dark: "深色模式",
      print: "单据抬头",
      hero: "登录/开屏"
    };
    Object.keys(slotTagNames).forEach(function(k){
      var item = assignments[k];
      if(item && usageMap[item.id]) usageMap[item.id].push(slotTagNames[k]);
    });
    var lightFull = (assignments.full_light && assignments.full_light.url) || BRAND_ASSETS.full;
    var darkFull = (assignments.full_dark && assignments.full_dark.url) || BRAND_ASSETS.fullDark;
    return {
      mark: (assignments.mark && assignments.mark.url) || BRAND_ASSETS.mark,
      full: isDark ? darkFull : lightFull,
      lightFull: lightFull,
      darkFull: darkFull,
      print: (assignments.print && assignments.print.url) || lightFull,
      hero: (assignments.hero && assignments.hero.url) || (isDark ? darkFull : lightFull),
      assignments: assignments,
      usageMap: usageMap
    };
  }
  function getBrandLogos(){
    var isDark = document.body ? document.body.classList.contains("theme-dark") : false;
    return matchBrandLogos(getCompanyProfile().logos, isDark);
  }
  function applyBrandLogos(opts?: Row): void {
    var co = getCompanyProfile();
    var logos = getBrandLogos();
    var altText = co.name || "EMP";
    var setImg = function(id: Dyn, src: Dyn){
      var el = $(id);
      if(!el) return;
      if(el.getAttribute("src") !== src) el.src = src;
      if(co.logos && co.logos.length) el.alt = altText;
    };
    setImg("loginLogoFull", logos.hero);
    setImg("bsLogoImg", logos.hero);
    setImg("topLogoMark", logos.mark);
    setImg("sideFootLogoMini", logos.mark);
    setImg("sideFootLogoFull", logos.full);
    setImg("deskPopLogoImg", logos.full);
    setImg("aboutLogoImg", logos.full);
    setImg("setAboutLogoImg", logos.full);
    if($("appFavicon")) $("appFavicon").href = logos.mark;
    if($("appAppleIcon")) $("appAppleIcon").href = logos.mark;
  }
  var SIDE_COLLAPSE_KEY = "emp_side_collapsed";

  function $(id?: string): AppEl { return document.getElementById(id) as unknown as AppEl; }
  function esc(v?: unknown): string {
    return String(v == null ? "" : v)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  function getToken(): string { try{ return sessionStorage.getItem(AUTH_TOKEN_KEY) || ""; }catch(e){ return ""; } }
  function setToken(t?: Dyn){ try{ if(t) sessionStorage.setItem(AUTH_TOKEN_KEY, t); else sessionStorage.removeItem(AUTH_TOKEN_KEY); }catch(e){} }

  function api(path: Dyn, opts?: Dyn){
    opts = opts || {};
    var headers: Record<string, Dyn> = {"Content-Type":"application/json"};
    var tok = getToken();
    if(tok) headers["Authorization"] = "Bearer " + tok;
    return fetch(path, {
      method: opts.method || "GET", headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined, cache:"no-store"
    }).then(function(res){
      return res.text().then(function(txt){
        var data: Row = {};
        try{ data = txt ? JSON.parse(txt) : {}; }catch(e){ throw new Error("服务器响应异常（HTTP " + res.status + "）"); }
        if(!res.ok) throw new Error(data.error || ("HTTP " + res.status));
        return data;
      });
    });
  }

  function svgThumb(kind?: Dyn){
    var shapes: Record<string, Dyn> = {
      fence: '<rect width="80" height="80" fill="#F5F5F7"/><path d="M12 56h56M18 24v32M30 24v32M42 24v32M54 24v32M64 24v32" stroke="#0071E3" stroke-width="2.6" stroke-linecap="round"/><path d="M18 34l12-10 12 10 12-10 10 10" fill="none" stroke="#1D1D1F" stroke-width="2.4"/>',
      wall: '<rect width="80" height="80" fill="#F5F5F7"/><rect x="18" y="22" width="44" height="40" rx="4" fill="#E5E5EA" stroke="#1D1D1F" stroke-width="2"/><rect x="27" y="34" width="26" height="28" rx="2" fill="#1D1D1F"/><path d="M34 62V47a6 6 0 0 1 12 0v15" fill="none" stroke="#0071E3" stroke-width="2.2"/>',
      lamp: '<rect width="80" height="80" fill="#F5F5F7"/><path d="M26 22h28l6 20H20z" fill="#0071E3" opacity=".18" stroke="#0071E3" stroke-width="2"/><path d="M40 42v20M30 64h20" stroke="#1D1D1F" stroke-width="2.6" stroke-linecap="round"/><circle cx="40" cy="46" r="3.5" fill="#FF9500"/>',
      door: '<rect width="80" height="80" fill="#FBF5EE"/><path d="M22 66V30L40 16l18 14v36Z" fill="#E6C9A8" stroke="#7A4E24" stroke-width="2.4"/><path d="M28 66V34l12-9 12 9v32" fill="none" stroke="#9C6B3B" stroke-width="1.6"/><circle cx="50" cy="48" r="2.6" fill="#7A4E24"/>',
      bath: '<rect width="80" height="80" fill="#EEF6FC"/><rect x="18" y="34" width="44" height="24" rx="8" fill="#B8DCFA" stroke="#0071E3" stroke-width="2.2"/><path d="M24 58v6M56 58v6M28 34v-8a4 4 0 0 1 8 0" fill="none" stroke="#0071E3" stroke-width="2.2" stroke-linecap="round"/>'
    };
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' + (shapes[kind] || shapes.fence) + '</svg>');
  }

  var ALL_PERMS = [
    { id:"prod:view", label:"浏览产品与看板" },
    { id:"prod:create", label:"录入/新增产品" },
    { id:"prod:edit", label:"编辑产品与图片" },
    { id:"prod:delete", label:"删除产品" },
    { id:"inv:in", label:"入库 / 扫码入库" },
    { id:"inv:out", label:"出库 / 扫码出库" },
    { id:"inv:adjust", label:"盘点与安全库存" },
    { id:"tax:manage", label:"分类/标签/供应商" },
    { id:"po:manage", label:"采购订货单" },
    { id:"bill:manage", label:"账期账单与结算" },
    { id:"barcode:print", label:"打印条码标签" },
    { id:"io:export", label:"导入与导出 CSV" },
    { id:"acct:manage", label:"开通/管理下级账号" },
    { id:"role:manage", label:"自定义角色与权限" }
  ];
  var DEFAULT_ROLES = [
    { id:"admin", name:"管理员（老板）", builtin:true, desc:"拥有系统全部权限，可开通分配所有员工账号与自定义岗位权限", permissions:["*"], manageableRoles:["*"] },
    { id:"manager", name:"主管（经理）", builtin:true, desc:"统筹业务与仓库，可开通分配下层员工账号（含业务员、仓管、收发货员）", permissions:["prod:view","prod:create","prod:edit","prod:delete","inv:in","inv:out","inv:adjust","tax:manage","po:manage","bill:manage","barcode:print","io:export","acct:manage"], manageableRoles:["sales","wh_manager","receiver","shipper"] },
    { id:"sales", name:"业务员", builtin:true, desc:"负责商品资料建档、编辑删除、分类供应商维护、下单与条码打印", permissions:["prod:view","prod:create","prod:edit","prod:delete","tax:manage","po:manage","barcode:print","io:export"], manageableRoles:[] },
    { id:"wh_manager", name:"仓管", builtin:true, desc:"负责仓库日常出入库盘点、录入基础数据，并可开通分配仓库工人账号", permissions:["prod:view","prod:create","inv:in","inv:out","inv:adjust","barcode:print","acct:manage"], manageableRoles:["receiver","shipper"] },
    { id:"receiver", name:"收货员", builtin:true, desc:"仓库工人：仅录入基础产品数据、扫码入库及打印条码", permissions:["prod:view","prod:create","inv:in","barcode:print"], manageableRoles:[] },
    { id:"shipper", name:"发货员", builtin:true, desc:"仓库工人：仅录入基础产品数据、扫码出库及打印条码", permissions:["prod:view","prod:create","inv:out","barcode:print"], manageableRoles:[] },
    { id:"viewer", name:"只读访客", builtin:true, desc:"仅可浏览数据，不可修改或导出", permissions:["prod:view"], manageableRoles:[] }
  ];
  var DEFAULT_PO_COLUMNS = [
    { key:"index", label:"序号", visible:true, width:6, align:"center" },
    { key:"code", label:"产品货号", visible:true, width:11, align:"center" },
    { key:"name", label:"产品名称", visible:true, width:17, align:"left" },
    { key:"image", label:"图片", visible:false, width:12, align:"center" },
    { key:"sku", label:"SKU号", visible:false, width:8, align:"center" },
    { key:"spec", label:"规格型号", visible:true, width:16, align:"left" },
    { key:"pack", label:"包装", visible:false, width:8, align:"center" },
    { key:"qty", label:"数量", visible:true, width:9, align:"right" },
    { key:"unit", label:"单位", visible:true, width:6, align:"center" },
    { key:"unitPrice", label:"单价", visible:true, width:11, align:"right" },
    { key:"subtotal", label:"金额", visible:true, width:12, align:"right" },
    { key:"note", label:"备注", visible:true, width:12, align:"left" }
  ];
  var PO_VAR_OPTIONS = [
    { label:"企业名称", token:"{{company.name}}" },
    { label:"企业英文名", token:"{{company.enName}}" },
    { label:"企业地址", token:"{{company.address}}" },
    { label:"企业联系人", token:"{{company.contact}}" },
    { label:"企业电话", token:"{{company.phone}}" },
    { label:"企业邮箱", token:"{{company.email}}" },
    { label:"收货仓库地址", token:"{{company.warehouseText}}" },
    { label:"仓库联系人", token:"{{company.warehouseContact}}" },
    { label:"订单号", token:"{{order.orderNo}}" },
    { label:"订货日期", token:"{{order.orderDate}}" },
    { label:"订货日期(中文)", token:"{{order.orderDateCn}}" },
    { label:"供应商名称", token:"{{order.supplierName}}" },
    { label:"供应商联系人", token:"{{order.supplierContact}}" },
    { label:"供应商电话", token:"{{order.supplierPhone}}" },
    { label:"付款方式", token:"{{order.payment}}" },
    { label:"发票类型", token:"{{order.invoice}}" },
    { label:"送货方式", token:"{{order.delivery}}" },
    { label:"包装要求", token:"{{order.packReq}}" },
    { label:"质量要求", token:"{{order.qualReq}}" },
    { label:"发货日期", token:"{{order.shipDate}}" },
    { label:"制单人", token:"{{order.maker}}" },
    { label:"审核人", token:"{{order.reviewer}}" },
    { label:"总件数", token:"{{order.totalQty}}" },
    { label:"合计金额", token:"{{order.totalAmount}}" },
    { label:"大写金额", token:"{{order.totalUpper}}" }
  ];
  function safePoHex(val: Dyn, fallback?: Dyn){
    var s = String(val || "").trim();
    if(s === "" && fallback === "") return "";
    return /^#[0-9A-Fa-f]{6}$/.test(s) ? s.toUpperCase() : fallback;
  }
  function clampPoNum(val: Dyn, min: Dyn, max: Dyn, def?: Dyn){
    var n = Number(val);
    if(!isFinite(n)) return def;
    return Math.min(max, Math.max(min, Math.round(n * 10) / 10));
  }
  function makeGridCells(rows: Dyn, cols: Dyn, presetCells?: Dyn){
    var out = [];
    for(var r = 0; r < rows; r++){
      var row = [];
      for(var c = 0; c < cols; c++){
        var src = (presetCells && presetCells[r] && presetCells[r][c]) ? presetCells[r][c] : {};
        row.push({
          text: String(src.text || ""),
          bold: !!src.bold,
          bg: safePoHex(src.bg, ""),
          color: safePoHex(src.color, "#111111"),
          align: (src.align === "center" || src.align === "right") ? src.align : "left",
          colSpan: Math.min(cols - c, Math.max(1, Math.round(Number(src.colSpan) || 1))),
          rowSpan: Math.min(rows - r, Math.max(1, Math.round(Number(src.rowSpan) || 1))),
          hidden: !!src.hidden
        });
      }
      out.push(row);
    }
    return out;
  }
  function pickCols(overrides?: Dyn){
    var map: Record<string, Dyn> = {};
    DEFAULT_PO_COLUMNS.forEach(function(c){ map[c.key] = Object.assign({}, c); });
    if(Array.isArray(overrides)){
      var ordered: Dyn = [];
      overrides.forEach(function(o){
        var base = map[o.key];
        if(base){ ordered.push(Object.assign({}, base, o)); delete map[o.key]; }
      });
      Object.keys(map).forEach(function(k){ ordered.push(Object.assign({}, map[k], { visible: false })); });
      return ordered;
    }
    return DEFAULT_PO_COLUMNS.map(function(c){ return Object.assign({}, c); });
  }
  var BUILTIN_PO_TEMPLATES = [
    {
      id: "tpl_classic_cn",
      name: "1. 经典商务采购订货单",
      desc: "通用 B2B 标准表格式，含买卖双方信息表、人民币大写与双方签章",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_logo", kind:"logo", x:36, y:28, w:170, h:52, fit:"left" },
        { id:"el_title", kind:"text", x:230, y:28, w:334, h:42, text:"采 购 订 货 单", fontSize:24, fontWeight:"bold", color:"#1E293B", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:2, letterSpacing:4 },
        { id:"el_meta", kind:"text", x:566, y:28, w:192, h:48, text:"单号：{{order.orderNo}}\n日期：{{order.orderDate}}", fontSize:11, fontWeight:"normal", color:"#334155", bgColor:"", borderColor:"", borderWidth:0, align:"right", valign:"middle", padding:2, letterSpacing:0 },
        { id:"el_hr1", kind:"hline", x:36, y:88, w:722, h:2, color:"#1E293B", thickness:2, lineStyle:"solid" },
        { id:"el_info_tbl", kind:"table", x:36, y:102, w:722, h:92, rows:3, cols:4, colWidths:[14,36,14,36], borderColor:"#CBD5E1", borderWidth:1, borderMode:"all", fontSize:11,
          cells: makeGridCells(3, 4, [
            [{text:"采购方",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{company.name}}"},{text:"供应商",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{order.supplierName}}"}],
            [{text:"联系/电话",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{company.contact}}  {{company.phone}}"},{text:"联系/电话",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{order.supplierContact}}  {{order.supplierPhone}}"}],
            [{text:"收货地址",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{company.warehouseText}}"},{text:"付款/发票",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{order.payment}} · {{order.invoice}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:36, y:208, w:722, h:390, headerBg:"#1E293B", headerColor:"#FFFFFF", borderColor:"#CBD5E1", fontSize:11, rowHeight:36, showTotalRow:true, totalLabel:"合计金额", showUpperTotal:true, minEmptyRows:0,
          columns: pickCols([
            {key:"index",visible:true,width:6},{key:"code",visible:true,width:12},{key:"name",visible:true,width:22},
            {key:"spec",visible:true,width:18},{key:"qty",visible:true,width:9},{key:"unit",visible:true,width:7},
            {key:"unitPrice",visible:true,width:12},{key:"subtotal",visible:true,width:14},{key:"note",visible:true,width:12}
          ])
        },
        { id:"el_terms", kind:"text", x:36, y:616, w:722, h:108, text:"订单备注与交货约定：\n1. 交货期限：{{order.shipDate}}　　送货方式：{{order.delivery}}\n2. 包装要求：{{order.packReq}}\n3. 质量要求：{{order.qualReq}}", fontSize:11, fontWeight:"normal", color:"#334155", bgColor:"#F8FAFC", borderColor:"#E2E8F0", borderWidth:1, align:"left", valign:"top", padding:10, letterSpacing:0 },
        { id:"el_sig", kind:"table", x:36, y:748, w:722, h:92, rows:2, cols:2, colWidths:[50,50], borderColor:"#CBD5E1", borderWidth:1, borderMode:"none", fontSize:11.5,
          cells: makeGridCells(2, 2, [
            [{text:"采购方（签章）：{{company.name}}",bold:true},{text:"供应商确认（签章）：{{order.supplierName}}",bold:true}],
            [{text:"制单：{{order.maker}}　　审核：{{order.reviewer}}　　日期：{{order.orderDate}}"},{text:"确认人：______________　　日期：____年__月__日"}]
          ])
        }
      ]
    },
    {
      id: "tpl_minimal_modern",
      name: "2. 极简现代无边框风",
      desc: "科技感留白排版，适合电子档发送 PDF 与轻量化团队协作",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_title", kind:"text", x:42, y:36, w:360, h:66, text:"PURCHASE ORDER\n采购订货单", fontSize:22, fontWeight:"bold", color:"#0F172A", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"middle", padding:0, letterSpacing:1 },
        { id:"el_logo", kind:"logo", x:560, y:38, w:192, h:54, fit:"right" },
        { id:"el_hr1", kind:"hline", x:42, y:116, w:710, h:1, color:"#E2E8F0", thickness:1, lineStyle:"solid" },
        { id:"el_from", kind:"text", x:42, y:132, w:228, h:98, text:"买方 / FROM\n{{company.name}}\n{{company.address}}\n{{company.contact}} · {{company.phone}}", fontSize:10.5, fontWeight:"normal", color:"#334155", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"top", padding:2, letterSpacing:0 },
        { id:"el_to", kind:"text", x:286, y:132, w:230, h:98, text:"供应商 / VENDOR\n{{order.supplierName}}\n联系人：{{order.supplierContact}}\n电话：{{order.supplierPhone}}", fontSize:10.5, fontWeight:"normal", color:"#334155", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"top", padding:2, letterSpacing:0 },
        { id:"el_meta", kind:"text", x:534, y:132, w:218, h:98, text:"单号 PO No.\n{{order.orderNo}}\n日期：{{order.orderDate}}\n结算：{{order.payment}}", fontSize:10.5, fontWeight:"normal", color:"#0F172A", bgColor:"", borderColor:"", borderWidth:0, align:"right", valign:"top", padding:2, letterSpacing:0 },
        { id:"el_items", kind:"items_table", x:42, y:248, w:710, h:390, headerBg:"#F1F5F9", headerColor:"#0F172A", borderColor:"#E2E8F0", fontSize:11, rowHeight:38, showTotalRow:true, totalLabel:"Total 合计", showUpperTotal:false, minEmptyRows:0,
          columns: pickCols([
            {key:"index",visible:true,width:6},{key:"code",visible:true,width:13},{key:"name",visible:true,width:24},
            {key:"spec",visible:true,width:18},{key:"qty",visible:true,width:9},{key:"unit",visible:true,width:6},
            {key:"unitPrice",visible:true,width:11},{key:"subtotal",visible:true,width:13}
          ])
        },
        { id:"el_note", kind:"text", x:42, y:656, w:460, h:96, text:"备注 / Notes\n• 交货地址：{{company.warehouseText}}\n• 包装与质检：{{order.packReq}} / {{order.qualReq}}\n• 期望发货：{{order.shipDate}}", fontSize:10.5, fontWeight:"normal", color:"#475569", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"top", padding:4, letterSpacing:0 },
        { id:"el_sum", kind:"text", x:522, y:656, w:230, h:82, text:"应付总额\n{{order.totalAmount}}\n{{order.totalUpper}}", fontSize:13, fontWeight:"bold", color:"#0071E3", bgColor:"#F8FAFC", borderColor:"#E2E8F0", borderWidth:1, align:"right", valign:"middle", padding:10, letterSpacing:0 },
        { id:"el_hr2", kind:"hline", x:42, y:780, w:710, h:1, color:"#E2E8F0", thickness:1, lineStyle:"solid" },
        { id:"el_sig", kind:"text", x:42, y:794, w:710, h:32, text:"制单人：{{order.maker}}　　　　审核人：{{order.reviewer}}　　　　供应商确认：____________________", fontSize:10.5, fontWeight:"normal", color:"#64748B", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"middle", padding:0, letterSpacing:0 }
      ]
    },
    {
      id: "tpl_bilingual_trade",
      name: "3. 外贸中英双语版 (Purchase Order)",
      desc: "进出口及跨国供应商采购标准格式，含 Buyer / Vendor / Ship To 与双语表头",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_logo", kind:"logo", x:36, y:26, w:160, h:50, fit:"left" },
        { id:"el_title", kind:"text", x:212, y:26, w:356, h:50, text:"PURCHASE ORDER\n采购订单", fontSize:18, fontWeight:"bold", color:"#0F4C81", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:2, letterSpacing:1 },
        { id:"el_potbl", kind:"table", x:576, y:26, w:182, h:54, rows:2, cols:2, colWidths:[42,58], borderColor:"#94A3B8", borderWidth:1, borderMode:"all", fontSize:10,
          cells: makeGridCells(2, 2, [
            [{text:"PO No.",bold:true,bg:"#EFF6FF"},{text:"{{order.orderNo}}"}],
            [{text:"Date",bold:true,bg:"#EFF6FF"},{text:"{{order.orderDate}}"}]
          ])
        },
        { id:"el_bv", kind:"table", x:36, y:92, w:722, h:124, rows:2, cols:2, colWidths:[50,50], borderColor:"#94A3B8", borderWidth:1, borderMode:"all", fontSize:10.5,
          cells: makeGridCells(2, 2, [
            [{text:"BUYER (买方)：{{company.name}} ({{company.enName}})\nAddress：{{company.address}}\nContact：{{company.contact}} / {{company.phone}} / {{company.email}}"},{text:"VENDOR (卖方)：{{order.supplierName}}\nContact：{{order.supplierContact}}\nTel / Contact：{{order.supplierPhone}}"}],
            [{text:"SHIP TO (收货地址)：{{company.warehouseText}}\nAttn：{{company.warehouseContact}}"},{text:"TERMS (贸易及付款条款)\nPayment：{{order.payment}}　Invoice：{{order.invoice}}\nDelivery：{{order.delivery}}　Lead Time：{{order.shipDate}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:36, y:230, w:722, h:360, headerBg:"#0F4C81", headerColor:"#FFFFFF", borderColor:"#94A3B8", fontSize:10.5, rowHeight:36, showTotalRow:true, totalLabel:"Grand Total 合计", showUpperTotal:false, minEmptyRows:0,
          columns: pickCols([
            {key:"index",label:"Item\n序号",visible:true,width:6},{key:"code",label:"Item No.\n货号",visible:true,width:12},
            {key:"name",label:"Description\n品名",visible:true,width:20},{key:"spec",label:"Specification\n规格",visible:true,width:18},
            {key:"qty",label:"Qty\n数量",visible:true,width:9},{key:"unit",label:"Unit\n单位",visible:true,width:6},
            {key:"unitPrice",label:"Unit Price\n单价",visible:true,width:12},{key:"subtotal",label:"Amount\n金额",visible:true,width:13},
            {key:"note",label:"Remarks\n备注",visible:true,width:10}
          ])
        },
        { id:"el_terms", kind:"text", x:36, y:608, w:722, h:124, text:"Terms & Conditions (条款与条件)：\n1. Quality Standard (质量标准)：{{order.qualReq}}\n2. Packing (包装要求)：{{order.packReq}}\n3. Inspection (验货说明)：Goods must comply with approved samples; defective items shall be replaced by Vendor.\n4. Please confirm this PO with signature & company stamp within 24 hours.", fontSize:10, fontWeight:"normal", color:"#334155", bgColor:"", borderColor:"#CBD5E1", borderWidth:1, align:"left", valign:"top", padding:8, letterSpacing:0 },
        { id:"el_sig", kind:"table", x:36, y:752, w:722, h:96, rows:2, cols:2, colWidths:[50,50], borderColor:"#94A3B8", borderWidth:1, borderMode:"all", fontSize:10.5,
          cells: makeGridCells(2, 2, [
            [{text:"Authorized Signature (买方授权签章)",bold:true,bg:"#F8FAFC",align:"center"},{text:"Accepted & Confirmed by Vendor (卖方确认盖章)",bold:true,bg:"#F8FAFC",align:"center"}],
            [{text:"By：{{order.maker}}　　Date：{{order.orderDate}}\n\nSignature / Stamp："},{text:"By：__________________　Date：__________\n\nSignature / Stamp："}]
          ])
        }
      ]
    },
    {
      id: "tpl_visual_catalog",
      name: "4. 带图选品采购单（视觉核图版）",
      desc: "展示商品缩略图与 SKU 规格，适合电商选品、微缩模型、礼品定制核对",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_banner", kind:"rect", x:36, y:24, w:722, h:68, borderColor:"#C7D2FE", borderWidth:1, borderStyle:"solid", fillColor:"#EEF2FF", radius:6 },
        { id:"el_logo", kind:"logo", x:48, y:34, w:160, h:48, fit:"left" },
        { id:"el_title", kind:"text", x:230, y:34, w:320, h:48, text:"产品采购明细单（图文核对版）", fontSize:18, fontWeight:"bold", color:"#312E81", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:2, letterSpacing:1 },
        { id:"el_meta", kind:"text", x:558, y:34, w:186, h:48, text:"单号：{{order.orderNo}}\n日期：{{order.orderDate}}", fontSize:10.5, fontWeight:"bold", color:"#4338CA", bgColor:"", borderColor:"", borderWidth:0, align:"right", valign:"middle", padding:2, letterSpacing:0 },
        { id:"el_info", kind:"table", x:36, y:104, w:722, h:68, rows:2, cols:4, colWidths:[13,37,13,37], borderColor:"#CBD5E1", borderWidth:1, borderMode:"all", fontSize:10.5,
          cells: makeGridCells(2, 4, [
            [{text:"供应商",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{order.supplierName}} ({{order.supplierContact}} {{order.supplierPhone}})"},{text:"采购方",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{company.name}} ({{company.contact}})"}],
            [{text:"送货地址",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{company.warehouseText}}"},{text:"包装/交期",bold:true,bg:"#F8FAFC",align:"center"},{text:"{{order.packReq}} · {{order.shipDate}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:36, y:184, w:722, h:480, headerBg:"#4F46E5", headerColor:"#FFFFFF", borderColor:"#CBD5E1", fontSize:10.5, rowHeight:86, showTotalRow:true, totalLabel:"合计金额", showUpperTotal:true, minEmptyRows:0,
          columns: pickCols([
            {key:"index",visible:true,width:5},{key:"image",visible:true,width:14},{key:"code",visible:true,width:10},
            {key:"name",visible:true,width:15},{key:"sku",visible:true,width:8},{key:"spec",visible:true,width:15},
            {key:"pack",visible:true,width:7},{key:"qty",visible:true,width:7},{key:"unit",visible:true,width:5},
            {key:"unitPrice",visible:true,width:8},{key:"subtotal",visible:true,width:10},{key:"note",visible:true,width:8}
          ])
        },
        { id:"el_note", kind:"text", x:36, y:680, w:722, h:72, text:"核图说明：请严格按照列表图片、SKU 编码及规格颜色备货；如有工艺/配件调整请提前确认。\n质量要求：{{order.qualReq}}　　结算方式：{{order.payment}}　　制单：{{order.maker}}　　审核：{{order.reviewer}}", fontSize:10.5, fontWeight:"normal", color:"#334155", bgColor:"#F8FAFC", borderColor:"#E2E8F0", borderWidth:1, align:"left", valign:"middle", padding:10, letterSpacing:0 }
      ]
    },
    {
      id: "tpl_warehouse_barcode",
      name: "5. 仓储条码收货单（扫码核收版）",
      desc: "右上角带订单条形码，默认隐藏采购单价保护商业机密，适合仓库收货验收入库",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_logo", kind:"logo", x:36, y:26, w:150, h:48, fit:"left" },
        { id:"el_title", kind:"text", x:196, y:28, w:340, h:44, text:"采购收货 / 入库核验单", fontSize:20, fontWeight:"bold", color:"#0F766E", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:2, letterSpacing:2 },
        { id:"el_bc", kind:"barcode", x:546, y:22, w:212, h:58, value:"{{order.orderNo}}", showText:true },
        { id:"el_hr", kind:"hline", x:36, y:88, w:722, h:2, color:"#0F766E", thickness:2, lineStyle:"solid" },
        { id:"el_info", kind:"table", x:36, y:100, w:722, h:72, rows:2, cols:4, colWidths:[14,36,14,36], borderColor:"#99F6E4", borderWidth:1, borderMode:"all", fontSize:11,
          cells: makeGridCells(2, 4, [
            [{text:"供货单位",bold:true,bg:"#F0FDFA",align:"center"},{text:"{{order.supplierName}} ({{order.supplierPhone}})"},{text:"订单编号",bold:true,bg:"#F0FDFA",align:"center"},{text:"{{order.orderNo}}"}],
            [{text:"收货仓库",bold:true,bg:"#F0FDFA",align:"center"},{text:"{{company.warehouseText}}"},{text:"送货方式",bold:true,bg:"#F0FDFA",align:"center"},{text:"{{order.delivery}} · 订货 {{order.orderDate}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:36, y:186, w:722, h:440, headerBg:"#0F766E", headerColor:"#FFFFFF", borderColor:"#CBD5E1", fontSize:11, rowHeight:38, showTotalRow:false, totalLabel:"合计", showUpperTotal:false, minEmptyRows:4,
          columns: pickCols([
            {key:"index",visible:true,width:6},{key:"code",visible:true,width:14},{key:"name",visible:true,width:24},
            {key:"sku",visible:true,width:10},{key:"spec",visible:true,width:18},{key:"pack",visible:true,width:10},
            {key:"qty",label:"应收数量",visible:true,width:10},{key:"unit",visible:true,width:6},{key:"note",label:"实收/差异备注",visible:true,width:16}
          ])
        },
        { id:"el_sig", kind:"table", x:36, y:648, w:722, h:76, rows:2, cols:3, colWidths:[33.3,33.3,33.4], borderColor:"#CBD5E1", borderWidth:1, borderMode:"all", fontSize:11,
          cells: makeGridCells(2, 3, [
            [{text:"仓管员验收",bold:true,bg:"#F0FDFA",align:"center"},{text:"质检员抽检",bold:true,bg:"#F0FDFA",align:"center"},{text:"送货人签字",bold:true,bg:"#F0FDFA",align:"center"}],
            [{text:"签字：___________  日期：_______"},{text:"签字：___________  结论：_______"},{text:"签字：___________  件数：_______"}]
          ])
        }
      ]
    },
    {
      id: "tpl_triplicate_receipt",
      name: "6. 传统三联单 / 针式打印紧凑风",
      desc: "经典高密度方格排版，含补齐空行与三联底注，适合门店、工厂、批发出库/订货打印",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "classic",
      elements: [
        { id:"el_title", kind:"text", x:34, y:26, w:726, h:36, text:"{{company.name}} 采购订货单", fontSize:20, fontWeight:"bold", color:"#111827", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:2, letterSpacing:3 },
        { id:"el_no", kind:"text", x:520, y:60, w:240, h:22, text:"No. {{order.orderNo}}　　日期：{{order.orderDate}}", fontSize:11, fontWeight:"bold", color:"#111827", bgColor:"", borderColor:"", borderWidth:0, align:"right", valign:"middle", padding:0, letterSpacing:0 },
        { id:"el_info", kind:"table", x:34, y:86, w:726, h:58, rows:2, cols:4, colWidths:[13,37,13,37], borderColor:"#111827", borderWidth:1, borderMode:"all", fontSize:10.5,
          cells: makeGridCells(2, 4, [
            [{text:"供货单位",bold:true,align:"center"},{text:"{{order.supplierName}}"},{text:"联系人/电话",bold:true,align:"center"},{text:"{{order.supplierContact}} {{order.supplierPhone}}"}],
            [{text:"收货地址",bold:true,align:"center"},{text:"{{company.warehouseText}}"},{text:"结算方式",bold:true,align:"center"},{text:"{{order.payment}} / {{order.invoice}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:34, y:152, w:726, h:450, headerBg:"#F3F4F6", headerColor:"#111827", borderColor:"#111827", fontSize:10.5, rowHeight:32, showTotalRow:true, totalLabel:"合计金额", showUpperTotal:true, minEmptyRows:8,
          columns: pickCols([
            {key:"index",visible:true,width:6},{key:"code",visible:true,width:12},{key:"name",visible:true,width:22},
            {key:"spec",visible:true,width:18},{key:"qty",visible:true,width:9},{key:"unit",visible:true,width:6},
            {key:"unitPrice",visible:true,width:11},{key:"subtotal",visible:true,width:13},{key:"note",visible:true,width:11}
          ])
        },
        { id:"el_note", kind:"text", x:34, y:614, w:726, h:56, text:"备注：包装要求：{{order.packReq}}；质量要求：{{order.qualReq}}；交货期：{{order.shipDate}}。", fontSize:10.5, fontWeight:"normal", color:"#111827", bgColor:"", borderColor:"#111827", borderWidth:1, align:"left", valign:"middle", padding:8, letterSpacing:0 },
        { id:"el_sig", kind:"table", x:34, y:680, w:726, h:44, rows:1, cols:4, colWidths:[25,25,25,25], borderColor:"#111827", borderWidth:1, borderMode:"none", fontSize:11,
          cells: makeGridCells(1, 4, [
            [{text:"制单：{{order.maker}}"},{text:"审核：{{order.reviewer}}"},{text:"仓库：_________"},{text:"供应商：_________"}]
          ])
        },
        { id:"el_foot", kind:"text", x:34, y:732, w:726, h:22, text:"第一联：存根（白）　　　第二联：财务（红）　　　第三联：仓库（蓝）", fontSize:10, fontWeight:"normal", color:"#4B5563", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:0, letterSpacing:1 }
      ]
    },
    {
      id: "tpl_contract_formal",
      name: "7. 正式采购订货合同风",
      desc: "甲乙双方签约规范格式，包含正式合约条款与公章签字区，适合大额或定制采购",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "classic",
      elements: [
        { id:"el_logo", kind:"logo", x:40, y:26, w:150, h:46, fit:"left" },
        { id:"el_title", kind:"text", x:200, y:26, w:394, h:44, text:"采 购 订 货 合 同", fontSize:23, fontWeight:"bold", color:"#1E3A8A", bgColor:"", borderColor:"", borderWidth:0, align:"center", valign:"middle", padding:2, letterSpacing:4 },
        { id:"el_no", kind:"text", x:560, y:72, w:194, h:22, text:"合同号：{{order.orderNo}}", fontSize:10.5, fontWeight:"bold", color:"#1E3A8A", bgColor:"", borderColor:"", borderWidth:0, align:"right", valign:"middle", padding:0, letterSpacing:0 },
        { id:"el_ab", kind:"table", x:40, y:98, w:714, h:108, rows:3, cols:4, colWidths:[14,36,14,36], borderColor:"#64748B", borderWidth:1, borderMode:"all", fontSize:10.5,
          cells: makeGridCells(3, 4, [
            [{text:"甲方（需方）",bold:true,bg:"#F1F5F9",align:"center"},{text:"{{company.name}}"},{text:"乙方（供方）",bold:true,bg:"#F1F5F9",align:"center"},{text:"{{order.supplierName}}"}],
            [{text:"联系/电话",bold:true,bg:"#F1F5F9",align:"center"},{text:"{{company.contact}}  {{company.phone}}"},{text:"联系/电话",bold:true,bg:"#F1F5F9",align:"center"},{text:"{{order.supplierContact}}  {{order.supplierPhone}}"}],
            [{text:"签约日期",bold:true,bg:"#F1F5F9",align:"center"},{text:"{{order.orderDateCn}}"},{text:"签约地点",bold:true,bg:"#F1F5F9",align:"center"},{text:"{{company.address}}"}]
          ])
        },
        { id:"el_intro", kind:"text", x:40, y:214, w:714, h:24, text:"一、订购货物名称、规格、数量及金额清单：", fontSize:11, fontWeight:"bold", color:"#111827", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"middle", padding:0, letterSpacing:0 },
        { id:"el_items", kind:"items_table", x:40, y:242, w:714, h:310, headerBg:"#1E3A8A", headerColor:"#FFFFFF", borderColor:"#64748B", fontSize:10.5, rowHeight:34, showTotalRow:true, totalLabel:"合同总金额", showUpperTotal:true, minEmptyRows:0,
          columns: pickCols([
            {key:"index",visible:true,width:6},{key:"code",visible:true,width:12},{key:"name",visible:true,width:22},
            {key:"spec",visible:true,width:18},{key:"qty",visible:true,width:9},{key:"unit",visible:true,width:6},
            {key:"unitPrice",visible:true,width:12},{key:"subtotal",visible:true,width:14},{key:"note",visible:true,width:11}
          ])
        },
        { id:"el_clauses", kind:"text", x:40, y:568, w:714, h:172, text:"二、交付、验收与结算条款：\n1. 交货时间与方式：{{order.shipDate}}（{{order.delivery}}），送货地址：{{company.warehouseText}}（收货人：{{company.warehouseContact}}）。\n2. 包装及质量标准：{{order.packReq}}；{{order.qualReq}}。\n3. 付款与票据：{{order.payment}}，发票要求：{{order.invoice}}。\n4. 违约与争议解决：若乙方逾期交货或货物质量不符合约定，甲方有权要求退换或扣减相应货款；本合同一式两份，双方签字盖章后生效。", fontSize:10.5, fontWeight:"normal", color:"#1F2937", bgColor:"", borderColor:"#CBD5E1", borderWidth:1, align:"left", valign:"top", padding:10, letterSpacing:0 },
        { id:"el_sig", kind:"table", x:40, y:756, w:714, h:112, rows:2, cols:2, colWidths:[50,50], borderColor:"#64748B", borderWidth:1, borderMode:"all", fontSize:11,
          cells: makeGridCells(2, 2, [
            [{text:"甲方（需方盖章）：{{company.name}}",bold:true,bg:"#F8FAFC"},{text:"乙方（供方盖章）：{{order.supplierName}}",bold:true,bg:"#F8FAFC"}],
            [{text:"委托代理人：{{order.maker}}　　审核：{{order.reviewer}}\n\n签署日期：{{order.orderDateCn}}"},{text:"委托代理人：__________________\n\n签署日期：____年____月____日"}]
          ])
        }
      ]
    },
    {
      id: "tpl_bilingual_photo",
      name: "8. 跨境外贸带图采购单 (Photo PO)",
      description: "双语外贸专用带图模板，含产品缩略图、SKU、贸易交期条款及双语签章栏，便于海外或跨境核对。",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_logo", kind:"logo", x:40, y:36, w:176, h:54, fit:"left" },
        { id:"el_title", kind:"text", x:400, y:36, w:354, h:34, text:"PURCHASE ORDER / 采购订货单", fontSize:20, fontWeight:"bold", color:"#0369A1", align:"right", valign:"middle" },
        { id:"el_sub", kind:"text", x:400, y:72, w:354, h:20, text:"PO No.: {{order.orderNo}}   |   Date: {{order.orderDate}}", fontSize:10, color:"#475569", align:"right", valign:"middle" },
        { id:"el_line1", kind:"hline", x:40, y:100, w:714, h:2, color:"#0369A1", thickness:2, lineStyle:"solid" },
        { id:"el_meta", kind:"table", x:40, y:114, w:714, h:108, rows:2, cols:2, colWidths:[50,50], borderColor:"#CBD5E1", borderWidth:1, borderMode:"all", fontSize:10,
          cells: makeGridCells(2, 2, [
            [{text:"BUYER / 采购方\n{{company.name}}\nTel: {{company.phone}}\nAdd: {{company.address}}"},{text:"VENDOR / 供应商\n{{order.supplierName}}\nAttn: {{order.supplierContact}}\nTel: {{order.supplierPhone}}"}],
            [{text:"SHIP TO / 收货信息\nWarehouse: {{company.warehouseName}}\nContact: {{company.contact}} ({{company.phone}})"},{text:"ORDER TERMS / 订单信息\nCurrency: CNY / USD   ETD: {{order.deliveryDate}}\nBuyer / 制单: {{order.maker}}   Approved: {{order.reviewer}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:40, y:236, w:714, h:486, headerBg:"#0369A1", headerColor:"#FFFFFF", borderColor:"#CBD5E1", fontSize:10, rowHeight:74, showTotalRow:true, totalLabel:"TOTAL / 合计", showUpperTotal:false, minEmptyRows:0,
          columns: pickCols([
            {key:"index",label:"No.",visible:true,width:5},
            {key:"image",label:"Photo / 图片",visible:true,width:14},
            {key:"code",label:"Item Code",visible:true,width:12},
            {key:"name",label:"Description / 品名",visible:true,width:18},
            {key:"spec",label:"Spec / 规格",visible:true,width:16},
            {key:"qty",label:"Qty",visible:true,width:9},
            {key:"unit",label:"Unit",visible:true,width:7},
            {key:"unitPrice",label:"Unit Price",visible:true,width:9},
            {key:"subtotal",label:"Amount",visible:true,width:10}
          ])
        },
        { id:"el_terms", kind:"text", x:40, y:738, w:714, h:72, text:"REMARKS & PACKING / 备注与包装要求：\n1. {{order.remark}}\n2. Please label carton marks clearly with PO No. ({{order.orderNo}}) and Item Code / 请在外箱标明采购单号与货号。", fontSize:10, color:"#334155", bgColor:"#F8FAFC", borderColor:"#CBD5E1", borderWidth:1, align:"left", valign:"top", padding:8 },
        { id:"el_sig", kind:"table", x:40, y:824, w:714, h:68, rows:1, cols:2, colWidths:[50,50], borderColor:"#CBD5E1", borderWidth:1, borderMode:"horizontal", fontSize:10,
          cells: makeGridCells(1, 2, [
            [{text:"Authorized by (Buyer / 买方签章):\n\n{{order.maker}}   /   Date: {{order.orderDate}}"},{text:"Confirmed by (Vendor / 卖方签章):\n\n______________________   /   Date: ________"}]
          ])
        }
      ]
    },
    {
      id: "tpl_factory_sample_photo",
      name: "9. 工厂打样 / 定制带图确认单",
      description: "适合工厂生产、打样核图及包装确认，标配高清产品图、条码单号、包装要求及质检签收栏。",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_logo", kind:"logo", x:40, y:34, w:168, h:50, fit:"left" },
        { id:"el_title", kind:"text", x:220, y:34, w:340, h:32, text:"生产采购 / 带图确认单", fontSize:20, fontWeight:"bold", color:"#065F46", align:"center", valign:"middle", letterSpacing:1 },
        { id:"el_sub", kind:"text", x:220, y:68, w:340, h:18, text:"{{company.name}} · 标准打样与生产核对单", fontSize:10, color:"#475569", align:"center", valign:"middle" },
        { id:"el_barcode", kind:"barcode", x:572, y:32, w:182, h:54, value:"{{order.orderNo}}", showText:true },
        { id:"el_line1", kind:"hline", x:40, y:96, w:714, h:2, color:"#047857", thickness:2, lineStyle:"solid" },
        { id:"el_meta", kind:"table", x:40, y:108, w:714, h:86, rows:3, cols:4, colWidths:[14,36,14,36], borderColor:"#A7F3D0", borderWidth:1, borderMode:"all", fontSize:10,
          cells: makeGridCells(3, 4, [
            [{text:"生产单号",bold:true,bg:"#ECFDF5"},{text:"{{order.orderNo}}"},{text:"下单日期",bold:true,bg:"#ECFDF5"},{text:"{{order.orderDate}}"}],
            [{text:"承制工厂",bold:true,bg:"#ECFDF5"},{text:"{{order.supplierName}}"},{text:"交货期限",bold:true,bg:"#ECFDF5"},{text:"{{order.deliveryDate}}"}],
            [{text:"工厂对接人",bold:true,bg:"#ECFDF5"},{text:"{{order.supplierContact}} ({{order.supplierPhone}})"},{text:"收货仓库",bold:true,bg:"#ECFDF5"},{text:"{{company.warehouseName}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:40, y:208, w:714, h:510, headerBg:"#047857", headerColor:"#FFFFFF", borderColor:"#CBD5E1", fontSize:10, rowHeight:84, showTotalRow:true, totalLabel:"合计", showUpperTotal:false, minEmptyRows:0,
          columns: pickCols([
            {key:"index",label:"序",visible:true,width:4},
            {key:"image",label:"实物参考图",visible:true,width:15},
            {key:"sku",label:"SKU",visible:true,width:12},
            {key:"name",label:"产品名称",visible:true,width:16},
            {key:"spec",label:"材质 / 规格",visible:true,width:14},
            {key:"pack",label:"包装方式",visible:true,width:9},
            {key:"qty",label:"数量",visible:true,width:7},
            {key:"unitPrice",label:"单价",visible:true,width:7},
            {key:"subtotal",label:"小计",visible:true,width:8},
            {key:"note",label:"工艺备注",visible:true,width:8}
          ])
        },
        { id:"el_qc", kind:"text", x:40, y:734, w:714, h:76, text:"工艺与质检要求：\n1. 大货外观、配色、材质与印刷需严格对照上表实物参考图及确认样执行。\n2. 出货前请核对包装方式与装箱数量；特殊说明：{{order.remark}}", fontSize:10, color:"#1E293B", bgColor:"#ECFDF5", borderColor:"#6EE7B7", borderWidth:1, align:"left", valign:"top", padding:8 },
        { id:"el_sig", kind:"table", x:40, y:824, w:714, h:58, rows:1, cols:3, colWidths:[33,33,34], borderColor:"#CBD5E1", borderWidth:1, borderMode:"all", fontSize:10,
          cells: makeGridCells(1, 3, [
            [{text:"采购制单：{{order.maker}}\n日期：{{order.orderDate}}"},{text:"质检复核：{{order.reviewer}}\n日期：______________"},{text:"工厂确认签章：\n日期：______________"}]
          ])
        }
      ]
    },
    {
      id: "tpl_retail_boutique_photo",
      name: "10. 现代极简带图订货清单（选品版）",
      description: "大尺寸高清图片预览，极简杂志风版式，适合品牌买手、展厅选品、批发客户对图下单。",
      builtin: true, pageWidth: 794, pageHeight: 1123, fontFamily: "sans",
      elements: [
        { id:"el_logo", kind:"logo", x:40, y:36, w:170, h:52, fit:"left" },
        { id:"el_title", kind:"text", x:420, y:36, w:334, h:34, text:"VISUAL PURCHASE ORDER", fontSize:20, fontWeight:"bold", color:"#18181B", align:"right", valign:"middle", letterSpacing:1 },
        { id:"el_sub", kind:"text", x:420, y:70, w:334, h:20, text:"带图选品订货单 · {{order.orderNo}}", fontSize:11, color:"#52525B", align:"right", valign:"middle" },
        { id:"el_line1", kind:"hline", x:40, y:100, w:714, h:2, color:"#18181B", thickness:2, lineStyle:"solid" },
        { id:"el_meta", kind:"table", x:40, y:114, w:714, h:74, rows:2, cols:3, colWidths:[34,34,32], borderColor:"#E4E4E7", borderWidth:1, borderMode:"horizontal", fontSize:10,
          cells: makeGridCells(2, 3, [
            [{text:"SUPPLIER / 供应商\n{{order.supplierName}}",bold:true},{text:"DELIVER TO / 收货仓\n{{company.warehouseName}}",bold:true},{text:"ORDER DATE / 日期\n{{order.orderDateCn}}",bold:true}],
            [{text:"联系人：{{order.supplierContact}}\n电话：{{order.supplierPhone}}"},{text:"采购方：{{company.name}}\n联系人：{{company.contact}}"},{text:"交货日期：{{order.deliveryDate}}\n制单 / 审核：{{order.maker}} / {{order.reviewer}}"}]
          ])
        },
        { id:"el_items", kind:"items_table", x:40, y:204, w:714, h:546, headerBg:"#18181B", headerColor:"#FFFFFF", borderColor:"#E4E4E7", fontSize:10, rowHeight:92, showTotalRow:true, totalLabel:"ORDER TOTAL / 订单合计", showUpperTotal:false, minEmptyRows:0,
          columns: pickCols([
            {key:"index",label:"#",visible:true,width:5},
            {key:"image",label:"产品大图",visible:true,width:16},
            {key:"code",label:"款号 / 货号",visible:true,width:13},
            {key:"name",label:"商品名称",visible:true,width:24},
            {key:"spec",label:"颜色 / 规格",visible:true,width:14},
            {key:"qty",label:"数量",visible:true,width:9},
            {key:"unitPrice",label:"单价",visible:true,width:9},
            {key:"subtotal",label:"金额",visible:true,width:10}
          ])
        },
        { id:"el_note", kind:"text", x:40, y:766, w:430, h:68, text:"订单备注：\n{{order.remark}}", fontSize:10, color:"#3F3F46", bgColor:"#FAFAFA", borderColor:"#E4E4E7", borderWidth:1, align:"left", valign:"top", padding:8 },
        { id:"el_total_box", kind:"text", x:486, y:766, w:268, h:68, text:"合计数量：{{order.totalQty}}\n应付总额：{{order.totalAmountFormatted}}\n大写金额：{{order.totalAmountUpper}}", fontSize:11, fontWeight:"bold", color:"#18181B", bgColor:"#F4F4F5", borderColor:"#18181B", borderWidth:1, align:"right", valign:"middle", padding:10 },
        { id:"el_line2", kind:"hline", x:40, y:854, w:714, h:1, color:"#E4E4E7", thickness:1, lineStyle:"solid" },
        { id:"el_footer", kind:"text", x:40, y:864, w:714, h:24, text:"{{company.name}}   |   Tel: {{company.phone}}   |   Add: {{company.address}}", fontSize:9, color:"#71717A", align:"center", valign:"middle" }
      ]
    }
  ];
  function normalizePoTemplateDoc(raw: Dyn, idx?: Dyn){
    var src = raw && typeof raw === "object" ? raw : {};
    var els = Array.isArray(src.elements) ? src.elements.map(function(e: Dyn, i: Dyn){
      if(!e || typeof e !== "object" || !e.kind) return null;
      var base = {
        id: String(e.id || ("el_" + i)).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || ("el_" + i),
        kind: String(e.kind),
        x: clampPoNum(e.x, 0, 780, 32),
        y: clampPoNum(e.y, 0, 1110, 32),
        w: clampPoNum(e.w, 8, 794, 160),
        h: clampPoNum(e.h, 2, 1100, 36)
      };
      if(base.kind === "text"){
        return Object.assign(base, {
          text: String(e.text || "").replace(/\r\n/g, "\n").slice(0, 2000),
          fontSize: clampPoNum(e.fontSize, 8, 48, 12),
          fontWeight: e.fontWeight === "bold" ? "bold" : "normal",
          color: safePoHex(e.color, "#111111"),
          bgColor: safePoHex(e.bgColor, ""),
          borderColor: safePoHex(e.borderColor, ""),
          borderWidth: clampPoNum(e.borderWidth, 0, 4, 0),
          align: (e.align === "center" || e.align === "right") ? e.align : "left",
          valign: (e.valign === "middle" || e.valign === "bottom") ? e.valign : "top",
          padding: clampPoNum(e.padding, 0, 24, 2),
          letterSpacing: clampPoNum(e.letterSpacing, 0, 20, 0)
        });
      }
      if(base.kind === "hline" || base.kind === "vline"){
        return Object.assign(base, {
          color: safePoHex(e.color, "#1F2937"),
          thickness: clampPoNum(e.thickness, 1, 8, 1),
          lineStyle: (e.lineStyle === "dashed" || e.lineStyle === "dotted" || e.lineStyle === "double") ? e.lineStyle : "solid"
        });
      }
      if(base.kind === "rect"){
        return Object.assign(base, {
          borderColor: safePoHex(e.borderColor, "#334155"),
          borderWidth: clampPoNum(e.borderWidth, 0, 6, 1),
          borderStyle: (e.borderStyle === "dashed" || e.borderStyle === "dotted") ? e.borderStyle : "solid",
          fillColor: safePoHex(e.fillColor, ""),
          radius: clampPoNum(e.radius, 0, 24, 0)
        });
      }
      if(base.kind === "logo"){
        return Object.assign(base, { fit: (e.fit === "center" || e.fit === "right") ? e.fit : "left" });
      }
      if(base.kind === "barcode"){
        return Object.assign(base, { value: String(e.value || "{{order.orderNo}}").slice(0, 120), showText: e.showText !== false });
      }
      if(base.kind === "table"){
        var rCnt = Math.min(15, Math.max(1, Math.round(Number(e.rows) || 3)));
        var cCnt = Math.min(10, Math.max(1, Math.round(Number(e.cols) || 4)));
        var cw = [];
        for(var ci = 0; ci < cCnt; ci++) cw.push(clampPoNum(Array.isArray(e.colWidths) ? e.colWidths[ci] : null, 5, 80, Math.round(1000 / cCnt) / 10));
        return Object.assign(base, {
          rows: rCnt, cols: cCnt, colWidths: cw,
          borderColor: safePoHex(e.borderColor, "#94A3B8"),
          borderWidth: clampPoNum(e.borderWidth, 1, 3, 1),
          borderMode: (e.borderMode === "outer" || e.borderMode === "horizontal" || e.borderMode === "none") ? e.borderMode : "all",
          fontSize: clampPoNum(e.fontSize, 8, 20, 11),
          cells: makeGridCells(rCnt, cCnt, e.cells)
        });
      }
      if(base.kind === "items_table"){
        return Object.assign(base, {
          headerBg: safePoHex(e.headerBg, "#1E293B"),
          headerColor: safePoHex(e.headerColor, "#FFFFFF"),
          borderColor: safePoHex(e.borderColor, "#CBD5E1"),
          fontSize: clampPoNum(e.fontSize, 8, 16, 11),
          rowHeight: clampPoNum(e.rowHeight, 26, 140, 36),
          showTotalRow: e.showTotalRow !== false,
          totalLabel: String(e.totalLabel != null ? e.totalLabel : "合计金额").trim().slice(0, 40) || "合计金额",
          showUpperTotal: e.showUpperTotal !== false,
          minEmptyRows: Math.min(15, Math.max(0, Math.round(Number(e.minEmptyRows) || 0))),
          columns: pickCols(e.columns)
        });
      }
      return null;
    }).filter(Boolean) : [];
    return {
      id: String(src.id || ("tpl_custom_" + (idx || 0))).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || ("tpl_custom_" + (idx || 0)),
      name: String(src.name || "自定义订货单模板").trim().slice(0, 60) || "自定义订货单模板",
      desc: String(src.desc || "").trim().slice(0, 140),
      builtin: !!src.builtin,
      pageWidth: 794,
      pageHeight: 1123,
      fontFamily: src.fontFamily === "classic" ? "classic" : "sans",
      elements: els
    };
  }
  function getAllPoTemplates(){
    var saved = (typeof state !== "undefined" && state && state.meta && Array.isArray(state.meta.poTemplates)) ? state.meta.poTemplates : [];
    var byId: Record<string, Dyn> = {};
    saved.forEach(function(t: Dyn){ if(t && t.id) byId[t.id] = normalizePoTemplateDoc(t); });
    var list = BUILTIN_PO_TEMPLATES.map(function(b){
      return byId[b.id] ? Object.assign({}, byId[b.id], { builtin: true }) : normalizePoTemplateDoc(b);
    });
    saved.forEach(function(t: Dyn){
      if(t && t.id && !BUILTIN_PO_TEMPLATES.some(function(b){ return b.id === t.id; })){
        list.push(normalizePoTemplateDoc(t));
      }
    });
    return list;
  }
  function getActivePoTemplate(){
    var all = getAllPoTemplates();
    var id = (typeof state !== "undefined" && state && state.meta && state.meta.activePoTemplateId) ? state.meta.activePoTemplateId : "tpl_classic_cn";
    return all.find(function(t){ return t.id === id; }) || all[0];
  }

  var DEFAULT_META: Record<string, Dyn> = {
    categories: [],
    tags: [],
    suppliers: [],
    shelves: [],
    productExt: {},
    savedViews: [],
    monthlyBills: {},
    activePoTemplateId: "tpl_classic_cn",
    poTemplates: [],
    roles: JSON.parse(JSON.stringify(DEFAULT_ROLES))
  };

  var PAGE_META: Record<string, Dyn> = {
    overview: { title:"概览看板", sub:"产品资产、库存预警与资料完整度一屏掌握" },
    catalog: { title:"产品目录", sub:"集中维护主数据、分类标签、库存与批量操作" },
    taxonomy: { title:"分类与标签", sub:"维护本机产品分类体系与彩色标签" },
    inventory: { title:"库存与预警", sub:"入库、出库、盘点与安全库存预警处理" },
    scan: { title:"扫码出入库", sub:"支持扫描枪、Android / iPhone 摄像头扫码核对入库、出库与盘点" },
    suppliers: { title:"供应商管理", sub:"维护工厂档案、联系信息、默认交期与付款条件" },
    orders: { title:"采购订货单", sub:"选择产品下单、标准企业模板导出 PDF 及到货自动入库" },
    bills: { title:"账期账单", sub:"支持按月、季度、半年、年度归集账期订货单，筛选未结月份并一键核销对账" },
    media: { title:"图片素材", sub:"可视化浏览产品图库，缺图支持一键本地补传" },
    quality: { title:"数据质量", sub:"自动巡检缺图、缺分类、缺负责人与库存异常" },
    audit: { title:"变更记录", sub:"追踪每一次产品修改、调价与库存出入流水" },
    io: { title:"导入与导出", sub:"CSV 批量导入校验、模板下载与已保存筛选视图" },
    accounts: { title:"账号与权限", sub:"管理管理员、员工与只读成员账号" },
    "mobile-me": { title:"我的", sub:"个人中心、局域网连接与系统设置" }
  };

  var state: Record<string, Dyn> = {
    pageId: "overview",
    all: [], filtered: [],
    meta: JSON.parse(JSON.stringify(DEFAULT_META)),
    audit: [],
    orders: [],
    catMode: "table", /* table | gallery */
    taxTab: "categories",
    invTab: "all", invQuery: "",
    supQuery: "",
    orderTab: "all", orderQuery: "",
    billMonth: "", billPeriod: "month", billScope: "valid", billCycleFilter: "all", billUnsettledOnly: false, billSelectedMonths: null, billDetailKey: "", billPayKey: "", billPayDue: 0, billPayIsMulti: false,
    supEditId: null,
    orderEditId: null, orderItems: [], previewOrderId: null, poSettleOrderId: null,
    labelKeys: [], bleDevice: null, bleChar: null,
    scanRecordKey: "", scanAction: "in", scanLogs: [], scanStream: null, scanTimer: null, zxingReader: null,
    mediaTab: "all",
    qualityRule: "",
    auditTab: "all", auditQuery: "",
    /* Overview */
    ovTrend: "updates",
    weather: null,
    /* Catalog filters */
    query: "", catId: "", tagId: "", shelfId: "", currency: "", owner: "",
    minPrice: "", maxPrice: "", minComp: "",
    chkLow: false, chkOut: false, chkMissingImg: false, chkNoOwner: false,
    sortField: "", sortDir: "asc",
    page: 1, pageSize: 20,
    selected: new Set(),
    expandedSpus: new Set(),
    loading: false, error: null, warning: null, sourceLabel: "本地离线模式",
    formMode: "add", formCode: null, formSpuOrigKeys: [], formSkuRows: [], formSkuUploadIdx: -1, formTagIds: [],
    detailCode: null, stockCode: null, stockAction: "in",
    batchEditMode: "", pendingDeleteCodes: [],
    taxEditMode: "cat", taxEditId: null, taxEditColor: TAG_COLORS[0],
    accountEditorKey: null, accountEditorIndex: -1, acctTab: "accounts", roleEditId: null,
    quickMediaTarget: null,
    currentUser: null, submitting: false, importRows: [],
    lbItems: [], lbIndex: 0
  };

  function currentAccount(){ return state.currentUser ? state.currentUser.account : "admin"; }
  function currentOpName(){ return state.currentUser ? (state.currentUser.name + " (" + state.currentUser.account + ")") : "系统"; }
  function normalizeRoleId(r?: Dyn){ return r === "staff" ? "sales" : (r || "sales"); }
  function getRolesList(){
    var raw = (state.meta && Array.isArray(state.meta.roles)) ? state.meta.roles : [];
    var byId: Record<string, Dyn> = {}; raw.forEach(function(r: Dyn){ if(r && r.id) byId[r.id] = r; });
    var out = DEFAULT_ROLES.map(function(d){
      var s = byId[d.id];
      if(!s) return JSON.parse(JSON.stringify(d));
      return {
        id:d.id, name:String(s.name||d.name), builtin:true, desc:String(s.desc||d.desc),
        permissions: d.id==="admin" ? ["*"] : (Array.isArray(s.permissions)?s.permissions:d.permissions.slice()),
        manageableRoles: d.id==="admin" ? ["*"] : (Array.isArray(s.manageableRoles)?s.manageableRoles:d.manageableRoles.slice())
      };
    });
    raw.forEach(function(r: Dyn){
      if(r && r.id && !DEFAULT_ROLES.some(function(d){ return d.id === r.id; })) out.push(r);
    });
    return out;
  }
  function getRoleObj(roleId?: Dyn){
    var rid = normalizeRoleId(roleId), roles = getRolesList();
    return roles.find(function(r){ return r.id === rid; }) || roles.find(function(r){ return r.id === "viewer"; }) || DEFAULT_ROLES[0];
  }
  function hasPerm(perm?: Dyn){
    if(!state.currentUser) return false;
    var r = getRoleObj(state.currentUser.role), ps = Array.isArray(r.permissions) ? r.permissions : [];
    return ps.indexOf("*") >= 0 || ps.indexOf(perm) >= 0;
  }
  function getManageableRoles(){
    if(!state.currentUser) return [];
    var roles = getRolesList(), actor = getRoleObj(state.currentUser.role);
    var list = Array.isArray(actor.manageableRoles) ? actor.manageableRoles : [];
    if(list.indexOf("*") >= 0) return roles.map(function(r){ return r.id; }).filter(function(id){ return id !== "admin"; });
    var set = new Set(list);
    if(actor.id === "manager") roles.forEach(function(r){ if(!r.builtin) set.add(r.id); });
    set.delete("admin");
    return Array.from(set);
  }
  function canManageTargetRole(targetRole?: Dyn){ return getManageableRoles().indexOf(normalizeRoleId(targetRole)) >= 0; }
  function isReadOnly(){ return !hasPerm("prod:create") && !hasPerm("prod:edit") && !hasPerm("inv:in") && !hasPerm("inv:out"); }
  function isAdmin(){ return hasPerm("role:manage"); }
  function roleLabel(r?: Dyn){ return getRoleObj(r).name; }
  function nowStamp(){
    var d = new Date(), p = function(x: Dyn){ return x < 10 ? "0" + x : "" + x; };
    return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function todayStr(){
    var d = new Date(), p = function(x: Dyn){ return x < 10 ? "0" + x : "" + x; };
    return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate());
  }

  /* 扩展数据辅助函数（优先按复合键 货号::SKU号 精确取值，防止同款多 SKU 串用库存） */
  function getExt(rOrKey?: Dyn){
    var key = (rOrKey && typeof rOrKey === "object") ? recordKeyOf(rOrKey) : String(rOrKey || "");
    var baseCode = key.indexOf("::") >= 0 ? key.split("::")[0] : key;
    var map = state.meta.productExt || {};
    var raw = map[key] || null;
    if(!raw && key !== baseCode && map[baseCode]){
      var sameBaseCnt = state.all.filter(function(x: Dyn){ return String(x["产品货号"] || "").trim() === baseCode; }).length;
      if(sameBaseCnt <= 1) raw = map[baseCode];
    }
    return {
      categoryId: raw && raw.categoryId ? String(raw.categoryId) : "",
      tagIds: raw && Array.isArray(raw.tagIds) ? raw.tagIds.slice() : [],
      supplierId: raw && raw.supplierId ? String(raw.supplierId) : "",
      shelfId: raw && raw.shelfId ? String(raw.shelfId) : "",
      stock: raw && isFinite(Number(raw.stock)) ? Math.max(0, Math.round(Number(raw.stock))) : 0,
      safetyStock: raw && isFinite(Number(raw.safetyStock)) ? Math.max(0, Math.round(Number(raw.safetyStock))) : 10
    };
  }
  function getCatById(id?: Dyn){ return (state.meta.categories || []).find(function(c: Dyn){ return c.id === id; }) || null; }
  function getShelfById(id?: Dyn){ return (state.meta.shelves || []).find(function(c: Dyn){ return c.id === id; }) || null; }
  /* 货架展示：编码为主，仓库/区域与名称作为辅助提示。x 可为产品记录、复合键或 ext 对象 */
  function shelfInfoOf(x?: Dyn){
    var sid = "";
    if(x && typeof x === "object" && ("shelfId" in x || "categoryId" in x || "stock" in x)) sid = String(x.shelfId || "");
    else sid = getExt(x).shelfId;
    var sh = getShelfById(sid);
    if(!sh) return { id:"", code:"", name:"", zone:"", label:"", title:"" };
    var code = String(sh.code || "").trim(), name = String(sh.name || "").trim(), zone = String(sh.zone || "").trim();
    return {
      id: String(sh.id || ""), code: code, name: name, zone: zone,
      label: code || name || "未命名货架",
      title: [code, name, zone].filter(Boolean).join(" · ")
    };
  }
  function shelfPillHtml(x?: Dyn){
    var sh = shelfInfoOf(x);
    return sh.code || sh.name
      ? '<span class="shelf-pill" title="'+esc(sh.title)+'">'+esc(sh.label)+'</span>'
      : '<span class="shelf-none" title="未分配货架">—</span>';
  }
  function getTagById(id?: Dyn){ return (state.meta.tags || []).find(function(t: Dyn){ return t.id === id; }) || null; }
  function getSupById(id?: Dyn){ return (state.meta.suppliers || []).find(function(s: Dyn){ return s.id === id; }) || null; }
  function toChineseRmb(amount?: Dyn){
    var n = Number(amount);
    if(!isFinite(n) || n <= 0) return "人民币零元整";
    var digits = "零壹贰叁肆伍陆柒捌玖";
    var radices = ["","拾","佰","仟"];
    var bigRadices = ["","万","亿","兆"];
    var decimals = ["角","分"];
    var totalCents = Math.round(n * 100);
    var intPart = Math.floor(totalCents / 100);
    var decPart = totalCents % 100;
    var out = "人民币";
    if(intPart > 0){
      var s = String(intPart), zeroCount = 0;
      for(var i = 0; i < s.length; i++){
        var d = Number(s[i]), p = s.length - i - 1;
        var q = Math.floor(p / 4), m = p % 4;
        if(d === 0){ zeroCount++; }
        else{
          if(zeroCount > 0) out += digits[0];
          zeroCount = 0;
          out += digits[d] + radices[m];
        }
        if(m === 0 && zeroCount < 4){ out += bigRadices[q]; zeroCount = 0; }
      }
      out += "元";
    }
    var jiao = Math.floor(decPart / 10), fen = decPart % 10;
    if(decPart === 0){ out += "整"; }
    else{
      if(jiao > 0) out += digits[jiao] + decimals[0];
      else if(intPart > 0) out += digits[0];
      if(fen > 0) out += digits[fen] + decimals[1];
    }
    return out;
  }
  function formatOrderDateCn(dateStr?: Dyn){
    if(!dateStr) return "";
    var p = String(dateStr).split("-");
    if(p.length === 3) return Number(p[0]) + "年" + Number(p[1]) + "月" + Number(p[2]) + "日";
    return dateStr;
  }
  function companyOrderPrefix(): string {
    try { return String((getCompanyProfile() || {}).orderPrefix || "EMP").trim() || "EMP"; }
    catch(e){ return "EMP"; }
  }
  /* 仅作离线/预览兜底；最终单号一律由共享主机分配 */
  function generateOrderNo(){
    var prefix = companyOrderPrefix(), biz = todayStr().replace(/-/g, ""), maxSeq = 0;
    (state.orders || []).forEach(function(o: Dyn){
      var m = /^([A-Z0-9]{2,6})-(\d{8})-(\d+)$/.exec(String(o.orderNo || "").trim());
      if(m && m[1] === prefix && m[2] === biz) maxSeq = Math.max(maxSeq, Number(m[3]) || 0);
    });
    return prefix + "-" + biz + "-" + String(maxSeq + 1).padStart(4, "0");
  }
  /* 新建弹窗向主机取「不占号」的预览号，保存时主机才正式取号 */
  function refreshOrderNoPreview(){
    if(!SERVER_MODE || !$("po_orderNo")) return;
    var d = ($("po_orderDate") && $("po_orderDate").value) || todayStr();
    api("/api/order-number/preview?date=" + encodeURIComponent(d)).then(function(p: Dyn){
      if(!$("po_orderNo")) return;
      $("po_orderNo").value = p.orderNo || generateOrderNo();
      if($("poOrderNoHint")) $("poOrderNoHint").textContent = "由共享主机自动分配（预览 " + (p.orderNo || "") + "），保存时正式取号；历史单号不可修改";
    }).catch(function(){ /* 预览失败时保留本地兜底号，服务端仍会正式分配 */ });
  }
  function getStockStatus(ext?: Dyn){
    if(ext.stock <= 0) return { code:"out", label:"缺货", cls:"out" };
    if(ext.stock < ext.safetyStock) return { code:"low", label:"低库存", cls:"low" };
    return { code:"ok", label:"充足", cls:"ok" };
  }
  function calcCompleteness(r?: Dyn){
    var ext = getExt(r);
    var checks = [
      !!r["产品主图"], !!r["产品SKU图"], !!ext.categoryId,
      !!r["负责人"], !!r["小包装"], !!r["装箱规格"], !!r["备注"]
    ];
    var hit = checks.filter(Boolean).length;
    return Math.round(hit / checks.length * 100);
  }
  function calcQualityIssues(){
    var rules = [
      { id:"no_main_img", label:"缺产品主图", sev:"high", test:function(r: Dyn){ return !r["产品主图"]; }, action:"edit" },
      { id:"no_sku_img", label:"缺产品 SKU 图", sev:"mid", test:function(r: Dyn){ return !r["产品SKU图"]; }, action:"edit" },
      { id:"out_stock", label:"库存为 0（缺货）", sev:"high", test:function(r: Dyn,e: Dyn){ return e.stock <= 0; }, action:"stock" },
      { id:"low_stock", label:"低于安全库存", sev:"mid", test:function(r: Dyn,e: Dyn){ return e.stock > 0 && e.stock < e.safetyStock; }, action:"stock" },
      { id:"no_cat", label:"未分配产品分类", sev:"mid", test:function(r: Dyn,e: Dyn){ return !e.categoryId; }, action:"edit" },
      { id:"no_owner", label:"未填写负责人", sev:"low", test:function(r: Dyn){ return !r["负责人"]; }, action:"edit" },
      { id:"no_pack", label:"缺小包装或装箱规格", sev:"low", test:function(r: Dyn){ return !r["小包装"] || !r["装箱规格"]; }, action:"edit" }
    ];
    var counts: Record<string, Dyn> = {}, issues: Dyn = [];
    rules.forEach(function(ru){ counts[ru.id] = 0; });
    state.all.forEach(function(r: Dyn){
      var ext = getExt(r), comp = calcCompleteness(r), rk = recordKeyOf(r);
      var dispCode = r["产品货号"] + (r["SKU号"] ? (" [" + r["SKU号"] + "]") : "");
      rules.forEach(function(ru){
        if(ru.test(r, ext)){
          counts[ru.id]++;
          issues.push({ ruleId:ru.id, label:ru.label, sev:ru.sev, action:ru.action, recordKey:rk, code:dispCode, name:r["产品中文名称"], comp:comp });
        }
      });
    });
    return { rules:rules, counts:counts, issues:issues };
  }

  /* 账号与存储 */
  function normalizeAccount(a?: Dyn){
    return {
      account: String(a.account || "").trim(), name: String(a.name || "").trim(),
      no: String(a.no || "").trim(), phone: String(a.phone || "").trim(),
      password: String(a.password || ""),
      avatar: String(a.avatar || "").trim(),
      role: normalizeRoleId(a.role)
    };
  }
  /* 头像：未上传时英文名取首字母、中文名取姓；已上传则全端统一显示图片 */
  function avatarInitial(u?: Dyn){
    return String((u && (u.name || u.account)) || "?").trim().slice(0, 1) || "?";
  }
  function avatarUrl(u?: Dyn){
    var av = String((u && u.avatar) || "").trim();
    if(!av) return "";
    if(/^data\/uploads\/avatar-[a-zA-Z0-9._-]+$/.test(av)) return "/uploads/" + av.slice("data/uploads/".length);
    if(/^data:image\/(?:png|jpeg|jpg|webp);base64,/i.test(av)) return av;
    return "";
  }
  function paintAvatar(el: Dyn, u?: Dyn){
    if(!el) return;
    var url = avatarUrl(u);
    if(url){
      el.classList.add("has-avatar");
      el.style.backgroundImage = 'url("' + url + '")';
      el.textContent = "";
    }else{
      el.classList.remove("has-avatar");
      el.style.backgroundImage = "";
      el.textContent = avatarInitial(u);
    }
  }
  function loadAccounts(): AccountRecord[] {
    try{
      var raw = localStorage.getItem(ACCOUNTS_KEY);
      if(raw !== null){
        var arr = JSON.parse(raw);
        if(Array.isArray(arr)) return arr.map(normalizeAccount);
      }
    }catch(e){}
    return [];
  }
  function saveAccounts(list?: Dyn){ try{ localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list)); return true; }catch(e){ return false; } }
  function findAccountByIdentifier(input?: Dyn){
    var k = String(input || "").trim().toLowerCase();
    if(!k) return null;
    return loadAccounts().find(function(a){ return [a.account, a.no].some(function(x){ return String(x||"").trim().toLowerCase()===k; }); }) || null;
  }
  function readSession(){ try{ var r = sessionStorage.getItem(SESSION_KEY); return r ? JSON.parse(r) : null; }catch(e){ return null; } }
  function writeSession(u?: Dyn){ try{ sessionStorage.setItem(SESSION_KEY, JSON.stringify(u)); }catch(e){} }
  function clearSession(){ try{ sessionStorage.removeItem(SESSION_KEY); }catch(e){} }
  function readRemember(){
    try{
      var r = localStorage.getItem(REMEMBER_KEY);
      if(!r) return null;
      var obj = JSON.parse(r);
      if(!obj || !obj.account){ localStorage.removeItem(REMEMBER_KEY); return null; }
      return obj;
    }catch(e){ return null; }
  }
  function writeRemember(obj?: Dyn){ try{ localStorage.setItem(REMEMBER_KEY, JSON.stringify(obj)); }catch(e){} }
  function clearRemember(){ try{ localStorage.removeItem(REMEMBER_KEY); }catch(e){} }

  /* 产品 / 扩展副库 / 审计 存储适配 */
  function readLocal(k: Dyn, fb?: Dyn){ try{ var r = localStorage.getItem(k); return r !== null ? JSON.parse(r) : fb; }catch(e){ return fb; } }
  function writeLocal(k: Dyn, v?: Dyn){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }

  var localStore: Record<string, Dyn> = {
    load: function(){
      var arr = readLocal(STORAGE_KEY, null);
      if(!Array.isArray(arr)){ arr = []; writeLocal(STORAGE_KEY, arr); }
      return Promise.resolve(arr);
    },
    create: function(rec: Dyn){
      return Promise.resolve().then(function(){
        var arr = readLocal(STORAGE_KEY, []) || [];
        var key = recordKeyOf(rec).toLowerCase();
        if(arr.some(function(x: Dyn){ return recordKeyOf(x).toLowerCase() === key; })) throw new Error("货号「" + rec["产品货号"] + "」" + (rec["SKU号"] ? ("的 SKU「" + rec["SKU号"] + "」") : "") + "已存在");
        arr.push(rec); writeLocal(STORAGE_KEY, arr); return rec;
      });
    },
    update: function(origKey: Dyn, rec: Dyn){
      return Promise.resolve().then(function(){
        var arr = readLocal(STORAGE_KEY, []) || [];
        var idx = arr.findIndex(function(x: Dyn){ return recordKeyOf(x) === origKey || String(x["产品货号"]||"") === origKey; });
        if(idx < 0) throw new Error("未找到产品记录「" + origKey + "」");
        arr[idx] = rec; writeLocal(STORAGE_KEY, arr); return rec;
      });
    },
    remove: function(origKey: Dyn){
      return Promise.resolve().then(function(){
        var arr = readLocal(STORAGE_KEY, []) || [];
        writeLocal(STORAGE_KEY, arr.filter(function(x: Dyn){ return recordKeyOf(x) !== origKey && String(x["产品货号"]||"") !== origKey; }));
        return true;
      });
    },
    batchDelete: function(keys: Dyn){
      return Promise.resolve().then(function(){
        var arr = readLocal(STORAGE_KEY, []) || [];
        var s = new Set(keys);
        var next = arr.filter(function(x: Dyn){ return !s.has(recordKeyOf(x)) && !s.has(String(x["产品货号"]||"")); });
        writeLocal(STORAGE_KEY, next);
        return { deleted: arr.length - next.length, failed: new Array<Dyn>() };
      });
    },
    batchUpdate: function(updates: Dyn){
      return Promise.resolve().then(function(){
        var arr = readLocal(STORAGE_KEY, []) || [];
        var map = new Map(updates.map(function(u: Dyn){ return [u.code, u.patch]; }));
        var count = 0;
        arr = arr.map(function(r: Dyn){
          var p = map.get(recordKeyOf(r)) || map.get(r["产品货号"]);
          if(!p) return r;
          count++;
          return Object.assign({}, r, p, {"录入账号": currentAccount(), "更新时间": nowStamp()});
        });
        writeLocal(STORAGE_KEY, arr);
        return { updated: count, failed: new Array<Dyn>() };
      });
    },
    batchImport: function(records: Dyn, policy: Dyn){
      return Promise.resolve().then(function(){
        var arr = readLocal(STORAGE_KEY, []) || [];
        var byKey = new Map();
        arr.forEach(function(r: Dyn, i: Dyn){ byKey.set(recordKeyOf(r).toLowerCase(), i); });
        var created = 0, updated = 0, skipped = 0;
        records.forEach(function(r: Dyn){
          var rec = Object.assign({}, r, {"录入账号": currentAccount(), "更新时间": nowStamp()});
          var k = recordKeyOf(rec).toLowerCase();
          if(byKey.has(k)){
            if(policy === "overwrite"){ var idx = byKey.get(k); arr[idx] = rec; updated++; }
            else skipped++;
          }else{ byKey.set(k, arr.length); arr.push(rec); created++; }
        });
        writeLocal(STORAGE_KEY, arr);
        return { created:created, updated:updated, skipped:skipped, failed:new Array<Dyn>() };
      });
    }
  };

  var serverStore = {
    load: function(){
      return api("/api/products").then(function(d){
        state.sourceLabel = d.source || "在线数据表已连接";
        state.warning = d.warning || null;
        return d.records || [];
      });
    },
    create: function(rec: Dyn){ return api("/api/products", {method:"POST", body:rec}).then(function(d){ return d.record; }); },
    update: function(code: Dyn, rec: Dyn){ return api("/api/products/" + encodeURIComponent(code), {method:"PUT", body:rec}).then(function(d){ return d.record; }); },
    remove: function(code: Dyn){ return api("/api/products/" + encodeURIComponent(code), {method:"DELETE"}); },
    batchDelete: function(codes: Dyn){ return api("/api/products/batch-delete", {method:"POST", body:{codes:codes}}); },
    batchUpdate: function(updates: Dyn){ return api("/api/products/batch-update", {method:"POST", body:{updates:updates}}); },
    batchImport: function(records: Dyn, policy: Dyn){ return api("/api/products/batch-import", {method:"POST", body:{records:records, duplicatePolicy:policy}}); }
  };

  function getAdapter(){ return SERVER_MODE ? serverStore : localStore; }

  function loadMetaStore(){
    if(SERVER_MODE){
      return api("/api/meta").then(function(d){
        state.meta = d.meta || JSON.parse(JSON.stringify(DEFAULT_META));
        if(!Array.isArray(state.meta.suppliers)) state.meta.suppliers = JSON.parse(JSON.stringify(DEFAULT_META.suppliers));
        if(!state.meta.monthlyBills || typeof state.meta.monthlyBills !== "object") state.meta.monthlyBills = {};
        applyBrandLogos();
      }).catch(function(){});
    }
    var m = readLocal(META_KEY, null);
    if(!m || !Array.isArray(m.categories)){
      m = JSON.parse(JSON.stringify(DEFAULT_META));
      writeLocal(META_KEY, m);
    }
    if(!Array.isArray(m.suppliers)){
      m.suppliers = JSON.parse(JSON.stringify(DEFAULT_META.suppliers));
      writeLocal(META_KEY, m);
    }
    if(!m.monthlyBills || typeof m.monthlyBills !== "object"){
      m.monthlyBills = {};
      writeLocal(META_KEY, m);
    }
    state.meta = m;
    applyBrandLogos();
    return Promise.resolve();
  }
  function loadOrdersStore(){
    if(SERVER_MODE){
      return api("/api/orders").then(function(d){ state.orders = d.orders || []; }).catch(function(){ state.orders = []; });
    }
    var arr = readLocal(ORDERS_KEY, null);
    if(!Array.isArray(arr)){ arr = []; writeLocal(ORDERS_KEY, arr); }
    var fixed = false;
    arr.forEach(function(o: Dyn, i: Dyn){ if(o && !o.id){ o.id = "po_" + Date.now() + "_" + i; fixed = true; } });
    if(fixed) writeLocal(ORDERS_KEY, arr);
    state.orders = arr;
    return Promise.resolve();
  }
  function saveOrderStore(order: Dyn, isEdit?: Dyn){
    if(SERVER_MODE){
      return api(isEdit ? ("/api/orders/" + encodeURIComponent(order.id)) : "/api/orders", {method: isEdit ? "PUT" : "POST", body: order})
        .then(function(d){ if(d.orders) state.orders = d.orders; return d.order || order; });
    }
    if(isEdit){
      var idx = state.orders.findIndex(function(x: Dyn){ return x.id === order.id; });
      if(idx >= 0) state.orders[idx] = Object.assign({}, state.orders[idx], order, { updatedAt: nowStamp() });
    }else{
      order = Object.assign({ createdAt: nowStamp(), updatedAt: nowStamp(), createdBy: currentAccount() }, order, { id: "po_" + Date.now() + "_" + Math.random().toString(16).slice(2,6) });
      state.orders.unshift(order);
    }
    writeLocal(ORDERS_KEY, state.orders);
    return Promise.resolve(order);
  }
  function deleteOrderStore(id?: Dyn){
    if(SERVER_MODE){
      return api("/api/orders/" + encodeURIComponent(id), {method:"DELETE"}).then(function(d){ if(d.orders) state.orders = d.orders; });
    }
    state.orders = state.orders.filter(function(x: Dyn){ return x.id !== id; });
    writeLocal(ORDERS_KEY, state.orders);
    return Promise.resolve();
  }
  function receiveOrderStore(id?: Dyn){
    var order = state.orders.find(function(x: Dyn){ return x.id === id; });
    if(!order) return Promise.reject(new Error("订货单不存在"));
    if(order.status === "received") return Promise.reject(new Error("该订货单已完成到货入库"));
    if(SERVER_MODE){
      return api("/api/orders/" + encodeURIComponent(id) + "/receive", {method:"POST"}).then(function(d){
        if(d.meta) state.meta = d.meta;
        if(d.logs) state.audit = d.logs;
        var idx = state.orders.findIndex(function(x: Dyn){ return x.id === id; });
        if(idx >= 0 && d.order) state.orders[idx] = d.order;
        return d.totalQty || 0;
      });
    }
    var totalQty = 0;
    var tasks: Dyn = [];
    (order.items || []).forEach(function(it: Dyn){
      var qty = Math.max(0, Math.round(Number(it.qty) || 0));
      if(!it.code || qty <= 0) return;
      var extKey = it.recordKey || (it.sku ? (it.code + "::" + it.sku) : it.code);
      var ext = getExt(extKey);
      ext.stock += qty;
      state.meta.productExt[extKey] = ext;
      totalQty += qty;
      tasks.push(recordAudit({
        category:"inventory", type:"入库", code:it.sku ? (it.code + " [" + it.sku + "]") : it.code, name:it.name || it.code,
        change:"+" + qty + " → 结余 " + ext.stock,
        detail:"采购单到货入库（" + (order.orderNo || order.id) + "）"
      }));
    });
    order.status = "received";
    order.receivedAt = nowStamp();
    order.updatedAt = nowStamp();
    writeLocal(ORDERS_KEY, state.orders);
    return saveMetaStore().then(function(){ return Promise.all(tasks); }).then(function(){ return totalQty; });
  }
  function saveMetaStore(){
    if(SERVER_MODE){
      return api("/api/meta", {method:"PUT", body:state.meta}).then(function(d){ if(d.meta) state.meta = d.meta; });
    }
    writeLocal(META_KEY, state.meta);
    return Promise.resolve();
  }
  function saveViewsStore(){
    if(SERVER_MODE){
      return api("/api/meta/views", {method:"PUT", body:{savedViews:state.meta.savedViews}});
    }
    writeLocal(META_KEY, state.meta);
    return Promise.resolve();
  }
  function loadAuditStore(){
    if(SERVER_MODE){
      return api("/api/audit").then(function(d){ state.audit = d.logs || []; }).catch(function(){ state.audit = []; });
    }
    var arr = readLocal(AUDIT_KEY, null);
    if(!Array.isArray(arr)){
      arr = [
        { id:"init1", time:"2026-12-24 16:22", category:"product", type:"新增", code:"OP-SAMPLE-008", name:"1:12 迷你黄铜台灯", change:"新建产品档案", detail:"初始录入样品数据", operator:"ops02" },
        { id:"init2", time:"2026-12-24 16:21", category:"inventory", type:"入库", code:"OP-SAMPLE-001", name:"1:12 迷你白色尖桩围栏", change:"+120 → 结余 120", detail:"首批采购入库", operator:"管理员 (admin)" }
      ];
      writeLocal(AUDIT_KEY, arr);
    }
    state.audit = arr;
    return Promise.resolve();
  }
  function recordAudit(entry?: Dyn){
    if(isReadOnly()) return Promise.resolve();
    var full = Object.assign({
      id: "log_" + Date.now() + "_" + Math.random().toString(16).slice(2,6),
      time: nowStamp(),
      operator: currentOpName()
    }, entry);
    if(SERVER_MODE){
      return api("/api/audit", {method:"POST", body:entry}).then(function(d){
        if(d.log) state.audit.unshift(d.log);
      }).catch(function(){});
    }
    state.audit.unshift(full);
    if(state.audit.length > 1000) state.audit.length = 1000;
    writeLocal(AUDIT_KEY, state.audit);
    return Promise.resolve();
  }

  /* 格式化与工具 */
  function safeImgUrl(v?: Dyn){
    if(!v) return "";
    if(typeof v === "object"){
      if(Array.isArray(v.images)) v = v.images[0] && (v.images[0].imageUrl || v.images[0].url);
      else v = v.imageUrl || v.url || "";
    }
    v = String(v || "").trim();
    return /^(https?:\/\/|data:image\/|(?:\/|data\/)?uploads\/)/i.test(v) ? v : "";
  }
  function toNumber(v?: Dyn){ if(v == null || v === "") return NaN; var n = Number(v); return isFinite(n) ? n : NaN; }
  function formatPrice(n?: Dyn){ return (n !== "" && n != null && isFinite(Number(n))) ? Number(n).toFixed(2) : "—"; }
  function formatTime(v?: Dyn){
    if(!v) return "—";
    var d = new Date(String(v).replace(" ","T"));
    if(isNaN(d.getTime())) return String(v);
    var p = function(x: Dyn){ return x < 10 ? "0" + x : "" + x; };
    return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  interface ToastFn { (msg: unknown, type?: string): void; _t?: ReturnType<typeof setTimeout> | null; }
  var toast: ToastFn;
  toast = function(msg: unknown, type?: string): void {
    var el = $("toast");
    el.textContent = msg;
    el.classList.toggle("error", type === "error");
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ el.classList.remove("show"); }, 2400);
  };
  function copyText(text: Dyn, btnEl?: Dyn){
    if(!text) return;
    var done = function(){
      toast("已复制：" + text);
      if(btnEl){ btnEl.classList.add("copied"); setTimeout(function(){ btnEl.classList.remove("copied"); }, 1200); }
    };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(fb);
    else fb();
    function fb(){
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); done(); }catch(e){} document.body.removeChild(ta);
    }
  }

  /* 开屏（~1.5s） */
  var splashTimer: Dyn = null, splashLeave: Dyn = null, splashDone: Dyn = null, splashBusy = false;
  function playSplash(onDone?: Dyn){
    var splashEnabled = true;
    try{ var pr = JSON.parse(localStorage.getItem("emp_prefs_v1") || "{}"); if(pr.splash === false) splashEnabled = false; }catch(e){}
    if(!splashEnabled || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)){ if(onDone) onDone(); return; }
    var sp = $("brandSplash"); splashDone = onDone || null; splashBusy = true;
    clearTimeout(splashTimer); clearTimeout(splashLeave);
    sp.classList.remove("is-fading","is-running"); void sp.offsetWidth; sp.classList.add("is-running");
    splashTimer = setTimeout(finishSplash, 2150);
  }
  function finishSplash(){
    var sp = $("brandSplash"); if(!splashBusy) return;
    splashBusy = false; clearTimeout(splashTimer);
    sp.classList.add("is-fading");
    var cb = splashDone; splashDone = null;
    splashLeave = setTimeout(function(){ sp.classList.remove("is-fading","is-running"); if(cb) cb(); }, 540);
  }

  /* 登录 / 登出 */
  function renderAuth(){
    var u = state.currentUser;
    $("loginView").hidden = !!u;
    $("workbench").hidden = !u;
    if(!u){ refreshAdminRegState(); }
    if(u){
      var adm = hasPerm("role:manage"), canAcct = hasPerm("acct:manage");
      var canCreate = hasPerm("prod:create"), canEdit = hasPerm("prod:edit"), canDel = hasPerm("prod:delete");
      var canTax = hasPerm("tax:manage"), canPo = hasPerm("po:manage"), canBill = hasPerm("bill:manage");
      var canInv = hasPerm("inv:in") || hasPerm("inv:out") || hasPerm("inv:adjust");
      var canBc = hasPerm("barcode:print"), canExp = hasPerm("io:export");
      paintAvatar($("userAvatar"), u);
      $("userLabel").textContent = u.name || u.account;
      $("popUserName").textContent = u.name || u.account;
      $("popUserMeta").textContent = u.account + (u.no ? " · 工号 " + u.no : "");
      var rp = $("popUserRole"); rp.textContent = roleLabel(u.role); rp.className = "role-pill " + normalizeRoleId(u.role);
      $("addBtn").hidden = !canCreate;
      $("topExportBtn").hidden = !canExp;
      $("addTaxBtn").hidden = !canTax;
      $("addSupBtn").hidden = !canTax;
      $("newOrderBtn").hidden = !canPo;
      if($("poTemplateBtn")) $("poTemplateBtn").hidden = !canPo;
      $("invRestockOrderBtn").hidden = !canPo;
      $("batchOrderBtn").hidden = !canPo;
      $("batchBarcodeBtn").hidden = !canBc;
      $("batchCatBtn").hidden = !canEdit;
      $("batchOwnerBtn").hidden = !canEdit;
      $("batchPriceBtn").hidden = !canEdit;
      $("batchExport").hidden = !canExp;
      $("batchDelete").hidden = !canDel;
      $("navAccounts").hidden = !canAcct;
      $("tabRolesConfig").hidden = !adm;
      var navTax = document.querySelector('.side-item[data-page="taxonomy"]'); if(navTax) navTax.hidden = !canTax;
      var navSup = document.querySelector('.side-item[data-page="suppliers"]'); if(navSup) navSup.hidden = !canTax && !canPo;
      var navOrd = document.querySelector('.side-item[data-page="orders"]'); if(navOrd) navOrd.hidden = !canPo && !hasPerm("inv:in");
      var navBill = document.querySelector('.side-item[data-page="bills"]'); if(navBill) navBill.hidden = !canBill;
      var navScan = document.querySelector('.side-item[data-page="scan"]'); if(navScan) navScan.hidden = !canInv;
      var navIo = document.querySelector('.side-item[data-page="io"]'); if(navIo) navIo.hidden = !canExp && !canCreate;
      if($("menuLanBtn")) $("menuLanBtn").hidden = !SERVER_MODE;
      $("menuBackupBtn").hidden = !(adm && SERVER_MODE);
      $("ioExportServerBtn").hidden = !(adm && SERVER_MODE);
      $("syncBtn").hidden = !SERVER_MODE;
      var qAdd = document.querySelector('[data-ov-quick="add"]'); if(qAdd) qAdd.hidden = !canCreate;
      var qImp = document.querySelector('[data-ov-quick="import"]'); if(qImp) qImp.hidden = !canCreate && !canExp;
      var qOrd = document.querySelector('[data-ov-quick="order"]'); if(qOrd) qOrd.hidden = !canPo;
      var qExp = document.querySelector('[data-ov-quick="export"]'); if(qExp) qExp.hidden = !canExp;
      /* 同步桌面软件底部账号卡片 & 手机软件「我的」界面 */
      var uName = u.name || u.account;
      var uMeta = u.account + (u.no ? " · 工号 " + u.no : "");
      if($("deskAvatar")) paintAvatar($("deskAvatar"), u);
      if($("deskPopAvatar")) paintAvatar($("deskPopAvatar"), u);
      if($("deskUserName")) $("deskUserName").textContent = uName;
      if($("deskPopName")) $("deskPopName").textContent = uName;
      if($("deskUserRole")) $("deskUserRole").textContent = roleLabel(u.role);
      if($("deskPopMeta")) $("deskPopMeta").textContent = uMeta + " · " + roleLabel(u.role);
      if($("deskBackupBtn")) $("deskBackupBtn").hidden = !(adm && SERVER_MODE);
      if($("deskShareBtn")) $("deskShareBtn").hidden = !(adm && SERVER_MODE);
      if($("deskOnboardBtn")) $("deskOnboardBtn").hidden = !adm;
      if($("deskSwitchModeBtn")) $("deskSwitchModeBtn").hidden = !window.EMP_DESKTOP;
      if($("deskHostTag")) $("deskHostTag").textContent = window.EMP_DESKTOP ? (location.hostname === "127.0.0.1" || location.hostname === "localhost" ? "本机服务" : location.hostname) : (SERVER_MODE ? "局域网" : "本地");
      if($("mMeAvatar")) paintAvatar($("mMeAvatar"), u);
      if($("mMeName")) $("mMeName").textContent = uName;
      if($("mMeMeta")) $("mMeMeta").textContent = uMeta;
      if($("mMeRole")){ $("mMeRole").textContent = roleLabel(u.role); $("mMeRole").className = "role-pill " + normalizeRoleId(u.role); }
      if($("mMeBillsRow")) $("mMeBillsRow").hidden = !canBill;
      if($("mMeAcctsRow")) $("mMeAcctsRow").hidden = !canAcct;
      if($("mMeBackupBtn")) $("mMeBackupBtn").hidden = !(adm && SERVER_MODE);
      if($("mMeShareBtn")) $("mMeShareBtn").hidden = !(adm && SERVER_MODE);
      if($("mMeOnboardBtn")) $("mMeOnboardBtn").hidden = !adm;
      if($("mMeAiKeysBtn")) $("mMeAiKeysBtn").hidden = !(adm && SERVER_MODE);
      if($("mMeAiTutBtn")) $("mMeAiTutBtn").hidden = !SERVER_MODE;
      var hasCapHost = !!(sessionStorage.getItem("emp_cap_origin") || new URLSearchParams(location.search).get("capOrigin"));
      if($("mMeSwitchHostBtn")) $("mMeSwitchHostBtn").hidden = !(document.body.classList.contains("app-mobile") && (hasCapHost || !!window.EMPLan));
      if($("mMePdaBtn")) $("mMePdaBtn").hidden = !document.body.classList.contains("app-pda");
      if($("mAppAddBtn")) $("mAppAddBtn").hidden = !canCreate;
      if($("mAppHostLabel")) $("mAppHostLabel").textContent = (window.location.hostname && window.location.hostname !== "localhost" ? window.location.hostname : "本机主机") + " · 已连接 ›";
      if($("mMeHostVal")) $("mMeHostVal").textContent = (window.location.host || "本机") + " ›";
      if(state.pageId === "accounts" && !canAcct) state.pageId = "overview";
      if(SERVER_MODE) connectRealtimeSync();
    }else{
      disconnectRealtimeSync();
      closeUserMenu();
      $("loginPassword").value = "";
      setLoginError("");
    }
  }
  function requireAuth(){ if(!state.currentUser){ renderAuth(); return false; } return true; }
  function setLoginError(msg?: Dyn){ var el = $("loginError"); el.textContent = msg || ""; el.classList.toggle("show", !!msg); }
  function doLogin(identifier: Dyn, password?: Dyn){
    setLoginError("");
    identifier = String(identifier || "").trim(); password = String(password || "").trim();
    var remember = !!($("loginRemember") && $("loginRemember").checked);
    if(!identifier || !password){ setLoginError("请输入登录账号/工号和密码"); return; }
    var task = SERVER_MODE
      ? api("/api/login", {method:"POST", body:{identifier:identifier, password:password, remember:remember}}).then(function(d){
          setToken(d.token);
          if(remember && d.rememberToken) writeRemember({account:d.user.account, token:d.rememberToken});
          else clearRemember();
          return d.user;
        })
      : Promise.resolve().then(function(){
          var a = findAccountByIdentifier(identifier);
          if(!a || a.password !== password) throw new Error("账号/工号或密码不正确");
          if(remember) writeRemember({account:a.account});
          else clearRemember();
          return a;
        });
    $("loginSubmit").disabled = true; $("loginSubmit").textContent = "登录中…";
    task.then(function(user){
      $("loginSubmit").disabled = false; $("loginSubmit").textContent = "登 录";
      try{ localStorage.setItem(LAST_ACCT_KEY, user.account); }catch(e){}
      state.currentUser = user;
      writeSession({account:user.account, name:user.name, no:user.no, phone:user.phone || "", role:user.role});
      renderAuth();
      state.pageId = "overview"; state.selected.clear();
      loadAllData();
      playSplash(function(){ toast("欢迎回来，" + (user.name || user.account)); });
    }).catch(function(err){
      $("loginSubmit").disabled = false; $("loginSubmit").textContent = "登 录";
      setLoginError((err && err.message) || "登录失败");
    });
  }
  function doLogout(){
    var name = state.currentUser ? state.currentUser.name : "";
    var rem = readRemember();
    closeUserMenu();
    ["formOverlay","detailOverlay","stockOverlay","batchEditOverlay","taxOverlay","supOverlay","orderOverlay","poPreviewOverlay","poTplOverlay","poSettleOverlay","billDetailOverlay","billPayOverlay","accountOverlay","shareOverlay","confirmOverlay","pwdOverlay"].forEach(closeOverlay);
    closeLightbox();
    if(SERVER_MODE){ api("/api/logout", {method:"POST", body:{rememberToken: rem && rem.token ? rem.token : ""}}).catch(function(){}); setToken(""); }
    clearRemember();
    clearSession(); state.currentUser = null; state.all = []; state.selected.clear();
    renderAuth(); toast(name ? "已退出：" + name : "已退出登录");
  }

  /* 全量数据加载 */
  function normalize(raw?: Dyn){
    var list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.records) ? raw.records : []);
    return list.map(function(item: Dyn){
      return {
        "产品货号": String(item["产品货号"] || ""),
        "产品主图": safeImgUrl(item["产品主图"]),
        "产品中文名称": String(item["产品中文名称"] || ""),
        "SKU号": String(item["SKU号"] || ""),
        "产品规格": String(item["产品规格"] || ""),
        "产品SKU图": safeImgUrl(item["产品SKU图"]),
        "产品成本价": toNumber(item["产品成本价"]),
        "成本货币": String(item["成本货币"] || ""),
        "成本单位": String(item["成本单位"] || ""),
        "负责人": String(item["负责人"] || ""),
        "备注": String(item["备注"] || ""),
        "小包装": String(item["小包装"] || ""),
        "装箱规格": String(item["装箱规格"] || ""),
        "录入账号": String(item["录入账号"] || ""),
        "更新时间": String(item["更新时间"] || "")
      };
    });
  }

  function loadAllData(){
    if(!requireAuth()) return Promise.resolve();
    state.loading = true; state.error = null; state.warning = null;
    return Promise.all([
      getAdapter().load().then(function(d: Dyn){ state.all = normalize(d); }),
      loadMetaStore(),
      loadAuditStore(),
      loadOrdersStore()
    ]).then(function(){
      var live = new Set(state.all.map(function(r: Dyn){ return recordKeyOf(r); }));
      state.selected.forEach(function(c: string){ if(!live.has(c)) state.selected.delete(c); });
      state.loading = false;
      state.sourceLabel = SERVER_MODE ? (state.warning ? "本地缓存（在线表暂不可用）" : "在线数据表已连接") : "本地离线模式";
      rebuildFilterOptions();
      computeCatalogFiltered();
      renderAuth();
      renderCurrentPage();
    }).catch(function(err){
      state.loading = false;
      state.error = (err && err.message) || "加载失败";
      renderCurrentPage();
    });
  }

  function rebuildFilterOptions(){
    var cur = state.currency, own = state.owner, catId = state.catId, tagId = state.tagId, shelfId = state.shelfId;
    var currencies: Dyn = [], owners: Dyn = [], units: Dyn = [], hasBlankOwner = false;
    state.all.forEach(function(r: Dyn){
      if(r["成本货币"] && currencies.indexOf(r["成本货币"]) < 0) currencies.push(r["成本货币"]);
      if(r["负责人"]){ if(owners.indexOf(r["负责人"]) < 0) owners.push(r["负责人"]); } else hasBlankOwner = true;
      if(r["成本单位"] && units.indexOf(r["成本单位"]) < 0) units.push(r["成本单位"]);
    });
    currencies.sort(); owners.sort();
    $("catFilter").innerHTML = '<option value="">全部分类</option><option value="__NONE__">未分配分类</option>' +
      (state.meta.categories || []).map(function(c: Dyn){ return '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>'; }).join("");
    $("catFilter").value = catId;
    $("tagFilter").innerHTML = '<option value="">全部标签</option>' +
      (state.meta.tags || []).map(function(t: Dyn){ return '<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>'; }).join("");
    $("tagFilter").value = tagId;
    $("shelfFilter").innerHTML = '<option value="">全部货架</option><option value="__NONE__">未分配货架</option>' +
      (state.meta.shelves || []).map(function(c: Dyn){ return '<option value="'+esc(c.id)+'">'+esc(String(c.code || c.name || "未命名"))+'</option>'; }).join("");
    $("shelfFilter").value = shelfId;
    $("currencyFilter").innerHTML = '<option value="">全部货币</option>' +
      currencies.map(function(c: Dyn){ return '<option value="'+esc(c)+'">'+esc(c)+'</option>'; }).join("");
    $("currencyFilter").value = currencies.indexOf(cur) >= 0 ? cur : "";
    $("ownerFilter").innerHTML = '<option value="">全部负责人</option>' +
      owners.map(function(o: Dyn){ return '<option value="'+esc(o)+'">'+esc(o)+'</option>'; }).join("") +
      (hasBlankOwner ? '<option value="__EMPTY__">（未填写）</option>' : '');
    $("ownerFilter").value = (owners.indexOf(own) >= 0 || own === "__EMPTY__") ? own : "";

    $("ownerSuggestions").innerHTML = owners.map(function(o: Dyn){ return '<option value="'+esc(o)+'"></option>'; }).join("");
    var baseUnits = ["个","卷","套","盒","件","包","米","支","对"];
    units.forEach(function(u: Dyn){ if(baseUnits.indexOf(u) < 0) baseUnits.push(u); });
    $("unitSuggestions").innerHTML = baseUnits.map(function(u){ return '<option value="'+esc(u)+'"></option>'; }).join("");

    var svs = state.meta.savedViews || [];
    $("savedViewSelect").innerHTML = '<option value="">已保存视图 ('+svs.length+')</option>' +
      svs.map(function(v: Dyn){ return '<option value="'+esc(v.id)+'">'+esc(v.name)+'</option>'; }).join("");
  }

  /* 侧边栏路由与徽章更新 */
  function navigateTo(pageId?: Dyn){
    if(pageId === "accounts" && !hasPerm("acct:manage")) return;
    if(state.pageId === "scan" && pageId !== "scan") stopScanCamera();
    state.pageId = pageId;
    $("workbench").classList.remove("mobile-open");
    $("sideMask").classList.remove("show");
    document.querySelectorAll("[data-m-tab]").forEach(function(b){
      b.classList.toggle("active", b.getAttribute("data-m-tab") === pageId);
    });
    if($("mAppTitle")){
      var pm = PAGE_META[pageId];
      $("mAppTitle").textContent = (pageId === "overview" || !pm) ? "EMP" : pm.title;
    }
    if(pageId !== "catalog") state.selected.clear();
    renderCurrentPage();
    window.scrollTo({top:0, behavior:"instant"});
  }

  function updateSidebarBadges(){
    var total = state.all.length;
    var stockWarn = 0, imgWarn = 0;
    state.all.forEach(function(r: Dyn){
      var ext = getExt(r);
      if(ext.stock < ext.safetyStock || ext.stock <= 0) stockWarn++;
      if(!r["产品主图"] || !r["产品SKU图"]) imgWarn++;
    });
    var q = calcQualityIssues();
    var activeOrders = (state.orders || []).filter(function(o: Dyn){
      return o.status !== "received" || ((o.payment || "账期") !== "账期" && o.paidStatus !== "paid");
    }).length;
    var curMonthBills = computePeriodBills({ period:"month", anchorYm:todayStr().slice(0, 7), scope:"valid", cycleFilter:"all", unsettledOnly:false, selectedMonths:null });
    var unpaidSupCnt = curMonthBills.groups.filter(function(g){ return g.unpaid > 0.005; }).length;
    $("badgeTotal").textContent = total;
    $("badgeStockWarn").textContent = stockWarn; $("badgeStockWarn").hidden = stockWarn === 0;
    $("badgeSuppliers").textContent = (state.meta.suppliers || []).length;
    $("badgeOrders").textContent = activeOrders; $("badgeOrders").hidden = activeOrders === 0;
    $("badgeBillsUnpaid").textContent = unpaidSupCnt; $("badgeBillsUnpaid").hidden = unpaidSupCnt === 0;
    $("badgeImgWarn").textContent = imgWarn; $("badgeImgWarn").hidden = imgWarn === 0;
    $("badgeQuality").textContent = q.issues.length; $("badgeQuality").hidden = q.issues.length === 0;
  }

  function renderCurrentPage(){
    updateSidebarBadges();
    if($("sourceLabel")) $("sourceLabel").textContent = state.sourceLabel;
    if($("sourceDot")) $("sourceDot").className = "status-dot" + (state.error || state.warning ? " warn" : (SERVER_MODE ? " online" : ""));
    var bMsg = state.error || state.warning;
    $("errorBanner").classList.toggle("show", !!bMsg);
    $("errorBanner").classList.toggle("warn", !state.error && !!state.warning);
    $("errorTitle").textContent = state.error ? "数据读取失败" : "提示";
    $("errorDetail").textContent = bMsg || "";

    var pm = PAGE_META[state.pageId] || PAGE_META.overview;
    $("pageTitle").textContent = pm.title;
    $("pageSub").textContent = pm.sub;

    document.querySelectorAll(".side-item[data-page]").forEach(function(btn){
      btn.classList.toggle("active", btn.getAttribute("data-page") === state.pageId);
    });
    document.querySelectorAll(".page-view").forEach(function(sec){
      sec.hidden = sec.id !== ("view-" + state.pageId);
    });
    renderBatchBar();

    if(state.pageId === "overview") renderOverview();
    else if(state.pageId === "catalog") applyCatalogView();
    else if(state.pageId === "taxonomy") renderTaxonomy();
    else if(state.pageId === "inventory") renderInventory();
    else if(state.pageId === "scan") renderScanView();
    else if(state.pageId === "suppliers") renderSuppliers();
    else if(state.pageId === "orders") renderOrders();
    else if(state.pageId === "bills") renderBills();
    else if(state.pageId === "media") renderMedia();
    else if(state.pageId === "quality") renderQuality();
    else if(state.pageId === "audit") renderAudit();
    else if(state.pageId === "io") renderIO();
    else if(state.pageId === "accounts") renderAccountsPage();
  }

  /* =========================================================
     VIEW 1: 概览看板（员工待办 Hero + 实时天气 + 纯原生 SVG 图表）
     ========================================================= */
  var OV_PALETTE = ["#0071E3","#34C759","#AF52DE","#FF9500","#00C7BE","#8E8E93"];
  var WEATHER_LOC_KEY = "emp_weather_loc_v1";
  var ovClockTimer: Dyn = null;

  function readWeatherLoc(){
    var d = readLocal(WEATHER_LOC_KEY, null);
    if(d && typeof d === "object" && (d.city || d.cityName || d.districtName || (isFinite(Number(d.lat)) && isFinite(Number(d.lon))))){
      return {
        mode: d.mode === "auto" ? "auto" : "manual",
        countryIso: String(d.countryIso || "CN").toUpperCase(),
        stateName: String(d.stateName || "北京市"),
        cityName: String(d.cityName || ""),
        districtName: String(d.districtName || ""),
        city: String(d.city || "北京市朝阳区").trim() || "北京市朝阳区",
        lat: isFinite(Number(d.lat)) ? Number(d.lat) : null,
        lon: isFinite(Number(d.lon)) ? Number(d.lon) : null,
        enabled: !!d.enabled
      };
    }
    return { mode:"manual", countryIso:"CN", stateName:"北京市", cityName:"北京市", districtName:"朝阳区", city:"北京市朝阳区", lat:null, lon:null, enabled:false };
  }
  function saveWeatherLoc(loc?: Dyn){
    writeLocal(WEATHER_LOC_KEY, loc);
  }
  var GEO_COUNTRIES = [
    ["CN","中国","China"],["US","美国","United States"],["JP","日本","Japan"],["KR","韩国","South Korea"],["GB","英国","United Kingdom"],
    ["DE","德国","Germany"],["FR","法国","France"],["CA","加拿大","Canada"],["AU","澳大利亚","Australia"],["SG","新加坡","Singapore"],
    ["MY","马来西亚","Malaysia"],["TH","泰国","Thailand"],["VN","越南","Vietnam"],["ID","印度尼西亚","Indonesia"],["PH","菲律宾","Philippines"],
    ["IN","印度","India"],["AE","阿联酋","United Arab Emirates"],["SA","沙特阿拉伯","Saudi Arabia"],["RU","俄罗斯","Russia"],["IT","意大利","Italy"],
    ["ES","西班牙","Spain"],["NL","荷兰","Netherlands"],["CH","瑞士","Switzerland"],["SE","瑞典","Sweden"],["NO","挪威","Norway"],
    ["DK","丹麦","Denmark"],["FI","芬兰","Finland"],["BE","比利时","Belgium"],["AT","奥地利","Austria"],["PL","波兰","Poland"],
    ["PT","葡萄牙","Portugal"],["IE","爱尔兰","Ireland"],["CZ","捷克","Czech Republic"],["GR","希腊","Greece"],["HU","匈牙利","Hungary"],
    ["RO","罗马尼亚","Romania"],["UA","乌克兰","Ukraine"],["TR","土耳其","Turkey"],["IL","以色列","Israel"],["QA","卡塔尔","Qatar"],
    ["KW","科威特","Kuwait"],["OM","阿曼","Oman"],["BH","巴林","Bahrain"],["JO","约旦","Jordan"],["EG","埃及","Egypt"],
    ["ZA","南非","South Africa"],["NG","尼日利亚","Nigeria"],["KE","肯尼亚","Kenya"],["MA","摩洛哥","Morocco"],["DZ","阿尔及利亚","Algeria"],
    ["ET","埃塞俄比亚","Ethiopia"],["GH","加纳","Ghana"],["TZ","坦桑尼亚","Tanzania"],["UG","乌干达","Uganda"],["TN","突尼斯","Tunisia"],
    ["NZ","新西兰","New Zealand"],["BR","巴西","Brazil"],["MX","墨西哥","Mexico"],["AR","阿根廷","Argentina"],["CL","智利","Chile"],
    ["CO","哥伦比亚","Colombia"],["PE","秘鲁","Peru"],["EC","厄瓜多尔","Ecuador"],["UY","乌拉圭","Uruguay"],["PY","巴拉圭","Paraguay"],
    ["BO","玻利维亚","Bolivia"],["VE","委内瑞拉","Venezuela"],["PA","巴拿马","Panama"],["CR","哥斯达黎加","Costa Rica"],["GT","危地马拉","Guatemala"],
    ["CU","古巴","Cuba"],["DO","多米尼加","Dominican Republic"],["JM","牙买加","Jamaica"],["PK","巴基斯坦","Pakistan"],["BD","孟加拉国","Bangladesh"],
    ["LK","斯里兰卡","Sri Lanka"],["NP","尼泊尔","Nepal"],["MM","缅甸","Myanmar"],["KH","柬埔寨","Cambodia"],["LA","老挝","Laos"],
    ["BN","文莱","Brunei"],["MN","蒙古","Mongolia"],["KZ","哈萨克斯坦","Kazakhstan"],["UZ","乌兹别克斯坦","Uzbekistan"],["KG","吉尔吉斯斯坦","Kyrgyzstan"],
    ["TJ","塔吉克斯坦","Tajikistan"],["TM","土库曼斯坦","Turkmenistan"],["AZ","阿塞拜疆","Azerbaijan"],["GE","格鲁吉亚","Georgia"],["AM","亚美尼亚","Armenia"],
    ["IR","伊朗","Iran"],["IQ","伊拉克","Iraq"],["SY","叙利亚","Syria"],["LB","黎巴嫩","Lebanon"],["YE","也门","Yemen"],
    ["AF","阿富汗","Afghanistan"],["CY","塞浦路斯","Cyprus"],["MT","马耳他","Malta"],["IS","冰岛","Iceland"],["LU","卢森堡","Luxembourg"],
    ["MC","摩纳哥","Monaco"],["LI","列支敦士登","Liechtenstein"],["AD","安道尔","Andorra"],["SM","圣马力诺","San Marino"],["SK","斯洛伐克","Slovakia"],
    ["SI","斯洛文尼亚","Slovenia"],["HR","克罗地亚","Croatia"],["RS","塞尔维亚","Serbia"],["BA","波黑","Bosnia and Herzegovina"],["ME","黑山","Montenegro"],
    ["MK","北马其顿","North Macedonia"],["AL","阿尔巴尼亚","Albania"],["BG","保加利亚","Bulgaria"],["MD","摩尔多瓦","Moldova"],["BY","白俄罗斯","Belarus"],
    ["EE","爱沙尼亚","Estonia"],["LV","拉脱维亚","Latvia"],["LT","立陶宛","Lithuania"],["AO","安哥拉","Angola"],["CM","喀麦隆","Cameroon"],
    ["CI","科特迪瓦","Ivory Coast"],["SN","塞内加尔","Senegal"],["ZM","赞比亚","Zambia"],["ZW","津巴布韦","Zimbabwe"],["MZ","莫桑比克","Mozambique"],
    ["MG","马达加斯加","Madagascar"],["MU","毛里求斯","Mauritius"],["NA","纳米比亚","Namibia"],["BW","博茨瓦纳","Botswana"],["RW","卢旺达","Rwanda"],
    ["SD","苏丹","Sudan"],["LY","利比亚","Libya"],["ML","马里","Mali"],["NE","尼日尔","Niger"],["BF","布基纳法索","Burkina Faso"],
    ["BJ","贝宁","Benin"],["TG","多哥","Togo"],["GA","加蓬","Gabon"],["CG","刚果(布)","Congo"],["CD","刚果(金)","Democratic Republic of the Congo"],
    ["GN","几内亚","Guinea"],["SL","塞拉利昂","Sierra Leone"],["LR","利比里亚","Liberia"],["GM","冈比亚","Gambia"],["MR","毛里塔尼亚","Mauritania"],
    ["SO","索马里","Somalia"],["DJ","吉布提","Djibouti"],["ER","厄立特里亚","Eritrea"],["MW","马拉维","Malawi"],["LS","莱索托","Lesotho"],
    ["SZ","斯威士兰","Eswatini"],["SC","塞舌尔","Seychelles"],["CV","佛得角","Cape Verde"],["KM","科摩罗","Comoros"],["BI","布隆迪","Burundi"],
    ["TD","乍得","Chad"],["CF","中非","Central African Republic"],["GQ","赤道几内亚","Equatorial Guinea"],["GW","几内亚比绍","Guinea-Bissau"],["ST","圣多美和普林西比","Sao Tome and Principe"],
    ["SS","南苏丹","South Sudan"],["HN","洪都拉斯","Honduras"],["SV","萨尔瓦多","El Salvador"],["NI","尼加拉瓜","Nicaragua"],["BZ","伯利兹","Belize"],
    ["HT","海地","Haiti"],["TT","特立尼达和多巴哥","Trinidad and Tobago"],["BS","巴哈马","Bahamas"],["BB","巴巴多斯","Barbados"],["GY","圭亚那","Guyana"],
    ["SR","苏里南","Suriname"],["FJ","斐济","Fiji"],["PG","巴布亚新几内亚","Papua New Guinea"],["SB","所罗门群岛","Solomon Islands"],["VU","瓦努阿图","Vanuatu"],
    ["WS","萨摩亚","Samoa"],["TO","汤加","Tonga"],["MV","马尔代夫","Maldives"],["BT","不丹","Bhutan"],["TL","东帝汶","Timor-Leste"],
    ["KP","朝鲜","North Korea"],["PS","巴勒斯坦","Palestine"],["AG","安提瓜和巴布达","Antigua and Barbuda"],["DM","多米尼克","Dominica"],["GD","格林纳达","Grenada"],
    ["KN","圣基茨和尼维斯","Saint Kitts and Nevis"],["LC","圣卢西亚","Saint Lucia"],["VC","圣文森特和格林纳丁斯","Saint Vincent and the Grenadines"],
    ["FM","密克罗尼西亚","Micronesia"],["KI","基里巴斯","Kiribati"],["MH","马绍尔群岛","Marshall Islands"],["NR","瑙鲁","Nauru"],["PW","帕劳","Palau"],["TV","图瓦卢","Tuvalu"]
  ];
  var GEO_LOCAL_REGIONS: Record<string, Dyn> = {
    CN: {
      "北京市": ["朝阳区","海淀区","东城区","西城区","丰台区","通州区","大兴区","昌平区","顺义区","石景山区","房山区","门头沟区","怀柔区","平谷区","密云区","延庆区"],
      "上海市": ["浦东新区","黄浦区","徐汇区","长宁区","静安区","普陀区","虹口区","杨浦区","闵行区","宝山区","嘉定区","金山区","松江区","青浦区","奉贤区","崇明区"],
      "天津市": ["和平区","河东区","河西区","南开区","河北区","红桥区","滨海新区","东丽区","西青区","津南区","北辰区","武清区","宝坻区","静海区","宁河区","蓟州区"],
      "重庆市": ["渝中区","江北区","南岸区","沙坪坝区","九龙坡区","渝北区","巴南区","大渡口区","北碚区","万州区","涪陵区","永川区","合川区","江津区"],
      "浙江省": ["杭州市","宁波市","温州市","嘉兴市","湖州市","绍兴市","金华市","义乌市","衢州市","舟山市","台州市","丽水市","慈溪市","乐清市","瑞安市","永康市","诸暨市","海宁市","余姚市","东阳市"],
      "江苏省": ["南京市","无锡市","徐州市","常州市","苏州市","昆山市","南通市","连云港市","淮安市","盐城市","扬州市","镇江市","泰州市","宿迁市","常熟市","张家港市","江阴市","宜兴市","丹阳市"],
      "广东省": ["广州市","深圳市","珠海市","汕头市","佛山市","顺德区","韶关市","湛江市","肇庆市","江门市","茂名市","惠州市","梅州市","汕尾市","河源市","阳江市","清远市","东莞市","中山市","潮州市","揭阳市","云浮市"],
      "福建省": ["福州市","厦门市","莆田市","三明市","泉州市","晋江市","石狮市","漳州市","南平市","龙岩市","宁德市"],
      "山东省": ["济南市","青岛市","淄博市","枣庄市","东营市","烟台市","潍坊市","济宁市","泰安市","威海市","日照市","临沂市","德州市","聊城市","滨州市","菏泽市"],
      "四川省": ["成都市","自贡市","攀枝花市","泸州市","德阳市","绵阳市","广元市","遂宁市","内江市","乐山市","南充市","眉山市","宜宾市","广安市","达州市","雅安市","巴中市","资阳市"],
      "湖北省": ["武汉市","黄石市","十堰市","宜昌市","襄阳市","鄂州市","荆门市","孝感市","荆州市","黄冈市","咸宁市","随州市","恩施州"],
      "湖南省": ["长沙市","株洲市","湘潭市","衡阳市","邵阳市","岳阳市","常德市","张家界市","益阳市","郴州市","永州市","怀化市","娄底市","湘西州"],
      "河南省": ["郑州市","开封市","洛阳市","平顶山市","安阳市","鹤壁市","新乡市","焦作市","濮阳市","许昌市","漯河市","三门峡市","南阳市","商丘市","信阳市","周口市","驻马店市"],
      "河北省": ["石家庄市","唐山市","秦皇岛市","邯郸市","邢台市","保定市","张家口市","承德市","沧州市","廊坊市","衡水市"],
      "安徽省": ["合肥市","芜湖市","蚌埠市","淮南市","马鞍山市","淮北市","铜陵市","安庆市","黄山市","滁州市","阜阳市","宿州市","六安市","亳州市","池州市","宣城市"],
      "江西省": ["南昌市","景德镇市","萍乡市","九江市","新余市","鹰潭市","赣州市","吉安市","宜春市","抚州市","上饶市"],
      "陕西省": ["西安市","铜川市","宝鸡市","咸阳市","渭南市","延安市","汉中市","榆林市","安康市","商洛市"],
      "辽宁省": ["沈阳市","大连市","鞍山市","抚顺市","本溪市","丹东市","锦州市","营口市","阜新市","辽阳市","盘锦市","铁岭市","朝阳市","葫芦岛市"],
      "吉林省": ["长春市","吉林市","四平市","辽源市","通化市","白山市","松原市","白城市","延边州"],
      "黑龙江省": ["哈尔滨市","齐齐哈尔市","鸡西市","鹤岗市","双鸭山市","大庆市","伊春市","佳木斯市","七台河市","牡丹江市","黑河市","绥化市"],
      "山西省": ["太原市","大同市","阳泉市","长治市","晋城市","朔州市","晋中市","运城市","忻州市","临汾市","吕梁市"],
      "广西壮族自治区": ["南宁市","柳州市","桂林市","梧州市","北海市","防城港市","钦州市","贵港市","玉林市","百色市","贺州市","河池市","来宾市","崇左市"],
      "云南省": ["昆明市","曲靖市","玉溪市","保山市","昭通市","丽江市","普洱市","临沧市","大理州","红河州","西双版纳州"],
      "贵州省": ["贵阳市","六盘水市","遵义市","安顺市","毕节市","铜仁市","黔西南州","黔东南州","黔南州"],
      "海南省": ["海口市","三亚市","三沙市","儋州市","琼海市","文昌市","万宁市"],
      "内蒙古自治区": ["呼和浩特市","包头市","乌海市","赤峰市","通辽市","鄂尔多斯市","呼伦贝尔市","巴彦淖尔市","乌兰察布市"],
      "新疆维吾尔自治区": ["乌鲁木齐市","克拉玛依市","吐鲁番市","哈密市","昌吉州","伊犁州","喀什地区","阿克苏地区","库尔勒市"],
      "甘肃省": ["兰州市","嘉峪关市","金昌市","白银市","天水市","武威市","张掖市","平凉市","酒泉市","庆阳市","定西市","陇南市"],
      "宁夏回族自治区": ["银川市","石嘴山市","吴忠市","固原市","中卫市"],
      "青海省": ["西宁市","海东市","海西州","海北州","海南州"],
      "西藏自治区": ["拉萨市","日喀则市","昌都市","林芝市","山南市","那曲市","阿里地区"],
      "香港特别行政区": ["香港岛","九龙","新界"],
      "澳门特别行政区": ["澳门半岛","氹仔","路环"],
      "台湾省": ["台北市","新北市","桃园市","台中市","台南市","高雄市","基隆市","新竹市","嘉义市"]
    },
    US: {
      "California (加利福尼亚州)": ["Los Angeles","San Francisco","San Diego","San Jose","Sacramento"],
      "New York (纽约州)": ["New York","Buffalo","Rochester","Albany"],
      "Texas (得克萨斯州)": ["Houston","Dallas","Austin","San Antonio"],
      "Washington (华盛顿州)": ["Seattle","Tacoma","Spokane"],
      "Florida (佛罗里达州)": ["Miami","Orlando","Tampa","Jacksonville"],
      "Illinois (伊利诺伊州)": ["Chicago","Springfield"],
      "Massachusetts (马萨诸塞州)": ["Boston","Cambridge"]
    },
    JP: {
      "东京都": ["Tokyo","Shinjuku","Shibuya","Yokohama"],
      "大阪府": ["Osaka","Sakai"],
      "爱知县": ["Nagoya"],
      "京都府": ["Kyoto"],
      "福冈县": ["Fukuoka"],
      "北海道": ["Sapporo"]
    },
    GB: {
      "England (英格兰)": ["London","Manchester","Birmingham","Liverpool","Leeds"],
      "Scotland (苏格兰)": ["Edinburgh","Glasgow"],
      "Wales (威尔士)": ["Cardiff"],
      "Northern Ireland (北爱尔兰)": ["Belfast"]
    },
    KR: {
      "首尔特别市": ["Seoul"],
      "釜山广域市": ["Busan"],
      "仁川广域市": ["Incheon"],
      "京畿道": ["Suwon","Seongnam"]
    },
    SG: { "新加坡": ["Singapore"] }
  };
  var geoStatesMem: Record<string, Dyn> = {}, geoCitiesMem: Record<string, Dyn> = {}, cnGeoTreeCache = __EMP_CN_GEO_JSON__;
  function loadCnGeoTree(){
    if(cnGeoTreeCache && Object.keys(cnGeoTreeCache).length) return Promise.resolve(cnGeoTreeCache);
    if(SERVER_MODE){
      return api("/api/geo/cn").then(function(d){
        if(d && d.data && Object.keys(d.data).length){ cnGeoTreeCache = d.data; return cnGeoTreeCache; }
        return null;
      }).catch(function(): Dyn { return null; });
    }
    return Promise.resolve(null);
  }
  function getCountryEntry(iso?: Dyn){
    var code = String(iso || "CN").toUpperCase();
    return GEO_COUNTRIES.find(function(c){ return c[0] === code; }) || GEO_COUNTRIES[0];
  }
  function loadStatesForCountry(iso?: Dyn){
    var c = getCountryEntry(iso);
    if(GEO_LOCAL_REGIONS[c[0]]) return Promise.resolve(Object.keys(GEO_LOCAL_REGIONS[c[0]]));
    if(geoStatesMem[c[0]]) return Promise.resolve(geoStatesMem[c[0]]);
    var p = SERVER_MODE
      ? api("/api/geo/states?iso2=" + encodeURIComponent(c[0])).then(function(d){ return (d && Array.isArray(d.states)) ? d.states : []; })
      : fetch("https://countriesnow.space/api/v0.1/countries/states/q?iso2=" + encodeURIComponent(c[0])).then(function(r){ return r.json(); }).then(function(d){
          return (d && d.data && Array.isArray(d.data.states)) ? d.data.states.map(function(s: Dyn){ return s.name; }) : [];
        });
    return p.then(function(list){
      var out = list.length ? list : [c[1]];
      geoStatesMem[c[0]] = out;
      return out;
    }).catch(function(){ return [c[1]]; });
  }
  function loadCitiesForState(iso: Dyn, stateName?: Dyn){
    var c = getCountryEntry(iso);
    if(GEO_LOCAL_REGIONS[c[0]] && GEO_LOCAL_REGIONS[c[0]][stateName]){
      return Promise.resolve(GEO_LOCAL_REGIONS[c[0]][stateName]);
    }
    var ck = c[0] + "|" + stateName;
    if(geoCitiesMem[ck]) return Promise.resolve(geoCitiesMem[ck]);
    var stParam = (stateName && stateName !== c[1]) ? stateName : "";
    var p = SERVER_MODE
      ? api("/api/geo/cities?country=" + encodeURIComponent(c[2]) + (stParam ? ("&state=" + encodeURIComponent(stParam)) : "")).then(function(d){ return (d && Array.isArray(d.cities)) ? d.cities : []; })
      : fetch(stParam
          ? ("https://countriesnow.space/api/v0.1/countries/state/cities/q?country=" + encodeURIComponent(c[2]) + "&state=" + encodeURIComponent(stParam))
          : ("https://countriesnow.space/api/v0.1/countries/cities/q?country=" + encodeURIComponent(c[2]))
        ).then(function(r){ return r.json(); }).then(function(d){ return (d && Array.isArray(d.data)) ? d.data : []; });
    return p.then(function(list){
      var out = list.length ? list : [stParam || c[2]];
      geoCitiesMem[ck] = out;
      return out;
    }).catch(function(){ return [stParam || c[1]]; });
  }
  function mapWmoWeather(code: Dyn, isDay?: Dyn){
    var c = Number(code) || 0;
    if(c === 0) return isDay === false ? { text:"晴夜", theme:"night", icon:"night" } : { text:"晴天", theme:"sunny", icon:"sunny" };
    if(c <= 3) return { text: c === 3 ? "阴天" : "多云", theme:"cloudy", icon:"cloudy" };
    if(c === 45 || c === 48) return { text:"大雾", theme:"fog", icon:"fog" };
    if((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return { text: c >= 63 || c >= 81 ? "中大雨" : "小雨", theme:"rain", icon:"rain" };
    if((c >= 71 && c <= 77) || c === 85 || c === 86) return { text:"小雪", theme:"snow", icon:"snow" };
    if(c >= 95) return { text:"雷阵雨", theme:"thunder", icon:"thunder" };
    return { text:"多云", theme:"cloudy", icon:"cloudy" };
  }
  function windDesc(speed: Dyn, deg?: Dyn){
    var dirs = ["北风","东北风","东风","东南风","南风","西南风","西风","西北风"];
    var d = dirs[Math.round(((Number(deg) || 0) % 360) / 45) % 8];
    var s = Number(speed) || 0;
    var lv = s < 1 ? 0 : s < 6 ? 1 : s < 12 ? 2 : s < 20 ? 3 : s < 29 ? 4 : s < 39 ? 5 : s < 50 ? 6 : 7;
    return d + " " + lv + "级";
  }
  function weatherIconSvg(kind?: Dyn){
    if(kind === "sunny") return '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="6.8" fill="currentColor" stroke="none"/><path d="M18 4v3.4M18 28.6V32M4 18h3.4M28.6 18H32M8.1 8.1l2.4 2.4M25.5 25.5l2.4 2.4M27.9 8.1l-2.4 2.4M10.5 25.5l-2.4 2.4" stroke-width="2.2"/></svg>';
    if(kind === "night") return '<svg viewBox="0 0 36 36"><path d="M25.5 22.8A10.2 10.2 0 0 1 13.2 10.5a10.2 10.2 0 1 0 12.3 12.3Z" fill="rgba(254,243,199,.25)"/><path d="M24 8v3M22.5 9.5h3"/></svg>';
    if(kind === "thunder") return '<svg viewBox="0 0 36 36"><path d="M10.5 23h16a5 5 0 0 0 .8-9.9 7.2 7.2 0 0 0-13.9-1.7A5.6 5.6 0 0 0 10.5 23Z"/><path d="M18.5 23l-2.5 5h3.5l-2 5" stroke="#FDE047"/></svg>';
    if(kind === "rain") return '<svg viewBox="0 0 36 36"><path d="M10.5 22h16a5 5 0 0 0 .8-9.9 7.2 7.2 0 0 0-13.9-1.7A5.6 5.6 0 0 0 10.5 22Z"/><path d="M13 26l-1.5 4M18.5 26l-1.5 4M24 26l-1.5 4" stroke="#93C5FD"/></svg>';
    if(kind === "snow") return '<svg viewBox="0 0 36 36"><path d="M10.5 22h16a5 5 0 0 0 .8-9.9 7.2 7.2 0 0 0-13.9-1.7A5.6 5.6 0 0 0 10.5 22Z"/><circle cx="13" cy="27.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="29.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="24" cy="27.5" r="1.4" fill="currentColor" stroke="none"/></svg>';
    if(kind === "fog") return '<svg viewBox="0 0 36 36"><path d="M10.5 19h15a4.5 4.5 0 0 0 .5-9 6.5 6.5 0 0 0-12.5-1.5A5 5 0 0 0 10.5 19Z"/><path d="M8 23.5h20M10 27.5h16"/></svg>';
    return '<svg viewBox="0 0 36 36"><path d="M10.5 25h16a5 5 0 0 0 .8-9.9 7.2 7.2 0 0 0-13.9-1.7A5.6 5.6 0 0 0 10.5 25Z" fill="rgba(255,255,255,.16)"/></svg>';
  }
  function weatherBgSvg(theme?: Dyn){
    if(theme === "sunny"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs>' +
          '<radialGradient id="wxSunGlow" cx="78%" cy="18%" r="48%"><stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.78"/><stop offset="35%" stop-color="#FDE68A" stop-opacity="0.36"/><stop offset="100%" stop-color="#60A5FA" stop-opacity="0"/></radialGradient>' +
          '<filter id="wxBlurS"><feGaussianBlur stdDeviation="14"/></filter>' +
          '<filter id="wxBlurL"><feGaussianBlur stdDeviation="24"/></filter>' +
        '</defs>' +
        '<rect class="wx-anim-sun" width="1200" height="180" fill="url(#wxSunGlow)"/>' +
        '<g class="wx-anim-drift-slow" filter="url(#wxBlurL)" fill="#FFFFFF" opacity="0.46">' +
          '<ellipse cx="890" cy="48" rx="180" ry="62"/><ellipse cx="1060" cy="76" rx="190" ry="74"/><ellipse cx="760" cy="112" rx="140" ry="52"/>' +
        '</g>' +
        '<g class="wx-anim-drift" filter="url(#wxBlurS)" fill="#FFFFFF" opacity="0.54">' +
          '<circle cx="845" cy="60" r="46"/><circle cx="915" cy="44" r="58"/><circle cx="995" cy="58" r="54"/><circle cx="1080" cy="48" r="64"/><circle cx="1145" cy="84" r="52"/>' +
        '</g>' +
      '</svg>';
    }
    if(theme === "cloudy"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs>' +
          '<radialGradient id="wxCldSun" cx="68%" cy="22%" r="36%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.60"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>' +
          '<filter id="wxCldB"><feGaussianBlur stdDeviation="18"/></filter>' +
        '</defs>' +
        '<rect width="1200" height="180" fill="url(#wxCldSun)"/>' +
        '<g class="wx-anim-drift" filter="url(#wxCldB)" fill="#E2EEFA">' +
          '<ellipse cx="640" cy="34" rx="220" ry="60" opacity="0.40"/>' +
          '<ellipse cx="880" cy="54" rx="240" ry="72" opacity="0.50"/>' +
          '<ellipse cx="1100" cy="40" rx="210" ry="68" opacity="0.56"/>' +
        '</g>' +
        '<g class="wx-anim-drift-slow" filter="url(#wxCldB)" fill="#E2EEFA">' +
          '<ellipse cx="980" cy="128" rx="260" ry="56" opacity="0.32"/>' +
          '<ellipse cx="260" cy="154" rx="240" ry="50" opacity="0.18"/>' +
        '</g>' +
      '</svg>';
    }
    if(theme === "thunder"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs>' +
          '<radialGradient id="wxThGlow" cx="68%" cy="28%" r="36%"><stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.78"/><stop offset="35%" stop-color="#93C5FD" stop-opacity="0.32"/><stop offset="100%" stop-color="#1E293B" stop-opacity="0"/></radialGradient>' +
          '<filter id="wxThB"><feGaussianBlur stdDeviation="16"/></filter>' +
        '</defs>' +
        '<rect class="wx-anim-bolt" width="1200" height="180" fill="url(#wxThGlow)"/>' +
        '<g class="wx-anim-drift" filter="url(#wxThB)" fill="#CBD5E1">' +
          '<ellipse cx="610" cy="52" rx="190" ry="44" opacity="0.36"/><ellipse cx="770" cy="44" rx="170" ry="42" opacity="0.30"/><ellipse cx="980" cy="60" rx="210" ry="48" opacity="0.26"/>' +
        '</g>' +
        '<g class="wx-anim-rain" stroke="#93C5FD" stroke-opacity="0.38" stroke-width="1.6">' +
          '<line x1="650" y1="68" x2="640" y2="176"/><line x1="690" y1="66" x2="680" y2="176"/><line x1="748" y1="68" x2="738" y2="176"/><line x1="810" y1="74" x2="800" y2="176"/>' +
        '</g>' +
        '<g class="wx-anim-rain-b" stroke="#93C5FD" stroke-opacity="0.32" stroke-width="1.5">' +
          '<line x1="668" y1="74" x2="658" y2="176"/><line x1="726" y1="72" x2="716" y2="176"/><line x1="774" y1="78" x2="764" y2="176"/><line x1="870" y1="70" x2="860" y2="176"/>' +
        '</g>' +
        '<path class="wx-anim-bolt" d="M840 16 L818 68 L836 68 L814 128 L854 60 L834 60 Z" fill="#FEF08A" opacity="0.65"/>' +
      '</svg>';
    }
    if(theme === "rain"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs><filter id="wxRainB"><feGaussianBlur stdDeviation="5"/></filter><filter id="wxRainB2"><feGaussianBlur stdDeviation="12"/></filter></defs>' +
        '<g filter="url(#wxRainB2)" fill="#E2E8F0">' +
          '<circle cx="680" cy="112" r="24" opacity="0.22"/><circle cx="742" cy="136" r="18" opacity="0.24"/><circle cx="815" cy="96" r="30" opacity="0.16"/>' +
          '<circle cx="960" cy="128" r="22" opacity="0.22"/><circle cx="1040" cy="76" r="28" opacity="0.18"/><circle cx="1120" cy="132" r="20" opacity="0.24"/>' +
        '</g>' +
        '<g filter="url(#wxRainB)" fill="#FFFFFF">' +
          '<circle cx="712" cy="84" r="7" opacity="0.45"/><circle cx="778" cy="118" r="9" opacity="0.38"/><circle cx="860" cy="64" r="6" opacity="0.48"/>' +
          '<circle cx="920" cy="104" r="10" opacity="0.32"/><circle cx="1010" cy="140" r="8" opacity="0.42"/><circle cx="1088" cy="96" r="7" opacity="0.46"/>' +
        '</g>' +
        '<g class="wx-anim-rain" stroke="#CBD5E1" stroke-opacity="0.34" stroke-width="1.5" stroke-linecap="round">' +
          '<line x1="640" y1="8" x2="622" y2="74"/><line x1="810" y1="4" x2="790" y2="78"/><line x1="985" y1="10" x2="966" y2="86"/><line x1="1150" y1="26" x2="1132" y2="98"/>' +
        '</g>' +
        '<g class="wx-anim-rain-b" stroke="#CBD5E1" stroke-opacity="0.26" stroke-width="1.4" stroke-linecap="round">' +
          '<line x1="720" y1="18" x2="702" y2="88"/><line x1="895" y1="22" x2="876" y2="94"/><line x1="1075" y1="16" x2="1056" y2="90"/>' +
        '</g>' +
      '</svg>';
    }
    if(theme === "night"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs>' +
          '<radialGradient id="wxMoonHalo" cx="74%" cy="38%" r="32%"><stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.46"/><stop offset="55%" stop-color="#38BDF8" stop-opacity="0.14"/><stop offset="100%" stop-color="#0F172A" stop-opacity="0"/></radialGradient>' +
          '<radialGradient id="wxMoonDisk" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="70%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#94A3B8"/></radialGradient>' +
          '<filter id="wxNightMist"><feGaussianBlur stdDeviation="14"/></filter>' +
        '</defs>' +
        '<rect class="wx-anim-sun" width="1200" height="180" fill="url(#wxMoonHalo)"/>' +
        '<circle cx="888" cy="68" r="38" fill="url(#wxMoonDisk)" opacity="0.94"/>' +
        '<circle cx="876" cy="58" r="9" fill="#94A3B8" opacity="0.28"/><circle cx="898" cy="76" r="12" fill="#94A3B8" opacity="0.22"/><circle cx="872" cy="80" r="6" fill="#94A3B8" opacity="0.24"/>' +
        '<g class="wx-anim-star" fill="#FFFFFF"><circle cx="620" cy="28" r="1.6"/><circle cx="790" cy="22" r="1.8"/><circle cx="1080" cy="46" r="1.5"/></g>' +
        '<g class="wx-anim-star-b" fill="#FFFFFF"><circle cx="710" cy="42" r="1.4"/><circle cx="990" cy="30" r="1.7"/><circle cx="1140" cy="24" r="1.8"/></g>' +
        '<path d="M560 180 Q690 108 820 144 T1060 112 L1200 142 L1200 180 Z" fill="#071A2F" opacity="0.72"/>' +
        '<ellipse class="wx-anim-drift-slow" cx="860" cy="148" rx="280" ry="26" fill="#7DD3FC" opacity="0.18" filter="url(#wxNightMist)"/>' +
      '</svg>';
    }
    if(theme === "snow"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs><filter id="wxSnowB"><feGaussianBlur stdDeviation="3.5"/></filter><filter id="wxSnowMist"><feGaussianBlur stdDeviation="18"/></filter></defs>' +
        '<ellipse cx="920" cy="168" rx="340" ry="44" fill="#FFFFFF" opacity="0.24" filter="url(#wxSnowMist)"/>' +
        '<g class="wx-anim-snow-b" filter="url(#wxSnowB)" fill="#FFFFFF" opacity="0.54">' +
          '<circle cx="650" cy="44" r="5.5"/><circle cx="745" cy="96" r="7"/><circle cx="840" cy="36" r="6"/><circle cx="930" cy="112" r="8"/><circle cx="1030" cy="54" r="6.5"/><circle cx="1125" cy="92" r="7.5"/>' +
        '</g>' +
        '<g class="wx-anim-snow" fill="#FFFFFF" opacity="0.86">' +
          '<circle cx="610" cy="28" r="2.2"/><circle cx="688" cy="76" r="2.8"/><circle cx="720" cy="142" r="2.4"/><circle cx="795" cy="62" r="3.2"/><circle cx="825" cy="128" r="2.2"/>' +
          '<circle cx="885" cy="88" r="3"/><circle cx="965" cy="34" r="2.5"/><circle cx="998" cy="138" r="2.8"/><circle cx="1070" cy="82" r="3.2"/><circle cx="1110" cy="28" r="2.2"/><circle cx="1158" cy="126" r="2.6"/>' +
        '</g>' +
      '</svg>';
    }
    if(theme === "fog"){
      return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice">' +
        '<defs><filter id="wxFogB"><feGaussianBlur stdDeviation="20"/></filter></defs>' +
        '<g class="wx-anim-drift" filter="url(#wxFogB)" fill="#E2E8F0">' +
          '<ellipse cx="780" cy="52" rx="340" ry="42" opacity="0.28"/>' +
          '<ellipse cx="640" cy="148" rx="320" ry="38" opacity="0.24"/>' +
        '</g>' +
        '<g class="wx-anim-drift-slow" filter="url(#wxFogB)" fill="#E2E8F0">' +
          '<ellipse cx="960" cy="108" rx="380" ry="48" opacity="0.36"/>' +
        '</g>' +
      '</svg>';
    }
    return '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice"><defs><filter id="wxSandB"><feGaussianBlur stdDeviation="22"/></filter></defs><g class="wx-anim-sand" filter="url(#wxSandB)" fill="#FDE68A" opacity="0.28"><ellipse cx="860" cy="64" rx="320" ry="56"/><ellipse cx="1040" cy="128" rx="280" ry="50"/></g></svg>';
  }
  function fetchWeatherForLoc(loc: Dyn, force?: Dyn){
    var cfg = loc || readWeatherLoc();
    var nowMs = Date.now();
    if(!force && state.weather && state.weather._key === (cfg.city + "|" + cfg.lat + "|" + cfg.lon) && (nowMs - (state.weather._ts || 0)) < 10 * 60 * 1000){
      renderOverviewWeather();
      return Promise.resolve(state.weather);
    }
    var reqP;
    if(SERVER_MODE){
      var qs = [];
      if(cfg.city) qs.push("city=" + encodeURIComponent(cfg.cityName && cfg.cityName !== "市辖区" ? cfg.cityName : cfg.city));
      if(cfg.stateName) qs.push("province=" + encodeURIComponent(cfg.stateName));
      if(cfg.districtName) qs.push("district=" + encodeURIComponent(cfg.districtName));
      if(cfg.countryIso) qs.push("country=" + encodeURIComponent(cfg.countryIso));
      if(force) qs.push("force=1");
      if(isFinite(Number(cfg.lat)) && isFinite(Number(cfg.lon))){
        qs.push("lat=" + encodeURIComponent(cfg.lat));
        qs.push("lon=" + encodeURIComponent(cfg.lon));
      }
      reqP = api("/api/weather?" + qs.join("&"));
    }else{
      var lat = isFinite(Number(cfg.lat)) ? Number(cfg.lat) : 39.9042;
      var lon = isFinite(Number(cfg.lon)) ? Number(cfg.lon) : 116.4074;
      var pGeo;
      if(!isFinite(Number(cfg.lat)) && (cfg.city || cfg.cityName || cfg.stateName)){
        var rawCandidates = [cfg.districtName, cfg.cityName, cfg.stateName, cfg.city].filter(Boolean);
        var qNames: Dyn = [];
        rawCandidates.forEach(function(s){
          var t1 = String(s).trim();
          var t2 = t1.replace(/(省|市|自治区|特别行政区|区|县)$/g, "").trim();
          if(t1 && qNames.indexOf(t1) < 0) qNames.push(t1);
          if(t2 && qNames.indexOf(t2) < 0) qNames.push(t2);
        });
        var ccQ = cfg.countryIso ? ("&countryCode=" + encodeURIComponent(cfg.countryIso)) : "";
        pGeo = (function tryNext(i): Dyn {
          if(i >= qNames.length) return Promise.resolve({ lat:lat, lon:lon, city:cfg.city || "北京市" });
          return fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(qNames[i]) + "&count=1&language=zh&format=json" + ccQ)
            .then(function(r){ return r.json(); })
            .then(function(g): Dyn {
              if(g && g.results && g.results[0]) return { lat:g.results[0].latitude, lon:g.results[0].longitude, city:cfg.city || g.results[0].name };
              return tryNext(i + 1);
            }).catch(function(){ return tryNext(i + 1); });
        })(0);
      }else if(isFinite(Number(cfg.lat)) && isFinite(Number(cfg.lon)) && !cfg.city){
        pGeo = fetch("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon) + "&zoom=10&accept-language=zh-CN")
          .then(function(r){ return r.json(); })
          .then(function(rev){
            var addr = (rev && rev.address) || {};
            var c1 = addr.city || addr.town || addr.county || addr.state || "";
            var c2 = addr.suburb || addr.district || addr.city_district || "";
            return { lat:lat, lon:lon, city:(c1 && c2 && c1 !== c2) ? (c1 + c2) : (c1 || c2 || "当前位置") };
          }).catch(function(){ return { lat:lat, lon:lon, city:"当前位置" }; });
      }else{
        pGeo = Promise.resolve({ lat:lat, lon:lon, city:cfg.city || "北京市" });
      }
      reqP = pGeo.then(function(pos: Dyn){
        return fetch("https://api.open-meteo.com/v1/forecast?latitude=" + pos.lat + "&longitude=" + pos.lon + "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1")
          .then(function(r){ return r.json(); })
          .then(function(wx){
            var cur = (wx && wx.current) || {}, daily = (wx && wx.daily) || {};
            var code = Number(cur.weather_code) || 0, isDay = cur.is_day !== 0;
            var wmoMap: Record<string, Dyn> = { 0: isDay ? "晴天" : "晴夜", 1:"晴间多云", 2:"多云", 3:"阴天", 45:"大雾", 48:"冻雾", 51:"小毛毛雨", 53:"毛毛雨", 55:"浓毛毛雨", 61:"小雨", 63:"中雨", 65:"大雨", 71:"小雪", 73:"中雪", 75:"大雪", 80:"阵雨", 81:"强阵雨", 95:"雷阵雨" };
            return {
              ok: true, city: pos.city, lat: pos.lat, lon: pos.lon,
              temp: isFinite(Number(cur.temperature_2m)) ? Math.round(Number(cur.temperature_2m)) : null,
              minTemp: daily.temperature_2m_min && isFinite(Number(daily.temperature_2m_min[0])) ? Math.round(Number(daily.temperature_2m_min[0])) : null,
              maxTemp: daily.temperature_2m_max && isFinite(Number(daily.temperature_2m_max[0])) ? Math.round(Number(daily.temperature_2m_max[0])) : null,
              code: code,
              descText: wmoMap[code] || "多云",
              windSpeed: Number(cur.wind_speed_10m) || 0,
              windDir: Number(cur.wind_direction_10m) || 0,
              isDay: isDay
            };
          });
      });
    }
    return reqP.then(function(data: Dyn){
      if(data && data.ok){
        if(data.city && (!cfg.city || cfg.mode === "auto")){
          cfg.city = data.city; cfg.lat = data.lat; cfg.lon = data.lon;
          saveWeatherLoc(cfg);
        }
        data._key = cfg.city + "|" + cfg.lat + "|" + cfg.lon;
        data._ts = Date.now();
        state.weather = data;
      }else{
        state.weather = Object.assign({ ok:false, city: cfg.city || "北京市" }, data || {});
      }
      renderOverviewWeather();
      return state.weather;
    }).catch(function(){
      state.weather = { ok:false, offline:true, city: cfg.city || "北京市" };
      renderOverviewWeather();
      return state.weather;
    });
  }
  function renderOverviewWeather(){
    var loc = readWeatherLoc();
    var wx = state.weather;
    var hero = $("ovHeroBanner");
    if(!hero) return;
    if($("ovWxCityName")) $("ovWxCityName").textContent = (wx && wx.city) || loc.city || "北京市";
    if(wx && wx.ok){
      var info = mapWmoWeather(wx.code, wx.isDay);
      hero.setAttribute("data-wx-theme", info.theme);
      if($("ovHeroBg")) $("ovHeroBg").innerHTML = weatherBgSvg(info.theme);
      if($("ovWxIcon")){
        $("ovWxIcon").innerHTML = weatherIconSvg(info.icon);
        $("ovWxIcon").classList.toggle("is-sun", info.icon === "sunny");
      }
      if($("ovWxTemp")) $("ovWxTemp").textContent = (wx.temp != null ? wx.temp : "--") + "°";
      if($("ovWxDesc")) $("ovWxDesc").textContent = wx.descText || info.text;
      if($("ovWxTag")){
        var wt = wx.windText || windDesc(wx.windSpeed, wx.windDir);
        $("ovWxTag").textContent = wt;
        $("ovWxTag").hidden = !wt;
      }
      if($("ovWxRange")){
        $("ovWxRange").textContent = (wx.minTemp != null && wx.maxTemp != null) ? (wx.minTemp + "° | " + wx.maxTemp + "°") : "";
      }
    }else{
      var h = new Date().getHours();
      var fallbackTheme = (h >= 19 || h < 6) ? "night" : "cloudy";
      hero.setAttribute("data-wx-theme", fallbackTheme);
      if($("ovHeroBg")) $("ovHeroBg").innerHTML = weatherBgSvg(fallbackTheme);
      if($("ovWxIcon")){
        $("ovWxIcon").innerHTML = weatherIconSvg(fallbackTheme === "night" ? "night" : "cloudy");
        $("ovWxIcon").classList.remove("is-sun");
      }
      if($("ovWxTemp")) $("ovWxTemp").textContent = "--°";
      if($("ovWxDesc")) $("ovWxDesc").textContent = wx ? (wx.notFound ? "地址未识别" : "离线模式") : "获取中…";
      if($("ovWxTag")) $("ovWxTag").hidden = true;
      if($("ovWxRange")) $("ovWxRange").textContent = "";
    }
  }
  var DAILY_QUOTES = [
    "把琐事理顺，把时间留给更重要的判断。",
    "每一份精准的数据，都是高效交付的起点。",
    "保持节奏，稳步推进今天的每一笔订单。",
    "清晰有序的产品库，是团队协作最好的底气。",
    "专注当下最重要的事，其余交给流程与工具。",
    "日拱一卒，功不唐捐，今天也元气满满。",
    "细节决定品质，效率成就口碑。",
    "让复杂归于简单，让每一天都游刃有余。",
    "好的管理，从每一件商品的精准建档开始。",
    "轻装上阵，保持专注，静待好消息。",
    "以终为始，把每一件小事做到位。",
    "心中有数，手里不慌，稳稳推进今日进度。",
    "越是繁忙，越要保持从容与条理。",
    "每一次核对与优化，都在为未来节省时间。",
    "保持热爱，奔赴下一场山海与订单。",
    "把标准立起来，效率自然跑起来。",
    "不积跬步，无以至千里；做好今日每一单。",
    "状态在线，思路清晰，祝今天工作顺利。",
    "用对的方法做对的事，事半功倍。",
    "繁杂之中见秩序，细微之处见专业。",
    "每一份用心打磨，终将化作客户的信赖。",
    "忙而不乱，稳中求进，今天也要加油。",
    "精简流程，聚焦价值，让工作更轻松。",
    "向阳而生，循光而行，保持好心情。",
    "库存有底，交付有期，从容应对每一天。",
    "今天的小进步，是明天大跃迁的铺垫。",
    "行稳致远，久久为功，祝你今日顺遂。",
    "把专业留在细节里，把微笑留给生活。",
    "高效不是赶时间，而是减少无谓的消耗。",
    "新的一天，保持好奇与笃定，继续前行。",
    "凡事有交代，件件有着落，事事有回音。"
  ];
  function getDailyQuote(now?: Dyn){
    var d = now || new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    var dayIdx = Math.floor((Number(d) - Number(start)) / 86400000);
    return DAILY_QUOTES[(dayIdx + d.getFullYear()) % DAILY_QUOTES.length];
  }
  function updateHeroClock(){
    var u = state.currentUser;
    var now = new Date(), hr = now.getHours();
    var p = function(x: Dyn){ return x < 10 ? "0" + x : "" + x; };
    var greet = hr < 6 ? "凌晨好！" : hr < 11 ? "早上好！" : hr < 13 ? "中午好！" : hr < 18 ? "下午好！" : "晚上好！";
    var weekNames = ["星期日","星期一","星期二","星期三","星期四","星期五","星期六"];
    var timeTxt = p(hr) + ":" + p(now.getMinutes()) + ":" + p(now.getSeconds());
    var dateTxt = now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日 " + weekNames[now.getDay()];
    var uName = u ? (u.name || u.account) : "同事";
    if($("ovHeroAvatar")) paintAvatar($("ovHeroAvatar"), u);
    if($("ovHeroGreet")) $("ovHeroGreet").textContent = greet + " " + uName;
    if($("ovHeroRoleDate")) $("ovHeroRoleDate").textContent = getDailyQuote(now);
    if($("ovWxClock")) $("ovWxClock").textContent = timeTxt;
    if($("ovWxDate")) $("ovWxDate").textContent = dateTxt;
  }
  function orderBelongsToUser(o: Dyn, u?: Dyn){
    if(!u) return false;
    var acc = String(u.account || "").trim().toLowerCase();
    var nm = String(u.name || "").trim().toLowerCase();
    var mk = String(o.maker || "").trim().toLowerCase();
    var cb = String(o.createdBy || "").trim().toLowerCase();
    return (cb && cb === acc) || (mk && (mk === nm || mk === acc));
  }
  function productBelongsToUser(r: Dyn, u?: Dyn){
    if(!u) return false;
    var acc = String(u.account || "").trim().toLowerCase();
    var nm = String(u.name || "").trim().toLowerCase();
    var ra = String(r["录入账号"] || "").trim().toLowerCase();
    var ro = String(r["负责人"] || "").trim().toLowerCase();
    return (ra && ra === acc) || (ro && (ro === nm || ro === acc));
  }
  function parseDateSafe(str?: Dyn){
    var s = String(str || "").trim();
    if(!s) return null;
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2}))?/.exec(s);
    if(m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0));
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  function getOvFilteredRows(){
    return state.all.slice();
  }
  function renderDonutSvg(items: Dyn, total?: Dyn){
    if(!items.length || !total){
      return '<div style="padding:28px 0;text-align:center;color:var(--ink-3);font-size:13px">当前筛选下暂无分类产品数据</div>';
    }
    var r = 56, cx = 80, cy = 80, C = 2 * Math.PI * r, offset = 0;
    var arcs = items.map(function(it: Dyn, i: Dyn){
      var color = OV_PALETTE[i % OV_PALETTE.length];
      var len = Math.max(0, (it.v / total) * C);
      var gap = items.length > 1 ? Math.min(2.5, len * 0.15) : 0;
      var dash = Math.max(0.5, len - gap);
      var seg = '<circle class="ov-donut-slice" cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="20" ' +
        'stroke-dasharray="'+dash.toFixed(2)+' '+(C - dash).toFixed(2)+'" stroke-dashoffset="'+(-offset).toFixed(2)+'" ' +
        'transform="rotate(-90 '+cx+' '+cy+')"' + (it.id ? (' data-ov-cat-jump="'+esc(it.id)+'"') : '') + '>' +
        '<title>'+esc(it.k)+'：'+it.v+' 条 ('+Math.round(it.v/total*100)+'%)</title></circle>';
      offset += len;
      return seg;
    }).join("");
    var legend = items.map(function(it: Dyn, i: Dyn){
      var color = OV_PALETTE[i % OV_PALETTE.length];
      var pct = Math.round(it.v / total * 100);
      var attr = it.id ? (' data-ov-cat-jump="'+esc(it.id)+'"') : '';
      return '<button class="ov-legend-item" type="button"'+attr+'><span class="ov-legend-dot" style="background:'+color+'"></span>' +
        '<span class="ov-legend-name" title="'+esc(it.k)+'">'+esc(it.k)+'</span>' +
        '<span class="ov-legend-val">'+it.v+' · '+pct+'%</span></button>';
    }).join("");
    return '<div class="ov-donut-wrap">' +
      '<svg class="ov-donut-svg" viewBox="0 0 160 160" role="img" aria-label="产品分类分布环形图">' +
        '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="var(--surface-hover)" stroke-width="20"/>' +
        arcs +
        '<text x="80" y="75" text-anchor="middle" fill="var(--ink)" font-size="22" font-weight="700">'+total+'</text>' +
        '<text x="80" y="95" text-anchor="middle" fill="var(--ink-3)" font-size="11">SKU 总数</text>' +
      '</svg>' +
      '<div class="ov-legend">'+legend+'</div>' +
    '</div>';
  }
  function renderTrendSvg(points: Dyn, strokeColor?: Dyn){
    var W = 460, H = 192, padL = 34, padR = 16, padT = 22, padB = 28;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var maxV = Math.max(4, Math.max.apply(null, points.map(function(p: Dyn){ return p.v; })));
    var grid = [0, 0.5, 1].map(function(t){
      var y = (padT + plotH * (1 - t)).toFixed(1), val = Math.round(maxV * t);
      return '<line x1="'+padL+'" y1="'+y+'" x2="'+(W - padR)+'" y2="'+y+'" stroke="var(--border)" stroke-dasharray="'+(t===0?'':'3 3')+'"/>' +
        '<text x="'+(padL - 6)+'" y="'+(Number(y) + 3.5).toFixed(1)+'" text-anchor="end" fill="var(--ink-3)" font-size="10.5">'+val+'</text>';
    }).join("");
    var coords = points.map(function(p: Dyn, idx: Dyn){
      var x = padL + (points.length > 1 ? (plotW * idx / (points.length - 1)) : plotW / 2);
      var y = padT + plotH * (1 - p.v / maxV);
      return { x:x, y:y, v:p.v, label:p.label };
    });
    var lineD = coords.map(function(c: Dyn, i: Dyn){ return (i===0?"M":"L") + c.x.toFixed(1) + "," + c.y.toFixed(1); }).join(" ");
    var areaD = lineD + " L" + coords[coords.length-1].x.toFixed(1) + "," + (padT + plotH) + " L" + coords[0].x.toFixed(1) + "," + (padT + plotH) + " Z";
    var dots = coords.map(function(c: Dyn){
      return '<circle cx="'+c.x.toFixed(1)+'" cy="'+c.y.toFixed(1)+'" r="4" fill="var(--surface)" stroke="'+strokeColor+'" stroke-width="2.5"><title>'+c.label+'：'+c.v+'</title></circle>' +
        '<text x="'+c.x.toFixed(1)+'" y="'+(c.y - 9).toFixed(1)+'" text-anchor="middle" fill="var(--ink-2)" font-size="11" font-weight="600">'+c.v+'</text>' +
        '<text x="'+c.x.toFixed(1)+'" y="'+(H - 8)+'" text-anchor="middle" fill="var(--ink-3)" font-size="11">'+c.label+'</text>';
    }).join("");
    var gid = "ovGrad_" + strokeColor.replace(/[^a-zA-Z0-9]/g, "");
    return '<svg class="ov-trend-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="近6个月趋势折线图">' +
      '<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="'+strokeColor+'" stop-opacity="0.24"/><stop offset="100%" stop-color="'+strokeColor+'" stop-opacity="0.01"/></linearGradient></defs>' +
      grid +
      '<path d="'+areaD+'" fill="url(#'+gid+')"/>' +
      '<path d="'+lineD+'" fill="none" stroke="'+strokeColor+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      dots +
    '</svg>';
  }
  function openOverviewAuditDetail(auditId?: Dyn){
    var item = (state.audit || []).find(function(x: Dyn){ return x.id === auditId; });
    if(!item) return;
    $("ovAuditTitle").textContent = "变更明细 · " + (item.type || "变更");
    $("ovAuditSub").textContent = (item.time || "—") + " · 操作人：" + (item.operator || "系统");
    var rec = findRecord(item.code);
    if(!rec && item.code){
      var base = String(item.code).split("::")[0];
      rec = state.all.find(function(r: Dyn){ return r["产品货号"] === base; }) || null;
    }
    var prodHtml = rec ? (function(){
      var ext = getExt(rec), cat = getCatById(ext.categoryId);
      return '<div class="ov-diff-box"><h4>当前产品最新状态</h4>' +
        '<div><strong>货号：</strong>'+esc(rec["产品货号"])+(rec["SKU号"]?' ['+esc(rec["SKU号"])+']':'')+'</div>' +
        '<div><strong>名称：</strong>'+esc(rec["产品中文名称"] || "—")+'</div>' +
        '<div><strong>分类 / 规格：</strong>'+esc(cat ? cat.name : "未分配")+' · '+esc(rec["产品规格"] || "—")+'</div>' +
        '<div><strong>当前单价 / 库存：</strong>'+esc(rec["成本货币"]||"RMB")+' '+formatPrice(rec["产品成本价"])+' · 库存 '+ext.stock+'（安全 '+ext.safetyStock+'）</div>' +
      '</div>';
    })() : '<div class="ov-diff-box"><h4>关联档案</h4><div style="color:var(--ink-3)">该条日志为批量操作、单据记录或对应产品已删除。</div></div>';

    $("ovAuditBody").innerHTML = '<div class="ov-diff-grid">' +
      '<div class="ov-diff-box"><h4>本次变更记录</h4>' +
        '<div><strong>操作类型：</strong>'+esc(item.type || "—")+'</div>' +
        '<div><strong>对象编码：</strong>'+esc(item.code || "—")+'</div>' +
        '<div><strong>对象名称：</strong>'+esc(item.name || "—")+'</div>' +
        '<div><strong>变更内容：</strong>'+esc(item.change || "—")+'</div>' +
        '<div><strong>详细说明：</strong>'+esc(item.detail || "—")+'</div>' +
      '</div>' + prodHtml + '</div>';
    var goBtn = $("ovAuditGoProd");
    goBtn.hidden = !rec;
    goBtn.onclick = rec ? function(){ closeOverlay("ovAuditOverlay"); openDetail(recordKeyOf(rec)); } : null;
    openOverlay("ovAuditOverlay");
  }

  function renderOverview(){
    updateHeroClock();
    if(!ovClockTimer){
      ovClockTimer = setInterval(function(){ if(state.pageId === "overview") updateHeroClock(); }, 1000);
    }
    fetchWeatherForLoc(readWeatherLoc(), false);

    /* 顶部 Hero 当前员工待办统计（跟随当前登录员工账号） */
    var u = state.currentUser, today = todayStr();
    var myOrders = (state.orders || []).filter(function(o: Dyn){ return orderBelongsToUser(o, u); });
    var myDraftCnt = 0, myOrderedCnt = 0, myUnpaidCnt = 0;
    var creditTotals: Record<string, Dyn> = {};
    (state.orders || []).forEach(function(o: Dyn){
      if((o.payment || "账期") !== "账期" || o.status === "draft") return;
      var ym = String(o.orderDate || o.createdAt || "").slice(0, 7);
      var sk = o.supplierId || ("name:" + String(o.supplierName || "未指定供应商").trim());
      var bk = billKeyOf(ym, sk);
      creditTotals[bk] = (creditTotals[bk] || 0) + calcOrderTotal(o.items || []);
    });
    myOrders.forEach(function(o: Dyn){
      if(o.status === "draft"){ myDraftCnt++; return; }
      if(o.status === "ordered") myOrderedCnt++;
      if((o.payment || "账期") !== "账期"){
        if(o.paidStatus !== "paid") myUnpaidCnt++;
      }else{
        var ym = String(o.orderDate || o.createdAt || "").slice(0, 7);
        var sk = o.supplierId || ("name:" + String(o.supplierName || "未指定供应商").trim());
        var bk = billKeyOf(ym, sk);
        var rec = getBillRecord(bk);
        if((creditTotals[bk] || 0) - rec.paidAmount > 0.005) myUnpaidCnt++;
      }
    });
    var myTodayProdCnt = state.all.filter(function(r: Dyn){
      return productBelongsToUser(r, u) && String(r["更新时间"] || "").slice(0, 10) === today;
    }).length;
    if($("ovMyDraft")){ $("ovMyDraft").textContent = myDraftCnt; $("ovMyDraft").parentNode.classList.toggle("has-alert", myDraftCnt > 0); }
    if($("ovMyOrdered")){ $("ovMyOrdered").textContent = myOrderedCnt; $("ovMyOrdered").parentNode.classList.toggle("has-alert", myOrderedCnt > 0); }
    if($("ovMyUnpaid")){ $("ovMyUnpaid").textContent = myUnpaidCnt; $("ovMyUnpaid").parentNode.classList.toggle("has-alert", myUnpaidCnt > 0); }
    if($("ovMyTodayProd")) $("ovMyTodayProd").textContent = myTodayProdCnt;

    var rows = getOvFilteredRows();
    var total = rows.length, totalStock = 0, compSum = 0, highCompCnt = 0;
    var lowCnt = 0, outCnt = 0, okStockCnt = 0;
    var noMainCnt = 0, noSkuCnt = 0, missingImgCnt = 0, bothImgCnt = 0;
    var reqOkCnt = 0, catOkCnt = 0, packOwnerOkCnt = 0, noCatCnt = 0;
    var recent30Cnt = 0, monthUpdatedCnt = 0;
    var owners: Record<string, Dyn> = {}, spuSet: Record<string, Dyn> = {}, catMap: Record<string, Dyn> = {}, seenKeys: Record<string, Dyn> = {}, dupSkuCnt = 0;

    var now = new Date(), ms30 = 30 * 24 * 60 * 60 * 1000;
    var curYm = todayStr().slice(0, 7);

    var alerts: Dyn = [];
    rows.forEach(function(r: Dyn){
      var ext = getExt(r), comp = calcCompleteness(r), st = getStockStatus(ext);
      var rk = recordKeyOf(r);
      if(seenKeys[rk]) dupSkuCnt++; else seenKeys[rk] = 1;
      if(r["产品货号"]) spuSet[r["产品货号"]] = 1;
      totalStock += ext.stock; compSum += comp;
      if(comp >= 80) highCompCnt++;
      if(r["负责人"]) owners[r["负责人"]] = 1;

      var hasM = !!r["产品主图"], hasS = !!r["产品SKU图"];
      if(!hasM) noMainCnt++;
      if(!hasS) noSkuCnt++;
      if(!hasM || !hasS) missingImgCnt++;
      if(hasM && hasS) bothImgCnt++;

      if(REQUIRED_FIELDS.every(function(f){ return String(r[f] || "").trim() !== ""; })) reqOkCnt++;
      if(ext.categoryId) catOkCnt++; else noCatCnt++;
      if(r["负责人"] && r["小包装"] && r["装箱规格"]) packOwnerOkCnt++;

      if(st.code === "out") outCnt++; else if(st.code === "low") lowCnt++; else okStockCnt++;

      var ud = parseDateSafe(r["更新时间"]);
      if(ud && (now.getTime() - ud.getTime()) <= ms30) recent30Cnt++;
      if(String(r["更新时间"] || "").slice(0, 7) === curYm) monthUpdatedCnt++;

      var cat = getCatById(ext.categoryId);
      var catKey = cat ? cat.id : "__NONE__", catName = cat ? cat.name : "未分配分类";
      if(!catMap[catKey]) catMap[catKey] = { id:catKey, k:catName, v:0 };
      catMap[catKey].v++;

      var reasons = [];
      if(st.code === "out") reasons.push("缺货");
      else if(st.code === "low") reasons.push("低于安全库存");
      if(!hasM) reasons.push("缺主图");
      if(!hasS) reasons.push("缺SKU图");
      if(reasons.length) alerts.push({ r:r, ext:ext, comp:comp, st:st, reasons:reasons });
    });

    var spuCount = Object.keys(spuSet).length;
    var avgComp = total ? Math.round(compSum / total) : 0;
    var activeOrders = (state.orders || []).filter(function(o: Dyn){
      return o.status !== "received" || ((o.payment || "账期") !== "账期" && o.paidStatus !== "paid");
    });
    var filteredOrders = state.orders || [];
    var issueTotal = outCnt + lowCnt + noMainCnt + noSkuCnt + noCatCnt;

    if($("ovTrendMetric")) $("ovTrendMetric").value = state.ovTrend;

    $("ovTotal").textContent = spuCount;
    $("ovOwnersSub").textContent = total + " 条 SKU · " + Object.keys(owners).length + " 位负责人";
    $("ovStock").textContent = totalStock.toLocaleString();
    $("ovStockSub").textContent = "充足 " + okStockCnt + " 款 · 预警 " + (lowCnt + outCnt) + " 款";
    $("ovWarn").textContent = lowCnt + outCnt;
    $("ovWarn").className = "kpi-val " + (outCnt > 0 ? "danger" : (lowCnt > 0 ? "warn" : "ok"));
    $("ovWarnSub").textContent = "缺货 " + outCnt + " 款 · 低库存 " + lowCnt + " 款";
    $("ovCompleteness").textContent = avgComp + "%";
    $("ovCompleteness").className = "kpi-val " + (avgComp >= 80 ? "ok" : (avgComp >= 55 ? "warn" : "danger"));
    $("ovQualitySub").textContent = "完整度 ≥80% 共 " + highCompCnt + " 条";
    $("ovMissingImg").textContent = missingImgCnt;
    $("ovMissingImg").className = "kpi-val " + (missingImgCnt > 0 ? "warn" : "ok");
    $("ovMissingImgSub").textContent = "缺主图 " + noMainCnt + " · 缺 SKU 图 " + noSkuCnt;
    $("ovOrders").textContent = activeOrders.length;
    $("ovOrdersSub").textContent = "累计 " + filteredOrders.length + " 份采购单";
    $("ovRecentUpdates").textContent = recent30Cnt;
    $("ovRecentUpdatesSub").textContent = "本月更新 " + monthUpdatedCnt + " 条 SKU";
    $("ovIssueCount").textContent = issueTotal;
    $("ovIssueCount").className = "kpi-val " + (issueTotal > 0 ? "warn" : "ok");
    $("ovIssueSub").textContent = issueTotal > 0 ? ("含未分类 " + noCatCnt + " 条 · 点击处理") : "所有体检指标达标";

    /* 分类分布 SVG 环形图（取前 5 项，其余汇总） */
    var catEntries = Object.keys(catMap).map(function(k){ return catMap[k]; }).sort(function(a,b){ return b.v - a.v; });
    if(catEntries.length > 5){
      var top5 = catEntries.slice(0, 5);
      var restSum = catEntries.slice(5).reduce(function(s, x){ return s + x.v; }, 0);
      top5.push({ id:"", k:"其他分类", v:restSum });
      catEntries = top5;
    }
    $("ovCatBars").innerHTML = renderDonutSvg(catEntries, total);

    /* 5 项真实数据质量指标条 */
    var qRows = [
      { l:"必填完整率", p: total ? Math.round(reqOkCnt / total * 100) : 0, cls:"green" },
      { l:"主图覆盖率", p: total ? Math.round((total - noMainCnt) / total * 100) : 0, cls:"" },
      { l:"SKU 图覆盖率", p: total ? Math.round((total - noSkuCnt) / total * 100) : 0, cls:"" },
      { l:"分类分配率", p: total ? Math.round(catOkCnt / total * 100) : 0, cls:"green" },
      { l:"包装与负责人", p: total ? Math.round(packOwnerOkCnt / total * 100) : 0, cls:"amber" }
    ];
    $("ovHealthBars").innerHTML = qRows.map(function(h){
      return '<div class="bar-row"><span class="bar-label">'+h.l+'</span><span class="bar-track"><span class="bar-fill '+h.cls+'" style="width:'+h.p+'%"></span></span><span class="bar-val">'+h.p+'%</span></div>';
    }).join("") + '<div style="margin-top:10px;font-size:11.5px;color:var(--ink-3);display:flex;justify-content:space-between">' +
      '<span>双图齐全：'+bothImgCnt+' / '+total+'</span>' +
      '<span>重复 SKU 键：'+(dupSkuCnt > 0 ? '<strong style="color:var(--red)">'+dupSkuCnt+'</strong>' : '0')+'</span></div>';

    /* 我的待办 */
    var todos = [
      { title:"缺货产品待补货", sub:"库存为 0 的急需补货 SKU", count:outCnt, cls:outCnt>0?"danger":"ok", jump:"inventory-warn" },
      { title:"低库存待处理", sub:"低于安全库存警戒线", count:lowCnt, cls:lowCnt>0?"warn":"ok", jump:"inventory-warn" },
      { title:"缺图待补全", sub:"缺少产品主图或 SKU 图", count:missingImgCnt, cls:missingImgCnt>0?"warn":"ok", jump:"media-missing" },
      { title:"未完结采购单", sub:"待收货或待结清货款订单", count:activeOrders.length, cls:activeOrders.length>0?"":"ok", jump:"orders" }
    ];
    $("ovTodoList").innerHTML = todos.map(function(t){
      return '<li><button class="ov-todo-btn '+t.cls+'" type="button" data-jump="'+t.jump+'">' +
        '<div class="ov-todo-meta"><strong>'+t.title+'</strong><span>'+t.sub+'</span></div>' +
        '<span class="ov-todo-cnt">'+t.count+'</span></button></li>';
    }).join("");

    /* 近 6 个月趋势图（真实统计近 6 个自然月） */
    var months = [], mMap: Record<string, Dyn> = {};
    for(var mi = 5; mi >= 0; mi--){
      var dt = new Date(now.getFullYear(), now.getMonth() - mi, 1);
      var ym = dt.getFullYear() + "-" + (dt.getMonth() + 1 < 10 ? "0" : "") + (dt.getMonth() + 1);
      var item = { ym:ym, label:(dt.getMonth() + 1) + "月", v:0 };
      months.push(item); mMap[ym] = item;
    }
    var trendColor = "#0071E3";
    if(state.ovTrend === "updates"){
      rows.forEach(function(r: Dyn){ var ym = String(r["更新时间"] || "").slice(0, 7); if(mMap[ym]) mMap[ym].v++; });
      if($("ovTrendSub")) $("ovTrendSub").textContent = "统计筛选范围内各月更新 / 建档 SKU 数量";
    }else if(state.ovTrend === "orders"){
      trendColor = "#34C759";
      (state.orders || []).forEach(function(o: Dyn){ var ym = String(o.orderDate || o.createdAt || "").slice(0, 7); if(mMap[ym]) mMap[ym].v++; });
      if($("ovTrendSub")) $("ovTrendSub").textContent = "统计近 6 个月发起的采购订货单数";
    }else{
      trendColor = "#AF52DE";
      (state.audit || []).forEach(function(a: Dyn){ var ym = String(a.time || "").slice(0, 7); if(mMap[ym]) mMap[ym].v++; });
      if($("ovTrendSub")) $("ovTrendSub").textContent = "统计近 6 个月系统操作审计记录数";
    }
    $("ovTrendChart").innerHTML = renderTrendSvg(months, trendColor);

    /* 资产健康摘要条 */
    var stockOkRate = total ? Math.round(okStockCnt / total * 100) : 0;
    var imgRate = total ? Math.round(bothImgCnt / total * 100) : 0;
    var monthOrderAmt = (state.orders || []).filter(function(o: Dyn){ return String(o.orderDate || o.createdAt || "").slice(0, 7) === curYm; })
      .reduce(function(s: Dyn, o: Dyn){ return s + (Number(o.totalAmount) || 0); }, 0);
    $("ovHealthStrip").innerHTML =
      '<div class="ov-health-pill"><span>库存健康率</span><strong>'+stockOkRate+'%</strong></div>' +
      '<div class="ov-health-pill"><span>双图完备率</span><strong>'+imgRate+'%</strong></div>' +
      '<div class="ov-health-pill"><span>本月采购额</span><strong>￥'+fmtMoney(monthOrderAmt)+'</strong></div>';

    /* 待处理预警清单 */
    $("ovAlertBody").innerHTML = alerts.length ? alerts.slice(0, 6).map(function(a: Dyn){
      var cat = getCatById(a.ext.categoryId);
      var rk = recordKeyOf(a.r), code = a.r["产品货号"];
      var dispCode = code + (a.r["SKU号"] ? (" [" + a.r["SKU号"] + "]") : "");
      var pCls = a.comp >= 80 ? "" : (a.comp >= 50 ? "mid" : "low");
      return '<tr class="clickable" data-open-detail="'+esc(rk)+'">' +
        '<td><strong>'+esc(a.r["产品中文名称"])+'</strong><div style="font-size:12px;color:var(--ink-2)" class="tabular">'+esc(dispCode)+'</div></td>' +
        '<td><span class="cat-pill">'+esc(cat ? cat.name : "未分配")+'</span></td>' +
        '<td><span class="stock-pill '+a.st.cls+'">'+a.ext.stock+' / '+a.ext.safetyStock+'</span></td>' +
        '<td><span class="prog-wrap"><span class="prog-track"><span class="prog-fill '+pCls+'" style="width:'+a.comp+'%"></span></span><span class="prog-text">'+a.comp+'%</span></span></td>' +
        '<td>'+a.reasons.map(function(x: Dyn){ return '<span class="sev-tag '+(x==="缺货"||x==="缺主图"?"high":"mid")+'" style="margin-right:4px">'+esc(x)+'</span>'; }).join("")+'</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          (!isReadOnly() && (a.st.code !== "ok") ? '<button class="op-btn accent" type="button" data-quick-stock="'+esc(rk)+'">补货</button>' : '') +
          (!isReadOnly() ? '<button class="op-btn" type="button" data-act="edit" data-code="'+esc(rk)+'">完善</button>' : '<button class="op-btn" type="button" data-open-detail="'+esc(rk)+'">查看</button>') +
        '</td></tr>';
    }).join("") : '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--ink-3)">所有产品库存充足且图片完备</td></tr>';

    /* 最近变更产品（审计日志） */
    var recentAudit = (state.audit || []).slice(0, 6);
    function ovBadgeCls(t: Dyn){
      if(t === "入库" || t === "新增" || t === "导入") return "in";
      if(t === "出库" || t === "删除") return "out";
      if(t === "调价" || t === "盘点") return "price";
      return "edit";
    }
    $("ovRecentAuditBody").innerHTML = recentAudit.length ? recentAudit.map(function(x: Dyn){
      var tStr = String(x.time || "").slice(5) || "—";
      return '<tr class="clickable" data-ov-audit-id="'+esc(x.id)+'">' +
        '<td><strong class="tabular">'+esc(x.code || "—")+'</strong><div style="font-size:12px;color:var(--ink-2)">'+esc(x.name || "—")+'</div></td>' +
        '<td><span class="audit-type '+ovBadgeCls(x.type)+'">'+esc(x.type || "变更")+'</span></td>' +
        '<td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+esc(x.change||"")+'">'+esc(x.change || x.detail || "—")+'</td>' +
        '<td style="color:var(--ink-2);white-space:nowrap">'+esc(String(x.operator || "—").split(" ")[0])+'</td>' +
        '<td class="tabular" style="color:var(--ink-3);white-space:nowrap">'+esc(tStr)+'</td>' +
        '<td style="text-align:right"><button class="op-btn" type="button" data-ov-audit-id="'+esc(x.id)+'">查看</button></td>' +
      '</tr>';
    }).join("") : '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--ink-3)">当前时间范围内暂无变更记录</td></tr>';
  }

  /* =========================================================
     VIEW 2: 产品目录
     ========================================================= */
  var COPY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

  function computeCatalogFiltered(){
    var q = state.query.trim().toLowerCase();
    var minP = state.minPrice !== "" ? Number(state.minPrice) : NaN;
    var maxP = state.maxPrice !== "" ? Number(state.maxPrice) : NaN;
    var minC = state.minComp !== "" ? Number(state.minComp) : NaN;

    state.filtered = state.all.filter(function(r: Dyn){
      var ext = getExt(r), st = getStockStatus(ext), comp = calcCompleteness(r);
      if(q){
        var cat = getCatById(ext.categoryId), sh = shelfInfoOf(ext);
        var hay = [r["产品货号"],r["产品中文名称"],r["SKU号"],r["产品规格"],r["负责人"],r["小包装"],r["装箱规格"],r["备注"],cat?cat.name:"",sh.code,sh.name,sh.zone].join(" ").toLowerCase();
        if(hay.indexOf(q) < 0) return false;
      }
      if(state.catId === "__NONE__"){ if(ext.categoryId) return false; }
      else if(state.catId && ext.categoryId !== state.catId) return false;
      if(state.tagId && ext.tagIds.indexOf(state.tagId) < 0) return false;
      if(state.shelfId === "__NONE__"){ if(ext.shelfId) return false; }
      else if(state.shelfId && ext.shelfId !== state.shelfId) return false;
      if(state.currency && r["成本货币"] !== state.currency) return false;
      if(state.owner === "__EMPTY__"){ if(r["负责人"]) return false; }
      else if(state.owner && r["负责人"] !== state.owner) return false;
      if(isFinite(minP) && !(r["产品成本价"] >= minP)) return false;
      if(isFinite(maxP) && !(r["产品成本价"] <= maxP)) return false;
      if(isFinite(minC) && !(comp >= minC)) return false;
      if(state.chkLow && st.code !== "low" && st.code !== "out") return false;
      if(state.chkOut && st.code !== "out") return false;
      if(state.chkMissingImg && r["产品主图"] && r["产品SKU图"]) return false;
      if(state.chkNoOwner && r["负责人"]) return false;
      return true;
    });

    if(state.sortField){
      var f = state.sortField, dir = state.sortDir === "desc" ? -1 : 1;
      state.filtered.sort(function(a: Dyn,b: Dyn){
        var av, bv;
        if(f === "产品成本价"){ av = a[f]; bv = b[f]; }
        else if(f === "stock"){ av = getExt(a).stock; bv = getExt(b).stock; }
        else if(f === "completeness"){ av = calcCompleteness(a); bv = calcCompleteness(b); }
        else { av = new Date(String(a[f]).replace(" ","T")).getTime(); bv = new Date(String(b[f]).replace(" ","T")).getTime(); }
        if(!isFinite(av)) av = dir > 0 ? -Infinity : Infinity;
        if(!isFinite(bv)) bv = dir > 0 ? -Infinity : Infinity;
        if(av === bv) return String(a["产品货号"]).localeCompare(String(b["产品货号"]));
        return av < bv ? -dir : dir;
      });
    }
  }
  function applyCatalogView(){
    computeCatalogFiltered();
    var totalPages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
    if(state.page > totalPages) state.page = totalPages;
    renderCatalog();
  }

  function renderCatalog(){
    $("searchClear").classList.toggle("show", !!$("searchInput").value);
    $("sortSelect").value = state.sortField ? (state.sortField + ":" + state.sortDir) : "";
    document.querySelectorAll("[data-cat-mode]").forEach(function(b){
      var act = b.getAttribute("data-cat-mode") === state.catMode;
      b.classList.toggle("active", act); b.setAttribute("aria-selected", act ? "true" : "false");
    });
    document.querySelectorAll(".sort-ind").forEach(function(el){
      var f = el.getAttribute("data-arrow"), isA = state.sortField === f;
      el.classList.toggle("active", isA);
      el.textContent = isA ? (state.sortDir === "asc" ? "↑" : "↓") : "↕";
    });
    ["chkLowStock","chkOutStock","chkMissingImg","chkNoOwner"].forEach(function(id){
      var el = $(id); if(el && el.parentElement) el.parentElement.classList.toggle("checked", el.checked);
    });

    /* 活跃筛选标签 */
    var chips = [];
    if(state.query.trim()) chips.push({k:"query", l:"搜索：" + state.query.trim()});
    if(state.catId){ var c = getCatById(state.catId); chips.push({k:"cat", l:"分类：" + (state.catId==="__NONE__" ? "未分配" : (c?c.name:state.catId))}); }
    if(state.tagId){ var t = getTagById(state.tagId); chips.push({k:"tag", l:"标签：" + (t?t.name:state.tagId)}); }
    if(state.shelfId){ var shc = getShelfById(state.shelfId); chips.push({k:"shelf", l:"货架：" + (state.shelfId==="__NONE__" ? "未分配" : (shc ? (shc.code || shc.name) : state.shelfId))}); }
    if(state.currency) chips.push({k:"currency", l:"货币：" + state.currency});
    if(state.owner) chips.push({k:"owner", l:"负责人：" + (state.owner==="__EMPTY__"?"未填写":state.owner)});
    if(state.minPrice !== "" || state.maxPrice !== "") chips.push({k:"price", l:"成本：" + (state.minPrice||"0") + "–" + (state.maxPrice||"∞")});
    if(state.minComp !== "") chips.push({k:"comp", l:"完整度 ≥ " + state.minComp + "%"});
    if(state.chkLow) chips.push({k:"low", l:"低库存"});
    if(state.chkOut) chips.push({k:"out", l:"缺货"});
    if(state.chkMissingImg) chips.push({k:"img", l:"缺图片"});
    if(state.chkNoOwner) chips.push({k:"noOwner", l:"未填负责人"});
    $("activeChips").innerHTML = chips.map(function(x){
      return '<span class="chip">'+esc(x.l)+'<button type="button" data-rm-chip="'+x.k+'" aria-label="移除">×</button></span>';
    }).join("");

    var total = state.filtered.length;
    var spuGroups = groupRecordsBySpu(state.filtered);
    var totalSpus = spuGroups.length;
    var multiSpuGroups = spuGroups.filter(function(g: Dyn){ return g.rows.length > 1; });
    var totalStock = state.filtered.reduce(function(s: Dyn,r: Dyn){ return s + getExt(r).stock; }, 0);
    $("countText").innerHTML = '共 <strong>'+totalSpus+'</strong> 款产品（<strong>'+total+'</strong> 个 SKU）· 库存合计 <strong>'+totalStock.toLocaleString()+'</strong> 件';
    var allExpanded = multiSpuGroups.length > 0 && multiSpuGroups.every(function(g: Dyn){ return state.expandedSpus.has(g.code); });
    $("toggleAllSpuBtn").hidden = multiSpuGroups.length === 0 || state.catMode === "gallery";
    $("toggleAllSpuBtn").textContent = allExpanded ? "收起全部多 SKU" : ("展开全部多 SKU (" + multiSpuGroups.length + ")");

    var start = totalSpus ? (state.page - 1) * state.pageSize : 0;
    var pageGroups = spuGroups.slice(start, start + state.pageSize);
    var pageRows: Dyn = [];
    pageGroups.forEach(function(g: Dyn){ pageRows = pageRows.concat(g.rows); });
    var hasRows = pageGroups.length > 0, isGal = state.catMode === "gallery";
    $("tableWrap").hidden = !hasRows || isGal;
    $("mobileCards").hidden = !hasRows || isGal;
    $("galleryGrid").hidden = !hasRows || !isGal;
    $("emptyState").hidden = hasRows;
    $("pagination").hidden = !hasRows;
    $("emptyAddBtn").hidden = isReadOnly();
    renderBatchBar();

    if(!hasRows) return;
    if(isGal){
      renderGalleryInto($("galleryGrid"), pageRows, false, pageGroups);
    }else{
      renderCatalogTable(pageGroups);
      renderMobileCards(pageRows);
      var allChk = pageRows.every(function(r: Dyn){ return state.selected.has(recordKeyOf(r)); });
      $("selectAllPage").checked = allChk;
      $("selectAllPage").indeterminate = !allChk && pageRows.some(function(r: Dyn){ return state.selected.has(recordKeyOf(r)); });
    }
    renderPagination(totalSpus);
  }

  function groupRecordsBySpu(rows?: Dyn){
    var map: Record<string, Dyn> = {}, order: Dyn = [];
    (rows || []).forEach(function(r: Dyn){
      var code = String(r["产品货号"] || "").trim();
      if(!map[code]){ map[code] = { code: code, rows: [] }; order.push(map[code]); }
      map[code].rows.push(r);
    });
    return order;
  }

  function thumbCellHtml(url: Dyn, code: Dyn, idx: Dyn, label?: Dyn){
    if(!url) return '<span class="thumb-empty">无图</span>';
    return '<button class="thumb-btn" type="button" data-lb-code="'+esc(code)+'" data-lb-start="'+idx+'" aria-label="放大查看'+esc(label)+'"><img width="42" height="42" src="'+esc(url)+'" alt="'+esc(label)+'" loading="lazy" referrerpolicy="no-referrer"></button>';
  }
  function rowOpsHtml(key: Dyn, spuCode?: Dyn){
    var canInv = hasPerm("inv:in") || hasPerm("inv:out") || hasPerm("inv:adjust");
    var canEdit = hasPerm("prod:edit"), canCreate = hasPerm("prod:create"), canDel = hasPerm("prod:delete");
    if(!canInv && !canEdit && !canCreate && !canDel){
      return '<div class="row-ops"><button class="op-btn" type="button" data-act="detail" data-code="'+esc(key)+'">详情</button></div>';
    }
    return '<div class="row-ops">' +
      (!spuCode && canInv ? '<button class="op-btn accent" type="button" data-quick-stock="'+esc(key)+'">库存</button>' : '') +
      (canEdit ? '<button class="op-btn" type="button" data-act="edit" data-code="'+esc(key)+'">编辑</button>' : '<button class="op-btn" type="button" data-act="detail" data-code="'+esc(key)+'">详情</button>') +
      (canCreate ? '<button class="op-btn" type="button" data-act="dup" data-code="'+esc(key)+'">复制</button>' : '') +
      (canDel ? '<button class="op-btn danger" type="button" data-act="delete" data-code="'+esc(spuCode || key)+'">删除</button>' : '') +
    '</div>';
  }
  function priceCellHtml(price: Dyn, currency: Dyn, unit?: Dyn){
    var curCls = String(currency||"").toUpperCase() === "USD" ? " usd" : "";
    if(price === "" || price == null || !isFinite(Number(price))) return '<span style="color:var(--ink-3);font-size:12px">待核价</span><div style="font-size:11px;color:var(--ink-3)">'+esc(currency||"RMB")+' / '+esc(unit||"—")+'</div>';
    return '<strong style="font-size:13.5px">'+esc(formatPrice(price))+'</strong> <span class="cur-pill'+curCls+'">'+esc(currency||"—")+'</span><div style="font-size:11px;color:var(--ink-3)">/ '+esc(unit||"—")+'</div>';
  }

  function renderCatalogTable(groups?: Dyn){
    var html: Dyn = [];
    groups.forEach(function(g: Dyn){
      var list = g.rows, r = list[0], code = g.code;
      var linkBadge = noteLinkHtml(r["备注"]);

      if(list.length === 1){
        var rk = recordKeyOf(r), ext = getExt(r), st = getStockStatus(ext), comp = calcCompleteness(r);
        var cat = getCatById(ext.categoryId), checked = state.selected.has(rk);
        var pCls = comp >= 80 ? "" : (comp >= 50 ? "mid" : "low");
        var tagsHtml = (cat ? '<span class="cat-pill">'+esc(cat.name)+'</span>' : '') +
          ext.tagIds.slice(0,2).map(function(tid: Dyn){
            var t = getTagById(tid);
            return t ? '<span class="tag-pill"><span class="tag-dot" style="background:'+esc(t.color)+'"></span>'+esc(t.name)+'</span>' : '';
          }).join("") + linkBadge;
        html.push('<tr class="clickable'+(checked?" selected":"")+'" data-code="'+esc(rk)+'">' +
          '<td class="check-col"><input class="chk row-chk" type="checkbox" data-code="'+esc(rk)+'" '+(checked?"checked":"")+' aria-label="选择 '+esc(code)+'"></td>' +
          '<td><div class="prod-cell">' +
            thumbCellHtml(r["产品主图"], rk, 0, r["产品中文名称"]+"主图") +
            '<div class="prod-cell-info">' +
              '<div class="prod-name" title="'+esc(r["产品中文名称"])+'">'+esc(r["产品中文名称"])+'</div>' +
              '<div class="cell-code"><span>'+esc(code)+'</span><button class="copy-mini" type="button" data-copy="'+esc(code)+'" aria-label="复制货号">'+COPY_SVG+'</button></div>' +
              (tagsHtml ? '<div class="tag-row">'+tagsHtml+'</div>' : '') +
            '</div>' +
          '</div></td>' +
          '<td>' +
            (r["SKU号"]
              ? '<div class="cell-code" style="margin-top:0"><span>'+esc(r["SKU号"])+'</span><button class="copy-mini" type="button" data-copy="'+esc(r["SKU号"])+'" aria-label="复制 SKU">'+COPY_SVG+'</button></div>'
              : '<span style="font-size:11.5px;color:var(--ink-3)">单款（无独立 SKU）</span>') +
            '<div style="font-size:12px;color:var(--ink-2);margin-top:2px">'+esc(r["产品规格"])+'</div>' +
          '</td>' +
          '<td>'+shelfPillHtml(ext)+'</td>' +
          '<td class="num">'+priceCellHtml(r["产品成本价"], r["成本货币"], r["成本单位"])+'</td>' +
          '<td><span class="stock-pill '+st.cls+'">'+ext.stock+' / '+ext.safetyStock+'</span></td>' +
          '<td><span class="prog-wrap"><span class="prog-track"><span class="prog-fill '+pCls+'" style="width:'+comp+'%"></span></span><span class="prog-text">'+comp+'%</span></span></td>' +
          '<td style="white-space:nowrap">'+esc(r["负责人"]||"—")+'</td>' +
          '<td class="tabular" style="white-space:nowrap;font-size:12px;color:var(--ink-2)">'+esc(formatTime(r["更新时间"]).slice(5))+'</td>' +
          '<td>'+rowOpsHtml(rk, "")+'</td>' +
        '</tr>');
        return;
      }

      /* 多 SKU 主行 (SPU) */
      var isExp = state.expandedSpus.has(code);
      var allKeys = list.map(recordKeyOf);
      var allSel = allKeys.every(function(k: Dyn){ return state.selected.has(k); });
      var someSel = !allSel && allKeys.some(function(k: Dyn){ return state.selected.has(k); });
      var ext0 = getExt(r), cat0 = getCatById(ext0.categoryId);
      var totalSt = 0, totalSafe = 0, compSum = 0, prices: Dyn = [];
      list.forEach(function(item: Dyn){
        var e2 = getExt(item); totalSt += e2.stock; totalSafe += e2.safetyStock;
        compSum += calcCompleteness(item);
        if(isFinite(item["产品成本价"])) prices.push(item["产品成本价"]);
      });
      var avgComp = Math.round(compSum / list.length);
      var pCls0 = avgComp >= 80 ? "" : (avgComp >= 50 ? "mid" : "low");
      var stCls0 = list.some(function(item: Dyn){ return getExt(item).stock <= 0; }) ? "out" : (list.some(function(item: Dyn){ var e2 = getExt(item); return e2.stock < e2.safetyStock; }) ? "low" : "ok");
      var curCls0 = String(r["成本货币"]||"").toUpperCase() === "USD" ? " usd" : "";
      var priceRangeHtml = !prices.length
        ? '<span style="color:var(--ink-3);font-size:12px">待核价</span>'
        : (Math.min.apply(null, prices) === Math.max.apply(null, prices)
            ? ('<strong style="font-size:13.5px">'+esc(formatPrice(prices[0]))+'</strong> <span class="cur-pill'+curCls0+'">'+esc(r["成本货币"]||"RMB")+'</span>')
            : ('<strong style="font-size:13px">'+esc(formatPrice(Math.min.apply(null, prices)))+' ~ '+esc(formatPrice(Math.max.apply(null, prices)))+'</strong> <span class="cur-pill'+curCls0+'">'+esc(r["成本货币"]||"RMB")+'</span>'));
      var tagsHtml0 = (cat0 ? '<span class="cat-pill">'+esc(cat0.name)+'</span>' : '') +
        ext0.tagIds.slice(0,2).map(function(tid: Dyn){
          var t = getTagById(tid);
          return t ? '<span class="tag-pill"><span class="tag-dot" style="background:'+esc(t.color)+'"></span>'+esc(t.name)+'</span>' : '';
        }).join("") + linkBadge;
      var skuPreview = list.slice(0, 5).map(function(x: Dyn){ return x["SKU号"] || x["产品规格"]; }).join(" / ") + (list.length > 5 ? " …" : "");

      html.push('<tr class="clickable'+(allSel?" selected":"")+'" data-spu-row="'+esc(code)+'">' +
        '<td class="check-col"><input class="chk spu-chk" type="checkbox" data-spu-code="'+esc(code)+'" '+(allSel?"checked":"")+(someSel?' data-indet="1"':'')+' aria-label="全选 '+esc(code)+' 全部 SKU"></td>' +
        '<td><div class="prod-cell">' +
          thumbCellHtml(r["产品主图"], allKeys[0], 0, r["产品中文名称"]+"主图") +
          '<div class="prod-cell-info">' +
            '<div class="prod-name" title="'+esc(r["产品中文名称"])+'">'+esc(r["产品中文名称"])+'</div>' +
            '<div class="cell-code">' +
              '<span>'+esc(code)+'</span>' +
              '<button class="copy-mini" type="button" data-copy="'+esc(code)+'" aria-label="复制货号">'+COPY_SVG+'</button>' +
              '<button class="spu-toggle-btn'+(isExp?" expanded":"")+'" type="button" data-spu-toggle="'+esc(code)+'">'+list.length+' 个 SKU <span class="spu-chev">▾</span></button>' +
            '</div>' +
            (tagsHtml0 ? '<div class="tag-row">'+tagsHtml0+'</div>' : '') +
          '</div>' +
        '</div></td>' +
        '<td>' +
          '<div style="font-size:12px;font-weight:600;color:var(--ink)">'+esc(skuPreview)+'</div>' +
          '<div style="font-size:11.5px;color:var(--ink-3);margin-top:2px">点击左侧「'+list.length+' 个 SKU」'+(isExp?"收起":"展开查看每条规格与库存")+'</div>' +
        '</td>' +
        '<td>'+shelfPillHtml(ext0)+'</td>' +
        '<td class="num">'+priceRangeHtml+'<div style="font-size:11px;color:var(--ink-3)">/ '+esc(r["成本单位"]||"—")+'</div></td>' +
        '<td><span class="stock-pill '+stCls0+'">共 '+totalSt+'</span></td>' +
        '<td><span class="prog-wrap"><span class="prog-track"><span class="prog-fill '+pCls0+'" style="width:'+avgComp+'%"></span></span><span class="prog-text">'+avgComp+'%</span></span></td>' +
        '<td style="white-space:nowrap">'+esc(r["负责人"]||"—")+'</td>' +
        '<td class="tabular" style="white-space:nowrap;font-size:12px;color:var(--ink-2)">'+esc(formatTime(r["更新时间"]).slice(5))+'</td>' +
        '<td>'+rowOpsHtml(allKeys[0], code)+'</td>' +
      '</tr>');

      if(isExp){
        list.forEach(function(item: Dyn){
          var ik = recordKeyOf(item), iExt = getExt(item), iSt = getStockStatus(iExt), iComp = calcCompleteness(item);
          var iChk = state.selected.has(ik);
          var iPCls = iComp >= 80 ? "" : (iComp >= 50 ? "mid" : "low");
          html.push('<tr class="sku-sub-row clickable'+(iChk?" selected":"")+'" data-code="'+esc(ik)+'">' +
            '<td class="check-col"><input class="chk row-chk" type="checkbox" data-code="'+esc(ik)+'" '+(iChk?"checked":"")+' aria-label="选择 SKU '+esc(item["SKU号"]||item["产品规格"])+'"></td>' +
            '<td><div class="sku-indent">' +
              thumbCellHtml(item["产品SKU图"] || item["产品主图"], ik, item["产品SKU图"] ? 1 : 0, (item["SKU号"]||"")+" SKU图") +
              '<div style="min-width:0">' +
                '<div><span class="sku-code-pill">'+esc(item["SKU号"] || "默认")+'</span></div>' +
                '<div style="font-size:12px;color:var(--ink-2);margin-top:2px">'+esc(item["产品规格"])+'</div>' +
              '</div>' +
            '</div></td>' +
            '<td><div class="cell-code" style="margin-top:0"><span>'+esc(item["SKU号"] || "—")+'</span>'+(item["SKU号"]?'<button class="copy-mini" type="button" data-copy="'+esc(item["SKU号"])+'" aria-label="复制 SKU">'+COPY_SVG+'</button>':'')+'</div>' +
              '<div style="font-size:12px;color:var(--ink-2);margin-top:2px">'+esc(item["产品规格"])+'</div></td>' +
            '<td>'+shelfPillHtml(iExt)+'</td>' +
            '<td class="num">'+priceCellHtml(item["产品成本价"], item["成本货币"], item["成本单位"])+'</td>' +
            '<td><span class="stock-pill '+iSt.cls+'">'+iExt.stock+' / '+iExt.safetyStock+'</span></td>' +
            '<td><span class="prog-wrap"><span class="prog-track"><span class="prog-fill '+iPCls+'" style="width:'+iComp+'%"></span></span><span class="prog-text">'+iComp+'%</span></span></td>' +
            '<td style="color:var(--ink-3);font-size:12px">—</td>' +
            '<td class="tabular" style="font-size:11.5px;color:var(--ink-3)">'+esc(formatTime(item["更新时间"]).slice(5))+'</td>' +
            '<td><div class="row-ops">' +
              (!isReadOnly() ? '<button class="op-btn accent" type="button" data-quick-stock="'+esc(ik)+'">库存</button>' : '') +
              '<button class="op-btn" type="button" data-act="detail" data-code="'+esc(ik)+'">详情</button>' +
              (!isReadOnly() ? '<button class="op-btn danger" type="button" data-act="delete" data-code="'+esc(ik)+'">删SKU</button>' : '') +
            '</div></td>' +
          '</tr>');
        });
      }
    });
    $("tableBody").innerHTML = html.join("");
    $("tableBody").querySelectorAll("input.spu-chk[data-indet='1']").forEach(function(el){ el.indeterminate = true; });
  }

  function renderGalleryInto(container: Dyn, rows: Dyn, mediaQuickUpload: Dyn, spuGroupsOpt?: Dyn){
    if(!rows.length){
      container.innerHTML = '<div class="empty-box" style="grid-column:1/-1"><h3>暂无符合条件的产品素材</h3></div>';
      return;
    }
    var items = (!mediaQuickUpload && spuGroupsOpt) ? spuGroupsOpt : rows.map(function(r: Dyn){ return { code:r["产品货号"], rows:[r] }; });
    container.innerHTML = items.map(function(g: Dyn){
      var list = g.rows, r = list[0], rk = recordKeyOf(r), code = g.code;
      var ext = getExt(r), st = getStockStatus(ext);
      var allKeys = list.map(recordKeyOf);
      var checked = allKeys.every(function(k: Dyn){ return state.selected.has(k); });
      var mainUrl = r["产品主图"], skuUrl = r["产品SKU图"];
      var activeUrl = mainUrl || skuUrl, activeIdx = mainUrl ? 0 : 1;
      var missBtns = mediaQuickUpload && !isReadOnly()
        ? ((!mainUrl ? '<button class="btn btn-sm btn-primary" type="button" data-qmedia-code="'+esc(rk)+'" data-qmedia-field="产品主图">上传主图</button>' : '') +
           (!skuUrl ? '<button class="btn btn-sm" type="button" data-qmedia-code="'+esc(rk)+'" data-qmedia-field="产品SKU图">上传 SKU 图</button>' : ''))
        : '';
      var prices = list.map(function(x: Dyn){ return x["产品成本价"]; }).filter(isFinite);
      var priceStr = !prices.length ? "待核价" : (Math.min.apply(null, prices) === Math.max.apply(null, prices) ? formatPrice(prices[0]) : (formatPrice(Math.min.apply(null, prices)) + "–" + formatPrice(Math.max.apply(null, prices))));
      var totalStock = list.reduce(function(s: Dyn, x: Dyn){ return s + getExt(x).stock; }, 0);
      return '<article class="gallery-card'+(checked?" selected":"")+'" data-code="'+esc(rk)+'">' +
        '<div class="gallery-media">' +
          (!mediaQuickUpload ? '<label class="gallery-check"><input class="chk '+(list.length>1?"spu-chk":"row-chk")+'" type="checkbox" '+(list.length>1?('data-spu-code="'+esc(code)+'"'):('data-code="'+esc(rk)+'"'))+' '+(checked?"checked":"")+'></label>' : '') +
          (activeUrl
            ? '<img src="'+esc(activeUrl)+'" alt="'+esc(r["产品中文名称"])+'" loading="lazy" referrerpolicy="no-referrer" data-lb-code="'+esc(rk)+'" data-lb-start="'+activeIdx+'">'
            : '<div class="empty-media"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-4 4-2-2-7 7"/></svg><span>暂无图片</span></div>') +
          (mainUrl && skuUrl
            ? '<div class="gallery-img-switch"><button type="button" class="active" data-gswap="'+esc(rk)+'" data-gurl="'+esc(mainUrl)+'" data-gidx="0">主图</button><button type="button" data-gswap="'+esc(rk)+'" data-gurl="'+esc(skuUrl)+'" data-gidx="1">SKU图</button></div>'
            : '') +
        '</div>' +
        '<div class="gallery-body">' +
          '<h3 class="gallery-title">'+esc(r["产品中文名称"])+'</h3>' +
          '<div class="cell-code"><span>'+esc(code)+(list.length>1?(' · '+list.length+' 个 SKU'):(r["SKU号"]?(' · '+r["SKU号"]):''))+'</span><button class="copy-mini" type="button" data-copy="'+esc(code)+'">'+COPY_SVG+'</button></div>' +
          '<div class="tag-row"><span class="stock-pill '+st.cls+'">库存 '+totalStock+'</span>' +
            shelfPillHtml(getExt(r)) +
            (list.length > 1 ? '<span class="cat-pill" style="background:var(--accent-soft);color:var(--accent)">多 SKU</span>' : '') +
            (!mainUrl ? '<span class="sev-tag high">缺主图</span>' : '') +
            (!skuUrl ? '<span class="sev-tag mid">缺SKU图</span>' : '') +
            noteLinkHtml(r["备注"]) +
          '</div>' +
          (missBtns ? '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">'+missBtns+'</div>' : '') +
          '<div class="gallery-foot">' +
            '<div class="gallery-price">'+esc(r["成本货币"]||"")+' '+esc(priceStr)+'<small>/'+esc(r["成本单位"]||"—")+'</small></div>' +
            rowOpsHtml(rk, list.length > 1 ? code : "") +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");
  }

  function renderMobileCards(rows?: Dyn){
    $("mobileCards").innerHTML = rows.map(function(r: Dyn){
      var code = r["产品货号"], rk = recordKeyOf(r), ext = getExt(r), st = getStockStatus(ext), checked = state.selected.has(rk);
      return '<article class="m-card" data-code="'+esc(rk)+'">' +
        '<div class="m-card-head">' +
          '<input class="chk row-chk" type="checkbox" data-code="'+esc(rk)+'" '+(checked?"checked":"")+'>' +
          thumbCellHtml(r["产品主图"], rk, 0, r["产品中文名称"]) +
          '<div style="min-width:0;flex:1"><div class="prod-name">'+esc(r["产品中文名称"])+'</div><div class="cell-code"><span>'+esc(code)+(r["SKU号"]?(' · '+r["SKU号"]):'')+'</span></div></div>' +
        '</div>' +
        '<div class="m-card-grid">' +
          '<div><span class="m-k">SKU / 规格</span><span class="m-v">'+esc(r["SKU号"] || "单款")+' · '+esc(r["产品规格"])+'</span></div>' +
          '<div><span class="m-k">库存状态</span><span class="m-v"><span class="stock-pill '+st.cls+'">'+ext.stock+' / '+ext.safetyStock+'</span></span></div>' +
          '<div><span class="m-k">货架 / 库位</span><span class="m-v">'+shelfPillHtml(ext)+'</span></div>' +
        '</div>' +
        '<div class="m-card-foot">' +
          '<div class="gallery-price">'+esc(r["成本货币"]||"")+' '+esc(isFinite(r["产品成本价"])?formatPrice(r["产品成本价"]):"待核价")+'<small>/'+esc(r["成本单位"]||"—")+'</small></div>' +
          rowOpsHtml(rk, "") +
        '</div>' +
      '</article>';
    }).join("");
  }

  function renderPagination(total?: Dyn){
    var totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    var start = total ? (state.page - 1) * state.pageSize + 1 : 0;
    var end = Math.min(state.page * state.pageSize, total);
    $("pageInfo").textContent = "第 " + state.page + " / " + totalPages + " 页 · 显示 " + start + "–" + end + " / 共 " + total + " 条";
    var html = '<button class="page-btn" type="button" data-page="'+(state.page-1)+'" '+(state.page<=1?'disabled':'')+'>上一页</button>';
    var from = Math.max(1, state.page - 2), to = Math.min(totalPages, from + 4);
    from = Math.max(1, to - 4);
    for(var i = from; i <= to; i++){
      html += '<button class="page-btn'+(i===state.page?' active':'')+'" type="button" data-page="'+i+'">'+i+'</button>';
    }
    html += '<button class="page-btn" type="button" data-page="'+(state.page+1)+'" '+(state.page>=totalPages?'disabled':'')+'>下一页</button>';
    $("pageControls").innerHTML = html;
  }

  function renderBatchBar(){
    var n = state.pageId === "catalog" ? state.selected.size : 0;
    $("batchBar").classList.toggle("show", n > 0);
    if(n > 0){
      $("batchCount").textContent = "已选 " + n + " 项";
      $("batchSelectFiltered").hidden = n >= state.filtered.length;
    }
  }

  /* =========================================================
     VIEW 3: 分类与标签
     ========================================================= */
  function renderTaxonomy(){
    var isCat = state.taxTab === "categories", isShelf = state.taxTab === "shelves";
    document.querySelectorAll("[data-tax-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-tax-tab") === state.taxTab); });
    $("taxCatPane").hidden = !isCat;
    $("taxTagPane").hidden = isCat || isShelf;
    $("taxShelfPane").hidden = !isShelf;
    $("addTaxBtn").textContent = isShelf ? "＋ 新增货架" : (isCat ? "＋ 新增分类" : "＋ 新增标签");
    $("addTaxBtn").hidden = isReadOnly();

    var catCnt: Record<string, Dyn> = {}, tagCnt: Record<string, Dyn> = {}, shelfCnt: Record<string, Dyn> = {};
    state.all.forEach(function(r: Dyn){
      var ext = getExt(r);
      if(ext.categoryId) catCnt[ext.categoryId] = (catCnt[ext.categoryId] || 0) + 1;
      if(ext.shelfId) shelfCnt[ext.shelfId] = (shelfCnt[ext.shelfId] || 0) + 1;
      ext.tagIds.forEach(function(tid: Dyn){ tagCnt[tid] = (tagCnt[tid] || 0) + 1; });
    });

    var ro = isReadOnly();
    $("catTableBody").innerHTML = (state.meta.categories || []).map(function(c: Dyn){
      var cnt = catCnt[c.id] || 0;
      return '<tr><td><strong>'+esc(c.name)+'</strong></td><td style="color:var(--ink-2)">'+esc(c.desc || "—")+'</td><td class="tabular">'+cnt+' 款</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          '<button class="op-btn accent" type="button" data-filter-cat="'+esc(c.id)+'">查看产品</button>' +
          (!ro ? '<button class="op-btn" type="button" data-edit-cat="'+esc(c.id)+'">编辑</button><button class="op-btn danger" type="button" data-del-cat="'+esc(c.id)+'">删除</button>' : '') +
        '</td></tr>';
    }).join("") || '<tr><td colspan="4" style="text-align:center;padding:28px;color:var(--ink-3)">暂无分类</td></tr>';

    $("tagTableBody").innerHTML = (state.meta.tags || []).map(function(t: Dyn){
      var cnt = tagCnt[t.id] || 0;
      return '<tr><td><span class="tag-pill"><span class="tag-dot" style="background:'+esc(t.color)+'"></span>'+esc(t.name)+'</span></td>' +
        '<td class="tabular" style="color:var(--ink-2)">'+esc(t.color)+'</td><td class="tabular">'+cnt+' 款</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          '<button class="op-btn accent" type="button" data-filter-tag="'+esc(t.id)+'">查看产品</button>' +
          (!ro ? '<button class="op-btn" type="button" data-edit-tag="'+esc(t.id)+'">编辑</button><button class="op-btn danger" type="button" data-del-tag="'+esc(t.id)+'">删除</button>' : '') +
        '</td></tr>';
    }).join("") || '<tr><td colspan="4" style="text-align:center;padding:28px;color:var(--ink-3)">暂无标签</td></tr>';

    $("shelfTableBody").innerHTML = (state.meta.shelves || []).map(function(sh: Dyn){
      var cnt = shelfCnt[sh.id] || 0;
      return '<tr><td><span class="shelf-pill" title="'+esc(sh.name || "")+'">'+esc(sh.code || "未命名")+'</span></td>' +
        '<td><strong>'+esc(sh.name || "—")+'</strong></td>' +
        '<td style="color:var(--ink-2)">'+esc(sh.zone || "—")+(sh.levels ? ' · '+esc(String(sh.levels))+' 层' : '')+'</td>' +
        '<td style="color:var(--ink-2)">'+esc(sh.note || "—")+'</td>' +
        '<td class="tabular">'+cnt+' 款</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          '<button class="op-btn accent" type="button" data-filter-shelf="'+esc(sh.id)+'">查看产品</button>' +
          (!ro ? '<button class="op-btn" type="button" data-edit-shelf="'+esc(sh.id)+'">编辑</button><button class="op-btn danger" type="button" data-del-shelf="'+esc(sh.id)+'">删除</button>' : '') +
        '</td></tr>';
    }).join("") || '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--ink-3)">暂无货架，点右上角「＋ 新增货架」建立库位档案</td></tr>';
  }

  /* =========================================================
     VIEW 4: 库存与预警
     ========================================================= */
  function renderInventory(){
    var warnOnly = state.invTab === "warn";
    document.querySelectorAll("[data-inv-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-inv-tab") === state.invTab); });
    var q = state.invQuery.trim().toLowerCase();
    var list = state.all.map(function(r: Dyn){
      var rk = recordKeyOf(r), ext = getExt(r); return { r:r, rk:rk, ext:ext, st:getStockStatus(ext) };
    }).filter(function(x: Dyn){
      if(warnOnly && x.st.code === "ok") return false;
      if(q && [x.r["产品货号"],x.r["产品中文名称"],x.r["SKU号"],x.r["产品规格"]].join(" ").toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function(a: Dyn,b: Dyn){ return a.ext.stock - b.ext.stock; });

    var canIn = hasPerm("inv:in"), canOut = hasPerm("inv:out"), canAdj = hasPerm("inv:adjust");
    $("invTableBody").innerHTML = list.length ? list.map(function(x: Dyn){
      var code = x.r["产品货号"], rk = x.rk, cat = getCatById(x.ext.categoryId);
      var target = Math.max(0, x.ext.safetyStock * 2 - x.ext.stock);
      var ops = '';
      if(canIn) ops += '<button class="op-btn accent" type="button" data-quick-stock="'+esc(rk)+'" data-stock-preset="in" data-suggest="'+target+'">入库</button>';
      if(canOut) ops += '<button class="op-btn" type="button" data-quick-stock="'+esc(rk)+'" data-stock-preset="out">出库</button>';
      if(canAdj) ops += '<button class="op-btn" type="button" data-quick-stock="'+esc(rk)+'" data-stock-preset="set">盘点</button>';
      if(!ops) ops = '<button class="op-btn" type="button" data-open-detail="'+esc(rk)+'">查看</button>';
      return '<tr>' +
        '<td><strong>'+esc(x.r["产品中文名称"])+'</strong><div style="font-size:12px;color:var(--ink-2)" class="tabular">'+esc(code)+(x.r["SKU号"]?(' · <span class="sku-code-pill" style="height:17px;font-size:10.5px">'+esc(x.r["SKU号"])+'</span>'):'')+(x.r["产品规格"]?(' · '+esc(x.r["产品规格"])):'')+'</div></td>' +
        '<td><span class="cat-pill">'+esc(cat ? cat.name : "未分配")+'</span></td>' +
        '<td class="num"><strong>'+x.ext.stock+'</strong></td>' +
        '<td class="num" style="color:var(--ink-2)">'+x.ext.safetyStock+'</td>' +
        '<td><span class="stock-pill '+x.st.cls+'">'+x.st.label+'</span></td>' +
        '<td class="tabular" style="color:'+(target>0 && x.st.code!=="ok" ? "var(--amber)" : "var(--ink-3)")+'">'+(x.st.code!=="ok" ? ("建议补 +" + target) : "—")+'</td>' +
        '<td style="text-align:right;white-space:nowrap">' + ops + '</td></tr>';
    }).join("") : '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--ink-3)">'+(warnOnly ? "太棒了，当前没有低库存或缺货产品" : "暂无产品记录")+'</td></tr>';
  }

  /* =========================================================
     零依赖 QR Code 编码器（ISO/IEC 18004 Model 2 · 字节模式 · 纠错 M）
     供标签预览、系统打印 PDF 与蓝牙位图三条离线路径共用，不引入任何运行时依赖
     ========================================================= */
  var QR_ECC_PER_BLOCK = [0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
  var QR_NUM_BLOCKS   = [0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
  function qrGfMul(x: Dyn, y: Dyn){
    var z = 0;
    for(var i = 7; i >= 0; i--){
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xFF;
  }
  function qrDivisor(degree: Dyn){
    var result: Dyn = [];
    for(var i = 0; i < degree - 1; i++) result.push(0);
    result.push(1);
    var root = 1;
    for(var j = 0; j < degree; j++){
      for(var k = 0; k < result.length; k++){
        result[k] = qrGfMul(result[k], root);
        if(k + 1 < result.length) result[k] ^= result[k + 1];
      }
      root = qrGfMul(root, 0x02);
    }
    return result;
  }
  function qrRemainder(data: Dyn, divisor: Dyn){
    var result: Dyn = divisor.map(function(){ return 0; });
    data.forEach(function(b: Dyn){
      var factor = b ^ result.shift();
      result.push(0);
      divisor.forEach(function(c: Dyn, i: number){ result[i] ^= qrGfMul(c, factor); });
    });
    return result;
  }
  function qrRawModules(ver: Dyn){
    var result = (16 * ver + 128) * ver + 64;
    if(ver >= 2){
      var numAlign = Math.floor(ver / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if(ver >= 7) result -= 36;
    }
    return result;
  }
  function qrDataCodewords(ver: Dyn){ return Math.floor(qrRawModules(ver) / 8) - QR_ECC_PER_BLOCK[ver] * QR_NUM_BLOCKS[ver]; }
  function qrAppendBits(bits: Dyn, val: Dyn, len: Dyn){
    for(var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  }
  function qrUtf8Bytes(text: Dyn){ return Array.from(new TextEncoder().encode(String(text))); }
  function qrChooseVersion(bytes: Dyn){
    for(var ver = 1; ver <= 40; ver++){
      var cap = qrDataCodewords(ver) * 8;
      var need = 4 + (ver <= 9 ? 8 : 16) + bytes.length * 8;
      if(need <= cap) return ver;
    }
    throw new Error("二维码内容过长，请缩短产品信息");
  }
  function qrMakeCodewords(text: Dyn){
    var bytes = qrUtf8Bytes(text), ver = qrChooseVersion(bytes);
    var bits: Dyn = [], cap = qrDataCodewords(ver) * 8;
    qrAppendBits(bits, 4, 4);
    qrAppendBits(bits, bytes.length, ver <= 9 ? 8 : 16);
    bytes.forEach(function(b: Dyn){ qrAppendBits(bits, b, 8); });
    qrAppendBits(bits, 0, Math.min(4, cap - bits.length));
    qrAppendBits(bits, 0, (8 - bits.length % 8) % 8);
    var data: Dyn = [];
    for(var i = 0; i < bits.length; i += 8){
      var v = 0;
      for(var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    for(var k = 0; data.length < qrDataCodewords(ver); k++) data.push(k % 2 === 0 ? 0xEC : 0x11);
    var blocks = QR_NUM_BLOCKS[ver], eccLen = QR_ECC_PER_BLOCK[ver];
    var raw = Math.floor(qrRawModules(ver) / 8);
    var numShort = blocks - raw % blocks, shortLen = Math.floor(raw / blocks);
    var divisor = qrDivisor(eccLen), outBlocks: Dyn = [], pos = 0;
    for(var b2 = 0; b2 < blocks; b2++){
      var dl = shortLen - eccLen + (b2 >= numShort ? 1 : 0);
      var dat = data.slice(pos, pos + dl); pos += dl;
      outBlocks.push(dat.concat(qrRemainder(dat, divisor)));
    }
    var all: Dyn = [];
    for(var j2 = 0; j2 <= shortLen - eccLen; j2++){
      for(var b3 = 0; b3 < blocks; b3++){
        if(j2 < shortLen - eccLen || b3 >= numShort) all.push(outBlocks[b3][j2]);
      }
    }
    for(var e = 0; e < eccLen; e++){
      for(var b4 = 0; b4 < blocks; b4++){
        all.push(outBlocks[b4][shortLen - eccLen + (b4 >= numShort ? 1 : 0) + e]);
      }
    }
    return { ver: ver, codewords: all };
  }
  function qrMaskBit(m: Dyn, x: Dyn, y: Dyn){
    switch(m){
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return (x * y) % 2 + (x * y) % 3 === 0;
      case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
      default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
    }
  }
  function qrMatrix(text: Dyn){
    var made = qrMakeCodewords(text), ver = made.ver, codewords = made.codewords;
    var size = ver * 4 + 17, mods: Dyn = [], fn: Dyn = [];
    for(var y = 0; y < size; y++){
      mods[y] = []; fn[y] = [];
      for(var x = 0; x < size; x++){ mods[y][x] = false; fn[y][x] = false; }
    }
    function setFn(x2: Dyn, y2: Dyn, dark: Dyn){ mods[y2][x2] = !!dark; fn[y2][x2] = true; }
    function drawFinder(cx: Dyn, cy: Dyn){
      for(var dy = -4; dy <= 4; dy++) for(var dx = -4; dx <= 4; dx++){
        var xx = cx + dx, yy = cy + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
        if(xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, dist !== 2 && dist !== 4);
      }
    }
    function drawAlign(cx: Dyn, cy: Dyn){
      for(var dy = -2; dy <= 2; dy++) for(var dx = -2; dx <= 2; dx++)
        setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    for(var i = 0; i < size; i++){ setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
    drawFinder(3, 3); drawFinder(size - 4, 3); drawFinder(3, size - 4);
    var positions: Dyn = [6];
    if(ver > 1){
      var numAlign = Math.floor(ver / 7) + 2;
      var stepN = (ver === 32) ? 26 : Math.ceil((ver * 4 + numAlign * 2 + 1) / (numAlign * 2 - 2)) * 2;
      for(var p = size - 7; positions.length < numAlign; p -= stepN) positions.splice(1, 0, p);
      for(var a = 0; a < positions.length; a++) for(var b = 0; b < positions.length; b++){
        var near = (a === 0 && b === 0) || (a === 0 && b === positions.length - 1) || (a === positions.length - 1 && b === 0);
        if(!near) drawAlign(positions[a], positions[b]);
      }
    }
    function drawFormat(mask: Dyn){
      var data = mask, rem = data;
      for(var q = 0; q < 10; q++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412;
      for(var j = 0; j <= 5; j++) setFn(8, j, ((bits >>> j) & 1) !== 0);
      setFn(8, 7, ((bits >>> 6) & 1) !== 0); setFn(8, 8, ((bits >>> 7) & 1) !== 0);
      setFn(7, 8, ((bits >>> 8) & 1) !== 0);
      for(var k = 9; k < 15; k++) setFn(14 - k, 8, ((bits >>> k) & 1) !== 0);
      for(var m = 0; m < 8; m++) setFn(size - 1 - m, 8, ((bits >>> m) & 1) !== 0);
      for(var n = 8; n < 15; n++) setFn(8, size - 15 + n, ((bits >>> n) & 1) !== 0);
      setFn(8, size - 8, true);
    }
    function drawVersion(){
      if(ver < 7) return;
      var rv = ver;
      for(var q2 = 0; q2 < 12; q2++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1F25);
      var vb = ver << 12 | rv;
      for(var j3 = 0; j3 < 18; j3++){
        var bit = ((vb >>> j3) & 1) !== 0, aa = size - 11 + j3 % 3, bb = Math.floor(j3 / 3);
        setFn(aa, bb, bit); setFn(bb, aa, bit);
      }
    }
    function drawCodewords(mask: Dyn){
      var i = 0, upward = true;
      for(var right = size - 1; right >= 1; right -= 2){
        if(right === 6) right = 5;
        for(var vert = 0; vert < size; vert++){
          var yy2 = upward ? size - 1 - vert : vert;
          for(var j4 = 0; j4 < 2; j4++){
            var xx2 = right - j4;
            if(fn[yy2][xx2]) continue;
            var dark = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
            if(qrMaskBit(mask, xx2, yy2)) dark = !dark;
            mods[yy2][xx2] = dark;
            i++;
          }
        }
        upward = !upward;
      }
    }
    function penalty(){
      var score = 0;
      for(var y2 = 0; y2 < size; y2++){
        var run = 1, last = mods[y2][0];
        for(var x2 = 1; x2 < size; x2++){
          if(mods[y2][x2] === last){ run++; if(run === 5) score += 3; else if(run > 5) score++; }
          else { run = 1; last = mods[y2][x2]; }
        }
      }
      for(var x3 = 0; x3 < size; x3++){
        var run2 = 1, last2 = mods[0][x3];
        for(var y3 = 1; y3 < size; y3++){
          if(mods[y3][x3] === last2){ run2++; if(run2 === 5) score += 3; else if(run2 > 5) score++; }
          else { run2 = 1; last2 = mods[y3][x3]; }
        }
      }
      for(var y4 = 0; y4 < size - 1; y4++) for(var x4 = 0; x4 < size - 1; x4++){
        var c = mods[y4][x4];
        if(c === mods[y4][x4+1] && c === mods[y4+1][x4] && c === mods[y4+1][x4+1]) score += 3;
      }
      var dark = 0;
      for(var y5 = 0; y5 < size; y5++) for(var x5 = 0; x5 < size; x5++) if(mods[y5][x5]) dark++;
      score += Math.floor(Math.abs(dark * 20 / (size * size) - 10)) * 10;
      return score;
    }
    drawVersion(); drawFormat(0);
    var best = 0, bestScore = Infinity;
    for(var mask = 0; mask < 8; mask++){
      drawCodewords(mask); drawFormat(mask);
      var sc = penalty();
      if(sc < bestScore){ bestScore = sc; best = mask; }
    }
    drawCodewords(best); drawFormat(best);
    return { size: size, mods: mods };
  }
  function qrSvg(text: Dyn, px?: Dyn){
    var m = qrMatrix(text), q = 4, n = m.size + q * 2, parts: Dyn = [];
    for(var y = 0; y < m.size; y++) for(var x = 0; x < m.size; x++)
      if(m.mods[y][x]) parts.push("M" + (x + q) + " " + (y + q) + "h1v1h-1z");
    var w = px || 120;
    return '<svg viewBox="0 0 '+n+' '+n+'" width="'+w+'" height="'+w+'" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="产品二维码">' +
      '<rect width="'+n+'" height="'+n+'" fill="#fff"/><path d="'+parts.join("")+'" fill="#000"/></svg>';
  }
  function qrDrawCanvas(ctx: Dyn, text: Dyn, x: Dyn, y: Dyn, box: Dyn){
    var m = qrMatrix(text), q = 4, n = m.size + q * 2, cell = box / n;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x, y, box, box);
    ctx.fillStyle = "#000000";
    for(var yy = 0; yy < m.size; yy++) for(var xx = 0; xx < m.size; xx++) if(m.mods[yy][xx])
      ctx.fillRect(Math.round(x + (xx + q) * cell), Math.round(y + (yy + q) * cell), Math.max(1, Math.ceil(cell)), Math.max(1, Math.ceil(cell)));
  }
  function shelfTextOf(r?: Dyn){
    var sh = shelfInfoOf(r);
    return sh.code ? ("货架 " + sh.code) : "货架 未分配";
  }
  function labelQrValueOf(r?: Dyn, mode?: Dyn){
    if(mode === "card"){
      var sh = shelfInfoOf(r);
      return ["EMP", String(r["产品货号"] || ""), String(r["SKU号"] || ""), sh.code, String(r["产品中文名称"] || "")].join("|");
    }
    return barcodeValueOf(r);
  }
  function labelFlags(){
    return {
      showName: $("lblShowName").checked, showSpec: $("lblShowSpec").checked,
      showPrice: $("lblShowPrice").checked, showQr: $("lblShowQr").checked,
      showShelf: $("lblShowShelf").checked, qrMode: $("lblQrMode").value
    };
  }

  /* =========================================================
     Code 128B 通用条码编码器 + 标签打印中心 + 蓝牙 BLE 打印 + 扫码出入库
     ========================================================= */
  var C128_PATTERNS = [
    "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
    "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
    "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
    "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
    "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
    "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
    "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
    "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
    "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
    "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
    "114131","311141","411131","211412","211214","211232","2331112"
  ];
  function toAsciiBarcodeText(raw?: Dyn){
    var s = String(raw || "").trim();
    if(/^[\x20-\x7e]+$/.test(s)) return s;
    var h = 2166136261;
    for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return "SY" + (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }
  function barcodeValueOf(r?: Dyn){
    return toAsciiBarcodeText(recordKeyOf(r));
  }
  function encodeCode128B(rawText?: Dyn){
    var text = toAsciiBarcodeText(rawText);
    var codes = [104], sum = 104;
    for(var i = 0; i < text.length; i++){
      var v = text.charCodeAt(i) - 32;
      if(v < 0 || v > 94) v = 0;
      codes.push(v);
      sum += v * (i + 1);
    }
    codes.push(sum % 103);
    codes.push(106);
    var widths: Dyn = [];
    codes.forEach(function(c){
      var p = C128_PATTERNS[c] || "";
      for(var j = 0; j < p.length; j++) widths.push(Number(p[j]));
    });
    var totalUnits = widths.reduce(function(a: Dyn, b: Dyn){ return a + b; }, 0);
    return { text:text, widths:widths, totalUnits:totalUnits };
  }
  function renderBarcodeSvg(rawText: Dyn, barH: Dyn, showText?: Dyn){
    var enc = encodeCode128B(rawText);
    var h = barH || 42, q = 10, x = q;
    var totalW = enc.totalUnits + q * 2;
    var rects = [];
    for(var i = 0; i < enc.widths.length; i++){
      var w = enc.widths[i];
      if(i % 2 === 0) rects.push('<rect x="'+x+'" y="0" width="'+w+'" height="'+h+'" fill="#111"/>');
      x += w;
    }
    var svg = '<svg viewBox="0 0 '+totalW+' '+h+'" width="'+Math.max(150, totalW * 1.45)+'" height="'+h+'" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="条码 '+esc(enc.text)+'">' +
      '<rect width="'+totalW+'" height="'+h+'" fill="#fff"/>' + rects.join("") + '</svg>';
    if(showText === false) return svg;
    return svg + '<div class="bc-code-txt">'+esc(enc.text)+'</div>';
  }
  function drawBarcodeToCanvas(ctx: Dyn, rawText: Dyn, x: Dyn, y: Dyn, w: Dyn, h?: Dyn){
    var enc = encodeCode128B(rawText);
    var q = 6, total = enc.totalUnits + q * 2;
    var unit = w / total;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#000000";
    var cur = x + q * unit;
    for(var i = 0; i < enc.widths.length; i++){
      var bw = enc.widths[i] * unit;
      if(i % 2 === 0) ctx.fillRect(Math.round(cur), y, Math.max(1, Math.round(cur + bw) - Math.round(cur)), h);
      cur += bw;
    }
    return enc.text;
  }

  function getLabelSizeMm(){
    var preset = $("lblSizePreset").value || "40x30";
    if(preset === "custom"){
      return {
        w: Math.max(20, Math.min(150, Number($("lblCustomW").value) || 40)),
        h: Math.max(15, Math.min(150, Number($("lblCustomH").value) || 30))
      };
    }
    var p = preset.split("x");
    return { w: Number(p[0]) || 40, h: Number(p[1]) || 30 };
  }
  function openLabelPrintModal(keys?: Dyn){
    var list = (keys || []).map(findRecord).filter(Boolean);
    if(!list.length){ toast("请先选择要打印条码的产品或 SKU", "error"); return; }
    state.labelKeys = list.map(recordKeyOf);
    $("labelModalSub").textContent = "已选 " + list.length + " 个 SKU · Code 128 条码 + 二维码 + 货架库位";
    $("lblCustomWrap").hidden = $("lblSizePreset").value !== "custom";
    renderLabelPreview();
    openOverlay("labelOverlay");
  }
  function renderLabelPreview(){
    var sz = getLabelSizeMm();
    var copies = Math.max(1, Math.min(200, Math.round(Number($("lblCopiesAll").value) || 1)));
    var fl = labelFlags(), showName = fl.showName, showSpec = fl.showSpec, showPrice = fl.showPrice;
    var recs = (state.labelKeys || []).map(findRecord).filter(Boolean);
    var pxW = Math.round(sz.w * 4.2), pxH = Math.round(sz.h * 4.2);
    var barH = Math.max(26, Math.round(pxH * (showName || showSpec ? 0.40 : 0.56)));
    var qrPx = Math.max(26, Math.round(Math.min(pxH * 0.44, pxW * 0.34)));

    $("lblTotalHint").textContent = recs.length + " 款 SKU × " + copies + " 份 = 共 " + (recs.length * copies) + " 张（" + sz.w + " × " + sz.h + " mm）";
    $("lblPreviewStage").innerHTML = recs.map(function(r: Dyn){
      var bcVal = barcodeValueOf(r);
      var specStr = [r["SKU号"] ? ("SKU:" + r["SKU号"]) : "", r["产品规格"]].filter(Boolean).join(" · ");
      var priceStr = (showPrice && isFinite(Number(r["产品成本价"])) && r["产品成本价"] !== "") ? ((r["成本货币"]||"RMB") + " " + formatPrice(r["产品成本价"])) : "";
      return '<div class="lbl-sheet" style="width:'+pxW+'px;height:'+pxH+'px">' +
        (showName ? '<div class="lbl-title">'+esc(r["产品中文名称"])+'</div>' : '') +
        (showSpec && specStr ? '<div class="lbl-spec">'+esc(specStr)+'</div>' : '') +
        '<div class="lbl-codes">' +
          '<div class="lbl-bc">' + renderBarcodeSvg(bcVal, barH, false) + '</div>' +
          (fl.showQr ? '<div class="lbl-qr" style="width:'+qrPx+'px;height:'+qrPx+'px">'+qrSvg(labelQrValueOf(r, fl.qrMode), qrPx)+'</div>' : '') +
        '</div>' +
        (fl.showShelf ? '<div class="lbl-shelf">'+esc(shelfTextOf(r))+'</div>' : '') +
        '<div class="lbl-foot"><span>'+esc(bcVal)+'</span>'+(priceStr?'<span>'+esc(priceStr)+'</span>':'<span>'+esc(r["产品货号"])+'</span>')+'</div>' +
      '</div>';
    }).join("");
  }

  function sysPrintLabels(){
    var sz = getLabelSizeMm();
    var copies = Math.max(1, Math.min(200, Math.round(Number($("lblCopiesAll").value) || 1)));
    var fl = labelFlags(), showName = fl.showName, showSpec = fl.showSpec, showPrice = fl.showPrice;
    var recs = (state.labelKeys || []).map(findRecord).filter(Boolean);
    if(!recs.length) return;
    var pages: Dyn = [];
    recs.forEach(function(r: Dyn){
      var bcVal = barcodeValueOf(r);
      var specStr = [r["SKU号"] ? ("SKU:" + r["SKU号"]) : "", r["产品规格"]].filter(Boolean).join(" · ");
      var priceStr = (showPrice && isFinite(Number(r["产品成本价"])) && r["产品成本价"] !== "") ? ((r["成本货币"]||"RMB") + " " + formatPrice(r["产品成本价"])) : "";
      var barH = Math.max(24, Math.round(sz.h * 1.45));
      var qrMm = Math.max(6, Math.min(sz.h * 0.42, sz.w * 0.33));
      var one = '<div class="lbl-page">' +
        (showName ? '<div class="t">'+esc(r["产品中文名称"])+'</div>' : '') +
        (showSpec && specStr ? '<div class="s">'+esc(specStr)+'</div>' : '') +
        '<div class="c"><div class="b">' + renderBarcodeSvg(bcVal, barH, false) + '</div>' +
          (fl.showQr ? '<div class="q" style="width:'+qrMm+'mm;height:'+qrMm+'mm">'+qrSvg(labelQrValueOf(r, fl.qrMode), 100)+'</div>' : '') + '</div>' +
        (fl.showShelf ? '<div class="sh">'+esc(shelfTextOf(r))+'</div>' : '') +
        '<div class="f"><span>'+esc(bcVal)+'</span><span>'+esc(priceStr || r["产品货号"])+'</span></div>' +
      '</div>';
      for(var c = 0; c < copies; c++) pages.push(one);
    });
    var html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>产品条码标签</title><style>' +
      '@page{size:'+sz.w+'mm '+sz.h+'mm;margin:0}*,*::before,*::after{box-sizing:border-box}' +
      'html,body{margin:0!important;padding:0!important;background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.lbl-page{width:'+sz.w+'mm;height:'+sz.h+'mm;padding:1.6mm 2mm;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;page-break-after:always;break-after:page;font-family:"Noto Sans SC","Source Han Sans SC",sans-serif;color:#000}' +
      '.lbl-page:last-child{page-break-after:auto;break-after:auto}' +
      '.t{font-size:8.5pt;font-weight:700;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}' +
      '.s{font-size:7pt;color:#222;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}' +
      '.c{flex:1;display:flex;align-items:center;justify-content:center;gap:1mm;min-height:0}' +
      '.b{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;min-height:0}.b svg{width:100%;height:100%;display:block}' +
      '.q{flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden}.q svg{width:100%;height:100%;display:block;shape-rendering:crispEdges}' +
      '.sh{font-size:7pt;font-weight:700;color:#000;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.f{display:flex;justify-content:space-between;font-size:7pt;font-weight:700;font-variant-numeric:tabular-nums}' +
      '</style></head><body>' + pages.join("") + '</body></html>';
    var oldF = document.getElementById("poPrintFrame"); if(oldF && oldF.parentNode) oldF.parentNode.removeChild(oldF);
    var iframe = document.createElement("iframe");
    iframe.id = "poPrintFrame";
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
    document.body.appendChild(iframe);
    var d = iframe.contentWindow.document; d.open(); d.write(html); d.close();
    setTimeout(function(){
      iframe.contentWindow.focus(); iframe.contentWindow.print();
      setTimeout(function(){ if(iframe.parentNode) iframe.parentNode.removeChild(iframe); }, 1000);
    }, 120);
  }

  /* Web Bluetooth BLE 蓝牙条码打印机直连（TSPL / CPCL / ESC-POS 黑白栅格位图） */
  var BLE_SERVICES = [
    0x18F0, 0xFFE0, 0xAE30, 0xFF00, 0xFEE7,
    "49535343-fe7d-4ae5-8fa9-9fafd205e455",
    "6e400001-b5a3-f393-e0a9-e50e24dcca9e",
    "e7810a71-73ae-499d-8c15-faa9aef0c3f2"
  ];
  function connectBlePrinter(){
    if(!navigator.bluetooth){
      toast("当前浏览器不支持网页蓝牙（iPhone Safari 请用「系统打印 / 导出标签 PDF」；Android 请使用 Chrome + HTTPS）", "error");
      return;
    }
    $("bleConnectBtn").disabled = true; $("bleConnectBtn").textContent = "搜索中…";
    navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BLE_SERVICES })
      .then(function(dev){
        state.bleDevice = dev;
        dev.addEventListener("gattserverdisconnected", function(){
          state.bleChar = null;
          $("bleDot").className = "status-dot warn";
          $("bleStatusText").textContent = "蓝牙已断开：" + (dev.name || "打印机");
          $("blePrintBtn").hidden = true;
        });
        return dev.gatt.connect();
      })
      .then(function(server){ return server.getPrimaryServices(); })
      .then(function(services){
        var charPromises = services.map(function(s){ return s.getCharacteristics().catch(function(): Dyn { return []; }); });
        return Promise.all(charPromises);
      })
      .then(function(groups){
        var found: Dyn = null;
        groups.forEach(function(chars: Dyn){
          chars.forEach(function(ch: Dyn){
            if(!found && (ch.properties.writeWithoutResponse || ch.properties.write)) found = ch;
          });
        });
        if(!found) throw new Error("未找到可写入的蓝牙打印特征值");
        state.bleChar = found;
        $("bleDot").className = "status-dot online";
        $("bleStatusText").textContent = "已连接：" + (state.bleDevice.name || "蓝牙条码机");
        $("blePrintBtn").hidden = false;
        toast("蓝牙打印机已连接");
      })
      .catch(function(err){
        if(err && err.name !== "NotFoundError") toast("蓝牙连接失败：" + err.message, "error");
      })
      .then(function(){
        $("bleConnectBtn").disabled = false; $("bleConnectBtn").textContent = state.bleChar ? "重连蓝牙" : "连接蓝牙打印机";
      });
  }
  function renderLabelToMonoBitmap(r: Dyn, sz: Dyn, dpi: Dyn, showName: Dyn, showSpec: Dyn, showPrice?: Dyn, opts?: Dyn){
    var fl2 = opts || {}, showQr = !!fl2.showQr, showShelf = !!fl2.showShelf, qrMode = fl2.qrMode || "barcode";
    var wPx = Math.floor(sz.w * dpi / 25.4 / 8) * 8;
    var hPx = Math.max(80, Math.round(sz.h * dpi / 25.4));
    var cv = document.createElement("canvas"); cv.width = wPx; cv.height = hPx;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, wPx, hPx);
    ctx.fillStyle = "#000000"; ctx.textAlign = "center"; ctx.textBaseline = "top";
    var pad = Math.round(wPx * 0.04), y = Math.round(hPx * 0.05);
    var titleSz = Math.max(16, Math.round(hPx * 0.11));
    var specSz = Math.max(13, Math.round(hPx * 0.085));
    if(showName){
      ctx.font = "bold " + titleSz + 'px "Noto Sans SC",sans-serif';
      ctx.fillText(String(r["产品中文名称"] || ""), wPx / 2, y, wPx - pad * 2);
      y += titleSz + 4;
    }
    var specStr = [r["SKU号"] ? ("SKU:" + r["SKU号"]) : "", r["产品规格"]].filter(Boolean).join(" · ");
    if(showSpec && specStr){
      ctx.font = specSz + 'px "Noto Sans SC",sans-serif';
      ctx.fillText(specStr, wPx / 2, y, wPx - pad * 2);
      y += specSz + 4;
    }
    var footSz = Math.max(13, Math.round(hPx * 0.09));
    var shelfSz = Math.max(12, Math.round(hPx * 0.078));
    var shelfH = showShelf ? shelfSz + 3 : 0;
    var bcH = Math.max(26, hPx - y - footSz - shelfH - Math.round(hPx * 0.09));
    var qrBox = showQr ? Math.min(bcH, Math.round(wPx * 0.36)) : 0;
    var bcVal = drawBarcodeToCanvas(ctx, barcodeValueOf(r), pad, y, wPx - pad * 2 - (qrBox ? qrBox + 6 : 0), bcH);
    if(qrBox) qrDrawCanvas(ctx, labelQrValueOf(r, qrMode), wPx - pad - qrBox, y + Math.max(0, Math.round((bcH - qrBox) / 2)), qrBox);
    y += bcH + 3;
    if(showShelf){
      ctx.font = "bold " + shelfSz + 'px "Noto Sans SC",sans-serif';
      ctx.fillText(shelfTextOf(r), wPx / 2, y, wPx - pad * 2);
      y += shelfSz + 3;
    }
    ctx.font = "bold " + footSz + 'px "Noto Sans Mono","DejaVu Sans Mono",monospace';
    var pTxt = (showPrice && isFinite(Number(r["产品成本价"])) && r["产品成本价"] !== "") ? ("  " + (r["成本货币"]||"RMB") + formatPrice(r["产品成本价"])) : "";
    ctx.fillText(bcVal + pTxt, wPx / 2, y, wPx - pad * 2);

    var imgData = ctx.getImageData(0, 0, wPx, hPx).data;
    var bytesW = wPx / 8, raw = new Uint8Array(bytesW * hPx);
    for(var py = 0; py < hPx; py++){
      for(var bx = 0; bx < bytesW; bx++){
        var byteVal = 0;
        for(var bit = 0; bit < 8; bit++){
          var idx = (py * wPx + bx * 8 + bit) * 4;
          var lum = imgData[idx] * 0.3 + imgData[idx+1] * 0.59 + imgData[idx+2] * 0.11;
          if(lum < 155) byteVal |= (1 << (7 - bit));
        }
        raw[py * bytesW + bx] = byteVal;
      }
    }
    return { wPx:wPx, hPx:hPx, bytesW:bytesW, raw:raw };
  }
  function buildBlePrintBytes(r: Dyn, sz: Dyn, dpi: Dyn, proto: Dyn, copies: Dyn, showName: Dyn, showSpec: Dyn, showPrice?: Dyn, opts?: Dyn){
    var bmp = renderLabelToMonoBitmap(r, sz, dpi, showName, showSpec, showPrice, opts);
    var enc = new TextEncoder();
    if(proto === "cpcl"){
      var hex = "";
      for(var i = 0; i < bmp.raw.length; i++){ var h = bmp.raw[i].toString(16).toUpperCase(); hex += h.length < 2 ? "0" + h : h; }
      return enc.encode("! 0 " + dpi + " " + dpi + " " + bmp.hPx + " " + copies + "\r\nPAGE-WIDTH " + bmp.wPx + "\r\nCG " + bmp.bytesW + " " + bmp.hPx + " 0 0 " + hex + "\r\nPRINT\r\n");
    }
    if(proto === "escpos"){
      var hdr = new Uint8Array([0x1D, 0x76, 0x30, 0x00, bmp.bytesW & 0xFF, (bmp.bytesW >> 8) & 0xFF, bmp.hPx & 0xFF, (bmp.hPx >> 8) & 0xFF]);
      var feed = new Uint8Array([0x0A, 0x0A, 0x1D, 0x56, 0x00]);
      var one = new Uint8Array(hdr.length + bmp.raw.length + feed.length);
      one.set(hdr, 0); one.set(bmp.raw, hdr.length); one.set(feed, hdr.length + bmp.raw.length);
      return one;
    }
    /* 默认 TSPL：佳博 / 芯烨 / 汉印 / TSC（注意 TSPL BITMAP 0=黑 1=白，需按位取反） */
    var inv = new Uint8Array(bmp.raw.length);
    for(var j = 0; j < bmp.raw.length; j++) inv[j] = bmp.raw[j] ^ 0xFF;
    var head = enc.encode("SIZE " + sz.w + " mm, " + sz.h + " mm\r\nGAP 2 mm, 0 mm\r\nCLS\r\nBITMAP 0,0," + bmp.bytesW + "," + bmp.hPx + ",0,");
    var tail = enc.encode("\r\nPRINT " + copies + ",1\r\n");
    var out = new Uint8Array(head.length + inv.length + tail.length);
    out.set(head, 0); out.set(inv, head.length); out.set(tail, head.length + inv.length);
    return out;
  }
  function sendBleChunks(ch: Dyn, bytes?: Dyn){
    var idx = 0, step = 100;
    function next(){
      if(idx >= bytes.length) return Promise.resolve();
      var slice = bytes.slice(idx, idx + step); idx += step;
      var p = ch.properties.writeWithoutResponse ? ch.writeValueWithoutResponse(slice) : ch.writeValue(slice);
      return p.then(function(){ return new Promise(function(res){ setTimeout(res, 14); }); }).then(next);
    }
    return next();
  }
  function blePrintLabels(){
    if(!state.bleChar){ toast("请先连接蓝牙条码打印机", "error"); return; }
    var sz = getLabelSizeMm(), dpi = Number($("bleDpi").value) || 203, proto = $("bleProto").value || "tspl";
    var copies = Math.max(1, Math.min(200, Math.round(Number($("lblCopiesAll").value) || 1)));
    var recs = (state.labelKeys || []).map(findRecord).filter(Boolean);
    if(!recs.length) return;
    $("blePrintBtn").disabled = true; $("blePrintBtn").textContent = "打印中…";
    var chain: Promise<unknown> = Promise.resolve();
    recs.forEach(function(r: Dyn){
      chain = chain.then(function(){
        var bytes = buildBlePrintBytes(r, sz, dpi, proto, copies, $("lblShowName").checked, $("lblShowSpec").checked, $("lblShowPrice").checked, labelFlags());
        return sendBleChunks(state.bleChar, bytes);
      });
    });
    chain.then(function(){ toast("已发送 " + (recs.length * copies) + " 张标签到蓝牙打印机"); })
      .catch(function(err){ toast("蓝牙打印失败：" + err.message, "error"); })
      .then(function(){ $("blePrintBtn").disabled = false; $("blePrintBtn").textContent = "蓝牙直接打印"; });
  }

  /* =========================================================
     扫码出入库（扫描枪 HID + Android/iPhone 摄像头 + 模式 B 核对确认）
     ========================================================= */
  function stopScanCamera(){
    if(state.scanTimer){ clearInterval(state.scanTimer); state.scanTimer = null; }
    if(state.zxingReader){ try{ state.zxingReader.reset(); }catch(e){} state.zxingReader = null; }
    if(state.scanStream){
      state.scanStream.getTracks().forEach(function(t: Dyn){ try{ t.stop(); }catch(e){} });
      state.scanStream = null;
    }
    if($("scanVideo")) $("scanVideo").srcObject = null;
    if($("scanCamWrap")) $("scanCamWrap").hidden = true;
  }
  function loadZxingFallback(): Promise<any> {
    if(window.ZXingBrowser) return Promise.resolve(window.ZXingBrowser);
    return new Promise(function(resolve, reject){
      var s = document.createElement("script");
      s.src = "/assets/zxing-browser.min.js";
      s.onload = function(){ window.ZXingBrowser ? resolve(window.ZXingBrowser) : reject(new Error("本地扫码组件初始化失败")); };
      s.onerror = function(){ reject(new Error("本地扫码组件加载失败，请改用扫描枪或输入货号")); };
      document.head.appendChild(s);
    });
  }
  function syncScanSecureTip(){
    var tip = $("scanSecureTip");
    if(!tip) return;
    var blocked = !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia;
    tip.hidden = !blocked;
    if(blocked && $("scanCamBtn")) $("scanCamBtn").title = "局域网 HTTP 下浏览器禁用实时摄像头，请使用「拍照 / 相册识码」或扫描枪";
  }
  function startScanCamera(){
    $("scanAlert").classList.remove("show");
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      syncScanSecureTip();
      toast("请使用「拍照 / 相册识码」或 USB/蓝牙扫描枪", "error");
      return;
    }
    stopScanCamera();
    navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ ideal:"environment" } }, audio:false })
      .then(function(stream){
        state.scanStream = stream;
        var v = $("scanVideo"); v.srcObject = stream; v.play();
        $("scanCamWrap").hidden = false;
        if("BarcodeDetector" in window){
          var det = new window.BarcodeDetector({ formats:["code_128","qr_code","ean_13","ean_8","code_39"] });
          $("scanCamHint").textContent = "摄像头已开启（原生高速识别），请将条码对准框内…";
          state.scanTimer = setInterval(function(){
            if(!state.scanStream || v.readyState < 2) return;
            det.detect(v).then(function(codes){
              if(codes && codes.length && codes[0].rawValue){
                stopScanCamera();
                handleScannedCode(codes[0].rawValue);
              }
            }).catch(function(){});
          }, 260);
        }else{
          $("scanCamHint").textContent = "正在启用通用摄像头识码（兼容 iPhone Safari）…";
          loadZxingFallback().then(function(ZX){
            if(!state.scanStream) return;
            var reader = new ZX.BrowserMultiFormatReader();
            state.zxingReader = reader;
            reader.decodeFromVideoElement(v, function(res: Dyn){
              if(res && res.getText){
                stopScanCamera();
                handleScannedCode(res.getText());
              }
            });
          }).catch(function(err){
            $("scanCamHint").textContent = err.message;
          });
        }
      })
      .catch(function(err){
        $("scanAlert").textContent = "无法打开摄像头：" + (err.message || "请检查相机权限或使用 HTTPS 访问");
        $("scanAlert").classList.add("show");
      });
  }
  function handleScanPhoto(file?: Dyn){
    if(!file) return;
    $("scanAlert").classList.remove("show");
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function(){
      var done = function(){ URL.revokeObjectURL(url); };
      if("BarcodeDetector" in window){
        new window.BarcodeDetector({ formats:["code_128","qr_code","ean_13","code_39"] }).detect(img).then(function(codes){
          done();
          if(codes && codes.length && codes[0].rawValue) handleScannedCode(codes[0].rawValue);
          else toast("未在图片中识别到条码，请对准清晰重拍", "error");
        }).catch(function(){ done(); });
      }else{
        loadZxingFallback().then(function(ZX){
          var reader = new ZX.BrowserMultiFormatReader();
          return reader.decodeFromImageElement(img).catch(function(){ return reader.decodeFromImageUrl(url); });
        }).then(function(res){
          done();
          if(res && res.getText) handleScannedCode(res.getText());
          else toast("未识别到条码，请对准清晰重拍", "error");
        }).catch(function(err){ done(); toast(err && err.message ? "识码失败：" + err.message : "未识别到条码，请使用扫描枪或输入货号", "error"); });
      }
    };
    img.src = url;
  }
  function handleScannedCode(raw?: Dyn){
    var q = String(raw || "").trim();
    if(!q) return;
    $("scanGunInput").value = q;
    $("scanAlert").classList.remove("show");
    $("scanSkuPickCard").hidden = true;
    var ql = q.toLowerCase();
    var exact = state.all.find(function(r: Dyn){
      return barcodeValueOf(r).toLowerCase() === ql || recordKeyOf(r).toLowerCase() === ql;
    });
    if(exact){ selectScanRecord(exact); return; }

    var bySpu = state.all.filter(function(r: Dyn){ return String(r["产品货号"]||"").trim().toLowerCase() === ql; });
    if(bySpu.length === 1){ selectScanRecord(bySpu[0]); return; }
    if(bySpu.length > 1){
      $("scanActionCard").hidden = true;
      $("scanSkuPickTitle").textContent = "货号「" + bySpu[0]["产品货号"] + "」有 " + bySpu.length + " 个 SKU，请选择具体规格：";
      $("scanSkuPickGrid").innerHTML = bySpu.map(function(r: Dyn){
        var rk = recordKeyOf(r), ext = getExt(r), st = getStockStatus(ext);
        return '<button type="button" class="kpi-card" style="padding:12px" data-scan-pick="'+esc(rk)+'">' +
          '<strong style="font-size:14px">'+esc(r["SKU号"] || "默认")+' · '+esc(r["产品规格"])+'</strong>' +
          '<span class="stock-pill '+st.cls+'" style="margin-top:6px">库存 '+ext.stock+' / '+ext.safetyStock+'</span>' +
        '</button>';
      }).join("");
      $("scanSkuPickCard").hidden = false;
      return;
    }

    var fuzzy = state.all.filter(function(r: Dyn){
      return [r["产品货号"], r["SKU号"], r["产品中文名称"], r["产品规格"]].join(" ").toLowerCase().indexOf(ql) >= 0;
    });
    if(fuzzy.length === 1){ selectScanRecord(fuzzy[0]); return; }
    if(fuzzy.length > 1){
      $("scanActionCard").hidden = true;
      $("scanSkuPickTitle").textContent = "匹配到 " + fuzzy.length + " 个相关 SKU，请点击选择：";
      $("scanSkuPickGrid").innerHTML = fuzzy.slice(0, 12).map(function(r: Dyn){
        var rk = recordKeyOf(r), ext = getExt(r);
        return '<button type="button" class="kpi-card" style="padding:12px" data-scan-pick="'+esc(rk)+'">' +
          '<strong style="font-size:13.5px">'+esc(r["产品货号"])+(r["SKU号"]?(' ['+esc(r["SKU号"])+']'):'')+'</strong>' +
          '<span style="font-size:12px;color:var(--ink-2)">'+esc(r["产品中文名称"])+' · '+esc(r["产品规格"])+'（库存 '+ext.stock+'）</span>' +
        '</button>';
      }).join("");
      $("scanSkuPickCard").hidden = false;
      return;
    }
    $("scanActionCard").hidden = true;
    $("scanAlert").textContent = "未在产品库中找到条码「" + q + "」对应的产品或 SKU";
    $("scanAlert").classList.add("show");
  }
  function selectScanRecord(r?: Dyn){
    var rk = recordKeyOf(r), ext = getExt(r), st = getStockStatus(ext);
    state.scanRecordKey = rk;
    $("scanSkuPickCard").hidden = true;
    $("scanActionCard").hidden = false;
    var imgUrl = r["产品SKU图"] || r["产品主图"] || "";
    $("sc_img").src = imgUrl || svgThumb("fence");
    $("sc_name").textContent = r["产品中文名称"];
    $("sc_meta").textContent = "货号 " + r["产品货号"] + (r["SKU号"] ? (" · SKU " + r["SKU号"]) : "") + " · " + r["产品规格"];
    $("sc_stockPill").className = "stock-pill " + st.cls;
    $("sc_stockPill").textContent = "当前库存 " + ext.stock + "（安全库存 " + ext.safetyStock + "）";
    $("sc_barcodeBox").innerHTML = renderBarcodeSvg(barcodeValueOf(r), 40, true);
    $("sc_qty").value = state.scanAction === "set" ? ext.stock : 1;
    $("sc_reason").value = "";
    syncScanTabs();
    setTimeout(function(){ $("sc_qty").focus(); $("sc_qty").select(); }, 40);
  }
  function syncScanTabs(){
    document.querySelectorAll("[data-scan-act]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-scan-act") === state.scanAction); });
    $("sc_qtyLabel").innerHTML = (state.scanAction === "in" ? "入库数量" : (state.scanAction === "out" ? "出库数量" : "盘点后实际库存")) + '<span class="req">*</span>';
    $("sc_submitBtn").textContent = state.scanAction === "in" ? "确认扫码入库" : (state.scanAction === "out" ? "确认扫码出库" : "确认扫码盘点");
  }
  function renderScanView(){
    var canIn = hasPerm("inv:in"), canOut = hasPerm("inv:out"), canAdj = hasPerm("inv:adjust");
    document.querySelector('[data-scan-act="in"]').hidden = !canIn;
    document.querySelector('[data-scan-act="out"]').hidden = !canOut;
    document.querySelector('[data-scan-act="set"]').hidden = !canAdj;
    if((state.scanAction === "in" && !canIn) || (state.scanAction === "out" && !canOut) || (state.scanAction === "set" && !canAdj)){
      state.scanAction = canIn ? "in" : (canOut ? "out" : "set");
    }
    syncScanTabs();
    syncScanSecureTip();
    $("sc_submitBtn").disabled = !(canIn || canOut || canAdj);
    $("scanSessionBody").innerHTML = state.scanLogs.length ? state.scanLogs.map(function(l: Dyn){
      var cls = l.type === "入库" ? "received" : (l.type === "出库" ? "draft" : "ordered");
      return '<tr><td class="tabular">'+esc(l.time)+'</td><td><span class="po-status '+cls+'">'+esc(l.type)+'</span></td>' +
        '<td class="tabular"><strong>'+esc(l.code)+'</strong></td><td>'+esc(l.name)+'</td>' +
        '<td class="tabular"><strong>'+esc(l.change)+'</strong></td><td style="color:var(--ink-2)">'+esc(l.detail)+'</td></tr>';
    }).join("") : '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--ink-3)">暂无扫码记录，请使用扫描枪或手机摄像头扫码</td></tr>';
    setTimeout(function(){ if(state.pageId === "scan" && $("scanGunInput")) $("scanGunInput").focus(); }, 60);
  }
  function submitScanAdjust(e?: Dyn){
    e.preventDefault();
    if(isReadOnly()){ toast("只读账号无权修改库存", "error"); return; }
    var rk = state.scanRecordKey, r = findRecord(rk); if(!r) return;
    var qty = Number($("sc_qty").value);
    if($("sc_qty").value === "" || !isFinite(qty) || qty < 0){ toast("请输入有效的非负数量", "error"); return; }
    var act = state.scanAction, reason = $("sc_reason").value.trim();
    var lbl = act === "in" ? "入库" : (act === "out" ? "出库" : "盘点");
    var ext = getExt(r), oldS = ext.stock;
    var nextS = act === "in" ? oldS + qty : (act === "out" ? Math.max(0, oldS - qty) : qty);
    var diff = Math.round(nextS) - oldS;
    var task = SERVER_MODE
      ? api("/api/inventory/adjust", {method:"POST", body:{code:rk, name:r["产品中文名称"], action:act, qty:qty, reason:reason||("扫码"+lbl)}})
          .then(function(d){ if(d.meta) state.meta = d.meta; if(d.log) state.audit.unshift(d.log); })
      : Promise.resolve().then(function(){
          ext.stock = Math.round(nextS);
          state.meta.productExt[rk] = ext;
          return saveMetaStore().then(function(){
            return recordAudit({ category:"inventory", type:lbl, code:rk, name:r["产品中文名称"], change:(diff>=0?"+":"")+diff+" → 结余 "+ext.stock, detail:reason||("扫码"+lbl) });
          });
        });
    task.then(function(){
      var latestExt = getExt(r);
      state.scanLogs.unshift({ time: nowStamp().slice(11), type:lbl, code:rk, name:r["产品中文名称"], change:(diff>=0?"+":"")+diff+" → 结余 "+latestExt.stock, detail:reason||("扫码"+lbl) });
      selectScanRecord(r);
      updateSidebarBadges();
      renderScanView();
      toast("扫码" + lbl + "成功：结余 " + latestExt.stock + " 件");
      $("scanGunInput").value = "";
      $("scanGunInput").focus();
    }).catch(function(err){ toast((err && err.message) || "操作失败", "error"); });
  }

  /* =========================================================
     PDA 通用适配层（工业手持终端：扫码 / 物理按键 / 反馈 / 自检）
     三种扫码来源统一进入 pdaHandleBarcode：
       1) 键盘楔 HID —— 绝大多数 PDA 内置扫描头的默认输出，覆盖面最广
       2) 厂商广播   —— 原生 EmpPdaBridge 归一化后派发到 EMP_PDA_DISPATCH
       3) 摄像头/拍照识码 —— 复用既有 startScanCamera / handleScanPhoto
     物理按键用「学习」方式绑定任意厂商自定义 keyCode，不硬编码机型。
     ========================================================= */
  type PdaKeyMap = { [action: string]: number[] };
  interface PdaSettings {
    hidWedge: boolean; continuous: boolean; beep: boolean; vibrate: boolean;
    keepAwake: boolean; autoNav: boolean; dedupeMs: number;
    keyMap: PdaKeyMap; extraActions: string;
  }
  var PDA_SET_KEY = "emp_pda_settings_v1";
  var PDA_ACTION_LIST = [
    { id:"scan", label:"触发扫码 / 软扫描" },
    { id:"submit", label:"确认提交（出入库）" },
    { id:"clear", label:"清空当前扫码" },
    { id:"qtyPlus", label:"数量 +1" },
    { id:"qtyMinus", label:"数量 -1" },
    { id:"tabIn", label:"切换到入库" },
    { id:"tabOut", label:"切换到出库" },
    { id:"tabSet", label:"切换到盘点" },
    { id:"navScan", label:"打开扫码出入库" },
    { id:"navCatalog", label:"打开产品目录" },
    { id:"back", label:"返回 / 关闭弹窗" },
    { id:"pdaSettings", label:"打开 PDA 设置" }
  ];
  // 常见扫描键：F1–F12、厂商自定义段、音量键。任何遗漏都可在设置里「学习」。
  var PDA_DEFAULT_KEYS: PdaKeyMap = {
    scan: [131,132,133,134,135,136,137,138,139,140,141,142,220,221,
           280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303],
    submit: [13, 66, 160],
    qtyPlus: [24],
    qtyMinus: [25],
    back: [4, 111]
  };
  function pdaDefaults(): PdaSettings {
    var km: PdaKeyMap = {};
    PDA_ACTION_LIST.forEach(function(a){ km[a.id] = (PDA_DEFAULT_KEYS[a.id] || []).slice(); });
    return { hidWedge:true, continuous:true, beep:true, vibrate:true, keepAwake:true, autoNav:true, dedupeMs:600, keyMap:km, extraActions:"" };
  }
  function loadPdaSettings(): PdaSettings {
    var d = pdaDefaults();
    try {
      var raw = localStorage.getItem(PDA_SET_KEY);
      if(!raw) return d;
      var j: Dyn = JSON.parse(raw);
      ["hidWedge","continuous","beep","vibrate","keepAwake","autoNav"].forEach(function(k){ if(typeof j[k] === "boolean") (d as Dyn)[k] = j[k]; });
      if(typeof j.dedupeMs === "number" && j.dedupeMs >= 100 && j.dedupeMs <= 5000) d.dedupeMs = j.dedupeMs;
      if(typeof j.extraActions === "string") d.extraActions = j.extraActions;
      if(j.keyMap && typeof j.keyMap === "object"){
        PDA_ACTION_LIST.forEach(function(a){
          var v = j.keyMap[a.id];
          if(Array.isArray(v)) d.keyMap[a.id] = v.filter(function(x: Dyn){ return typeof x === "number" && x > 0; });
        });
      }
    } catch(e){}
    return d;
  }
  var pdaSettings = loadPdaSettings();
  function savePdaSettings(){ try{ localStorage.setItem(PDA_SET_KEY, JSON.stringify(pdaSettings)); }catch(e){} }
  var pdaLastCode = "", pdaLastAt = 0, pdaLog: Row[] = [];
  var pdaHidBuf = "", pdaHidLast = 0, pdaHidStart = 0;
  var pdaLearn = "", pdaLearnCode = 0, pdaLearnLabel = "";
  function pdaActive(){ return document.body.classList.contains("app-pda"); }

  function pdaWebBeep(kind?: Dyn){
    try{
      var Ctx = (window as Dyn).AudioContext || (window as Dyn).webkitAudioContext;
      if(!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = kind === "error" ? 300 : 880;
      gain.gain.value = 0.05; osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.09);
      setTimeout(function(){ try{ ctx.close(); }catch(e){} }, 260);
    }catch(e){}
  }
  function pdaFeedback(kind?: Dyn){
    var b: Dyn = window.EMPPda;
    if(pdaSettings.beep){
      if(b && b.beep){ try{ b.beep(kind === "error" ? "error" : "ok"); }catch(e){ pdaWebBeep(kind); } }
      else pdaWebBeep(kind);
    }
    if(pdaSettings.vibrate){
      if(b && b.vibrate){ try{ b.vibrate(kind === "error" ? 220 : 60); }catch(e){} }
      else if((navigator as Dyn).vibrate){ try{ (navigator as Dyn).vibrate(kind === "error" ? 220 : 60); }catch(e){} }
    }
  }
  function pdaHandleBarcode(raw?: Dyn, source?: Dyn){
    var q = String(raw || "").trim();
    if(!q || !state.currentUser) return;
    var now = Date.now();
    if(q === pdaLastCode && now - pdaLastAt < pdaSettings.dedupeMs) return;
    pdaLastCode = q; pdaLastAt = now;
    pdaLog.unshift({ t: nowStamp().slice(11), code:q, source:String(source || "HID") });
    if(pdaLog.length > 30) pdaLog.length = 30;
    pdaFeedback("ok");
    if($("pdaLastScan")) $("pdaLastScan").textContent = q + " · " + String(source || "HID");
    var needNav = pdaSettings.autoNav && state.pageId !== "scan";
    if(needNav) navigateTo("scan");
    if(needNav) setTimeout(function(){ handleScannedCode(q); }, 90);
    else handleScannedCode(q);
    if(pdaSettings.continuous && $("scanGunInput")) $("scanGunInput").focus();
  }
  function pdaTriggerScan(){
    var b: Dyn = window.EMPPda;
    if(b && b.softScan){
      try{
        b.softScan(true);
        setTimeout(function(){ try{ b.softScan(false); }catch(e){} }, 2500);
      }catch(e){}
    }else if(state.pageId === "scan"){ startScanCamera(); }
  }
  function pdaActionOf(code: number): string {
    var km = pdaSettings.keyMap;
    for(var a in km){ if(km[a] && km[a].indexOf(code) >= 0) return a; }
    return "";
  }
  function pdaRunKeyAction(code: number){
    if(!code) return;
    var act = pdaActionOf(code);
    if(!act) return;
    var ae = document.activeElement as Dyn;
    var inInput = !!(ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName || ""));
    if(inInput && ["submit","clear","qtyPlus","qtyMinus"].indexOf(act) >= 0) return;
    if(act === "scan") return pdaTriggerScan();
    if(act === "submit"){
      var f = $("scanSubmitForm");
      if(f && state.scanRecordKey) f.dispatchEvent(new Event("submit", { cancelable:true, bubbles:true }));
      return;
    }
    if(act === "clear"){
      state.scanRecordKey = "";
      if($("scanActionCard")) $("scanActionCard").hidden = true;
      if($("scanSkuPickCard")) $("scanSkuPickCard").hidden = true;
      if($("scanGunInput")){ $("scanGunInput").value = ""; $("scanGunInput").focus(); }
      return;
    }
    if(act === "qtyPlus" || act === "qtyMinus"){
      var q = $("sc_qty");
      if(q) q.value = String(Math.max(0, (Number(q.value) || 0) + (act === "qtyPlus" ? 1 : -1)));
      return;
    }
    if(act === "tabIn" || act === "tabOut" || act === "tabSet"){
      state.scanAction = act === "tabIn" ? "in" : (act === "tabOut" ? "out" : "set");
      syncScanTabs(); return;
    }
    if(act === "navScan") return navigateTo("scan");
    if(act === "navCatalog") return navigateTo("catalog");
    if(act === "back") return closeTopOverlay();
    if(act === "pdaSettings") return openOverlay("pdaOverlay");
  }
  function pdaHandleNativeKey(raw?: Dyn){
    var k: Row = {};
    try{ k = JSON.parse(String(raw || "{}")); }catch(e){ return; }
    var code = Number(k.keyCode) || 0;
    if(Number(k.repeat) > 0) return;
    if(pdaLearn){
      pdaLearnCode = code; pdaLearnLabel = String(k.label || code);
      renderPdaKeyMap(); return;
    }
    pdaRunKeyAction(code);
  }
  /* 统一键盘监听：物理按键映射 + HID 键盘楔识别（只在 PDA 模式启用） */
  document.addEventListener("keydown", function(e: Dyn){
    if(!pdaActive()) return;
    var now = Date.now();
    if(pdaLearn){
      e.preventDefault();
      pdaLearnCode = Number(e.keyCode) || 0;
      pdaLearnLabel = String(e.key || e.code || e.keyCode || "");
      renderPdaKeyMap();
      return;
    }
    pdaRunKeyAction(Number(e.keyCode) || 0);
    if(!pdaSettings.hidWedge) return;
    var ae = document.activeElement as Dyn;
    var inInput = !!(ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName || ""));
    if(inInput && (!ae || ae.id !== "scanGunInput")) return;
    if(e.key === "Enter" || e.key === "Tab"){
      if(pdaHidBuf.length >= 4 && now - pdaHidStart <= 1200 && now - pdaHidLast <= 180){
        e.preventDefault();
        var code = pdaHidBuf; pdaHidBuf = "";
        pdaHandleBarcode(code, "HID 键盘楔");
      }else pdaHidBuf = "";
      return;
    }
    if(e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey){
      if(now - pdaHidLast > 60){ pdaHidBuf = ""; pdaHidStart = now; }
      pdaHidBuf += e.key; pdaHidLast = now;
      if(pdaHidBuf.length > 128) pdaHidBuf = "";
    }
  }, true);

  /* 设置弹窗：设备状态、开关、按键映射、厂商广播、最近扫码 */
  function pdaDeviceHtml(): string {
    var b: Dyn = window.EMPPda;
    var info: Row = {};
    if(b && b.getDeviceInfo){ try{ info = JSON.parse(b.getDeviceInfo()); }catch(e){} }
    var device = [info.brand, info.model].filter(Boolean).join(" ") || "浏览器 / 通用设备";
    var rows: string[] = [
      "<span>运行模式</span><b>" + (b ? "原生 PDA 硬件桥" : "浏览器 / HID 键盘楔") + "</b>",
      "<span>设备</span><b>" + esc(device) + "</b>",
      "<span>系统</span><b>Android " + esc(info.android || "—") + " (API " + esc(info.sdk || "—") + ")</b>",
      "<span>扫码广播</span><b>" + (info.receiver ? "已注册" : "未注册") + "</b>",
      "<span>电量</span><b>" + (info.battery >= 0 ? esc(info.battery) + "%" : "—") + "</b>",
      "<span>桥接版本</span><b>" + esc(info.bridge || "Web only") + "</b>"
    ];
    return rows.join("");
  }
  function renderPdaKeyMap(){
    var box = $("pdaKeyMap"); if(!box) return;
    var html = PDA_ACTION_LIST.map(function(a){
      var codes = pdaSettings.keyMap[a.id] || [];
      return '<div class="pda-key-row"><span>' + esc(a.label) + '</span>' +
        '<span class="pda-key-codes">' + (codes.length ? codes.join(", ") : "未绑定") + '</span>' +
        '<span><button class="btn" type="button" data-pda-learn="' + a.id + '">学习</button> ' +
        '<button class="btn" type="button" data-pda-clear="' + a.id + '">清除</button></span></div>';
    }).join("");
    if(pdaLearn){
      html += '<div class="pda-key-row" style="color:var(--accent)"><span>' +
        (pdaLearnCode ? "检测到 keyCode " + pdaLearnCode + "（" + esc(pdaLearnLabel) + "），点「保存设置」生效" :
                        "请按设备上的物理键…") + '</span></div>';
    }
    box.innerHTML = html;
  }
  function renderPdaRecent(){
    var box = $("pdaRecent"); if(!box) return;
    box.innerHTML = pdaLog.length ? pdaLog.slice(0, 12).map(function(l){
      return '<div>' + esc(l.t) + ' · ' + esc(l.code) + ' · ' + esc(l.source) + '</div>';
    }).join("") : '<div>暂无扫码记录</div>';
  }
  function renderPdaSettings(){
    if($("pdaDeviceInfo")) $("pdaDeviceInfo").innerHTML = pdaDeviceHtml();
    [["pdaHidWedge","hidWedge"],["pdaContinuous","continuous"],["pdaBeep","beep"],
     ["pdaVibrate","vibrate"],["pdaKeepAwake","keepAwake"],["pdaAutoNav","autoNav"]].forEach(function(p){
      if($(p[0])) $(p[0]).checked = !!(pdaSettings as Dyn)[p[1]];
    });
    if($("pdaExtraActions")) $("pdaExtraActions").value = pdaSettings.extraActions;
    renderPdaKeyMap(); renderPdaRecent();
  }
  function applyPdaSettings(){
    var b: Dyn = window.EMPPda;
    if(!b) return;
    if(b.setKeepAwake){ try{ b.setKeepAwake(pdaSettings.keepAwake); }catch(e){} }
    if(b.setScanActions && pdaSettings.extraActions){ try{ b.setScanActions(pdaSettings.extraActions); }catch(e){} }
  }
  function savePdaFromDialog(){
    [["pdaHidWedge","hidWedge"],["pdaContinuous","continuous"],["pdaBeep","beep"],
     ["pdaVibrate","vibrate"],["pdaKeepAwake","keepAwake"],["pdaAutoNav","autoNav"]].forEach(function(p){
      if($(p[0])) (pdaSettings as Dyn)[p[1]] = $(p[0]).checked;
    });
    if($("pdaExtraActions")) pdaSettings.extraActions = $("pdaExtraActions").value.trim();
    if(pdaLearn && pdaLearnCode > 0){
      var cur = pdaSettings.keyMap[pdaLearn] || [];
      if(cur.indexOf(pdaLearnCode) < 0) cur.push(pdaLearnCode);
      pdaSettings.keyMap[pdaLearn] = cur;
    }
    pdaLearn = ""; pdaLearnCode = 0; pdaLearnLabel = "";
    savePdaSettings(); applyPdaSettings(); renderPdaSettings();
    closeOverlay("pdaOverlay");
    toast("PDA 设置已保存");
  }
  function pdaInit(){
    if(!pdaActive()) return;
    window.EMP_PDA_DISPATCH = function(type?: string, data?: string, source?: string){
      if(type === "barcode") pdaHandleBarcode(data, source || "厂商广播");
      else if(type === "key") pdaHandleNativeKey(data);
    };
    applyPdaSettings();
    renderPdaSettings();
  }
  if($("pdaKeyMap")) $("pdaKeyMap").addEventListener("click", function(e: Dyn){
    var learn = e.target.closest("button[data-pda-learn]");
    var clear = e.target.closest("button[data-pda-clear]");
    if(learn){
      pdaLearn = learn.getAttribute("data-pda-learn") || "";
      pdaLearnCode = 0; pdaLearnLabel = ""; renderPdaKeyMap(); return;
    }
    if(clear){
      var id = clear.getAttribute("data-pda-clear") || "";
      pdaSettings.keyMap[id] = []; savePdaSettings(); renderPdaKeyMap();
    }
  });
  if($("pdaSaveBtn")) $("pdaSaveBtn").addEventListener("click", savePdaFromDialog);
  if($("pdaTestBtn")) $("pdaTestBtn").addEventListener("click", function(){ pdaFeedback("ok"); toast("已播放蜂鸣 / 振动反馈"); });
  if($("mMePdaBtn")) $("mMePdaBtn").addEventListener("click", function(){ pdaLearn = ""; pdaLearnCode = 0; renderPdaSettings(); openOverlay("pdaOverlay"); setTimeout(function(){ if($("pdaExtraActions")) $("pdaExtraActions").focus(); }, 50); });
  setTimeout(pdaInit, 0);

  /* =========================================================
     VIEW 4.5: 供应商管理
     ========================================================= */
  /* 通用收款码上传区控制（供应商档案 / 订货单 / 单笔结清共用） */
  function syncQrDropzone(prefix: Dyn, hiddenId: Dyn, readOnly?: Dyn){
    var url = safeImgUrl($(hiddenId).value);
    var drop = $(prefix + "Drop"), img = $(prefix + "Img"), ph = $(prefix + "Placeholder"), act = $(prefix + "Actions");
    var repBtn = $(prefix + "Replace"), clrBtn = $(prefix + "Clear");
    drop.classList.toggle("has-img", !!url);
    img.hidden = !url; if(url) img.src = url; else img.removeAttribute("src");
    ph.hidden = !!url;
    if(ph && readOnly && !url) ph.innerHTML = '<strong>未上传收款码</strong>仅查看模式';
    else if(ph && !url) ph.innerHTML = '<strong>上传收款码</strong>点击 / 拖拽 / ⌘V 粘贴';
    act.hidden = !url;
    if(repBtn) repBtn.hidden = !!readOnly;
    if(clrBtn) clrBtn.hidden = !!readOnly;
  }
  function handleQrUpload(prefix: Dyn, hiddenId: Dyn, file?: Dyn){
    if(!file) return;
    var ld = $(prefix + "Loading");
    if(ld) ld.hidden = false;
    uploadProcessedImage(file).then(function(url){
      $(hiddenId).value = url;
      syncQrDropzone(prefix, hiddenId, false);
      toast("收款码已上传");
    }).catch(function(err){
      toast((err && err.message) || "收款码上传失败", "error");
    }).then(function(){
      if(ld) ld.hidden = true;
    });
  }
  function bindQrDropzone(prefix: Dyn, hiddenId: Dyn, isLockedFn?: Dyn){
    var drop = $(prefix + "Drop"), fi = $(prefix + "File");
    var zoomBtn = $(prefix + "Zoom"), repBtn = $(prefix + "Replace"), clrBtn = $(prefix + "Clear");
    var locked = function(){ return !!(isLockedFn && isLockedFn()); };
    drop.addEventListener("click", function(e){
      if(e.target.closest(".qr-actions")) return;
      var cur = safeImgUrl($(hiddenId).value);
      if(cur){ openImageLightboxDirect(cur, "收款码预览"); return; }
      if(!locked()) fi.click();
    });
    drop.addEventListener("dragover", function(e){ if(locked()) return; e.preventDefault(); drop.classList.add("dragover"); });
    drop.addEventListener("dragleave", function(){ drop.classList.remove("dragover"); });
    drop.addEventListener("drop", function(e){
      if(locked()) return;
      e.preventDefault(); drop.classList.remove("dragover");
      if(e.dataTransfer.files[0]) handleQrUpload(prefix, hiddenId, e.dataTransfer.files[0]);
    });
    fi.addEventListener("change", function(e){ var f = e.target.files[0]; fi.value = ""; if(f && !locked()) handleQrUpload(prefix, hiddenId, f); });
    if(zoomBtn) zoomBtn.addEventListener("click", function(e){ e.stopPropagation(); var u = safeImgUrl($(hiddenId).value); if(u) openImageLightboxDirect(u, "收款码预览"); });
    if(repBtn) repBtn.addEventListener("click", function(e){ e.stopPropagation(); if(!locked()) fi.click(); });
    if(clrBtn) clrBtn.addEventListener("click", function(e){ e.stopPropagation(); if(locked()) return; $(hiddenId).value = ""; syncQrDropzone(prefix, hiddenId, false); toast("已清除收款码"); });
  }

  function creditCycleLabel(c?: Dyn){
    if(c === "quarterly") return "季结";
    if(c === "semiannual") return "半年结";
    if(c === "annual") return "年结";
    return "月结";
  }
  function creditCycleBadge(c?: Dyn){
    var key = (c === "quarterly" || c === "semiannual" || c === "annual") ? c : "monthly";
    return '<span class="cycle-badge '+key+'">'+creditCycleLabel(key)+'</span>';
  }
  function resolveOrderCreditCycle(o?: Dyn){
    if(o && o.creditCycle) return o.creditCycle;
    var s = o && o.supplierId ? getSupById(o.supplierId) : null;
    return (s && s.creditCycle) || "monthly";
  }

  function renderSuppliers(){
    var q = state.supQuery.trim().toLowerCase();
    var prodCnt: Record<string, Dyn> = {}, ordCnt: Record<string, Dyn> = {};
    state.all.forEach(function(r: Dyn){ var sid = getExt(r).supplierId; if(sid) prodCnt[sid] = (prodCnt[sid]||0)+1; });
    (state.orders || []).forEach(function(o: Dyn){ if(o.supplierId) ordCnt[o.supplierId] = (ordCnt[o.supplierId]||0)+1; });
    var list = (state.meta.suppliers || []).filter(function(s: Dyn){
      return !q || [s.name, s.contact, s.phone, s.note, s.payBankName, s.payCardNo, s.payDigitalAccount].join(" ").toLowerCase().indexOf(q) >= 0;
    });
    var ro = isReadOnly();
    $("supTableBody").innerHTML = list.length ? list.map(function(s: Dyn){
      var payHints = [];
      if(s.payCardNo) payHints.push("已录银行卡");
      if(s.payDigitalAccount || s.payQrUrl) payHints.push(s.payQrUrl ? "已录收款码" : "已录微信/支付宝");
      var payTxt = esc(s.payment || "账期") + ((s.payment || "账期") === "账期" ? creditCycleBadge(s.creditCycle) : "");
      return '<tr>' +
        '<td><strong>'+esc(s.name)+'</strong></td>' +
        '<td>'+esc(s.contact || "—")+'</td>' +
        '<td class="tabular">'+esc(s.phone || "—")+'</td>' +
        '<td><div>'+(s.leadDays ? (s.leadDays + " 天") : "—")+' · '+payTxt+'</div>' +
          (payHints.length ? '<div style="font-size:11px;color:var(--accent);margin-top:2px">'+esc(payHints.join(" · "))+'</div>' : '') + '</td>' +
        '<td class="tabular">'+(prodCnt[s.id]||0)+' 款产品 · '+(ordCnt[s.id]||0)+' 张订货单</td>' +
        '<td style="color:var(--ink-2);max-width:220px">'+esc(s.note || "—")+'</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          (!ro ? '<button class="op-btn accent" type="button" data-sup-order="'+esc(s.id)+'">下订货单</button>' : '') +
          (!ro ? '<button class="op-btn" type="button" data-edit-sup="'+esc(s.id)+'">编辑</button><button class="op-btn danger" type="button" data-del-sup="'+esc(s.id)+'">删除</button>' : '') +
        '</td></tr>';
    }).join("") : '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--ink-3)">暂无供应商档案，点击右上角「新增供应商」创建</td></tr>';
  }
  function openSupModal(id?: Dyn){
    if(isReadOnly()) return;
    state.supEditId = id || null;
    var s = id ? getSupById(id) : null;
    $("supTitle").textContent = s ? "编辑供应商" : "新增供应商";
    $("s_name").value = s ? s.name : "";
    $("s_contact").value = s ? (s.contact || "") : "";
    $("s_phone").value = s ? (s.phone || "") : "";
    $("s_lead").value = s && s.leadDays != null ? s.leadDays : 5;
    $("s_payment").value = s && s.payment ? s.payment : "账期";
    $("s_creditCycle").value = (s && s.creditCycle) ? s.creditCycle : "monthly";
    $("s_creditCycle").hidden = $("s_payment").value !== "账期";
    $("s_bankName").value = s ? (s.payBankName || "") : "";
    $("s_bankHolder").value = s ? (s.payAccountName || "") : "";
    $("s_bankCard").value = s ? (s.payCardNo || "") : "";
    $("s_digitalChannel").value = (s && s.payDigitalChannel) ? s.payDigitalChannel : "微信";
    $("s_digitalAccount").value = s ? (s.payDigitalAccount || "") : "";
    $("s_payQrUrl").value = s ? (s.payQrUrl || "") : "";
    syncQrDropzone("supQr", "s_payQrUrl", false);
    $("s_note").value = s ? (s.note || "") : "";
    $("supError").classList.remove("show");
    openOverlay("supOverlay");
    setTimeout(function(){ $("s_name").focus(); }, 30);
  }
  function submitSupForm(e?: Dyn){
    e.preventDefault();
    var name = $("s_name").value.trim();
    if(!name){ $("supError").textContent = "请填写供应商名称"; $("supError").classList.add("show"); return; }
    var rec = {
      id: state.supEditId || ("sup_" + Date.now()),
      name: name, contact: $("s_contact").value.trim(), phone: $("s_phone").value.trim(),
      leadDays: Math.max(0, Math.round(Number($("s_lead").value) || 0)),
      payment: $("s_payment").value || "账期",
      creditCycle: $("s_creditCycle").value || "monthly",
      payBankName: $("s_bankName").value.trim(),
      payAccountName: $("s_bankHolder").value.trim(),
      payCardNo: $("s_bankCard").value.trim(),
      payDigitalChannel: $("s_digitalChannel").value || "微信",
      payDigitalAccount: $("s_digitalAccount").value.trim(),
      payQrUrl: safeImgUrl($("s_payQrUrl").value),
      note: $("s_note").value.trim()
    };
    state.meta.suppliers = state.meta.suppliers || [];
    if(state.supEditId){
      var idx = state.meta.suppliers.findIndex(function(x: Dyn){ return x.id === state.supEditId; });
      if(idx >= 0) state.meta.suppliers[idx] = rec;
    }else state.meta.suppliers.push(rec);
    saveMetaStore().then(function(){
      closeOverlay("supOverlay"); renderCurrentPage(); toast("供应商已保存");
    }).catch(function(err){ $("supError").textContent = err.message; $("supError").classList.add("show"); });
  }

  /* =========================================================
     VIEW 4.6: 采购订货单 + 标准模板打印/PDF
     ========================================================= */
  function calcOrderTotal(items?: Dyn){
    return (items || []).reduce(function(sum: Dyn, it: Dyn){
      return sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
    }, 0);
  }
  function renderOrders(){
    document.querySelectorAll("[data-order-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-order-tab") === state.orderTab); });
    var q = state.orderQuery.trim().toLowerCase();
    var list = (state.orders || []).filter(function(o: Dyn){
      if(state.orderTab !== "all" && o.status !== state.orderTab) return false;
      if(q){
        var hay = [o.orderNo, o.supplierName, o.maker].concat((o.items||[]).map(function(i: Dyn){ return i.code + " " + i.name; })).join(" ").toLowerCase();
        if(hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var ro = isReadOnly();
    function stBadge(st: Dyn){
      if(st === "received") return '<span class="po-status received">已到货入库</span>';
      if(st === "ordered") return '<span class="po-status ordered">已下单</span>';
      return '<span class="po-status draft">草稿</span>';
    }
    $("orderTableBody").innerHTML = list.length ? list.map(function(o: Dyn){
      var items = o.items || [], qtySum = items.reduce(function(s: Dyn,i: Dyn){ return s + (Number(i.qty)||0); }, 0);
      var total = calcOrderTotal(items);
      var pay = o.payment || "账期";
      var isCredit = pay === "账期";
      var paySubHtml = "";
      if(isCredit){
        paySubHtml = '<span class="pay-sub-pill credit">归入账期账单</span>' + creditCycleBadge(resolveOrderCreditCycle(o));
      }else if(o.paidStatus === "paid"){
        paySubHtml = '<span class="pay-sub-pill paid">货款已结清'+(o.paidAt ? (' · ' + esc(o.paidAt)) : '')+'</span>';
      }else if(o.status === "received"){
        paySubHtml = '<span class="pay-sub-pill due">待结清货款</span>';
      }else{
        paySubHtml = '<span class="pay-sub-pill muted">收货后结清</span>';
      }
      var hasPayInfo = !!(o.payCardNo || o.payBankName || o.payDigitalAccount || o.payQrUrl);
      return '<tr>' +
        '<td class="tabular"><strong>'+esc(o.orderNo || o.id)+'</strong></td>' +
        '<td class="tabular" style="color:var(--ink-2)"><div>'+esc(o.orderDate || "—")+'</div><div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.maker || "—")+'</div></td>' +
        '<td><strong>'+esc(o.supplierName || "未指定")+'</strong><div style="font-size:11.5px;color:var(--ink-3)">'+esc([o.supplierContact,o.supplierPhone].filter(Boolean).join(" · ") || "")+'</div></td>' +
        '<td class="tabular">'+items.length+' 款 · 共 '+qtySum+' 件</td>' +
        '<td class="num"><strong>￥'+fmtMoney(total)+'</strong></td>' +
        '<td><div style="font-size:12.5px;font-weight:500">'+esc(pay === "其他" && o.paymentOther ? ("其他(" + o.paymentOther + ")") : pay)+'</div>'+paySubHtml+'</td>' +
        '<td>'+stBadge(o.status)+'</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          '<button class="op-btn accent" type="button" data-po-preview="'+esc(o.id)+'">预览 / 导出 PDF</button>' +
          (!ro && o.status !== "received" ? '<button class="op-btn" type="button" data-po-edit="'+esc(o.id)+'">编辑</button>' : '') +
          (!ro && o.status === "draft" ? '<button class="op-btn accent" type="button" data-po-confirm="'+esc(o.id)+'">确认下单</button>' : '') +
          (!ro && o.status === "ordered" ? '<button class="op-btn accent" type="button" data-po-receive="'+esc(o.id)+'">确认到货入库</button>' : '') +
          (!ro && !isCredit && o.status === "received" && o.paidStatus !== "paid" ? '<button class="op-btn accent" type="button" data-po-settle="'+esc(o.id)+'">货款结清</button>' : '') +
          (!isCredit && (o.paidStatus === "paid" || (o.status !== "received" && hasPayInfo)) ? '<button class="op-btn" type="button" data-po-settle="'+esc(o.id)+'">'+(o.paidStatus === "paid" ? "付款记录" : "收款信息")+'</button>' : '') +
          (!ro ? '<button class="op-btn danger" type="button" data-po-del="'+esc(o.id)+'">删除</button>' : '') +
        '</td></tr>';
    }).join("") : '<tr><td colspan="8" style="text-align:center;padding:34px;color:var(--ink-3)">暂无采购订货单。可在「产品目录」勾选产品下单，或点击右上角「新建订货单」。</td></tr>';
  }

  /* 同步订货单弹窗中的收款信息面板 & 自动填充供应商已录入收款资料 */
  function syncOrderPaymentPanel(){
    var p = $("po_payment").value || "账期";
    $("po_creditCycle").hidden = p !== "账期";
    $("po_paymentOther").hidden = p !== "其他";
    $("poPayCreditHint").hidden = p !== "账期";
    $("poPayBankBox").hidden = p !== "银行卡转账";
    $("poPayDigitalBox").hidden = p !== "微信/支付宝";
    $("poPayOtherHint").hidden = (p !== "现金" && p !== "其他");
    if(p === "微信/支付宝") syncQrDropzone("poQr", "po_payQrUrl", false);
  }
  function applySupplierPaymentToOrder(sup: Dyn, overwrite?: Dyn){
    if(!sup) return;
    if(sup.creditCycle) $("po_creditCycle").value = sup.creditCycle;
    var recent = (state.orders || []).find(function(o: Dyn){
      return (o.supplierId && o.supplierId === sup.id) || (o.supplierName && o.supplierName === sup.name);
    });
    var bankName = sup.payBankName || (recent && recent.payBankName) || "";
    var bankHolder = sup.payAccountName || (recent && recent.payAccountName) || "";
    var bankCard = sup.payCardNo || (recent && recent.payCardNo) || "";
    var digCh = sup.payDigitalChannel || (recent && recent.payDigitalChannel) || "微信";
    var digAcc = sup.payDigitalAccount || (recent && recent.payDigitalAccount) || "";
    var qrUrl = sup.payQrUrl || (recent && recent.payQrUrl) || "";
    if(overwrite || !$("po_bankName").value.trim()) $("po_bankName").value = bankName;
    if(overwrite || !$("po_bankHolder").value.trim()) $("po_bankHolder").value = bankHolder;
    if(overwrite || !$("po_bankCard").value.trim()) $("po_bankCard").value = bankCard;
    if(overwrite || !$("po_digitalAccount").value.trim()){
      $("po_digitalChannel").value = digCh;
      $("po_digitalAccount").value = digAcc;
    }
    if(overwrite || !$("po_payQrUrl").value) $("po_payQrUrl").value = qrUrl;
    syncQrDropzone("poQr", "po_payQrUrl", false);
  }

  function makeOrderItemFromRecord(r: Dyn, qtyOverride?: Dyn){
    return {
      recordKey: recordKeyOf(r),
      code: r["产品货号"],
      name: r["产品中文名称"],
      image: r["产品SKU图"] || r["产品主图"] || "",
      sku: r["SKU号"] || "",
      spec: r["产品规格"] || "",
      pack: r["小包装"] || r["装箱规格"] || "",
      qty: qtyOverride != null ? qtyOverride : 100,
      unit: r["成本单位"] || "个",
      unitPrice: isFinite(Number(r["产品成本价"])) && r["产品成本价"] !== "" ? Number(r["产品成本价"]) : 0,
      note: ""
    };
  }

  function openOrderComposer(opts?: Dyn){
    if(isReadOnly()){ toast("只读账号不能新建或编辑订货单", "error"); return; }
    opts = opts || {};
    var editing = opts.orderId ? state.orders.find(function(x: Dyn){ return x.id === opts.orderId; }) : null;
    state.orderEditId = editing ? editing.id : null;

    $("po_supplier").innerHTML = '<option value="">手动填写 / 从档案选择供应商…</option>' +
      (state.meta.suppliers || []).map(function(s: Dyn){ return '<option value="'+esc(s.id)+'">'+esc(s.name)+(s.contact ? " ("+esc(s.contact)+")" : "")+'</option>'; }).join("");
    $("poAddProductSelect").innerHTML = '<option value="">从产品库选择要添加的产品…</option>' +
      state.all.map(function(r: Dyn){
        var rk = recordKeyOf(r);
        var skuTag = r["SKU号"] ? (' ['+r["SKU号"]+']') : '';
        return '<option value="'+esc(rk)+'">'+esc(r["产品货号"])+esc(skuTag)+' · '+esc(r["产品中文名称"])+' ('+esc(r["产品规格"])+')</option>';
      }).join("");

    $("orderModalTitle").textContent = editing ? ("编辑订货单 · " + (editing.orderNo || "")) : "新建采购订货单";
    $("orderError").classList.remove("show");

    if(editing){
      $("po_supplier").value = editing.supplierId || "";
      $("po_supplierName").value = editing.supplierName || "";
      $("po_supplierContact").value = editing.supplierContact || "";
      $("po_supplierPhone").value = editing.supplierPhone || "";
      $("po_orderNo").value = editing.orderNo || generateOrderNo();
      $("po_orderDate").value = editing.orderDate || todayStr();
      $("po_payment").value = editing.payment || "账期";
      $("po_creditCycle").value = resolveOrderCreditCycle(editing);
      $("po_paymentOther").value = editing.paymentOther || "";
      $("po_bankName").value = editing.payBankName || "";
      $("po_bankHolder").value = editing.payAccountName || "";
      $("po_bankCard").value = editing.payCardNo || "";
      $("po_digitalChannel").value = editing.payDigitalChannel || "微信";
      $("po_digitalAccount").value = editing.payDigitalAccount || "";
      $("po_payQrUrl").value = editing.payQrUrl || "";
      $("po_invoice").value = editing.invoice || "不开发票";
      $("po_delivery").value = editing.delivery || "自提";
      $("po_packReq").value = editing.packReq || "按约定包装方式";
      $("po_qualReq").value = editing.qualReq || "符合样品及质检标准";
      $("po_shipDate").value = editing.shipDate || "按双方约定交期";
      $("po_maker").value = editing.maker || (state.currentUser ? state.currentUser.name : "");
      $("po_reviewer").value = editing.reviewer || "";
      state.orderItems = (editing.items || []).map(function(i: Dyn){ return Object.assign({}, i); });
    }else{
      var sup = opts.supplierId ? getSupById(opts.supplierId) : null;
      var items = Array.isArray(opts.items) ? opts.items : [];
      if(!sup && items.length){
        var firstSupId = getExt(items[0].recordKey || items[0].code).supplierId;
        if(firstSupId) sup = getSupById(firstSupId);
      }
      $("po_supplier").value = sup ? sup.id : "";
      $("po_supplierName").value = sup ? sup.name : "";
      $("po_supplierContact").value = sup ? (sup.contact || "") : "";
      $("po_supplierPhone").value = sup ? (sup.phone || "") : "";
      $("po_orderNo").value = generateOrderNo();
      refreshOrderNoPreview();
      $("po_orderDate").value = todayStr();
      $("po_payment").value = (sup && sup.payment) ? sup.payment : "账期";
      $("po_creditCycle").value = (sup && sup.creditCycle) ? sup.creditCycle : "monthly";
      $("po_paymentOther").value = "";
      $("po_bankName").value = "";
      $("po_bankHolder").value = "";
      $("po_bankCard").value = "";
      $("po_digitalChannel").value = "微信";
      $("po_digitalAccount").value = "";
      $("po_payQrUrl").value = "";
      if(sup) applySupplierPaymentToOrder(sup, true);
      $("po_invoice").value = "不开发票";
      $("po_delivery").value = "自提";
      $("po_packReq").value = "按约定包装方式";
      $("po_qualReq").value = "符合样品及质检标准";
      $("po_shipDate").value = "按双方约定交期";
      $("po_maker").value = state.currentUser ? (state.currentUser.name || state.currentUser.account) : "";
      $("po_reviewer").value = "";
      state.orderItems = items;
    }
    syncOrderPaymentPanel();
    renderOrderComposerItems();
    openOverlay("orderOverlay");
  }

  function renderOrderComposerItems(){
    var items = state.orderItems;
    $("poItemsBody").innerHTML = items.length ? items.map(function(it: Dyn, idx: Dyn){
      var sub = (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
      return '<tr data-po-row="'+idx+'">' +
        '<td>'+(it.image ? '<img width="36" height="36" style="object-fit:cover;border-radius:6px;display:block;border:1px solid var(--border)" src="'+esc(it.image)+'" referrerpolicy="no-referrer">' : '<span class="thumb-empty" style="width:36px;height:36px">无图</span>')+'</td>' +
        '<td><strong>'+esc(it.code)+'</strong><div style="font-size:11.5px;color:var(--ink-2)">'+esc(it.name)+'</div></td>' +
        '<td><div class="tabular" style="font-size:11.5px">'+esc(it.sku || "—")+'</div><div style="font-size:11.5px;color:var(--ink-2)">'+esc(it.spec || "—")+'</div></td>' +
        '<td><input type="text" data-po-field="pack" data-idx="'+idx+'" value="'+esc(it.pack || "")+'" placeholder="散装/OPP…"></td>' +
        '<td><input type="number" min="1" step="1" data-po-field="qty" data-idx="'+idx+'" value="'+esc(it.qty)+'"></td>' +
        '<td><input type="text" data-po-field="unit" data-idx="'+idx+'" value="'+esc(it.unit || "个")+'"></td>' +
        '<td><input type="number" min="0" step="0.01" data-po-field="unitPrice" data-idx="'+idx+'" value="'+esc(it.unitPrice)+'"></td>' +
        '<td class="tr tabular" style="font-weight:600" data-po-sub="'+idx+'">￥'+formatPrice(sub)+'</td>' +
        '<td><input type="text" data-po-field="note" data-idx="'+idx+'" value="'+esc(it.note || "")+'" placeholder="选填…"></td>' +
        '<td><button class="op-btn danger" type="button" data-po-rm="'+idx+'" aria-label="移除行">×</button></td>' +
      '</tr>';
    }).join("") : '<tr><td colspan="10" style="text-align:center;padding:20px;color:var(--ink-3)">请从上方下拉框添加订货产品</td></tr>';
    updateOrderTotalsUI();
  }
  function updateOrderTotalsUI(){
    var total = calcOrderTotal(state.orderItems);
    $("poTotalNum").textContent = "￥" + total.toLocaleString("zh-CN", {minimumFractionDigits:2, maximumFractionDigits:2});
    $("poTotalUpper").textContent = toChineseRmb(total);
  }

  function saveOrderFromComposer(targetStatus: Dyn, openPdfAfter?: Dyn){
    var supName = $("po_supplierName").value.trim(), orderNo = $("po_orderNo").value.trim(), orderDate = $("po_orderDate").value;
    var showErr = function(m: Dyn){ $("orderError").textContent = m; $("orderError").classList.add("show"); };
    if(!supName) return showErr("请填写或选择供应商名称");
    if(!orderNo) return showErr("请填写订单号");
    if(!state.orderItems.length) return showErr("请至少添加一款订货产品");
    if(state.orderItems.some(function(i: Dyn){ return !(Number(i.qty) > 0); })) return showErr("每款产品的订货数量须大于 0");
    $("orderError").classList.remove("show");

    var existingOrd = state.orderEditId ? state.orders.find(function(x: Dyn){ return x.id === state.orderEditId; }) : null;
    var payload: Row = {
      supplierId: $("po_supplier").value || "",
      supplierName: supName,
      supplierContact: $("po_supplierContact").value.trim(),
      supplierPhone: $("po_supplierPhone").value.trim(),
      orderNo: orderNo,
      orderDate: orderDate || todayStr(),
      payment: $("po_payment").value,
      creditCycle: $("po_creditCycle").value || "monthly",
      paymentOther: $("po_paymentOther").value.trim(),
      payBankName: $("po_bankName").value.trim(),
      payAccountName: $("po_bankHolder").value.trim(),
      payCardNo: $("po_bankCard").value.trim(),
      payDigitalChannel: $("po_digitalChannel").value || "微信",
      payDigitalAccount: $("po_digitalAccount").value.trim(),
      payQrUrl: safeImgUrl($("po_payQrUrl").value),
      paidStatus: existingOrd ? (existingOrd.paidStatus || "") : "",
      paidAt: existingOrd ? (existingOrd.paidAt || "") : "",
      paidNote: existingOrd ? (existingOrd.paidNote || "") : "",
      invoice: $("po_invoice").value,
      delivery: $("po_delivery").value,
      packReq: $("po_packReq").value.trim(),
      qualReq: $("po_qualReq").value.trim(),
      shipDate: $("po_shipDate").value.trim(),
      maker: $("po_maker").value.trim(),
      makerPhone: (existingOrd && existingOrd.makerPhone) || (state.currentUser && state.currentUser.phone) || "",
      createdBy: (existingOrd && existingOrd.createdBy) || currentAccount(),
      reviewer: $("po_reviewer").value.trim(),
      status: targetStatus,
      items: state.orderItems.map(function(i: Dyn){
        return {
          code:i.code, name:i.name, image:i.image||"", sku:i.sku||"", spec:i.spec||"",
          pack:String(i.pack||"").trim(), qty:Math.max(1, Math.round(Number(i.qty)||1)),
          unit:String(i.unit||"个").trim(), unitPrice:Math.max(0, Number(i.unitPrice)||0),
          note:String(i.note||"").trim()
        };
      })
    };
    if(state.orderEditId) payload.id = state.orderEditId;
    saveOrderStore(payload, !!state.orderEditId).then(function(saved){
      closeOverlay("orderOverlay");
      if(state.pageId !== "orders") navigateTo("orders"); else renderCurrentPage();
      toast(targetStatus === "ordered" ? ("已确认下单：" + saved.orderNo) : ("已保存草稿：" + saved.orderNo));
      if(openPdfAfter) openOrderPreview(saved.id);
    }).catch(function(err){ showErr(err.message); });
  }

  /* 非账期订货单：单笔货款结清弹窗 */
  function openOrderSettleModal(orderId?: Dyn){
    var o = state.orders.find(function(x: Dyn){ return x.id === orderId; });
    if(!o) return;
    state.poSettleOrderId = o.id;
    var pay = o.payment || "现金";
    var total = calcOrderTotal(o.items || []);
    var isPaid = o.paidStatus === "paid";
    var isReceived = o.status === "received";
    var locked = isReadOnly() || isPaid;

    $("poSettleTitle").textContent = (isPaid ? "付款记录 · " : (isReceived ? "货款结清 · " : "收款信息 · ")) + (o.orderNo || o.id);
    $("poSettleSub").textContent = (o.supplierName || "未指定供应商") + " · " + pay + (isPaid ? ("（已于 " + (o.paidAt || "—") + " 结清）") : (isReceived ? " · 已到货入库，核对收款信息后确认结清" : " · 尚未到货，可提前核对或补充收款信息"));
    $("poSettleError").classList.remove("show");

    $("poSettleSummary").innerHTML =
      '<div class="imp-stat"><span class="n">'+esc(o.orderNo || o.id)+'</span><span class="l">订单号</span></div>' +
      '<div class="imp-stat"><span class="n">￥'+fmtMoney(total)+'</span><span class="l">应付货款总额</span></div>' +
      '<div class="imp-stat"><span class="n">'+esc(pay)+'</span><span class="l">付款方式</span></div>' +
      '<div class="imp-stat '+(isPaid?"ok":(isReceived?"warn":""))+'"><span class="n">'+(isPaid?"货款已结清":(isReceived?"待结清货款":"待到货"))+'</span><span class="l">结算状态</span></div>';

    $("psBankSection").hidden = pay !== "银行卡转账";
    $("psDigitalSection").hidden = pay !== "微信/支付宝";
    $("psOtherSection").hidden = (pay === "银行卡转账" || pay === "微信/支付宝");
    $("psOtherText").textContent = pay === "其他" && o.paymentOther ? ("其他付款方式：" + o.paymentOther + "（非账期单笔结算）") : (pay + "（非账期单笔结算，不计入月度账单）");

    $("ps_bankName").value = o.payBankName || "";
    $("ps_bankHolder").value = o.payAccountName || "";
    $("ps_bankCard").value = o.payCardNo || "";
    $("ps_digitalChannel").value = o.payDigitalChannel || "微信";
    $("ps_digitalAccount").value = o.payDigitalAccount || "";
    $("ps_payQrUrl").value = o.payQrUrl || "";
    $("ps_paidDate").value = o.paidAt || todayStr();
    $("ps_paidNote").value = o.paidNote || "";

    ["ps_bankName","ps_bankHolder","ps_bankCard","ps_digitalChannel","ps_digitalAccount","ps_paidDate","ps_paidNote"].forEach(function(id){
      $(id).disabled = locked;
    });
    syncQrDropzone("psQr", "ps_payQrUrl", locked);

    $("poSettleRevert").hidden = isReadOnly() || !isPaid;
    $("poSettleSaveInfo").hidden = locked;
    $("poSettleConfirm").hidden = locked || !isReceived;
    openOverlay("poSettleOverlay");
  }

  function submitOrderSettle(markPaid?: Dyn){
    if(isReadOnly()) return;
    var o = state.orders.find(function(x: Dyn){ return x.id === state.poSettleOrderId; });
    if(!o) return;
    var total = calcOrderTotal(o.items || []);
    var paidDate = $("ps_paidDate").value || todayStr();
    var paidNote = $("ps_paidNote").value.trim();
    var updated = Object.assign({}, o, {
      payBankName: $("ps_bankName").value.trim(),
      payAccountName: $("ps_bankHolder").value.trim(),
      payCardNo: $("ps_bankCard").value.trim(),
      payDigitalChannel: $("ps_digitalChannel").value || "微信",
      payDigitalAccount: $("ps_digitalAccount").value.trim(),
      payQrUrl: safeImgUrl($("ps_payQrUrl").value),
      paidNote: paidNote
    });
    if(markPaid){
      updated.paidStatus = "paid";
      updated.paidAt = paidDate;
    }
    saveOrderStore(updated, true).then(function(){
      if(!markPaid) return;
      var acctSummary = updated.payment === "银行卡转账"
        ? ([updated.payBankName, updated.payCardNo].filter(Boolean).join(" ") || "银行卡转账")
        : (updated.payment === "微信/支付宝"
          ? ([updated.payDigitalChannel, updated.payDigitalAccount].filter(Boolean).join(" ") || "微信/支付宝")
          : (updated.payment || "非账期"));
      return recordAudit({
        category: "price",
        type: "货款结清",
        code: updated.orderNo || updated.id,
        name: updated.supplierName || "未指定供应商",
        change: "单笔结清 ￥" + fmtMoney(total),
        detail: acctSummary + (paidNote ? (" · " + paidNote) : "")
      });
    }).then(function(){
      closeOverlay("poSettleOverlay");
      renderCurrentPage();
      toast(markPaid ? ("已结清货款：" + (updated.orderNo || updated.id)) : "已保存收款信息");
    }).catch(function(err){
      $("poSettleError").textContent = (err && err.message) || "保存失败";
      $("poSettleError").classList.add("show");
    });
  }

  function revertOrderSettle(){
    if(isReadOnly()) return;
    var o = state.orders.find(function(x: Dyn){ return x.id === state.poSettleOrderId; });
    if(!o) return;
    if(!window.confirm("确定撤销订单「" + (o.orderNo || o.id) + "」的货款结清状态？")) return;
    var updated = Object.assign({}, o, { paidStatus: "", paidAt: "" });
    saveOrderStore(updated, true).then(function(){
      closeOverlay("poSettleOverlay");
      renderCurrentPage();
      toast("已撤销结清状态");
    }).catch(function(err){ toast(err.message, "error"); });
  }

  /* 可视化画布订货单渲染引擎（支持 7 套内置模板 + 自由画表格/划线/文本框/条码） */
  function resolvePoVars(rawText: Dyn, o: Dyn, co?: Dyn){
    var items = (o && o.items) || [];
    var total = calcOrderTotal(items);
    var qtySum = items.reduce(function(s: Dyn, i: Dyn){ return s + (Number(i.qty) || 0); }, 0);
    var totalStr = "￥" + total.toLocaleString("zh-CN", {minimumFractionDigits:2, maximumFractionDigits:2});
    var payStr = (o && o.payment) === "其他" && o.paymentOther ? o.paymentOther : ((o && o.payment) || "账期");
    var effContact = (o && o.maker) || (co && co.contact) || "—";
    var effPhone = (o && o.makerPhone)
      || (o && state.currentUser && (o.createdBy === state.currentUser.account || o.maker === state.currentUser.name) && state.currentUser.phone)
      || (co && co.phone) || "—";
    var map: Record<string, Dyn> = {
      "company.name": (co && co.name) || "示例企业有限公司",
      "company.enName": (co && co.enName) || "",
      "company.address": (co && co.address) || "（请在设置 → 企业信息中填写）",
      "company.contact": effContact,
      "company.phone": effPhone,
      "company.email": (co && co.email) || "—",
      "company.warehouseText": (co && co.warehouseText) || "（请在设置 → 企业信息中配置收货仓库地址）",
      "company.warehouseContact": (co && co.warehouseContact) || "—",
      "order.orderNo": (o && o.orderNo) || "",
      "order.orderDate": (o && o.orderDate) || todayStr(),
      "order.orderDateCn": formatOrderDateCn((o && o.orderDate) || todayStr()),
      "order.supplierName": (o && o.supplierName) || "",
      "order.supplierContact": (o && o.supplierContact) || "",
      "order.supplierPhone": (o && o.supplierPhone) || "",
      "order.payment": payStr,
      "order.invoice": (o && o.invoice) || "不开发票",
      "order.delivery": (o && o.delivery) || "自提",
      "order.packReq": (o && o.packReq) || "按约定包装方式",
      "order.qualReq": (o && o.qualReq) || "符合样品及质检标准",
      "order.shipDate": (o && o.shipDate) || "按双方约定交期",
      "order.maker": (o && o.maker) || "",
      "order.makerPhone": effPhone,
      "order.reviewer": (o && o.reviewer) || "",
      "order.totalQty": String(qtySum),
      "order.totalAmount": totalStr,
      "order.totalUpper": toChineseRmb(total)
    };
    return String(rawText || "").replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, function(_, key){
      return map[key] !== undefined ? String(map[key]) : "";
    });
  }
  function renderPoItemsTableHtml(el: Dyn, o: Dyn, resolveVars?: Dyn){
    var items = (o && o.items) || [];
    var total = calcOrderTotal(items);
    var cols = (el.columns || []).filter(function(c: Dyn){ return c.visible; });
    if(!cols.length) cols = [el.columns[0]];
    var sumW = cols.reduce(function(s: Dyn, c: Dyn){ return s + (Number(c.width) || 6); }, 0) || 100;
    var colgroup = "<colgroup>" + cols.map(function(c: Dyn){
      return '<col style="width:' + ((Number(c.width) || 6) / sumW * 100).toFixed(2) + '%">';
    }).join("") + "</colgroup>";
    var bCol = el.borderColor || "#CBD5E1";
    var thCss = 'background:' + (el.headerBg || "#1E293B") + '!important;color:' + (el.headerColor || "#FFFFFF") + '!important;border:1px solid ' + bCol + ';font-weight:700;padding:6px 5px;text-align:center;';
    var thead = "<thead><tr>" + cols.map(function(c: Dyn){
      return '<th style="' + thCss + '">' + esc(c.label).replace(/\n/g, "<br>") + '</th>';
    }).join("") + "</tr></thead>";
    var rh = Number(el.rowHeight) || 36;
    var imgMax = Math.max(24, rh - 10);
    var rowCount = Math.max(items.length, Number(el.minEmptyRows) || 0);
    var rows = "";
    for(var i = 0; i < rowCount; i++){
      var it = items[i] || null;
      var price = it ? (Number(it.unitPrice) || 0) : 0;
      var sub = it ? ((Number(it.qty) || 0) * price) : 0;
      rows += '<tr>' + cols.map(function(c: Dyn){
        var tdCss = 'height:' + rh + 'px;border:1px solid ' + bCol + ';text-align:' + (c.align || "center") + ';padding:4px 6px;';
        if(!it) return '<td style="' + tdCss + '"></td>';
        if(c.key === "index") return '<td style="' + tdCss + '">' + (i + 1) + '</td>';
        if(c.key === "code") return '<td style="' + tdCss + '">' + esc(it.code) + '</td>';
        if(c.key === "name") return '<td style="' + tdCss + '">' + esc(it.name) + '</td>';
        if(c.key === "image"){
          var im = it.image ? '<img class="po-item-img" style="max-height:' + imgMax + 'px;max-width:96%;width:auto;height:auto" src="' + esc(resolveAssetUrl(it.image)) + '" alt="">' : '';
          return '<td style="' + tdCss + '">' + im + '</td>';
        }
        if(c.key === "sku") return '<td style="' + tdCss + '">' + esc(it.sku) + '</td>';
        if(c.key === "spec") return '<td style="' + tdCss + '">' + esc(it.spec) + '</td>';
        if(c.key === "pack") return '<td style="' + tdCss + '">' + esc(it.pack) + '</td>';
        if(c.key === "qty") return '<td class="tabular" style="' + tdCss + '">' + esc(it.qty) + '</td>';
        if(c.key === "unit") return '<td style="' + tdCss + '">' + esc(it.unit) + '</td>';
        if(c.key === "unitPrice") return '<td class="tabular" style="' + tdCss + '">' + (price > 0 ? ('￥' + formatPrice(price)) : '') + '</td>';
        if(c.key === "subtotal") return '<td class="tabular" style="' + tdCss + '">￥' + formatPrice(sub) + '</td>';
        return '<td style="' + tdCss + '">' + esc(it.note) + '</td>';
      }).join("") + '</tr>';
    }
    var totalRow = "";
    if(el.showTotalRow){
      var totalStr = "￥" + total.toLocaleString("zh-CN", {minimumFractionDigits:2, maximumFractionDigits:2});
      var upperPart = el.showUpperTotal ? ('　（大写：' + esc(toChineseRmb(total)) + '）') : '';
      totalRow = '<tr><td colspan="' + cols.length + '" style="border:1px solid ' + bCol + ';padding:7px 10px;text-align:right;font-weight:700;background:#F8FAFC!important;">' +
        esc(el.totalLabel || "合计金额") + '：<span class="tabular" style="font-size:' + ((Number(el.fontSize) || 11) + 1.5) + 'px">' + totalStr + '</span>' +
        (upperPart ? '<span style="font-weight:500;margin-left:8px">' + upperPart + '</span>' : '') +
      '</td></tr>';
    }
    var estH = 32 + rowCount * rh + (el.showTotalRow ? 34 : 0);
    return {
      html: '<table class="po-dyn-tbl" style="font-size:' + (Number(el.fontSize) || 11) + 'px">' + colgroup + thead + '<tbody>' + rows + totalRow + '</tbody></table>',
      estH: estH
    };
  }
  function renderPoGridTableHtml(el: Dyn, o: Dyn, co: Dyn, opts?: Dyn){
    var bCol = el.borderColor || "#94A3B8";
    var bw = Number(el.borderWidth) || 1;
    var mode = el.borderMode || "all";
    var colgroup = "<colgroup>" + (el.colWidths || []).map(function(w: Dyn){
      return '<col style="width:' + Number(w) + '%">';
    }).join("") + "</colgroup>";
    var tblBorder = (mode === "all" || mode === "outer") ? ('border:' + bw + 'px solid ' + bCol + ';') : 'border:0;';
    var rowsHtml = "";
    for(var r = 0; r < el.rows; r++){
      rowsHtml += "<tr>";
      for(var c = 0; c < el.cols; c++){
        var cell = (el.cells && el.cells[r] && el.cells[r][c]) ? el.cells[r][c] : { text:"" };
        if(cell.hidden) continue;
        var tdBorder = "";
        if(mode === "all") tdBorder = 'border:' + bw + 'px solid ' + bCol + ';';
        else if(mode === "horizontal") tdBorder = 'border:0;border-bottom:' + bw + 'px solid ' + bCol + ';';
        else tdBorder = 'border:0;';
        var rawTxt = String(cell.text || "");
        var txt = opts.resolveVars ? resolvePoVars(rawTxt, o, co) : rawTxt;
        var activeCls = (opts.designMode && opts.selectedElId === el.id && opts.selectedCell && opts.selectedCell.r === r && opts.selectedCell.c === c) ? " is-cell-active" : "";
        var spanAttrs = (cell.colSpan > 1 ? ' colspan="' + cell.colSpan + '"' : '') + (cell.rowSpan > 1 ? ' rowspan="' + cell.rowSpan + '"' : '');
        var cellStyle = tdBorder +
          'text-align:' + (cell.align || "left") + ';' +
          'font-weight:' + (cell.bold ? "700" : "400") + ';' +
          'color:' + (cell.color || "#111111") + ';' +
          (cell.bg ? ('background:' + cell.bg + '!important;') : '');
        rowsHtml += '<td data-cell-r="' + r + '" data-cell-c="' + c + '" class="' + activeCls.trim() + '"' + spanAttrs + ' style="' + cellStyle + '">' + esc(txt).replace(/\n/g, "<br>") + '</td>';
      }
      rowsHtml += "</tr>";
    }
    return '<table class="po-grid-tbl" style="font-size:' + (Number(el.fontSize) || 11) + 'px;' + tblBorder + '">' + colgroup + '<tbody>' + rowsHtml + '</tbody></table>';
  }
  function buildOrderSheetHtml(o: Row, tplOverride?: Row, opts?: Row): any {
    opts = opts || {};
    var designMode = !!opts.designMode;
    var resolveVars = opts.resolveVars !== false;
    var co = getCompanyProfile();
    var tpl = normalizePoTemplateDoc(tplOverride || getActivePoTemplate());
    var els = tpl.elements || [];
    var itemsShiftAnchor: Dyn = null, itemsShiftDelta = 0;
    var itemsRenderCache: Record<string, Dyn> = {};
    els.forEach(function(el: Dyn){
      if(el.kind === "items_table"){
        var res = renderPoItemsTableHtml(el, o, resolveVars);
        itemsRenderCache[el.id] = res;
        if(!designMode && res.estH > el.h){
          itemsShiftAnchor = el.y + el.h;
          itemsShiftDelta = res.estH - el.h;
        }
      }
    });
    var maxBottom = tpl.pageHeight || 1123;
    var innerHtml = els.map(function(el: Dyn){
      var dy = (itemsShiftAnchor !== null && el.y >= itemsShiftAnchor - 4) ? itemsShiftDelta : 0;
      var topY = el.y + dy;
      var renderH = (el.kind === "items_table" && !designMode && itemsRenderCache[el.id]) ? Math.max(el.h, itemsRenderCache[el.id].estH) : el.h;
      if(topY + renderH + 24 > maxBottom) maxBottom = topY + renderH + 24;
      var sel = designMode && opts.selectedElId === el.id;
      var cls = "po-el" + (designMode ? " is-editable" : "") + (sel ? " is-selected" : "");
      var boxStyle = 'left:' + el.x + 'px;top:' + topY + 'px;width:' + el.w + 'px;height:' + (el.kind === "items_table" && !designMode ? 'auto' : (el.h + 'px')) + ';';
      var content = "";
      if(el.kind === "text"){
        var txt = resolveVars ? resolvePoVars(el.text, o, co) : el.text;
        var alignItems = el.valign === "middle" ? "center" : (el.valign === "bottom" ? "flex-end" : "flex-start");
        var justMap: Record<string, Dyn> = { left:"flex-start", center:"center", right:"flex-end" };
        var tStyle = 'width:100%;height:100%;display:flex;align-items:' + alignItems + ';justify-content:' + (justMap[el.align || "left"] || "flex-start") + ';' +
          'text-align:' + (el.align || "left") + ';font-size:' + el.fontSize + 'px;font-weight:' + (el.fontWeight === "bold" ? 700 : 400) + ';' +
          'color:' + el.color + ';line-height:1.45;padding:' + el.padding + 'px;letter-spacing:' + el.letterSpacing + 'px;overflow:hidden;word-break:break-word;' +
          (el.bgColor ? ('background:' + el.bgColor + '!important;') : '') +
          (el.borderWidth > 0 && el.borderColor ? ('border:' + el.borderWidth + 'px solid ' + el.borderColor + ';') : '');
        content = '<div style="' + tStyle + '"><span>' + esc(txt).replace(/\n/g, "<br>") + '</span></div>';
      }else if(el.kind === "logo"){
        var jMap: Record<string, Dyn> = { left:"flex-start", center:"center", right:"flex-end" };
        content = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:' + (jMap[el.fit || "left"] || "flex-start") + '">' +
          '<img src="' + esc(resolveAssetUrl(getBrandLogos().print)) + '" alt="' + esc(co.name || "Logo") + '" style="max-width:100%;max-height:100%;object-fit:contain;display:block">' +
        '</div>';
      }else if(el.kind === "hline"){
        var lStyle = el.lineStyle === "double" ? "double" : (el.lineStyle || "solid");
        var lThick = el.lineStyle === "double" ? Math.max(3, el.thickness) : el.thickness;
        boxStyle = 'left:' + el.x + 'px;top:' + topY + 'px;width:' + el.w + 'px;height:' + Math.max(designMode ? 10 : lThick, lThick) + 'px;';
        content = '<div style="width:100%;height:0;border-top:' + lThick + 'px ' + lStyle + ' ' + el.color + ';margin-top:' + (designMode ? 3 : 0) + 'px"></div>';
      }else if(el.kind === "vline"){
        var vStyle = el.lineStyle === "double" ? "double" : (el.lineStyle || "solid");
        var vThick = el.lineStyle === "double" ? Math.max(3, el.thickness) : el.thickness;
        boxStyle = 'left:' + el.x + 'px;top:' + topY + 'px;width:' + Math.max(designMode ? 10 : vThick, vThick) + 'px;height:' + el.h + 'px;';
        content = '<div style="height:100%;width:0;border-left:' + vThick + 'px ' + vStyle + ' ' + el.color + ';margin-left:' + (designMode ? 3 : 0) + 'px"></div>';
      }else if(el.kind === "rect"){
        content = '<div style="width:100%;height:100%;' +
          (el.borderWidth > 0 ? ('border:' + el.borderWidth + 'px ' + (el.borderStyle || "solid") + ' ' + el.borderColor + ';') : '') +
          (el.fillColor ? ('background:' + el.fillColor + '!important;') : '') +
          (el.radius > 0 ? ('border-radius:' + el.radius + 'px;') : '') +
        '"></div>';
      }else if(el.kind === "barcode"){
        var bcRaw = resolveVars ? resolvePoVars(el.value || "{{order.orderNo}}", o, co) : ((o && o.orderNo) || "PO-0001");
        var bcClean = toAsciiBarcodeText(bcRaw) || "PO-0001";
        content = '<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden">' +
          '<div style="width:100%;max-height:' + Math.max(20, el.h - (el.showText ? 16 : 4)) + 'px">' + renderBarcodeSvg(bcClean, Math.max(22, Math.round(el.h - (el.showText ? 20 : 6))), false) + '</div>' +
          (el.showText ? '<div style="font-size:10px;font-weight:600;letter-spacing:.05em;margin-top:2px">' + esc(bcRaw) + '</div>' : '') +
        '</div>';
      }else if(el.kind === "table"){
        content = renderPoGridTableHtml(el, o, co, Object.assign({}, opts, { resolveVars: resolveVars }));
      }else if(el.kind === "items_table"){
        content = itemsRenderCache[el.id] ? itemsRenderCache[el.id].html : renderPoItemsTableHtml(el, o, resolveVars).html;
      }
      var handles = "";
      if(sel){
        if(el.kind === "hline"){
          handles = '<span class="po-rh w" data-rh="w"></span><span class="po-rh e" data-rh="e"></span>';
        }else if(el.kind === "vline"){
          handles = '<span class="po-rh n" data-rh="n"></span><span class="po-rh s" data-rh="s"></span>';
        }else{
          handles = ["nw","n","ne","e","se","s","sw","w"].map(function(d){ return '<span class="po-rh ' + d + '" data-rh="' + d + '"></span>'; }).join("");
        }
      }
      return '<div class="' + cls + '" data-el-id="' + esc(el.id) + '" style="' + boxStyle + '">' + content + handles + '</div>';
    }).join("");

    var sheetFont = tpl.fontFamily === "classic"
      ? '"Noto Serif SC","Source Han Serif SC",serif'
      : '"Noto Sans SC","Source Han Sans SC",sans-serif';

    if(designMode){
      return { html: innerHtml, fontFamily: sheetFont, height: tpl.pageHeight || 1123 };
    }
    return '<div class="po-canvas-sheet" style="width:794px;min-height:' + Math.round(maxBottom) + 'px;font-family:' + sheetFont + '">' + innerHtml + '</div>';
  }

  function refreshOrderPreviewModal(){
    var o: Row = state.orders.find(function(x: Row){ return x.id === state.previewOrderId; });
    if(!o) return;
    var allTpls = getAllPoTemplates();
    var active = getActivePoTemplate();
    if($("poPreviewTplSel")){
      $("poPreviewTplSel").innerHTML = allTpls.map(function(t){
        return '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>';
      }).join("");
      $("poPreviewTplSel").value = active.id;
    }
    $("poPreviewContent").innerHTML = buildOrderSheetHtml(o, active, { designMode: false, resolveVars: true });
  }
  function openOrderPreview(orderId?: Dyn){
    var o = state.orders.find(function(x: Dyn){ return x.id === orderId; });
    if(!o) return;
    state.previewOrderId = o.id;
    $("poPreviewTitle").textContent = "采购订货单 · " + (o.orderNo || o.id);
    $("poPreviewEdit").hidden = isReadOnly() || o.status === "received";
    if($("poPreviewTplBtn")) $("poPreviewTplBtn").hidden = !hasPerm("po:manage") && !hasPerm("role:manage") && !hasPerm("tax:manage");
    refreshOrderPreviewModal();
    openOverlay("poPreviewOverlay");
  }
  function buildPrintDocumentHtml(o?: Dyn){
    var docTitle = "采购订货单_" + String(o.orderNo || o.id).replace(/[^a-zA-Z0-9_-]/g, "");
    var sheetHtml = buildOrderSheetHtml(o, getActivePoTemplate(), { designMode: false, resolveVars: true });
    var printCss = [
      "@page{size:A4 portrait;margin:0}",
      "*,*::before,*::after{box-sizing:border-box}",
      "html,body{margin:0!important;padding:0!important;background:#FFFFFF!important;color:#111111;width:100%;height:auto!important;min-height:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
      "body>*:not(.po-canvas-sheet){display:none!important;visibility:hidden!important}",
      ".po-canvas-sheet{position:relative;width:794px!important;margin:0 auto!important;background:#FFFFFF!important;color:#111111;box-shadow:none!important;overflow:visible}",
      ".po-el{position:absolute;box-sizing:border-box}",
      ".po-grid-tbl{width:100%;height:100%;border-collapse:collapse;table-layout:fixed}",
      ".po-grid-tbl td{padding:3px 6px;vertical-align:middle;word-break:break-word;line-height:1.35}",
      ".po-dyn-tbl{width:100%;border-collapse:collapse;table-layout:fixed}",
      ".po-dyn-tbl th,.po-dyn-tbl td{padding:5px 4px;vertical-align:middle;word-break:break-word;line-height:1.35}",
      ".po-dyn-tbl tr{page-break-inside:avoid;break-inside:avoid}",
      ".po-dyn-tbl img.po-item-img{object-fit:contain;display:block;margin:0 auto}",
      ".tabular{font-variant-numeric:tabular-nums}"
    ].join("\n");
    return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>' + esc(docTitle) + '</title><style>' + printCss + '</style></head><body>' + sheetHtml + '</body></html>';
  }

  function printOrderPdf(){
    var o: Row = state.orders.find(function(x: Row){ return x.id === state.previewOrderId; });
    if(!o) return;
    var prevTitle = document.title;
    var docTitle = "采购订货单_" + String(o.orderNo || o.id).replace(/[^a-zA-Z0-9_-]/g, "");
    var oldFrame = document.getElementById("poPrintFrame");
    if(oldFrame && oldFrame.parentNode) oldFrame.parentNode.removeChild(oldFrame);

    var iframe = document.createElement("iframe");
    iframe.id = "poPrintFrame";
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
    document.body.appendChild(iframe);

    var doc = iframe.contentWindow && iframe.contentWindow.document;
    if(!doc){ toast("当前浏览器不支持隔离打印", "error"); return; }
    doc.open();
    doc.write(buildPrintDocumentHtml(o));
    doc.close();

    var triggerPrint = function(){
      document.title = docTitle;
      try{
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }catch(e){
        window.print();
      }
      setTimeout(function(){
        document.title = prevTitle;
        if(iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    };

    var imgs = Array.from(doc.querySelectorAll("img"));
    if(!imgs.length){ setTimeout(triggerPrint, 80); return; }
    var left = imgs.length, fired = false;
    var doneOne = function(){
      left--;
      if(left <= 0 && !fired){ fired = true; setTimeout(triggerPrint, 80); }
    };
    imgs.forEach(function(im){
      if(im.complete) doneOne();
      else{ im.onload = doneOne; im.onerror = doneOne; }
    });
    setTimeout(function(){ if(!fired){ fired = true; triggerPrint(); } }, 1500);
  }

  /* =========================================================
     VIEW 4.7: 账期账单统计（月度 / 季度 / 半年度 / 年度 + 未结月份勾选 + FIFO 核销 + PDF）
     ========================================================= */
  function shiftMonth(ym: Dyn, delta?: Dyn){
    var p = String(ym || todayStr().slice(0, 7)).split("-");
    var d = new Date(Number(p[0]) || new Date().getFullYear(), (Number(p[1]) || 1) - 1 + delta, 1);
    var m = d.getMonth() + 1;
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : "" + m);
  }
  function pad2(n?: Dyn){ return n < 10 ? "0" + n : "" + n; }
  function getPeriodInfo(period: Dyn, anchorYm?: Dyn){
    var p = String(anchorYm || todayStr().slice(0, 7)).split("-");
    var y = Number(p[0]) || new Date().getFullYear();
    var m = Number(p[1]) || (new Date().getMonth() + 1);
    var months = [], label = "", shortLabel = "", pdfTitle = "", fileTag = "", totalLabel = "";
    if(period === "quarter"){
      var q = Math.floor((m - 1) / 3) + 1;
      var sm = (q - 1) * 3 + 1;
      for(var i = 0; i < 3; i++) months.push(y + "-" + pad2(sm + i));
      label = y + " 年 第 " + q + " 季度 (" + sm + "–" + (sm + 2) + "月)";
      shortLabel = y + "年 Q" + q + " (" + sm + "–" + (sm + 2) + "月)";
      pdfTitle = "季　度　对　账　单";
      fileTag = "季度对账单_" + y + "-Q" + q;
      totalLabel = "本季度采购总额";
    }else if(period === "half"){
      var h = m <= 6 ? 1 : 2;
      var hs = h === 1 ? 1 : 7;
      for(var j = 0; j < 6; j++) months.push(y + "-" + pad2(hs + j));
      label = y + " 年 " + (h === 1 ? "上半年 (1–6月)" : "下半年 (7–12月)");
      shortLabel = y + "年 " + (h === 1 ? "上半年 (1–6月)" : "下半年 (7–12月)");
      pdfTitle = "半 年 度 对 账 单";
      fileTag = "半年度对账单_" + y + "-H" + h;
      totalLabel = "本半年采购总额";
    }else if(period === "year"){
      for(var k = 1; k <= 12; k++) months.push(y + "-" + pad2(k));
      label = y + " 年度 (1–12月)";
      shortLabel = y + "年 全年 (1–12月)";
      pdfTitle = "年　度　对　账　单";
      fileTag = "年度对账单_" + y;
      totalLabel = "本年度采购总额";
    }else{
      months = [y + "-" + pad2(m)];
      label = y + " 年 " + pad2(m) + " 月";
      shortLabel = y + "年" + pad2(m) + "月";
      pdfTitle = "月　度　对　账　单";
      fileTag = "月度对账单_" + y + "-" + pad2(m);
      totalLabel = "本月采购总额";
    }
    return { period:period||"month", anchorYm:y+"-"+pad2(m), months:months, label:label, shortLabel:shortLabel, pdfTitle:pdfTitle, fileTag:fileTag, totalLabel:totalLabel };
  }
  function shiftBillPeriod(delta?: Dyn){
    var step = state.billPeriod === "year" ? 12 : (state.billPeriod === "half" ? 6 : (state.billPeriod === "quarter" ? 3 : 1));
    state.billMonth = shiftMonth(state.billMonth || todayStr().slice(0, 7), delta * step);
    state.billSelectedMonths = null;
  }
  function billKeyOf(ym: Dyn, supKey?: Dyn){ return ym + "::" + supKey; }
  function getBillRecord(key?: Dyn){
    var m = (state.meta.monthlyBills && state.meta.monthlyBills[key]) || null;
    return {
      paidAmount: m && isFinite(Number(m.paidAmount)) ? Math.max(0, Number(m.paidAmount)) : 0,
      method: (m && m.method) || "银行卡转账",
      paidDate: (m && m.paidDate) || "",
      note: (m && m.note) || ""
    };
  }
  function computePeriodBills(opts?: Dyn){
    opts = opts || {};
    var period = opts.period || state.billPeriod || "month";
    var anchorYm = opts.anchorYm || state.billMonth || todayStr().slice(0, 7);
    var scope = opts.scope || state.billScope || "valid";
    var cycleFilter = opts.cycleFilter != null ? opts.cycleFilter : (state.billCycleFilter || "all");
    var unsettledOnly = opts.unsettledOnly != null ? !!opts.unsettledOnly : !!state.billUnsettledOnly;
    var pInfo = getPeriodInfo(period, anchorYm);
    var periodSet = new Set(pInfo.months);

    /* 第一步：按“月份 × 供应商”建立单一事实月账本 */
    var byMonthSup: Record<string, Dyn> = {};
    (state.orders || []).forEach(function(o: Dyn){
      if((o.payment || "账期") !== "账期") return;
      var oMonth = String(o.orderDate || o.createdAt || "").slice(0, 7);
      if(!periodSet.has(oMonth)) return;
      if(scope === "valid" && o.status === "draft") return;
      if(scope === "received" && o.status !== "received") return;
      var cyc = resolveOrderCreditCycle(o);
      if(cycleFilter !== "all" && cyc !== cycleFilter) return;

      var supKey = o.supplierId || ("name:" + String(o.supplierName || "未指定供应商").trim());
      var supName = String(o.supplierName || "未指定供应商").trim();
      var supObj = o.supplierId ? getSupById(o.supplierId) : null;
      var bKey = billKeyOf(oMonth, supKey);
      if(!byMonthSup[bKey]){
        byMonthSup[bKey] = {
          ym: oMonth,
          supKey: supKey,
          billKey: bKey,
          supplierId: o.supplierId || "",
          supplierName: supName,
          contact: (supObj && supObj.contact) || o.supplierContact || "",
          phone: (supObj && supObj.phone) || o.supplierPhone || "",
          creditCycle: (supObj && supObj.creditCycle) || cyc || "monthly",
          orders: [],
          orderedCnt: 0, receivedCnt: 0, draftCnt: 0,
          qtySum: 0, total: 0, receivedTotal: 0
        };
      }
      var cell = byMonthSup[bKey];
      var amt = calcOrderTotal(o.items || []);
      var qty = (o.items || []).reduce(function(s: Dyn, i: Dyn){ return s + (Number(i.qty) || 0); }, 0);
      cell.orders.push(o);
      if(o.status === "received"){ cell.receivedCnt++; cell.receivedTotal += amt; }
      else if(o.status === "ordered"){ cell.orderedCnt++; }
      else { cell.draftCnt++; }
      cell.qtySum += qty;
      cell.total += amt;
    });

    /* 第二步：计算各月结算状态，用于月份勾选条 */
    var monthMetaMap: Record<string, Dyn> = {};
    pInfo.months.forEach(function(ym){
      monthMetaMap[ym] = { ym:ym, short:Number(ym.slice(5)) + "月", orderCount:0, totalAmt:0, unpaidAmt:0, status:"empty" };
    });
    Object.keys(byMonthSup).forEach(function(k){
      var c = byMonthSup[k];
      var rec = getBillRecord(c.billKey);
      c.billRec = rec;
      c.paid = Math.min(c.total, rec.paidAmount);
      c.unpaid = Math.max(0, Number((c.total - c.paid).toFixed(2)));
      c.status = c.total <= 0 ? "settled" : (c.unpaid <= 0.005 ? "settled" : (c.paid > 0 ? "partial" : "unpaid"));
      var mm = monthMetaMap[c.ym];
      if(mm){
        mm.orderCount += c.orders.length;
        mm.totalAmt += c.total;
        mm.unpaidAmt += c.unpaid;
      }
    });
    var monthMetas = pInfo.months.map(function(ym){
      var mm = monthMetaMap[ym];
      mm.status = mm.orderCount === 0 ? "empty" : (mm.unpaidAmt > 0.005 ? "unpaid" : "settled");
      return mm;
    });

    /* 第三步：确定本次参与汇总的月份集合 */
    var activeMonthSet: Dyn;
    if(Array.isArray(opts.selectedMonths)){
      activeMonthSet = new Set(opts.selectedMonths.filter(function(m: Dyn){ return periodSet.has(m); }));
    }else if(period !== "month" && unsettledOnly){
      activeMonthSet = new Set(monthMetas.filter(function(m){ return m.status === "unpaid"; }).map(function(m){ return m.ym; }));
    }else{
      activeMonthSet = new Set(pInfo.months);
    }

    /* 第四步：按供应商汇总已选月份（勾选“仅统计未结算月份”时，按供应商×月精准剔除已结清月） */
    var supMap: Record<string, Dyn> = {};
    var totalAmt = 0, receivedAmt = 0, orderCount = 0;
    Object.keys(byMonthSup).forEach(function(k){
      var c = byMonthSup[k];
      if(!activeMonthSet.has(c.ym)) return;
      if(unsettledOnly && c.unpaid <= 0.005) return;
      if(!supMap[c.supKey]){
        supMap[c.supKey] = {
          supKey: c.supKey,
          supplierId: c.supplierId,
          supplierName: c.supplierName,
          contact: c.contact,
          phone: c.phone,
          creditCycle: c.creditCycle,
          months: [],
          orders: [],
          orderedCnt: 0, receivedCnt: 0, draftCnt: 0,
          qtySum: 0, total: 0, receivedTotal: 0, paid: 0, unpaid: 0
        };
      }
      var g = supMap[c.supKey];
      g.months.push(c);
      g.orders = g.orders.concat(c.orders);
      g.orderedCnt += c.orderedCnt;
      g.receivedCnt += c.receivedCnt;
      g.draftCnt += c.draftCnt;
      g.qtySum += c.qtySum;
      g.total += c.total;
      g.receivedTotal += c.receivedTotal;
      g.paid += c.paid;
      g.unpaid += c.unpaid;
      totalAmt += c.total;
      receivedAmt += c.receivedTotal;
      orderCount += c.orders.length;
    });

    var paidTotal = 0, unpaidTotal = 0, settledCount = 0, unpaidCount = 0;
    var groups = Object.keys(supMap).map(function(sk){
      var g = supMap[sk];
      g.months.sort(function(a: Dyn, b: Dyn){ return a.ym < b.ym ? -1 : 1; });
      g.orders.sort(function(a: Dyn, b: Dyn){ return String(a.orderDate || "").localeCompare(String(b.orderDate || "")); });
      g.paid = Number(g.paid.toFixed(2));
      g.unpaid = Math.max(0, Number((g.total - g.paid).toFixed(2)));
      g.billStatus = g.total <= 0 ? "settled" : (g.unpaid <= 0.005 ? "settled" : (g.paid > 0 ? "partial" : "unpaid"));
      g.billKey = g.months.length === 1 ? g.months[0].billKey : (pInfo.fileTag + "::" + g.supKey);
      var lastWithRec = g.months.slice().reverse().find(function(m: Dyn){ return m.billRec && (m.billRec.paidDate || m.billRec.note); });
      g.billRec = lastWithRec ? lastWithRec.billRec : (g.months[0] ? g.months[0].billRec : getBillRecord(g.billKey));
      g.monthLabels = g.months.map(function(m: Dyn){ return Number(m.ym.slice(5)) + "月"; });
      g.unpaidMonthCount = g.months.filter(function(m: Dyn){ return m.unpaid > 0.005; }).length;
      paidTotal += g.paid;
      unpaidTotal += g.unpaid;
      if(g.billStatus === "settled") settledCount++; else unpaidCount++;
      return g;
    }).sort(function(a, b){ return b.total - a.total; });

    return {
      pInfo: pInfo, scope: scope, cycleFilter: cycleFilter, unsettledOnly: unsettledOnly,
      monthMetas: monthMetas, activeMonths: Array.from(activeMonthSet).sort(),
      groups: groups, totalAmt: totalAmt, receivedAmt: receivedAmt,
      paidTotal: paidTotal, unpaidTotal: unpaidTotal, orderCount: orderCount,
      settledCount: settledCount, unpaidCount: unpaidCount
    };
  }

  function fmtMoney(n?: Dyn){ return (Number(n)||0).toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2}); }

  function renderBills(){
    if(!state.billMonth) state.billMonth = todayStr().slice(0, 7);
    var p = state.billPeriod || "month";
    document.querySelectorAll("[data-bill-period]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-bill-period") === p); });
    document.querySelectorAll("[data-bill-scope]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-bill-scope") === state.billScope); });
    $("billCycleFilter").value = state.billCycleFilter || "all";
    $("billUnsettledOnly").checked = !!state.billUnsettledOnly;
    $("billUnsettledPill").classList.toggle("checked", !!state.billUnsettledOnly);
    $("seedBillDemoBtn").hidden = SERVER_MODE || isReadOnly();

    var res = computePeriodBills({
      period: p, anchorYm: state.billMonth, scope: state.billScope,
      cycleFilter: state.billCycleFilter, unsettledOnly: state.billUnsettledOnly,
      selectedMonths: state.billSelectedMonths
    });
    var pInfo = res.pInfo;
    $("billMonthPickerWrap").hidden = p !== "month";
    $("billMonthBtnLabel").textContent = pInfo.shortLabel;
    $("billPeriodDisplay").hidden = p === "month";
    $("billPeriodDisplay").textContent = pInfo.shortLabel;
    if(p !== "month") closeMonthPopover();

    /* 季度 / 半年 / 年度：渲染交互式月份勾选条 */
    var showChips = p !== "month";
    $("billMonthChipBar").hidden = !showChips;
    if(showChips){
      var activeSet = new Set(res.activeMonths);
      var unpaidCnt = res.monthMetas.filter(function(m){ return m.status === "unpaid"; }).length;
      $("billChipTitle").textContent = "统计月份（已选 " + res.activeMonths.length + "/" + res.monthMetas.length + " 月 · 待结 " + unpaidCnt + " 月）：";
      $("billMonthChips").innerHTML = res.monthMetas.map(function(m){
        var sel = activeSet.has(m.ym);
        var tip = m.status === "unpaid" ? ("待结 ￥" + fmtMoney(m.unpaidAmt)) : (m.status === "settled" ? "已结清" : "无账期订单");
        return '<button type="button" class="m-chip st-' + m.status + (sel ? " selected" : "") + '" data-bill-chip="' + esc(m.ym) + '" title="' + esc(m.ym + " · " + tip) + '">' +
          '<span class="m-dot"></span><span>' + esc(m.short) + '</span>' +
          (m.status === "unpaid" ? '<span style="font-size:10.5px;opacity:.88">待结</span>' : (m.status === "settled" ? '<span style="font-size:10.5px;opacity:.75">已结</span>' : '')) +
        '</button>';
      }).join("");
    }

    var scopeSuffix = state.billUnsettledOnly ? "（仅未结算月份）" : "";
    $("billKpiTotalLabel").textContent = pInfo.totalLabel;
    $("billTableHeading").textContent = pInfo.label + scopeSuffix + " · 供应商账单汇总";
    $("billShareHeading").textContent = pInfo.shortLabel + " · 各供应商采购占比";
    $("billTotalAmt").textContent = "￥" + fmtMoney(res.totalAmt);
    $("billTotalSub").textContent = res.groups.length + " 家供应商 · " + res.orderCount + " 张账期订货单";
    $("billPaidAmt").textContent = "￥" + fmtMoney(res.paidTotal);
    $("billPaidSub").textContent = "已结清 " + res.settledCount + " 家供应商";
    $("billUnpaidAmt").textContent = "￥" + fmtMoney(res.unpaidTotal);
    $("billUnpaidAmt").className = "kpi-val " + (res.unpaidTotal > 0.005 ? "warn" : "ok");
    $("billUnpaidSub").textContent = res.unpaidCount > 0 ? ("待结 " + res.unpaidCount + " 家供应商") : "所选周期已全部结清";
    $("billReceivedAmt").textContent = "￥" + fmtMoney(res.receivedAmt);
    $("billReceivedSub").textContent = res.totalAmt > 0 ? ("占本周期总额 " + Math.round(res.receivedAmt / res.totalAmt * 100) + "%") : "暂无到货入库订单";

    var ro = isReadOnly();
    function bStatusBadge(st: Dyn){
      if(st === "settled") return '<span class="po-status received">已结清</span>';
      if(st === "partial") return '<span class="stock-pill low">部分付款</span>';
      return '<span class="po-status draft">待结算</span>';
    }
    $("billTableBody").innerHTML = res.groups.length ? res.groups.map(function(g){
      var monthSummary = g.months.length > 1
        ? ('<div style="font-size:11.5px;color:var(--accent);margin-top:2px">' + g.months.length + ' 个月：' + esc(g.monthLabels.join("、")) + '</div>')
        : ('<div style="font-size:11.5px;color:var(--ink-3);margin-top:2px">' + esc(g.months[0] ? g.months[0].ym : "") + '</div>');
      var cntDesc = g.orders.length + " 单" + (g.receivedCnt || g.orderedCnt ? ('（已到货 ' + g.receivedCnt + ' · 已下单 ' + g.orderedCnt + '）') : '');
      return '<tr>' +
        '<td><div><strong>'+esc(g.supplierName)+'</strong>'+creditCycleBadge(g.creditCycle)+'</div><div style="font-size:11.5px;color:var(--ink-3)">'+esc([g.contact,g.phone].filter(Boolean).join(" · ") || "—")+'</div></td>' +
        '<td class="tabular"><div>'+esc(cntDesc)+'</div>'+monthSummary+'</td>' +
        '<td class="num">'+g.qtySum.toLocaleString()+' 件</td>' +
        '<td class="num"><strong>￥'+fmtMoney(g.total)+'</strong></td>' +
        '<td class="num" style="color:var(--green)">￥'+fmtMoney(g.paid)+'</td>' +
        '<td class="num" style="color:'+(g.unpaid>0.005?"var(--amber)":"var(--ink-3)")+';font-weight:600">￥'+fmtMoney(g.unpaid)+'</td>' +
        '<td>'+bStatusBadge(g.billStatus)+'</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          '<button class="op-btn accent" type="button" data-bill-detail="'+esc(g.supKey)+'">对账明细</button>' +
          (!ro ? '<button class="op-btn" type="button" data-bill-pay="'+esc(g.supKey)+'">登记付款</button>' : '') +
          (!ro && g.unpaid > 0.005 ? '<button class="op-btn accent" type="button" data-bill-settle="'+esc(g.supKey)+'">结清</button>' : '') +
        '</td></tr>';
    }).join("") : '<tr><td colspan="8" style="text-align:center;padding:34px;color:var(--ink-3)">' +
      (state.billUnsettledOnly
        ? (esc(pInfo.label) + ' 所选月份均已结清或无待结账期订单。可取消勾选「仅统计未结算月份」查看历史已结账单。')
        : (esc(pInfo.label) + ' 暂无符合口径的「账期」采购订货单。选择付款方式为「账期」的订单会自动归入账期账单。')) +
      '</td></tr>';

    var maxAmt = res.groups.length ? Math.max(0.01, res.groups[0].total) : 1;
    $("billShareBars").innerHTML = res.groups.length ? res.groups.map(function(g){
      var pct = Math.max(4, Math.round(g.total / maxAmt * 100));
      var share = res.totalAmt > 0 ? Math.round(g.total / res.totalAmt * 100) : 0;
      return '<div class="bar-row"><span class="bar-label" style="width:160px" title="'+esc(g.supplierName)+'">'+esc(g.supplierName)+'</span>' +
        '<span class="bar-track"><span class="bar-fill'+(g.billStatus==="settled"?" green":"")+'" style="width:'+pct+'%"></span></span>' +
        '<span class="bar-val" style="width:146px">￥'+fmtMoney(g.total)+' ('+share+'%)</span></div>';
    }).join("") : '<div style="font-size:12.5px;color:var(--ink-3)">暂无本周期采购分布数据</div>';
  }

  function currentBillResult(){
    return computePeriodBills({
      period: state.billPeriod || "month", anchorYm: state.billMonth || todayStr().slice(0, 7),
      scope: state.billScope, cycleFilter: state.billCycleFilter,
      unsettledOnly: state.billUnsettledOnly, selectedMonths: state.billSelectedMonths
    });
  }
  function findBillGroup(supKey?: Dyn){
    var res = currentBillResult();
    return res.groups.find(function(g){ return g.supKey === supKey; }) || null;
  }

  function openBillDetailModal(supKey?: Dyn){
    var res = currentBillResult();
    var g = res.groups.find(function(x){ return x.supKey === supKey; });
    if(!g) return;
    state.billDetailKey = supKey;
    $("billDetailTitle").textContent = g.supplierName + " · " + res.pInfo.shortLabel + "对账明细";
    $("billDetailSub").textContent = [creditCycleLabel(g.creditCycle), g.contact, g.phone, g.months.length > 1 ? ("涵盖 " + g.monthLabels.join("、")) : ""].filter(Boolean).join(" · ") || "点击任意订单号可直接查看 1:1 采购订货单";
    $("billDetailPayBtn").hidden = isReadOnly();

    var monthBreakdown = g.months.length > 1
      ? ('<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' + g.months.map(function(m: Dyn){
          var col = m.unpaid > 0.005 ? "var(--amber)" : "var(--green)";
          return '<div style="padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:var(--surface-subtle);font-size:12px">' +
            '<strong>' + esc(m.ym) + '</strong> · ' + m.orders.length + ' 单 · 应付 ￥' + fmtMoney(m.total) +
            ' · <span style="color:' + col + ';font-weight:600">' + (m.unpaid > 0.005 ? ("待付 ￥" + fmtMoney(m.unpaid)) : "已结清") + '</span></div>';
        }).join("") + '</div>')
      : "";

    var rowsHtml = g.orders.map(function(o: Dyn, i: Dyn){
      var amt = calcOrderTotal(o.items || []);
      var qty = (o.items || []).reduce(function(s: Dyn, x: Dyn){ return s + (Number(x.qty)||0); }, 0);
      var itemNames = (o.items || []).map(function(x: Dyn){ return x.code + " " + x.name + "×" + x.qty; }).join("；");
      var stText = o.status === "received" ? "已到货入库" : (o.status === "ordered" ? "已下单" : "草稿");
      return '<tr>' +
        '<td class="tabular">'+(i+1)+'</td>' +
        '<td><button class="op-btn accent" style="padding:0" type="button" data-po-preview="'+esc(o.id)+'">'+esc(o.orderNo || o.id)+'</button></td>' +
        '<td class="tabular">'+esc(o.orderDate || "—")+'</td>' +
        '<td style="max-width:280px;font-size:12px;color:var(--ink-2)">'+esc(itemNames)+'</td>' +
        '<td class="num">'+qty+'</td>' +
        '<td class="num"><strong>￥'+fmtMoney(amt)+'</strong></td>' +
        '<td>'+esc(stText)+'</td>' +
      '</tr>';
    }).join("");

    $("billDetailBody").innerHTML =
      '<div class="import-summary" style="margin-top:0;margin-bottom:12px">' +
        '<div class="imp-stat"><span class="n">'+g.orders.length+' 单</span><span class="l">本周期订货单</span></div>' +
        '<div class="imp-stat"><span class="n">￥'+fmtMoney(g.total)+'</span><span class="l">本周期应付总额</span></div>' +
        '<div class="imp-stat ok"><span class="n">￥'+fmtMoney(g.paid)+'</span><span class="l">已结算金额</span></div>' +
        '<div class="imp-stat '+(g.unpaid>0.005?"warn":"ok")+'"><span class="n">￥'+fmtMoney(g.unpaid)+'</span><span class="l">待付余额</span></div>' +
      '</div>' +
      monthBreakdown +
      '<div class="table-scroll" style="border:1px solid var(--border);border-radius:10px">' +
        '<table><thead><tr><th>序号</th><th>订单号（点此看单）</th><th>订货日期</th><th>订货商品摘要</th><th class="num">数量</th><th class="num">订单金额</th><th>状态</th></tr></thead>' +
        '<tbody>'+rowsHtml+'</tbody></table>' +
      '</div>' +
      (g.billRec.paidDate || g.billRec.note
        ? '<div class="detail-sys" style="margin-top:12px"><span>最近付款方式：<strong>'+esc(g.billRec.method)+'</strong></span><span>结算日期：<strong>'+esc(g.billRec.paidDate || "—")+'</strong></span><span>备注：<strong>'+esc(g.billRec.note || "—")+'</strong></span></div>'
        : '');
    openOverlay("billDetailOverlay");
  }

  function openBillPayModal(supKey?: Dyn){
    if(isReadOnly()) return;
    var res = currentBillResult();
    var g = res.groups.find(function(x){ return x.supKey === supKey; });
    if(!g) return;
    var isMulti = g.months.length > 1 || state.billPeriod !== "month";
    state.billPayKey = supKey;
    state.billPayIsMulti = isMulti;
    state.billPayDue = isMulti ? g.unpaid : g.total;
    $("billPayTitle").textContent = "登记付款 · " + g.supplierName;
    $("billPaySub").textContent = res.pInfo.shortLabel + " 应付 ￥" + fmtMoney(g.total) + "（已结 ￥" + fmtMoney(g.paid) + " · 待付 ￥" + fmtMoney(g.unpaid) + "）";
    if(isMulti){
      $("bp_paidLabel").innerHTML = '本次实付金额（￥）<span class="req">*</span>';
      $("bp_paid").value = g.unpaid > 0.005 ? g.unpaid.toFixed(2) : "";
      $("bp_fillFull").textContent = "填满待付 ￥" + fmtMoney(g.unpaid);
      var unpaidMs = g.months.filter(function(m: Dyn){ return m.unpaid > 0.005; }).map(function(m: Dyn){ return m.ym.slice(5) + "月(￥" + fmtMoney(m.unpaid) + ")"; });
      $("bp_fifoHint").textContent = unpaidMs.length ? ("将按月份先后顺序自动核销：" + unpaidMs.join(" → ")) : "所选月份均已结清";
      $("bp_fifoHint").hidden = false;
    }else{
      $("bp_paidLabel").innerHTML = '本月累计已付金额（￥）<span class="req">*</span>';
      $("bp_paid").value = g.billRec.paidAmount || "";
      $("bp_fillFull").textContent = "一键填满结清";
      $("bp_fifoHint").hidden = true;
    }
    $("bp_method").value = g.billRec.method || "银行卡转账";
    $("bp_date").value = g.billRec.paidDate || todayStr();
    $("bp_note").value = isMulti ? "" : (g.billRec.note || "");
    $("billPayError").classList.remove("show");
    openOverlay("billPayOverlay");
    setTimeout(function(){ $("bp_paid").focus(); }, 30);
  }

  /* 单月覆写 / 多月按 FIFO 自动分配回单月账本（彻底避免月度与季度/年度双重记账） */
  function saveBillPayment(supKey: Dyn, amount: Dyn, method: Dyn, paidDate: Dyn, note: Dyn, isSettleAll?: Dyn){
    var res = currentBillResult();
    var g = res.groups.find(function(x){ return x.supKey === supKey; });
    if(!g) return Promise.resolve();
    state.meta.monthlyBills = state.meta.monthlyBills || {};
    var pDate = paidDate || todayStr();
    var pMethod = method || "银行卡转账";
    var pNote = String(note || "").trim();
    var auditChange = "", auditCode = res.pInfo.shortLabel;

    if(!isSettleAll && g.months.length === 1 && state.billPeriod === "month"){
      var m0 = g.months[0];
      var paidVal = Math.max(0, Number(amount) || 0);
      state.meta.monthlyBills[m0.billKey] = { paidAmount: paidVal, method: pMethod, paidDate: pDate, note: pNote };
      var remain0 = Math.max(0, m0.total - paidVal);
      auditCode = m0.ym;
      auditChange = "已付 ￥" + fmtMoney(paidVal) + " · 余额 ￥" + fmtMoney(remain0);
    }else{
      var left = isSettleAll ? g.unpaid : Math.max(0, Number(amount) || 0);
      var appliedTotal = 0, touched: Dyn = [];
      g.months.forEach(function(m: Dyn){
        if(left <= 0.005 || m.unpaid <= 0.005) return;
        var add = isSettleAll ? m.unpaid : Math.min(m.unpaid, left);
        var nextPaid = Number((m.paid + add).toFixed(2));
        state.meta.monthlyBills[m.billKey] = {
          paidAmount: nextPaid, method: pMethod, paidDate: pDate,
          note: pNote || (res.pInfo.shortLabel + (isSettleAll ? " 统一结清" : " 核销"))
        };
        left = Number((left - add).toFixed(2));
        appliedTotal += add;
        touched.push(Number(m.ym.slice(5)) + "月");
      });
      var newRemain = Math.max(0, Number((g.unpaid - appliedTotal).toFixed(2)));
      auditChange = "本次核销 ￥" + fmtMoney(appliedTotal) + "（" + (touched.join("、") || "—") + "）· 余额 ￥" + fmtMoney(newRemain);
    }

    return saveMetaStore().then(function(){
      return recordAudit({
        category:"price", type:"结算", code:auditCode, name:g.supplierName,
        change:auditChange, detail:pMethod + (pNote ? (" · " + pNote) : "")
      });
    }).then(function(){
      renderCurrentPage();
      if($("billDetailOverlay").classList.contains("show")){
        if(findBillGroup(supKey)) openBillDetailModal(supKey);
        else closeOverlay("billDetailOverlay");
      }
    });
  }

  function printMonthlyBillPdf(supKey?: Dyn){
    var res = currentBillResult();
    var g = res.groups.find(function(x){ return x.supKey === supKey; });
    if(!g) return;
    var pInfo = res.pInfo;
    var docTitle = pInfo.fileTag + "_" + g.supplierName;
    var stLabel = g.billStatus === "settled" ? "已结清" : (g.billStatus === "partial" ? "部分付款" : "待结算");
    var periodRangeLabel = g.months.length > 1 ? (pInfo.shortLabel + "（" + g.monthLabels.join("、") + "）") : pInfo.shortLabel;
    var rowsHtml = g.orders.map(function(o: Dyn, i: Dyn){
      var amt = calcOrderTotal(o.items || []);
      var qty = (o.items || []).reduce(function(s: Dyn, x: Dyn){ return s + (Number(x.qty)||0); }, 0);
      var summary = (o.items || []).map(function(x: Dyn){ return x.code + " " + x.name + "(" + x.qty + x.unit + ")"; }).join("；");
      var stTxt = o.status === "received" ? "已到货入库" : (o.status === "ordered" ? "已下单" : "草稿");
      return '<tr class="bt-row"><td>'+(i+1)+'</td><td class="tabular">'+esc(o.orderNo || o.id)+'</td><td class="tabular">'+esc(o.orderDate || "—")+'</td><td style="text-align:left;padding:6px 8px">'+esc(summary)+'</td><td class="tabular">'+qty+'</td><td class="tabular">￥'+fmtMoney(amt)+'</td><td>'+esc(stTxt)+'</td></tr>';
    }).join("");
    var upperPlain = toChineseRmb(g.total).replace(/^人民币/, "");
    var upperHtml = '<div class="po-upper-dist">' + Array.from(upperPlain).map(function(ch){ return '<span>'+esc(ch)+'</span>'; }).join("") + '</div>';
    var co = getCompanyProfile();
    var bAccent = "#1E293B", bThBg = "#0071E3", bThTxt = "#FFFFFF";
    var html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>'+esc(docTitle)+'</title><style>' +
      '@page{size:A4 portrait;margin:0}*,*::before,*::after{box-sizing:border-box}' +
      'html,body{margin:0!important;padding:0!important;background:#FFFFFF!important;color:#111111;width:100%;height:auto!important;min-height:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'body{padding:10mm 8mm!important}body>*:not(.po-sheet){display:none!important;visibility:hidden!important}' +
      '.po-sheet{width:100%!important;margin:0!important;padding:0!important;background:#FFFFFF!important;color:#111111;font-family:"Noto Sans SC","Source Han Sans SC",sans-serif;font-size:11px;line-height:1.45}' +
      '.po-hdr{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:0 2px 6px;border-bottom:3px solid '+bAccent+'}' +
      '.po-hdr-logo{flex:1;display:flex;justify-content:flex-start;align-items:center;padding:0 8px}' +
      '.po-hdr-logo img{display:block;height:68px;width:auto;max-width:100%;object-fit:contain}' +
      '.po-hdr-info{font-size:11px;line-height:1.68;color:#111;width:240px;flex:none}' +
      '.po-hdr-info table{width:100%;border-collapse:collapse}' +
      '.po-hdr-info td{padding:1px 2px;vertical-align:top;border:0}' +
      '.po-hdr-info td:first-child{white-space:nowrap;text-align:right;width:54px;padding-right:4px}' +
      '.po-hdr-info .po-email{color:#0071E3;text-decoration:none}' +
      '.po-doc-title{text-align:center;font-size:22px;font-weight:700;letter-spacing:.25em;color:'+bAccent+';padding:8px 0 4px;margin:0}' +
      '.po-meta-grid{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:0 2px 6px;font-size:11px}' +
      '.po-meta-grid table{border-collapse:collapse}' +
      '.po-meta-grid td{padding:2px 3px;border:0;vertical-align:middle}' +
      '.po-meta-grid td.mk{font-weight:700;white-space:nowrap;color:#111;text-align:center;width:74px}' +
      '.po-meta-grid td.mk-r{font-weight:700;white-space:nowrap;color:#111;text-align:right;width:68px}' +
      '.po-meta-grid td.mv{min-width:165px;color:#111;font-family:"Noto Sans SC","Source Han Sans SC",sans-serif}' +
      '.po-meta-grid td.mv-orderno{min-width:165px;color:'+bAccent+';font-size:13.5px;font-weight:700;font-variant-numeric:tabular-nums}' +
      '.po-meta-grid td.mv-date{min-width:165px;color:#111;font-weight:700}' +
      '.tabular{font-variant-numeric:tabular-nums}' +
      'table.bt{width:100%;border-collapse:collapse;font-size:11px;table-layout:fixed}' +
      'table.bt th,table.bt td{border:1px solid #CBD5E1;padding:7px 5px;text-align:center;vertical-align:middle;word-break:break-word}' +
      'table.bt thead th{background:'+bThBg+'!important;color:'+bThTxt+'!important;font-weight:700;padding:8px 4px;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'table.bt tbody tr.bt-row{page-break-inside:avoid;break-inside:avoid}' +
      'table.bt tr.po-total-row td{height:38px;font-weight:700;background:#F8FAFC!important;color:#111;border:1px solid #CBD5E1;padding:5px 4px}' +
      '.po-upper-dist{display:flex;justify-content:space-between;align-items:center;max-width:280px;margin:0 auto;font-weight:700;letter-spacing:.1em;font-size:13.5px}' +
      '.bill-settle-bar{margin-top:8px;padding:6px 10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-family:"Noto Sans SC","Source Han Sans SC",sans-serif;font-size:12px;font-weight:600;color:#111}' +
      '.bill-note{margin-top:4px;padding:0 10px;font-family:"Noto Sans SC","Source Han Sans SC",sans-serif;font-size:11.5px;color:#333}' +
      '.po-sigs{margin-top:38px;padding:0 22px;display:grid;grid-template-columns:1fr 1.1fr 1.2fr;gap:14px;font-family:"Noto Sans SC","Source Han Sans SC",sans-serif;font-size:11.5px;font-weight:600;color:#111;page-break-inside:avoid;break-inside:avoid}' +
      '</style></head><body><div class="po-sheet">' +
      '<div class="po-hdr">' +
        '<div class="po-hdr-logo"><img src="'+esc(resolveAssetUrl(getBrandLogos().print))+'" alt="'+esc(co.name || "EMP")+'"></div>' +
        '<div class="po-hdr-info"><table>' +
          '<tr><td>名　称：</td><td><strong>'+esc(co.name || "EMP")+'</strong></td></tr>' +
          '<tr><td>地　址：</td><td>'+esc(co.address || "（请在设置 → 企业信息中填写）")+'</td></tr>' +
          '<tr><td>联系人：</td><td>'+esc(co.contact || "-")+'</td></tr>' +
          '<tr><td>电　话：</td><td class="tabular">'+esc(co.phone || "-")+'</td></tr>' +
          '<tr><td>E-mail：</td><td><span class="po-email">'+esc(co.email || "-")+'</span></td></tr>' +
        '</table></div>' +
      '</div>' +
      '<div class="po-doc-title">'+pInfo.pdfTitle+'</div>' +
      '<div class="po-meta-grid">' +
        '<table>' +
          '<tr><td class="mk">供应商名称：</td><td class="mv">'+esc(g.supplierName || "")+'（'+esc(creditCycleLabel(g.creditCycle))+'）</td></tr>' +
          '<tr><td class="mk">联系人：</td><td class="mv">'+esc(g.contact || "")+'</td></tr>' +
          '<tr><td class="mk">联系方式：</td><td class="mv tabular">'+esc(g.phone || "")+'</td></tr>' +
        '</table>' +
        '<table>' +
          '<tr><td class="mk-r">对账周期：</td><td class="mv-orderno">'+esc(periodRangeLabel)+'</td></tr>' +
          '<tr><td class="mk-r">订货单数：</td><td class="mv-date">'+g.orders.length+' 单（共 '+g.qtySum.toLocaleString()+' 件）</td></tr>' +
          '<tr><td class="mk-r">对账状态：</td><td class="mv">'+esc(stLabel)+'</td></tr>' +
        '</table>' +
      '</div>' +
      '<table class="bt"><thead><tr><th style="width:6%">序号</th><th style="width:16%">订单号</th><th style="width:12%">订货日期</th><th style="width:36%">商品明细摘要</th><th style="width:8%">件数</th><th style="width:12%">订单金额</th><th style="width:10%">状态</th></tr></thead><tbody>'+rowsHtml+
        '<tr class="po-total-row">' +
          '<td colspan="2" style="text-align:right;font-size:13px;white-space:nowrap">合计金额（大写）：</td>' +
          '<td colspan="3">'+upperHtml+'</td>' +
          '<td class="tabular" style="font-size:13px;white-space:nowrap">￥ '+fmtMoney(g.total)+'</td>' +
          '<td></td>' +
        '</tr>' +
      '</tbody></table>' +
      '<div class="bill-settle-bar">' +
        '<div>本周期应付总额：<span class="tabular">￥ '+fmtMoney(g.total)+'</span></div>' +
        '<div>已结算金额：<span class="tabular" style="color:#15803D">￥ '+fmtMoney(g.paid)+'</span></div>' +
        '<div>待付 / 挂账余额：<span class="tabular" style="color:'+(g.unpaid>0.005?"#DC2626":"#15803D")+'">￥ '+fmtMoney(g.unpaid)+'</span></div>' +
      '</div>' +
      (g.billRec.paidDate || g.billRec.note ? '<div class="bill-note">结算信息：'+esc([g.billRec.method, g.billRec.paidDate ? ("结算日期 " + g.billRec.paidDate) : "", g.billRec.note].filter(Boolean).join("　|　"))+'</div>' : '') +
      '<div class="po-sigs"><div>制单人：'+esc(state.currentUser ? state.currentUser.name : "")+'</div><div>财务核对：</div><div>供应商确认签章：</div></div>' +
      '</div></body></html>';

    var prevTitle = document.title;
    var oldF = document.getElementById("poPrintFrame"); if(oldF && oldF.parentNode) oldF.parentNode.removeChild(oldF);
    var iframe = document.createElement("iframe");
    iframe.id = "poPrintFrame";
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
    document.body.appendChild(iframe);
    var d = iframe.contentWindow.document; d.open(); d.write(html); d.close();
    setTimeout(function(){
      document.title = docTitle;
      iframe.contentWindow.focus(); iframe.contentWindow.print();
      setTimeout(function(){ document.title = prevTitle; if(iframe.parentNode) iframe.parentNode.removeChild(iframe); }, 1000);
    }, 120);
  }

  function exportMonthlyBillCsv(){
    var res = currentBillResult();
    if(!res.groups.length){ toast("当前周期没有可导出的账单记录", "error"); return; }
    var header = ["对账周期","供应商","账期类型","涉及月份","联系人","电话","订货单数","采购总件数","应付总额","已结算金额","待付余额","对账状态","包含订单号","结算备注"].map(escCsv).join(",");
    var lines = [header];
    res.groups.forEach(function(g){
      var st = g.billStatus === "settled" ? "已结清" : (g.billStatus === "partial" ? "部分付款" : "待结算");
      var nos = g.orders.map(function(o: Dyn){ return o.orderNo || o.id; }).join(" / ");
      lines.push([res.pInfo.shortLabel, g.supplierName, creditCycleLabel(g.creditCycle), g.monthLabels.join("、"), g.contact, g.phone, g.orders.length, g.qtySum, formatPrice(g.total), formatPrice(g.paid), formatPrice(g.unpaid), st, nos, g.billRec.note].map(escCsv).join(","));
    });
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], {type:"text/csv;charset=utf-8"});
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = res.pInfo.fileTag + ".csv";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(u); }, 1000);
    toast("已导出 " + res.pInfo.shortLabel + " 对账 CSV");
  }

  /* 一键填充多周期账期演示数据（离线演示模式，幂等不重复） */
  function seedMultiPeriodDemoData(silent?: Dyn){
    if(SERVER_MODE || isReadOnly()) return Promise.resolve(0);
    var demoSups = [
      { id:"sup_yw1", name:"示例华东工艺厂", contact:"王经理", phone:"13800000001", leadDays:5, payment:"账期", creditCycle:"monthly", payBankName:"示例银行城东支行", payAccountName:"示例华东工艺厂", payCardNo:"6228 4803 8801 2345 678", note:"月结核心厂 · 围栏与复古壁炉" },
      { id:"sup_qtr", name:"示例五金配件厂", contact:"赵总", phone:"13800000002", leadDays:6, payment:"账期", creditCycle:"quarterly", payBankName:"示例银行工业支行", payAccountName:"示例五金配件厂", payCardNo:"6217 0012 9000 8877 123", note:"季度结账 · 五金摆件与庭院配件" },
      { id:"sup_half", name:"示例包装辅料厂", contact:"陈主管", phone:"13800000003", leadDays:8, payment:"账期", creditCycle:"semiannual", payBankName:"示例银行高新支行", payAccountName:"示例包装辅料厂", payCardNo:"6225 8857 1002 9981", note:"半年结账 · 娃娃屋窗帘与布艺软装" },
      { id:"sup_yr", name:"示例实木家具厂", contact:"孙厂长", phone:"13800000004", leadDays:10, payment:"账期", creditCycle:"annual", payBankName:"示例银行园区支行", payAccountName:"示例实木家具厂", payCardNo:"6216 6110 0000 5544 321", note:"年度结账 · 高端实木娃娃屋家具" }
    ];
    state.meta.suppliers = state.meta.suppliers || [];
    demoSups.forEach(function(ds){
      var ex = state.meta.suppliers.find(function(x: Dyn){ return x.id === ds.id; });
      if(!ex) state.meta.suppliers.push(ds);
      else{ if(!ex.creditCycle) ex.creditCycle = ds.creditCycle; }
    });

    var yr = String(state.billMonth || todayStr().slice(0, 7)).slice(0, 4) || "2026";
    var mkItem = function(code: Dyn, name: Dyn, sku: Dyn, spec: Dyn, pack: Dyn, qty: Dyn, unit: Dyn, price: Dyn){
      return { code:code, name:name, image:svgThumb(code.indexOf("WALL")>=0?"wall":(code.indexOf("LAMP")>=0?"lamp":"fence")), sku:sku, spec:spec, pack:pack, qty:qty, unit:unit, unitPrice:price, note:"" };
    };
    var demoOrders = [
      /* 1. 月结供应商：10月/11月已结清，12月新增一笔未结 */
      { id:"po_demo_m_10", orderNo:"№. "+yr+"1012001", orderDate:yr+"-10-12", supplierId:"sup_yw1", supplierName:"示例华东工艺厂", supplierContact:"王经理", supplierPhone:"13800000001", payment:"账期", creditCycle:"monthly", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",100,"个",12.60)] },
      { id:"po_demo_m_11", orderNo:"№. "+yr+"1115001", orderDate:yr+"-11-15", supplierId:"sup_yw1", supplierName:"示例华东工艺厂", supplierContact:"王经理", supplierPhone:"13800000001", payment:"账期", creditCycle:"monthly", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","OPP袋+纸卡",400,"卷",3.85)] },
      { id:"po_demo_m_12", orderNo:"№. "+yr+"1220002", orderDate:yr+"-12-20", supplierId:"sup_yw1", supplierName:"示例华东工艺厂", supplierContact:"王经理", supplierPhone:"13800000001", payment:"账期", creditCycle:"monthly", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","OPP袋+纸卡",260,"卷",3.85)] },
      /* 2. 季结供应商：Q3 9月已结清，Q4 10/11/12 三个月全部未结 */
      { id:"po_demo_q_09", orderNo:"№. "+yr+"0918001", orderDate:yr+"-09-18", supplierId:"sup_qtr", supplierName:"示例五金配件厂", supplierContact:"赵总", supplierPhone:"13800000002", payment:"账期", creditCycle:"quarterly", status:"received", maker:"张三", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",150,"个",12.60)] },
      { id:"po_demo_q_10", orderNo:"№. "+yr+"1016001", orderDate:yr+"-10-16", supplierId:"sup_qtr", supplierName:"示例五金配件厂", supplierContact:"赵总", supplierPhone:"13800000002", payment:"账期", creditCycle:"quarterly", status:"received", maker:"张三", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","OPP袋+纸卡",300,"卷",3.85)] },
      { id:"po_demo_q_11", orderNo:"№. "+yr+"1114001", orderDate:yr+"-11-14", supplierId:"sup_qtr", supplierName:"示例五金配件厂", supplierContact:"赵总", supplierPhone:"13800000002", payment:"账期", creditCycle:"quarterly", status:"received", maker:"张三", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",120,"个",12.60)] },
      { id:"po_demo_q_12", orderNo:"№. "+yr+"1219001", orderDate:yr+"-12-19", supplierId:"sup_qtr", supplierName:"示例五金配件厂", supplierContact:"赵总", supplierPhone:"13800000002", payment:"账期", creditCycle:"quarterly", status:"ordered", maker:"张三", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",110,"个",12.60)] },
      /* 3. 半年结供应商：下半年 7/9/11 三个月未结 */
      { id:"po_demo_h_07", orderNo:"№. "+yr+"0711001", orderDate:yr+"-07-11", supplierId:"sup_half", supplierName:"示例包装辅料厂", supplierContact:"陈主管", supplierPhone:"13800000003", payment:"账期", creditCycle:"semiannual", status:"received", maker:"王五", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","散装",200,"卷",3.85)] },
      { id:"po_demo_h_09", orderNo:"№. "+yr+"0922001", orderDate:yr+"-09-22", supplierId:"sup_half", supplierName:"示例包装辅料厂", supplierContact:"陈主管", supplierPhone:"13800000003", payment:"账期", creditCycle:"semiannual", status:"received", maker:"王五", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",80,"个",12.60)] },
      { id:"po_demo_h_11", orderNo:"№. "+yr+"1125001", orderDate:yr+"-11-25", supplierId:"sup_half", supplierName:"示例包装辅料厂", supplierContact:"陈主管", supplierPhone:"13800000003", payment:"账期", creditCycle:"semiannual", status:"received", maker:"王五", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","OPP袋+纸卡",300,"卷",3.85)] },
      /* 4. 年结供应商：2/4月已结清，6/8/10/12 四个月未结 */
      { id:"po_demo_y_02", orderNo:"№. "+yr+"0218001", orderDate:yr+"-02-18", supplierId:"sup_yr", supplierName:"示例实木家具厂", supplierContact:"孙厂长", supplierPhone:"13800000004", payment:"账期", creditCycle:"annual", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",100,"个",12.60)] },
      { id:"po_demo_y_04", orderNo:"№. "+yr+"0410001", orderDate:yr+"-04-10", supplierId:"sup_yr", supplierName:"示例实木家具厂", supplierContact:"孙厂长", supplierPhone:"13800000004", payment:"账期", creditCycle:"annual", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","OPP袋+纸卡",400,"卷",3.85)] },
      { id:"po_demo_y_06", orderNo:"№. "+yr+"0615001", orderDate:yr+"-06-15", supplierId:"sup_yr", supplierName:"示例实木家具厂", supplierContact:"孙厂长", supplierPhone:"13800000004", payment:"账期", creditCycle:"annual", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",150,"个",12.60)] },
      { id:"po_demo_y_08", orderNo:"№. "+yr+"0820001", orderDate:yr+"-08-20", supplierId:"sup_yr", supplierName:"示例实木家具厂", supplierContact:"孙厂长", supplierPhone:"13800000004", payment:"账期", creditCycle:"annual", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",200,"个",12.60)] },
      { id:"po_demo_y_10", orderNo:"№. "+yr+"1021001", orderDate:yr+"-10-21", supplierId:"sup_yr", supplierName:"示例实木家具厂", supplierContact:"孙厂长", supplierPhone:"13800000004", payment:"账期", creditCycle:"annual", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-001","1:12 迷你白色尖桩围栏","OP-SAMPLE-001-SLV-4X5M","银色>4mm-5m","OPP袋+纸卡",500,"卷",3.85)] },
      { id:"po_demo_y_12", orderNo:"№. "+yr+"1218001", orderDate:yr+"-12-18", supplierId:"sup_yr", supplierName:"示例实木家具厂", supplierContact:"孙厂长", supplierPhone:"13800000004", payment:"账期", creditCycle:"annual", status:"received", maker:"管理员", items:[mkItem("OP-SAMPLE-012","1:12 复古木质壁炉架","OP-SAMPLE-012-WD-M","胡桃木>中号","气泡袋",180,"个",12.60)] }
    ];

    var added = 0;
    demoOrders.forEach(function(d){
      if(!state.orders.some(function(x: Dyn){ return x.id === d.id; })){
        state.orders.unshift(Object.assign({ invoice:"不开发票", delivery:"自提", packReq:"按约定包装方式", qualReq:"符合样品及质检标准", shipDate:"按双方约定交期", createdAt:d.orderDate + " 10:00", updatedAt:d.orderDate + " 10:00" }, d));
        added++;
      }
    });
    state.meta.monthlyBills = state.meta.monthlyBills || {};
    var demoSettled: Record<string, Dyn> = {};
    demoSettled[yr + "-10::sup_yw1"] = { paidAmount:1260, method:"银行卡转账", paidDate:yr+"-11-05", note:"10月月结已付" };
    demoSettled[yr + "-11::sup_yw1"] = { paidAmount:1540, method:"银行卡转账", paidDate:yr+"-12-05", note:"11月月结已付" };
    demoSettled[yr + "-09::sup_qtr"] = { paidAmount:1890, method:"银行卡转账", paidDate:yr+"-10-08", note:"Q3 季结已付" };
    demoSettled[yr + "-02::sup_yr"] = { paidAmount:1260, method:"银行卡转账", paidDate:yr+"-03-06", note:"年初预结已付" };
    demoSettled[yr + "-04::sup_yr"] = { paidAmount:1540, method:"银行卡转账", paidDate:yr+"-05-06", note:"4月已结清" };
    Object.keys(demoSettled).forEach(function(k){
      if(!state.meta.monthlyBills[k]) state.meta.monthlyBills[k] = demoSettled[k];
    });
    try{ localStorage.setItem(ORDERS_KEY, JSON.stringify(state.orders)); }catch(e){}
    return saveMetaStore().then(function(){
      state.billSelectedMonths = null;
      renderCurrentPage();
      if(!silent) toast(added > 0 ? ("已填充 " + added + " 笔多周期演示账单（涵盖月结/季结/半年结/年结）") : "多周期演示数据已存在，可切换「按月/按季度/按半年/按年度」体验");
      return added;
    });
  }

  /* =========================================================
     VIEW 5: 图片素材
     ========================================================= */
  function renderMedia(){
    document.querySelectorAll("[data-media-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-media-tab") === state.mediaTab); });
    var rows = state.all.filter(function(r: Dyn){
      var hasM = !!r["产品主图"], hasS = !!r["产品SKU图"];
      if(state.mediaTab === "missing") return !hasM || !hasS;
      if(state.mediaTab === "complete") return hasM && hasS;
      return true;
    });
    renderGalleryInto($("mediaGrid"), rows, true);
  }

  /* =========================================================
     VIEW 6: 数据质量体检
     ========================================================= */
  function renderQuality(){
    var q = calcQualityIssues();
    $("qualityClearFilter").hidden = !state.qualityRule;
    $("qualityRulePills").innerHTML = q.rules.map(function(ru){
      var cnt = q.counts[ru.id] || 0;
      var cCls = cnt === 0 ? "zero" : ru.sev;
      return '<button class="rule-pill'+(state.qualityRule === ru.id ? " active" : "")+'" type="button" data-qrule="'+ru.id+'">' +
        '<span class="cnt '+cCls+'">'+cnt+'</span>'+esc(ru.label)+
      '</button>';
    }).join("");

    var filtered = state.qualityRule ? q.issues.filter(function(i: Dyn){ return i.ruleId === state.qualityRule; }) : q.issues;
    $("qualitySummarySub").textContent = "共发现 " + filtered.length + " 项待完善条目";
    var ro = isReadOnly();
    $("qualityTableBody").innerHTML = filtered.length ? filtered.map(function(it: Dyn){
      var pCls = it.comp >= 80 ? "" : (it.comp >= 50 ? "mid" : "low");
      var sevTxt = it.sev === "high" ? "高" : (it.sev === "mid" ? "中" : "低");
      return '<tr>' +
        '<td class="tabular"><strong>'+esc(it.code)+'</strong></td>' +
        '<td>'+esc(it.name)+'</td>' +
        '<td>'+esc(it.label)+'</td>' +
        '<td><span class="sev-tag '+it.sev+'">'+sevTxt+'</span></td>' +
        '<td><span class="prog-wrap"><span class="prog-track"><span class="prog-fill '+pCls+'" style="width:'+it.comp+'%"></span></span><span class="prog-text">'+it.comp+'%</span></span></td>' +
        '<td style="text-align:right;white-space:nowrap">' +
          (!ro ? (it.action === "stock"
            ? '<button class="op-btn accent" type="button" data-quick-stock="'+esc(it.recordKey || it.code)+'">去补货</button>'
            : '<button class="op-btn accent" type="button" data-act="edit" data-code="'+esc(it.recordKey || it.code)+'">去完善</button>')
            : '<button class="op-btn" type="button" data-open-detail="'+esc(it.recordKey || it.code)+'">查看</button>') +
        '</td></tr>';
    }).join("") : '<tr><td colspan="6" style="text-align:center;padding:34px;color:var(--green);font-weight:600">所有检测项均已达标！</td></tr>';
  }

  /* =========================================================
     VIEW 7: 变更记录
     ========================================================= */
  function renderAudit(){
    document.querySelectorAll("[data-audit-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-audit-tab") === state.auditTab); });
    var q = state.auditQuery.trim().toLowerCase();
    var list = (state.audit || []).filter(function(x: Dyn){
      if(state.auditTab !== "all" && x.category !== state.auditTab) return false;
      if(q && [x.code,x.name,x.change,x.detail,x.operator,x.type].join(" ").toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    function badgeCls(t: Dyn){
      if(t === "入库" || t === "新增" || t === "导入") return "in";
      if(t === "出库" || t === "删除") return "out";
      if(t === "调价" || t === "盘点") return "price";
      return "edit";
    }
    $("auditTableBody").innerHTML = list.length ? list.slice(0, 120).map(function(x: Dyn){
      return '<tr>' +
        '<td class="tabular" style="white-space:nowrap;color:var(--ink-2)">'+esc(x.time)+'</td>' +
        '<td><span class="audit-type '+badgeCls(x.type)+'">'+esc(x.type)+'</span></td>' +
        '<td class="tabular"><strong>'+esc(x.code || "—")+'</strong></td>' +
        '<td>'+esc(x.name || "—")+'</td>' +
        '<td class="tabular">'+esc(x.change || "—")+'</td>' +
        '<td style="color:var(--ink-2)">'+esc(x.detail || "—")+'</td>' +
        '<td style="white-space:nowrap;color:var(--ink-2)">'+esc(x.operator || "—")+'</td>' +
      '</tr>';
    }).join("") : '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--ink-3)">暂无变更记录</td></tr>';
  }

  /* =========================================================
     VIEW 8: 导入与导出 & 已保存视图
     ========================================================= */
  function renderIO(){
    var svs = state.meta.savedViews || [];
    $("savedViewsList").innerHTML = svs.length ? svs.map(function(v: Dyn){
      return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">' +
        '<div><strong style="font-size:13px">'+esc(v.name)+'</strong></div>' +
        '<div style="display:flex;gap:6px"><button class="btn btn-sm" type="button" data-apply-view="'+esc(v.id)+'">应用</button><button class="btn btn-sm btn-danger-soft" type="button" data-del-view="'+esc(v.id)+'">删除</button></div>' +
      '</div>';
    }).join("") : '<div style="font-size:12.5px;color:var(--ink-3)">暂无已保存视图。可在「产品目录 → 高级筛选」中保存常用条件。</div>';
  }

  /* =========================================================
     VIEW 9: 账号与权限
     ========================================================= */
  function accountList(){
    if(SERVER_MODE) return api("/api/accounts").then(function(d){ return d.accounts; });
    return Promise.resolve(loadAccounts());
  }
  function renderAccountsPage(){
    if(!hasPerm("acct:manage")) return;
    var isRoles = state.acctTab === "roles" && hasPerm("role:manage");
    document.querySelectorAll("[data-acct-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-acct-tab") === (isRoles ? "roles" : "accounts")); });
    $("accountsPane").hidden = isRoles;
    $("rolesPane").hidden = !isRoles;
    $("accountAddBtn").hidden = isRoles;
    $("roleAddBtn").hidden = !(isRoles && hasPerm("role:manage"));

    if(isRoles){
      var roles = getRolesList();
      $("roleTableBody").innerHTML = roles.map(function(r){
        var permTxt = r.permissions.indexOf("*") >= 0 ? "全部权限（超级管理员）" : (r.permissions.length + " 项权限");
        var subTxt = r.manageableRoles.indexOf("*") >= 0 ? "全部岗位" : (r.manageableRoles.length ? r.manageableRoles.map(roleLabel).join("、") : "—");
        return '<tr>' +
          '<td><strong>'+esc(r.name)+'</strong></td>' +
          '<td>'+(r.builtin ? '<span class="cat-pill">系统内置</span>' : '<span class="role-pill manager">自定义</span>')+'</td>' +
          '<td style="color:var(--ink-2);max-width:260px">'+esc(r.desc || "—")+'</td>' +
          '<td class="tabular">'+esc(permTxt)+'</td>' +
          '<td style="font-size:12px;color:var(--ink-2)">'+esc(subTxt)+'</td>' +
          '<td style="text-align:right;white-space:nowrap">' +
            (r.id !== "admin" ? '<button class="op-btn" type="button" data-ract="edit" data-rid="'+esc(r.id)+'">配置权限</button>' : '<span style="font-size:12px;color:var(--ink-3)">固定全权</span>') +
            (!r.builtin ? '<button class="op-btn danger" type="button" data-ract="delete" data-rid="'+esc(r.id)+'">删除</button>' : '') +
          '</td></tr>';
      }).join("");
      return;
    }

    var allowed = getManageableRoles();
    accountList().then(function(list){
      var visible = SERVER_MODE ? list : list.filter(function(a: Dyn){ return allowed.indexOf(normalizeRoleId(a.role)) >= 0; });
      $("accountCount").textContent = "可管理 " + visible.length + " 个下级/员工账号（当前岗位可开通：" + (allowed.map(roleLabel).join("、") || "无") + "）";
      $("accountTableBody").innerHTML = visible.length ? visible.map(function(a: Dyn){
        var rObj = getRoleObj(a.role);
        var pSummary = rObj.permissions.indexOf("*") >= 0 ? "全部权限" : rObj.permissions.slice(0,4).map(function(pid: Dyn){ var p = ALL_PERMS.find(function(x){ return x.id===pid; }); return p?p.label:pid; }).join(" · ");
        return '<tr>' +
          '<td><strong>'+esc(a.name)+'</strong></td>' +
          '<td class="tabular">'+esc(a.no || "—")+'</td>' +
          '<td class="tabular">'+esc(a.account)+'</td>' +
          '<td class="tabular" style="color:var(--ink-2)">'+esc(a.phone || "—")+'</td>' +
          '<td><span class="role-pill '+esc(normalizeRoleId(a.role))+'">'+esc(rObj.name)+'</span></td>' +
          '<td style="font-size:12px;color:var(--ink-2)">'+esc(pSummary)+'</td>' +
          '<td style="text-align:right;white-space:nowrap">' +
            '<button class="op-btn" type="button" data-aact="edit" data-acc="'+esc(a.account)+'">编辑</button>' +
            '<button class="op-btn danger" type="button" data-aact="delete" data-acc="'+esc(a.account)+'">删除</button>' +
          '</td></tr>';
      }).join("") : '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--ink-3)">暂无可管理的下级员工账号，点击右上角「＋ 开通员工账号」创建</td></tr>';
    }).catch(function(e){ toast(e.message, "error"); });
  }

  /* =========================================================
     MODALS, IMAGE UPLOAD, FORM, STOCK, BATCH EDIT, DETAIL
     ========================================================= */
  var overlayZ = 120;
  function openOverlay(id?: Dyn){
    var el = $(id);
    el.style.zIndex = String(++overlayZ);
    el.classList.add("show");
    document.body.style.overflow = "hidden";
  }
  function closeOverlay(id?: Dyn){
    if(state.submitting && (id === "formOverlay" || id === "confirmOverlay" || id === "batchEditOverlay")) return;
    var el = $(id);
    el.classList.remove("show");
    el.style.zIndex = "";
    if(!document.querySelector(".overlay.show")){
      overlayZ = 120;
      if(!$("imageLightbox").classList.contains("show")) document.body.style.overflow = "";
    }
  }
  function closeTopOverlay(){
    var list = Array.prototype.slice.call(document.querySelectorAll(".overlay.show"));
    if(!list.length) return;
    list.sort(function(a: Dyn, b: Dyn){ return (parseInt(a.style.zIndex, 10) || 0) - (parseInt(b.style.zIndex, 10) || 0); });
    closeOverlay(list[list.length - 1].id);
  }
  function toggleUserMenu(force?: Dyn){
    var p = $("userPopover"), b = $("userMenuBtn");
    var next = typeof force === "boolean" ? force : !p.classList.contains("open");
    p.classList.toggle("open", next); b.setAttribute("aria-expanded", next ? "true" : "false");
  }
  function closeUserMenu(){ toggleUserMenu(false); }
  function findRecord(key?: Dyn){
    var k = String(key || "");
    return state.all.find(function(r: Dyn){ return recordKeyOf(r) === k; }) || state.all.find(function(r: Dyn){ return r["产品货号"] === k; }) || null;
  }

  /* 图片压缩与上传（点击 / 拖拽 / 粘贴 / 素材页一键补传） */
  var uploadingCount = 0;
  function compressImageFile(file?: Dyn){
    return new Promise(function(resolve, reject){
      if(!file || !/^image\//i.test(file.type || "")) return reject(new Error("请选择图片文件"));
      if(file.size > 15 * 1024 * 1024) return reject(new Error("单张图片请控制在 15 MB 以内"));
      var reader = new FileReader();
      reader.onerror = function(){ reject(new Error("读取图片失败")); };
      reader.onload = function(){
        var rawUrl = String(reader.result || "");
        if(file.type === "image/gif" && file.size <= 3 * 1024 * 1024) return resolve(rawUrl);
        var img = new Image();
        img.onerror = function(){ reject(new Error("无法解析图片")); };
        img.onload = function(){
          var maxDim = SERVER_MODE ? 1200 : 840;
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if(w > maxDim || h > maxDim){ var sc = Math.min(maxDim / w, maxDim / h); w = Math.max(1, Math.round(w*sc)); h = Math.max(1, Math.round(h*sc)); }
          var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
          cv.getContext("2d").drawImage(img, 0, 0, w, h);
          var q = SERVER_MODE ? 0.86 : 0.80;
          var out = cv.toDataURL("image/webp", q);
          if(!/^data:image\/webp/i.test(out)) out = cv.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", q);
          resolve(out);
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }
  function uploadProcessedImage(file?: Dyn){
    return compressImageFile(file).then(function(dataUrl){
      if(SERVER_MODE) return api("/api/upload-image", {method:"POST", body:{dataUrl:dataUrl, fileName:file.name||"img.webp"}}).then(function(r){ return r.url; });
      return dataUrl;
    });
  }
  function fetchAndPersistImageUrl(rawUrl?: Dyn){
    var url = String(rawUrl || "").trim();
    if(!/^https?:\/\//i.test(url)) return Promise.resolve(url);
    if(SERVER_MODE) return api("/api/fetch-image", {method:"POST", body:{url:url}}).then(function(r){ return r.url; });
    return fetch(url).then(function(res){
      if(!res.ok) throw new Error("图片链接下载失败（HTTP " + res.status + "）");
      return res.blob();
    }).then(function(blob){
      return compressImageFile(new File([blob], "remote.jpg", {type: blob.type || "image/jpeg"}));
    }).catch(function(err){
      throw new Error("离线模式下该链接受跨域限制无法抓取，请启动服务端或本地上传图片（" + (err && err.message || "CORS") + "）");
    });
  }
  function updateImgPreview(field?: Dyn){
    var url = String(($("f_" + field) && $("f_" + field).value) || "").trim(), has = !!url;
    $("drop_" + field).classList.toggle("has-img", has);
    $("ph_" + field).hidden = has; $("act_" + field).hidden = !has;
    var img = $("img_" + field); img.hidden = !has;
    if(has) img.src = url; else img.removeAttribute("src");
  }
  function handleFormImageUpload(field: Dyn, file?: Dyn){
    if(!file) return;
    $("load_" + field).hidden = false; uploadingCount++; $("formSubmit").disabled = true;
    uploadProcessedImage(file).then(function(url){
      $("f_" + field).value = url; updateImgPreview(field); saveDraft();
      $("load_" + field).hidden = true; uploadingCount = Math.max(0, uploadingCount - 1); $("formSubmit").disabled = uploadingCount > 0;
      toast(field + "已上传");
    }).catch(function(e){
      $("load_" + field).hidden = true; uploadingCount = Math.max(0, uploadingCount - 1); $("formSubmit").disabled = uploadingCount > 0;
      toast((e && e.message) || "上传失败", "error");
    });
  }

  /* 表单草稿 & 弹窗 */
  function draftKey(){ return DRAFT_KEY_PREFIX + currentAccount(); }
  function readDraft(){ try{ var r = localStorage.getItem(draftKey()); return r ? JSON.parse(r) : null; }catch(e){ return null; } }
  function saveDraft(){
    if(state.formMode !== "add" || !state.currentUser) return;
    var d: Row = {}; SPU_SHARED_FIELDS.forEach(function(f){ var el = $("f_" + f); if(el) d[f] = el.value; });
    d._skuRows = (state.formSkuRows || []).map(function(x: Dyn){ return { sku:x.sku||"", spec:x.spec||"", skuImg:x.skuImg||"", price:x.price||"", stock:x.stock||0, safetyStock:x.safetyStock!=null?x.safetyStock:10 }; });
    var has = SPU_SHARED_FIELDS.some(function(f){ return f !== "成本货币" && String(d[f]||"").trim() !== ""; }) ||
      d._skuRows.some(function(x: Dyn){ return x.sku || x.spec || x.price; });
    try{ if(has) localStorage.setItem(draftKey(), JSON.stringify(d)); else localStorage.removeItem(draftKey()); }catch(e){}
    $("draftBar").hidden = !has;
  }
  function clearDraft(){ try{ localStorage.removeItem(draftKey()); }catch(e){} $("draftBar").hidden = true; }
  function updateNoteCount(){ var el = $("f_备注"); if(el) $("noteCount").textContent = String(el.value||"").length + " 字"; }

  function renderFormTagPicker(){
    $("formTagPicker").innerHTML = (state.meta.tags || []).map(function(t: Dyn){
      var sel = state.formTagIds.indexOf(t.id) >= 0;
      return '<button class="tag-pick-btn'+(sel?" selected":"")+'" type="button" data-pick-tag="'+esc(t.id)+'"><span class="tag-dot" style="background:'+esc(t.color)+'"></span>'+esc(t.name)+'</button>';
    }).join("") || '<span style="font-size:12px;color:var(--ink-3)">暂无可用标签</span>';
  }
  function setFieldError(field: Dyn, msg?: Dyn){
    var err = document.querySelector('.f-err[data-error="'+field+'"]');
    var el = $("drop_" + field) || $("f_" + field);
    if(err){ err.textContent = msg || ""; err.classList.toggle("show", !!msg); }
    if(el){ el.classList.toggle("is-invalid", !!msg); }
  }

  var SPU_SHARED_FIELDS = ["产品货号","产品中文名称","产品主图","成本货币","成本单位","负责人","小包装","装箱规格","备注"];

  function suggestNextSkuCode(rows?: Dyn){
    var used = new Set(rows.map(function(x: Dyn){ return String(x.sku || "").trim().toUpperCase(); }));
    var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for(var i = 0; i < letters.length; i++){
      var c = "0" + letters[i];
      if(!used.has(c)) return c;
    }
    return "SKU" + (rows.length + 1);
  }

  function renderSkuEditorRows(){
    var rows = state.formSkuRows || [];
    $("skuRowsBody").innerHTML = rows.map(function(row: Dyn, idx: Dyn){
      var imgUrl = safeImgUrl(row.skuImg);
      return '<tr data-sku-idx="'+idx+'">' +
        '<td><div style="position:relative;display:inline-block">' +
          '<div class="sku-mini-thumb'+(imgUrl?" has-img":"")+'" data-sku-img-pick="'+idx+'" title="点击上传或更换 SKU 图">' +
            (imgUrl ? '<img src="'+esc(imgUrl)+'" alt="SKU图">' : '上传<br>SKU图') +
          '</div>' +
          (imgUrl ? '<button class="sku-mini-clr" type="button" data-sku-img-clr="'+idx+'" aria-label="清除 SKU 图">×</button>' : '') +
        '</div></td>' +
        '<td><input type="text" data-sku-f="sku" data-idx="'+idx+'" value="'+esc(row.sku || "")+'" placeholder="'+(rows.length>1?"必填，如 0A":"选填，如 0A")+'" spellcheck="false"></td>' +
        '<td><input type="text" data-sku-f="spec" data-idx="'+idx+'" value="'+esc(row.spec || "")+'" placeholder="如 本色-朝里…"></td>' +
        '<td><input type="text" inputmode="decimal" data-sku-f="price" data-idx="'+idx+'" value="'+esc(row.price === "" || row.price == null ? "" : String(row.price))+'" placeholder="留空待核价" spellcheck="false"></td>' +
        '<td><input type="number" min="0" step="1" data-sku-f="stock" data-idx="'+idx+'" value="'+esc(row.stock)+'"></td>' +
        '<td><input type="number" min="0" step="1" data-sku-f="safetyStock" data-idx="'+idx+'" value="'+esc(row.safetyStock)+'"></td>' +
        '<td>'+(rows.length > 1 ? '<button class="op-btn danger" type="button" data-sku-rm="'+idx+'" aria-label="移除该 SKU">×</button>' : '')+'</td>' +
      '</tr>';
    }).join("");
  }

  function openForm(mode: Dyn, keyOrCode?: Dyn){
    if(!requireAuth() || isReadOnly()){ toast("只读账号无权编辑", "error"); return; }
    state.formMode = mode; state.formCode = keyOrCode || null;
    var rec = (mode === "edit" || mode === "dup") ? findRecord(keyOrCode) : null;
    if((mode === "edit" || mode === "dup") && !rec) return;

    var spuCode = rec ? rec["产品货号"] : "";
    var spuRecords = spuCode ? state.all.filter(function(r: Dyn){ return r["产品货号"] === spuCode; }) : [];
    state.formSpuOrigKeys = mode === "edit" ? spuRecords.map(recordKeyOf) : [];

    $("formTitle").textContent = mode === "edit" ? ("编辑产品" + (spuRecords.length > 1 ? ("（" + spuRecords.length + " 个 SKU）") : "")) : (mode === "dup" ? "复制新建产品" : "新增产品");
    $("formSub").textContent = mode === "edit" ? ("货号「" + spuCode + "」· 可同时增删改多个 SKU 规格与成本") : "支持单款产品与同货号多 SKU 一次录入，带 * 为必填项";
    $("formSubmit").textContent = mode === "edit" ? "保存全部修改" : "保存并新增";
    $("formSubmit").disabled = false; $("formAlert").classList.remove("show");
    $("dupBar").hidden = mode !== "dup";
    if(mode === "dup") $("dupBarText").textContent = "基于「" + rec["产品中文名称"] + "（" + spuCode + "）」复制新建，请填写新货号";

    var draft = mode === "add" ? readDraft() : null;
    SPU_SHARED_FIELDS.forEach(function(f){
      var el = $("f_" + f); if(!el) return;
      var v = "";
      if(mode === "edit") v = rec[f] == null ? "" : String(rec[f]);
      else if(mode === "dup") v = f === "产品货号" ? "" : String(rec[f] || "");
      else v = (draft && draft[f] !== undefined) ? String(draft[f]) : (f === "成本货币" ? "RMB" : "");
      el.value = v; el.readOnly = (mode === "edit" && f === "产品货号");
      setFieldError(f, "");
    });

    $("f_ext_category").innerHTML = '<option value="">未分配分类</option>' +
      (state.meta.categories || []).map(function(c: Dyn){ return '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>'; }).join("");
    $("f_ext_supplier").innerHTML = '<option value="">未绑定供应商</option>' +
      (state.meta.suppliers || []).map(function(s: Dyn){ return '<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>'; }).join("");
    $("f_ext_shelf").innerHTML = '<option value="">未分配货架</option>' +
      (state.meta.shelves || []).map(function(sh: Dyn){ return '<option value="'+esc(sh.id)+'">'+esc(String(sh.code || sh.name || "未命名"))+(sh.name && sh.name !== sh.code ? (' · '+esc(sh.name)) : '')+'</option>'; }).join("");
    var ext0 = rec ? getExt(rec) : { categoryId:"", supplierId:"", shelfId:"", tagIds:[], stock:0, safetyStock:10 };
    $("f_ext_category").value = ext0.categoryId;
    $("f_ext_supplier").value = ext0.supplierId;
    $("f_ext_shelf").value = ext0.shelfId;
    state.formTagIds = ext0.tagIds.slice();
    renderFormTagPicker();

    if(mode === "edit" || mode === "dup"){
      state.formSkuRows = spuRecords.map(function(r: Dyn){
        var e2 = getExt(r);
        return {
          origKey: mode === "edit" ? recordKeyOf(r) : "",
          sku: r["SKU号"] || "",
          spec: r["产品规格"] || "",
          skuImg: r["产品SKU图"] || "",
          price: isFinite(r["产品成本价"]) ? String(r["产品成本价"]) : "",
          stock: mode === "dup" ? 0 : e2.stock,
          safetyStock: e2.safetyStock
        };
      });
    }else{
      state.formSkuRows = (draft && Array.isArray(draft._skuRows) && draft._skuRows.length)
        ? draft._skuRows.map(function(x: Dyn){ return Object.assign({ origKey:"" }, x); })
        : [{ origKey:"", sku:"", spec:"", skuImg:"", price:"", stock:0, safetyStock:10 }];
    }
    renderSkuEditorRows();

    $("draftBar").hidden = !(mode === "add" && draft && SPU_SHARED_FIELDS.some(function(f){ return f !== "成本货币" && String(draft[f]||"").trim(); }));
    updateNoteCount(); updateImgPreview("产品主图");
    openOverlay("formOverlay");
    setTimeout(function(){ var t = mode === "edit" ? $("f_产品中文名称") : $("f_产品货号"); if(t) t.focus(); }, 40);
  }

  function submitForm(e?: Dyn){
    e.preventDefault();
    if(isReadOnly() || uploadingCount > 0) return;
    var shared: Record<string, Dyn> = {}, errors: Record<string, Dyn> = {};
    SPU_SHARED_FIELDS.forEach(function(f){ shared[f] = String(($("f_" + f) && $("f_" + f).value) || "").trim(); });
    ["产品货号","产品中文名称","成本货币","成本单位"].forEach(function(f){ if(!shared[f]) errors[f] = "请填写" + f; });

    var code = shared["产品货号"], mode = state.formMode;
    if(mode !== "edit" && code){
      var codeLc = code.toLowerCase();
      if(state.all.some(function(r: Dyn){ return String(r["产品货号"]||"").trim().toLowerCase() === codeLc; })){
        errors["产品货号"] = "该产品货号已存在，请直接点「编辑」添加 SKU";
      }
    }
    SPU_SHARED_FIELDS.forEach(function(f){ setFieldError(f, errors[f] || ""); });
    var firstErr = Object.keys(errors)[0];
    if(firstErr){ if($("f_" + firstErr)) $("f_" + firstErr).focus(); toast("请完善标红必填项", "error"); return; }

    var rows = state.formSkuRows || [];
    if(!rows.length){ toast("请至少保留一条 SKU 规格", "error"); return; }
    var skuErr = "", seenSkus = new Set();
    for(var i = 0; i < rows.length; i++){
      var rw = rows[i];
      var sSku = String(rw.sku || "").trim(), sSpec = String(rw.spec || "").trim(), sPrice = String(rw.price == null ? "" : rw.price).trim();
      if(rows.length > 1 && !sSku){ skuErr = "多 SKU 产品第 " + (i + 1) + " 行必须填写 SKU 号（如 0A、0B）"; break; }
      var skuLc = sSku.toLowerCase();
      if(seenSkus.has(skuLc)){ skuErr = "SKU 号「" + (sSku || "空") + "」重复，请使用不同 SKU 号区分"; break; }
      seenSkus.add(skuLc);
      if(!sSpec){ skuErr = "第 " + (i + 1) + " 行请填写产品规格"; break; }
      if(sPrice !== "" && (!/^\d+(\.\d+)?$/.test(sPrice) || Number(sPrice) < 0)){ skuErr = "第 " + (i + 1) + " 行成本价须为非负数字或留空"; break; }
    }
    if(skuErr){
      $("formAlert").textContent = skuErr; $("formAlert").classList.add("show");
      toast(skuErr, "error"); return;
    }
    $("formAlert").classList.remove("show");

    var catId = $("f_ext_category").value, supId = $("f_ext_supplier").value, shelfId = $("f_ext_shelf").value, tagIds = state.formTagIds.slice();
    var built = rows.map(function(rw: Dyn){
      var sPrice = String(rw.price == null ? "" : rw.price).trim();
      var rec = Object.assign({}, shared, {
        "SKU号": String(rw.sku || "").trim(),
        "产品规格": String(rw.spec || "").trim(),
        "产品SKU图": safeImgUrl(rw.skuImg),
        "产品成本价": sPrice === "" ? "" : Number(sPrice),
        "录入账号": currentAccount(),
        "更新时间": nowStamp()
      });
      var rk = recordKeyOf(rec);
      return {
        origKey: rw.origKey || "",
        rk: rk,
        rec: rec,
        ext: {
          categoryId: catId, supplierId: supId, shelfId: shelfId, tagIds: tagIds,
          stock: Math.max(0, Math.round(Number(rw.stock) || 0)),
          safetyStock: Math.max(0, Math.round(Number(rw.safetyStock) || 0))
        }
      };
    });

    state.submitting = true; $("formSubmit").disabled = true; $("formSubmit").textContent = "保存中…";
    var adapter = getAdapter();
    var keptOrigKeys = new Set(built.map(function(b: Dyn){ return b.origKey; }).filter(Boolean));
    var removedOrigKeys = (state.formSpuOrigKeys || []).filter(function(k: Dyn){ return !keptOrigKeys.has(k); });

    var chain: Promise<unknown> = Promise.resolve();
    removedOrigKeys.forEach(function(k: Dyn){
      chain = chain.then(function(){ return adapter.remove(k); });
    });
    built.forEach(function(b: Dyn){
      chain = chain.then(function(){
        return b.origKey ? adapter.update(b.origKey, b.rec) : adapter.create(b.rec);
      });
    });

    chain.then(function(){
      built.forEach(function(b: Dyn){
        if(b.origKey && b.origKey !== b.rk) delete state.meta.productExt[b.origKey];
        state.meta.productExt[b.rk] = b.ext;
      });
      removedOrigKeys.forEach(function(k: Dyn){ delete state.meta.productExt[k]; });
      return saveMetaStore();
    }).then(function(){
      return recordAudit({
        category: "product",
        type: mode === "edit" ? "编辑" : "新增",
        code: code, name: shared["产品中文名称"],
        change: mode === "edit" ? ("更新产品档案（" + built.length + " 个 SKU）") : ("新建产品档案（" + built.length + " 个 SKU）"),
        detail: built.map(function(b: Dyn){ return (b.rec["SKU号"] || "单款") + ":" + (b.rec["产品成本价"] !== "" ? b.rec["产品成本价"] : "待核价"); }).join(" / ")
      });
    }).then(function(){
      state.submitting = false; $("formSubmit").disabled = false;
      if(mode === "add") clearDraft();
      if(built.length > 1) state.expandedSpus.add(code);
      closeOverlay("formOverlay");
      return loadAllData().then(function(){ toast((mode === "edit" ? "已保存 " : "已新增 ") + code + (built.length > 1 ? ("（共 " + built.length + " 个 SKU）") : "")); });
    }).catch(function(err){
      state.submitting = false; $("formSubmit").disabled = false;
      $("formSubmit").textContent = mode === "edit" ? "保存全部修改" : "保存并新增";
      $("formAlert").textContent = (err && err.message) || "保存失败"; $("formAlert").classList.add("show");
    });
  }

  /* 详情弹窗 */
  function openDetail(code?: Dyn){
    var r = findRecord(code); if(!r) return;
    state.detailCode = code;
    var ext = getExt(code), st = getStockStatus(ext), cat = getCatById(ext.categoryId), sup = getSupById(ext.supplierId);
    $("detailDelete").hidden = !hasPerm("prod:delete");
    $("detailStock").hidden = !(hasPerm("inv:in") || hasPerm("inv:out") || hasPerm("inv:adjust"));
    $("detailDup").hidden = !hasPerm("prod:create");
    $("detailEdit").hidden = !hasPerm("prod:edit");
    if($("detailBarcodeBtn")) $("detailBarcodeBtn").hidden = !hasPerm("barcode:print");

    var mT = r["产品主图"] ? '<button class="detail-img-btn" type="button" data-lb-code="'+esc(code)+'" data-lb-start="0"><img width="112" height="112" src="'+esc(r["产品主图"])+'" alt="主图" referrerpolicy="no-referrer"></button>' : '<div class="detail-img-empty">暂无主图</div>';
    var sT = r["产品SKU图"] ? '<button class="detail-img-btn" type="button" data-lb-code="'+esc(code)+'" data-lb-start="1"><img width="112" height="112" src="'+esc(r["产品SKU图"])+'" alt="SKU图" referrerpolicy="no-referrer"></button>' : '<div class="detail-img-empty">暂无 SKU 图</div>';
    var tagHtml = ext.tagIds.map(function(tid: Dyn){ var t = getTagById(tid); return t ? '<span class="tag-pill"><span class="tag-dot" style="background:'+esc(t.color)+'"></span>'+esc(t.name)+'</span>' : ''; }).join("") || "—";

    var fields = [
      ["产品分类", cat ? cat.name : "未分配分类"],
      ["默认供应商", sup ? (sup.name + (sup.contact ? " · " + sup.contact : "")) : "未绑定供应商"],
      ["库存 / 安全库存", '<span class="stock-pill '+st.cls+'">'+ext.stock+' / '+ext.safetyStock+'（'+st.label+'）</span>', false, true],
      ["产品规格", r["产品规格"]],
      ["产品标签", tagHtml, false, true],
      ["负责人", r["负责人"] || "—"],
      ["货架 / 库位", shelfInfoOf(r).title || "未分配"],
      ["资料完整度", calcCompleteness(r) + "%"],
      ["小包装", r["小包装"] || "—"],
      ["装箱规格", r["装箱规格"] || "—"],
      ["备注", r["备注"] || "—", true]
    ];
    $("detailBody").innerHTML =
      '<div class="detail-top">' +
        '<div class="detail-thumbs"><div class="detail-thumb-card">'+mT+'<span class="cap">产品主图</span></div><div class="detail-thumb-card">'+sT+'<span class="cap">SKU 图</span></div></div>' +
        '<div class="detail-summary"><h3>'+esc(r["产品中文名称"])+'</h3>' +
          '<div class="detail-copy-row">' +
            '<span class="detail-code-badge">货号 '+esc(r["产品货号"])+'<button class="copy-mini" type="button" data-copy="'+esc(r["产品货号"])+'">'+COPY_SVG+'</button></span>' +
            (r["SKU号"] ? '<span class="detail-code-badge">SKU '+esc(r["SKU号"])+'<button class="copy-mini" type="button" data-copy="'+esc(r["SKU号"])+'">'+COPY_SVG+'</button></span>' : '') +
          '</div>' +
          '<div class="detail-price">'+esc(r["成本货币"]||"")+' '+esc(formatPrice(r["产品成本价"]))+'<small>/ '+esc(r["成本单位"]||"—")+'</small></div>' +
        '</div>' +
      '</div>' +
      '<div class="bc-card">' +
        '<div><strong style="font-size:13px;color:var(--ink)">通用条码 (Code 128)</strong><div style="font-size:11.5px;color:var(--ink-3);margin-top:2px">支持市面上所有 1D/2D 扫描枪与手机扫码识别</div></div>' +
        '<div class="bc-svg-box">' + renderBarcodeSvg(barcodeValueOf(r), 40, true) + '</div>' +
      '</div>' +
      '<div class="detail-grid">'+fields.map(function(f){
        return '<div class="detail-cell'+(f[2]?" full":"")+'"><span class="dk">'+esc(f[0])+'</span><span class="dv'+(f[2]?" pre":"")+'">'+(f[3]?f[1]:esc(f[1]))+'</span></div>';
      }).join("")+'</div>' +
      '<div class="detail-sys"><span>录入账号：<strong>'+esc(r["录入账号"]||"—")+'</strong></span><span class="tabular">更新时间：<strong>'+esc(formatTime(r["更新时间"]))+'</strong></span></div>';
    openOverlay("detailOverlay");
  }

  /* 库存维护弹窗 */
  function openStockModal(code: Dyn, presetAct: Dyn, suggestQty?: Dyn){
    var canIn = hasPerm("inv:in"), canOut = hasPerm("inv:out"), canAdj = hasPerm("inv:adjust");
    if(!canIn && !canOut && !canAdj){ toast("当前账号无权维护库存", "error"); return; }
    var r = findRecord(code); if(!r) return;
    var ext = getExt(code);
    var act = presetAct || (canIn ? "in" : (canOut ? "out" : "set"));
    if((act === "in" && !canIn) || (act === "out" && !canOut) || (act === "set" && !canAdj)){
      act = canIn ? "in" : (canOut ? "out" : "set");
    }
    state.stockCode = code; state.stockAction = act;
    $("stockTitle").textContent = "库存维护 · " + r["产品中文名称"];
    $("stockSub").textContent = "货号 " + code + " · 当前库存 " + ext.stock + " 件";
    $("stockSafety").value = ext.safetyStock;
    $("stockQty").value = (act === "in" && suggestQty > 0) ? suggestQty : (act === "set" ? ext.stock : "");
    $("stockReason").value = "";
    $("stockError").classList.remove("show");
    syncStockTabs();
    openOverlay("stockOverlay");
    setTimeout(function(){ $("stockQty").focus(); }, 40);
  }
  function syncStockTabs(){
    document.querySelectorAll("[data-stock-act]").forEach(function(b){
      var act = b.getAttribute("data-stock-act");
      var allowed = (act === "in" && hasPerm("inv:in")) || (act === "out" && hasPerm("inv:out")) || (act === "set" && hasPerm("inv:adjust"));
      b.hidden = !allowed;
      b.classList.toggle("active", act === state.stockAction);
    });
    $("stockQtyLabel").innerHTML = (state.stockAction === "in" ? "入库数量" : (state.stockAction === "out" ? "出库数量" : "盘点后实际库存")) + '<span class="req">*</span>';
  }
  function submitStockForm(e?: Dyn){
    e.preventDefault();
    var code = state.stockCode, r = findRecord(code); if(!r) return;
    var qty = Number($("stockQty").value), safety = Number($("stockSafety").value);
    var reason = $("stockReason").value.trim();
    if($("stockQty").value === "" || !isFinite(qty) || qty < 0){
      $("stockError").textContent = "请输入有效的非负数量"; $("stockError").classList.add("show"); return;
    }
    var task;
    if(SERVER_MODE){
      task = api("/api/inventory/adjust", {method:"POST", body:{code:code, name:r["产品中文名称"], action:state.stockAction, qty:qty, safetyStock:isFinite(safety)?safety:undefined, reason:reason}})
        .then(function(d){ if(d.meta) state.meta = d.meta; if(d.log) state.audit.unshift(d.log); });
    }else{
      var ext = getExt(code), oldS = ext.stock;
      var nextS = state.stockAction === "in" ? oldS + qty : (state.stockAction === "out" ? Math.max(0, oldS - qty) : qty);
      ext.stock = Math.round(nextS);
      if($("stockSafety").value !== "" && isFinite(safety) && safety >= 0) ext.safetyStock = Math.round(safety);
      state.meta.productExt[code] = ext;
      var diff = ext.stock - oldS;
      var lbl = state.stockAction === "in" ? "入库" : (state.stockAction === "out" ? "出库" : "盘点");
      task = saveMetaStore().then(function(){
        return recordAudit({ category:"inventory", type:lbl, code:code, name:r["产品中文名称"], change:(diff>=0?"+":"")+diff+" → 结余 "+ext.stock, detail:reason||("快捷"+lbl) });
      });
    }
    task.then(function(){
      closeOverlay("stockOverlay"); renderCurrentPage(); toast("库存已更新");
    }).catch(function(err){ $("stockError").textContent = err.message; $("stockError").classList.add("show"); });
  }

  /* 批量改分类 / 改负责人 / 批量调价 */
  function openBatchEdit(mode?: Dyn){
    if(isReadOnly() || !state.selected.size) return;
    state.batchEditMode = mode;
    var n = state.selected.size;
    $("batchEditSub").textContent = "将作用于已选中的 " + n + " 款产品";
    if(mode === "cat"){
      $("batchEditTitle").textContent = "批量修改分类";
      $("batchEditBody").innerHTML = '<div class="f-item"><label for="beCat">选择目标分类</label><select id="beCat"><option value="">取消分类（未分配）</option>' +
        (state.meta.categories||[]).map(function(c: Dyn){ return '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>'; }).join("") + '</select></div>';
    }else if(mode === "shelf"){
      $("batchEditTitle").textContent = "批量设置货架库位";
      $("batchEditBody").innerHTML = '<div class="f-item"><label for="beShelf">目标货架</label><select id="beShelf"><option value="">取消货架（未分配）</option>' +
        (state.meta.shelves||[]).map(function(sh: Dyn){ return '<option value="'+esc(sh.id)+'">'+esc(String(sh.code || sh.name || "未命名"))+(sh.zone ? (' · '+esc(sh.zone)) : '')+'</option>'; }).join("") + '</select></div>';
    }else if(mode === "owner"){
      $("batchEditTitle").textContent = "批量修改负责人";
      $("batchEditBody").innerHTML = '<div class="f-item"><label for="beOwner">目标负责人</label><input id="beOwner" type="text" list="ownerSuggestions" placeholder="输入负责人姓名（留空可清除）…"></div>';
    }else if(mode === "price"){
      $("batchEditTitle").textContent = "批量调整成本价";
      $("batchEditBody").innerHTML =
        '<div class="form-grid" style="grid-template-columns:1fr">' +
          '<div class="f-item"><label for="bePriceType">调价方式</label><select id="bePriceType"><option value="pct">按百分比调整（如 +10 或 -5）</option><option value="fixed">按固定金额增减（如 +1.5 或 -2）</option></select></div>' +
          '<div class="f-item"><label for="bePriceVal">调整幅度<span class="req">*</span></label><input id="bePriceVal" type="number" step="any" placeholder="输入正数涨价、负数降价…"></div>' +
          '<div class="f-item"><label for="bePriceReason">调价原因</label><input id="bePriceReason" type="text" placeholder="如 原材料波动 / 工厂新报价…"></div>' +
          '<div id="bePricePreview" style="font-size:12px;color:var(--ink-2);padding:8px 10px;border-radius:8px;background:var(--surface-subtle);border:1px solid var(--border)">输入幅度后实时预览调价结果</div>' +
        '</div>';
      var updatePrev = function(){
        var type = $("bePriceType").value, val = Number($("bePriceVal").value);
        if(!isFinite(val) || $("bePriceVal").value === ""){ $("bePricePreview").textContent = "输入幅度后实时预览调价结果"; return; }
        var sample = Array.from(state.selected).slice(0, 3).map(function(c){
          var r = findRecord(c); if(!r) return "";
          var np = type === "pct" ? r["产品成本价"] * (1 + val / 100) : r["产品成本价"] + val;
          return esc(c) + "：" + formatPrice(r["产品成本价"]) + " → <strong>" + formatPrice(Math.max(0.01, np)) + "</strong>";
        }).filter(Boolean).join("<br>");
        $("bePricePreview").innerHTML = sample + (state.selected.size > 3 ? "<br>等共 " + state.selected.size + " 款…" : "");
      };
      $("bePriceType").addEventListener("change", updatePrev);
      $("bePriceVal").addEventListener("input", updatePrev);
    }
    openOverlay("batchEditOverlay");
  }

  function submitBatchEdit(e?: Dyn){
    e.preventDefault();
    var codes = Array.from(state.selected), mode = state.batchEditMode;
    if(!codes.length) return;
    if(mode === "cat"){
      var cid = $("beCat").value, cat = getCatById(cid);
      codes.forEach(function(c: string){ var ext = getExt(c); ext.categoryId = cid; state.meta.productExt[c] = ext; });
      saveMetaStore().then(function(){
        return recordAudit({ category:"product", type:"编辑", code:"批量(" + codes.length + ")", name:codes.slice(0,2).join("、"), change:"分类 → " + (cat?cat.name:"未分配"), detail:"批量修改分类" });
      }).then(function(){
        state.selected.clear(); closeOverlay("batchEditOverlay"); renderCurrentPage(); toast("已批量更新 " + codes.length + " 款产品分类");
      });
      return;
    }
    if(mode === "shelf"){
      var shid = $("beShelf").value, shObj = getShelfById(shid);
      codes.forEach(function(c: string){ var ext = getExt(c); ext.shelfId = shid; state.meta.productExt[c] = ext; });
      saveMetaStore().then(function(){
        return recordAudit({ category:"product", type:"编辑", code:"批量(" + codes.length + ")", name:codes.slice(0,2).join("、"), change:"货架 → " + (shObj ? (shObj.code || shObj.name) : "未分配"), detail:"批量设置货架库位" });
      }).then(function(){
        state.selected.clear(); closeOverlay("batchEditOverlay"); renderCurrentPage(); toast("已批量设置 " + codes.length + " 款产品货架");
      });
      return;
    }
    var updates: Dyn = [], changeSummary = "", catType = "product", auditType = "编辑", detail = "";
    if(mode === "owner"){
      var owner = $("beOwner").value.trim();
      updates = codes.map(function(c){ return { code:c, patch:{ "负责人": owner } }; });
      changeSummary = "负责人 → " + (owner || "空"); detail = "批量修改负责人";
    }else if(mode === "price"){
      var pType = $("bePriceType").value, val = Number($("bePriceVal").value);
      if(!isFinite(val) || $("bePriceVal").value === ""){ toast("请输入有效的调价幅度", "error"); return; }
      updates = codes.map(function(c){
        var r = findRecord(c);
        var nextP = pType === "pct" ? r["产品成本价"] * (1 + val / 100) : r["产品成本价"] + val;
        return { code:c, patch:{ "产品成本价": Math.max(0.01, Number(nextP.toFixed(2))) } };
      });
      catType = "price"; auditType = "调价";
      changeSummary = (pType === "pct" ? (val >= 0 ? "+" : "") + val + "%" : (val >= 0 ? "+" : "") + val);
      detail = $("bePriceReason").value.trim() || "批量成本调价";
    }
    state.submitting = true; $("batchEditSubmit").disabled = true; $("batchEditSubmit").textContent = "更新中…";
    getAdapter().batchUpdate(updates).then(function(){
      return recordAudit({ category:catType, type:auditType, code:"批量(" + codes.length + ")", name:codes.slice(0,2).join("、"), change:changeSummary, detail:detail });
    }).then(function(){
      state.submitting = false; $("batchEditSubmit").disabled = false; $("batchEditSubmit").textContent = "应用修改";
      state.selected.clear(); closeOverlay("batchEditOverlay");
      return loadAllData().then(function(){ toast("已批量更新 " + codes.length + " 款产品"); });
    }).catch(function(err: Dyn){
      state.submitting = false; $("batchEditSubmit").disabled = false; $("batchEditSubmit").textContent = "应用修改";
      toast(err.message, "error");
    });
  }

  /* 分类 / 标签编辑弹窗 */
  function openTaxModal(mode: Dyn, id?: Dyn){
    if(isReadOnly()) return;
    state.taxEditMode = mode; state.taxEditId = id || null;
    var isCat = mode === "cat", isShelf = mode === "shelf";
    var item = id ? (isCat ? getCatById(id) : (isShelf ? getShelfById(id) : getTagById(id))) : null;
    $("taxTitle").textContent = (item ? "编辑" : "新增") + (isShelf ? "货架库位" : (isCat ? "分类" : "标签"));
    $("taxNameLabel").innerHTML = isShelf ? '货架名称<span class="req">*</span>' : '名称<span class="req">*</span>';
    $("taxName").value = item ? (item.name || item.code || "") : "";
    $("taxDesc").value = (item && item.desc) ? item.desc : "";
    $("taxDescField").hidden = !isCat;
    $("taxColorField").hidden = isCat || isShelf;
    $("taxShelfFields").hidden = !isShelf;
    $("taxShelfCode").value = (item && item.code) ? item.code : "";
    $("taxShelfZone").value = (item && item.zone) ? item.zone : "";
    $("taxShelfLevel").value = (item && item.levels) ? String(item.levels) : "";
    $("taxShelfNote").value = (item && item.note) ? item.note : "";
    state.taxEditColor = (item && item.color) ? item.color : TAG_COLORS[0];
    $("taxColorSwatches").innerHTML = TAG_COLORS.map(function(c){
      return '<button class="swatch-btn'+(c===state.taxEditColor?" active":"")+'" type="button" style="background:'+c+'" data-swatch="'+c+'" aria-label="颜色 '+c+'"></button>';
    }).join("");
    $("taxError").classList.remove("show");
    openOverlay("taxOverlay");
    setTimeout(function(){ $("taxName").focus(); }, 30);
  }
  function submitTaxForm(e?: Dyn){
    e.preventDefault();
    var name = $("taxName").value.trim();
    if(!name){ $("taxError").textContent = "请填写名称"; $("taxError").classList.add("show"); return; }
    if(state.taxEditMode === "shelf"){
      var code = $("taxShelfCode").value.trim();
      if(!code){ $("taxError").textContent = "请填写货架编码"; $("taxError").classList.add("show"); return; }
      var shelves = state.meta.shelves || (state.meta.shelves = []);
      if(shelves.some(function(x: Dyn){ return x.id !== state.taxEditId && String(x.code || "").toLowerCase() === code.toLowerCase(); })){
        $("taxError").textContent = "货架编码「" + code + "」已存在"; $("taxError").classList.add("show"); return;
      }
      var lv = Math.max(0, Math.min(99, Math.round(Number($("taxShelfLevel").value) || 0)));
      var shObj = { id: state.taxEditId || ("shelf_" + Date.now()), code: code, name: name,
        zone: $("taxShelfZone").value.trim(), levels: lv, note: $("taxShelfNote").value.trim() };
      if(state.taxEditId){
        var si = shelves.findIndex(function(x: Dyn){ return x.id === state.taxEditId; });
        if(si >= 0) shelves[si] = shObj;
      }else shelves.push(shObj);
      saveMetaStore().then(function(){
        closeOverlay("taxOverlay"); rebuildFilterOptions(); renderCurrentPage(); toast("已保存货架库位");
      }).catch(function(err){ $("taxError").textContent = err.message; $("taxError").classList.add("show"); });
      return;
    }
    var isCat = state.taxEditMode === "cat";
    var list = isCat ? state.meta.categories : state.meta.tags;
    if(state.taxEditId){
      var idx = list.findIndex(function(x: Dyn){ return x.id === state.taxEditId; });
      if(idx >= 0) list[idx] = isCat ? { id:state.taxEditId, name:name, desc:$("taxDesc").value.trim() } : { id:state.taxEditId, name:name, color:state.taxEditColor };
    }else{
      var nid = (isCat ? "cat_" : "tag_") + Date.now();
      list.push(isCat ? { id:nid, name:name, desc:$("taxDesc").value.trim() } : { id:nid, name:name, color:state.taxEditColor });
    }
    saveMetaStore().then(function(){
      closeOverlay("taxOverlay"); rebuildFilterOptions(); renderCurrentPage(); toast("已保存");
    }).catch(function(err){ $("taxError").textContent = err.message; $("taxError").classList.add("show"); });
  }

  /* 删除确认 */
  function openDeleteConfirm(codes?: Dyn){
    if(isReadOnly()) return;
    state.pendingDeleteCodes = codes.slice();
    $("confirmTitle").textContent = codes.length === 1 ? "确认删除产品" : ("确认批量删除 " + codes.length + " 款产品");
    $("confirmText").innerHTML = codes.length === 1
      ? '确定要删除产品「<strong>'+esc((findRecord(codes[0])||{})["产品中文名称"]||codes[0])+'</strong>」（货号 '+esc(codes[0])+'）吗？'
      : '确定要永久删除选中的 <strong>'+codes.length+'</strong> 款产品吗？';
    $("confirmDelete").disabled = false; $("confirmDelete").textContent = "确认删除";
    openOverlay("confirmOverlay");
  }
  function executeDelete(){
    var codes = state.pendingDeleteCodes; if(!codes.length) return;
    state.submitting = true; $("confirmDelete").disabled = true; $("confirmDelete").textContent = "删除中…";
    var names = codes.slice(0,2).map(function(c: Dyn){ var r = findRecord(c); return r ? r["产品中文名称"] : c; }).join("、");
    var task = codes.length === 1 ? getAdapter().remove(codes[0]) : getAdapter().batchDelete(codes);
    Promise.resolve(task).then(function(){
      codes.forEach(function(c: Dyn){ state.selected.delete(c); delete state.meta.productExt[c]; });
      return saveMetaStore();
    }).then(function(){
      return recordAudit({ category:"product", type:"删除", code:codes.length===1?codes[0]:("批量("+codes.length+")"), name:names, change:"删除 " + codes.length + " 款产品", detail:"人工确认删除" });
    }).then(function(){
      state.submitting = false; closeOverlay("confirmOverlay");
      return loadAllData().then(function(){ toast("已删除 " + codes.length + " 款产品"); });
    }).catch(function(err){
      state.submitting = false; $("confirmDelete").disabled = false; $("confirmDelete").textContent = "确认删除";
      toast(err.message, "error");
    });
  }

  /* CSV 导入导出 */
  function escCsv(v?: Dyn){ return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
  function exportCsvRows(rows: Dyn, filename?: Dyn){
    if(!rows.length){ toast("没有可导出的产品", "error"); return; }
    var lines = [EXPORT_FIELDS.map(escCsv).join(",")];
    rows.forEach(function(r: Dyn){ lines.push(EXPORT_FIELDS.map(function(f){ return escCsv(r[f]); }).join(",")); });
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], {type:"text/csv;charset=utf-8"});
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    toast("已导出 " + rows.length + " 条产品记录");
  }
  function parseCsvText(text?: Dyn){
    if(text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var rows = [], row = [], field = "", inQ = false;
    for(var i = 0; i < text.length; i++){
      var c = text[i], n = text[i+1];
      if(inQ){ if(c==='"'&&n==='"'){ field+='"'; i++; } else if(c==='"'){ inQ=false; } else field+=c; }
      else{
        if(c==='"') inQ=true; else if(c===','){ row.push(field); field=""; }
        else if(c==='\r'&&n==='\n'){ row.push(field); rows.push(row); row=[]; field=""; i++; }
        else if(c==='\n'||c==='\r'){ row.push(field); rows.push(row); row=[]; field=""; }
        else field+=c;
      }
    }
    if(field !== "" || row.length){ row.push(field); rows.push(row); }
    return rows.filter(function(r){ return r.some(function(x){ return String(x).trim() !== ""; }); });
  }
  function handleImportFile(file?: Dyn){
    if(!file) return;
    $("importAlert").classList.remove("show");
    $("importFileName").textContent = file.name + "（" + Math.max(1, Math.round(file.size/1024)) + " KB）";
    var reader = new FileReader();
    reader.onload = function(){
      try{
        var matrix = parseCsvText(String(reader.result || ""));
        if(matrix.length < 2) throw new Error("CSV 内容为空或缺少数据行");
        var headers = matrix[0].map(function(h){ return String(h||"").trim(); }), idxMap: Record<string, Dyn> = {};
        headers.forEach(function(h, i){ idxMap[h] = i; });
        if(idxMap["产品货号"] === undefined || idxMap["产品中文名称"] === undefined) throw new Error("未识别到必需表头「产品货号」「产品中文名称」");
        var existSet = new Set(state.all.map(function(r: Dyn){ return recordKeyOf(r).toLowerCase(); })), seen = new Set(), parsed = [];
        for(var r = 1; r < matrix.length; r++){
          var line = matrix[r], rec: Record<string, Dyn> = {}, errs = [];
          BUSINESS_FIELDS.forEach(function(f){ var ci = idxMap[f]; rec[f] = (ci !== undefined && line[ci] !== undefined) ? String(line[ci]).trim() : ""; });
          REQUIRED_FIELDS.forEach(function(f){ if(!rec[f]) errs.push("缺" + f); });
          if(rec["产品成本价"] !== ""){ var num = Number(rec["产品成本价"]); if(!isFinite(num)||num<0) errs.push("成本价须≥0"); else rec["产品成本价"] = num; }
          if(rec["成本货币"] && TABLE_META.currencyOptions.indexOf(rec["成本货币"]) < 0) errs.push("货币不支持");
          var k = recordKeyOf(rec).toLowerCase();
          if(k && seen.has(k)) errs.push("文件内重复"); if(k) seen.add(k);
          var st = errs.length ? "err" : (existSet.has(k) ? "dup" : "new");
          parsed.push({ rowNum:r+1, rec:rec, status:st, reason:errs.join("；") || (st==="dup"?"库中已存在":"通过") });
        }
        state.importRows = parsed; renderImportPreview();
      }catch(e){
        state.importRows = []; $("importResultBox").hidden = true;
        $("importAlert").textContent = e.message; $("importAlert").classList.add("show");
      }
    };
    reader.readAsText(file, "UTF-8");
  }
  function renderImportPreview(){
    var rows = state.importRows, nNew=0, nDup=0, nErr=0;
    rows.forEach(function(x: Dyn){ if(x.status==="new") nNew++; else if(x.status==="dup") nDup++; else nErr++; });
    $("impTotal").textContent = rows.length; $("impNew").textContent = nNew; $("impDup").textContent = nDup; $("impErr").textContent = nErr;
    var policy = $("importDupPolicy").value, act = nNew + (policy === "overwrite" ? nDup : 0);
    $("importConfirmBtn").disabled = act === 0 || isReadOnly();
    $("importConfirmBtn").textContent = act > 0 ? ("导入 " + act + " 条") : "无可导入";
    $("importResultBox").hidden = false;
    $("importPreviewBody").innerHTML = rows.slice(0, 50).map(function(x: Dyn){
      var l = x.status==="new"?"新增":(x.status==="dup"?(policy==="overwrite"?"覆盖":"跳过"):"错误");
      return '<tr><td class="tabular">'+x.rowNum+'</td><td><span class="imp-badge '+x.status+'">'+l+'</span></td><td class="tabular">'+esc(x.rec["产品货号"]||"—")+'</td><td>'+esc(x.rec["产品中文名称"]||"—")+'</td><td class="tabular">'+esc(x.rec["成本货币"]||"")+' '+esc(x.rec["产品成本价"]||"—")+'</td><td style="color:'+(x.status==="err"?"var(--red)":"var(--ink-2)")+'">'+esc(x.reason)+'</td></tr>';
    }).join("");
  }

  /* 账号编辑 & 自定义角色权限配置 */
  function openAccountEditor(key?: Dyn){
    if(!hasPerm("acct:manage")) return;
    var allowed = getManageableRoles();
    if(!allowed.length){ toast("当前岗位无可分配的下级角色", "error"); return; }
    var allRoles = getRolesList();
    var roles = allRoles.filter(function(r){ return allowed.indexOf(r.id) >= 0; });
    $("a_role").innerHTML = allRoles.map(function(r){
      var ok = allowed.indexOf(r.id) >= 0;
      var suffix = r.id === "admin" ? "（唯一，不可分配）" : "";
      return '<option value="'+esc(r.id)+'"'+(ok ? "" : " disabled")+'>'+esc(r.name + suffix)+'</option>';
    }).join("");
    $("accountModalSub").textContent = "可开通岗位：" + roles.map(function(r){ return r.name; }).join("、") + " · 管理员（老板）账号唯一，不可再分配";

    var task = SERVER_MODE
      ? accountList().then(function(l){ return l.find(function(a: Dyn){ return a.account === key; }) || null; })
      : Promise.resolve(key ? (loadAccounts().find(function(a){ return a.account === key; }) || null) : null);
    task.then(function(a){
      state.accountEditorKey = a ? a.account : null;
      $("accountTitle").textContent = a ? "编辑员工账号" : "开通员工账号";
      $("a_name").value = a ? a.name : ""; $("a_no").value = a ? a.no : "";
      $("a_account").value = a ? a.account : "";
      if($("a_phone")) $("a_phone").value = a ? (a.phone || "") : "";
      $("a_role").value = a && allowed.indexOf(normalizeRoleId(a.role)) >= 0 ? normalizeRoleId(a.role) : (roles[0] ? roles[0].id : "");
      $("a_password").value = ""; $("a_password").placeholder = a ? "留空保持原密码" : "至少 4 位";
      if($("a_pwdReq")) $("a_pwdReq").hidden = !!a;
      $("accountEditorError").classList.remove("show");
      openOverlay("accountOverlay");
    });
  }
  function saveAccountForm(e?: Dyn){
    e.preventDefault();
    var account = $("a_account").value.trim(), no = $("a_no").value.trim(), name = $("a_name").value.trim() || account,
        phone = ($("a_phone") && $("a_phone").value || "").trim(),
        password = $("a_password").value.trim(), role = normalizeRoleId($("a_role").value);
    if(role === "admin"){ toast("管理员（老板）账号唯一，不可再分配", "error"); return; }
    var isEdit = !!state.accountEditorKey;
    var showErr = function(m: Dyn){ $("accountEditorError").textContent = m; $("accountEditorError").classList.add("show"); };
    if(!account || !no) return showErr("请填写登录账号与工号");
    if(!canManageTargetRole(role)) return showErr("当前岗位无权开通「" + roleLabel(role) + "」账号");
    if(!password && !isEdit) return showErr("请设置密码（至少 4 位）");
    if(password && password.length < 4) return showErr("密码至少 4 位");
    if(SERVER_MODE){
      var body: Row = { account:account, name:name, no:no, phone:phone, role:role }; if(password) body.password = password;
      var path = isEdit ? "/api/accounts/" + encodeURIComponent(state.accountEditorKey) : "/api/accounts";
      api(path, {method:isEdit?"PUT":"POST", body:body}).then(function(){ closeOverlay("accountOverlay"); renderAccountsPage(); toast("账号已保存"); })
        .catch(function(err){ showErr(err.message); });
      return;
    }
    var list = loadAccounts();
    var idx = isEdit ? list.findIndex(function(x){ return x.account === state.accountEditorKey; }) : -1;
    var ids = [account.toLowerCase(), no.toLowerCase()];
    var dup = list.some(function(x, i){
      if(i === idx) return false;
      return [x.account, x.no].some(function(v){ return ids.indexOf(String(v || "").trim().toLowerCase()) >= 0; });
    });
    if(dup) return showErr("登录账号或工号已被其他员工使用，不可重复");
    var rec: AccountRecord = Object.assign({ account:account, name:name, no:no, phone:phone, role:role, password: password || (idx >= 0 ? list[idx].password : "") });
    if(idx >= 0) list[idx] = rec; else list.push(rec);
    saveAccounts(list); closeOverlay("accountOverlay"); renderAccountsPage(); toast("账号已保存");
  }
  function deleteAccount(key?: Dyn){
    if(SERVER_MODE){
      api("/api/accounts/" + encodeURIComponent(key), {method:"DELETE"}).then(function(){ renderAccountsPage(); toast("已删除账号"); }).catch(function(e){ toast(e.message, "error"); });
      return;
    }
    var list = loadAccounts(), idx = list.findIndex(function(x){ return x.account === key; }), a = list[idx];
    if(!a) return;
    if(!canManageTargetRole(a.role)) return toast("无权删除该岗位账号", "error");
    if(normalizeRoleId(a.role) === "admin" && list.filter(function(x){ return normalizeRoleId(x.role) === "admin"; }).length <= 1) return toast("至少保留一个老板账号", "error");
    if(state.currentUser && state.currentUser.account === a.account) return toast("不能删除当前登录账号", "error");
    list.splice(idx, 1); saveAccounts(list); renderAccountsPage(); toast("已删除账号 " + a.name);
  }
  function openRoleEditor(roleId?: Dyn){
    if(!hasPerm("role:manage")) return;
    var roles = getRolesList(), r = roleId ? roles.find(function(x){ return x.id === roleId; }) : null;
    if(r && r.id === "admin"){ toast("管理员（老板）固定拥有全部权限", "error"); return; }
    state.roleEditId = r ? r.id : null;
    $("roleTitle").textContent = r ? ("配置角色权限 · " + r.name) : "新增自定义角色";
    $("r_name").value = r ? r.name : "";
    $("r_desc").value = r ? (r.desc || "") : "";
    $("roleEditorError").classList.remove("show");
    var pSet = new Set(r ? r.permissions : ["prod:view"]);
    $("rolePermsGrid").innerHTML = ALL_PERMS.filter(function(p){ return p.id !== "role:manage"; }).map(function(p){
      return '<label class="chk-pill'+(pSet.has(p.id)?" checked":"")+'" style="justify-content:flex-start">' +
        '<input type="checkbox" data-rp="'+esc(p.id)+'" '+(pSet.has(p.id)?"checked":"")+'>'+esc(p.label)+'</label>';
    }).join("");
    var mSet = new Set(r ? r.manageableRoles : []);
    $("roleSubGrid").innerHTML = roles.filter(function(x){ return x.id !== "admin" && (!r || x.id !== r.id); }).map(function(x){
      return '<label class="chk-pill'+(mSet.has(x.id)?" checked":"")+'">' +
        '<input type="checkbox" data-rsub="'+esc(x.id)+'" '+(mSet.has(x.id)?"checked":"")+'>'+esc(x.name)+'</label>';
    }).join("");
    openOverlay("roleOverlay");
  }
  function saveRoleForm(e?: Dyn){
    e.preventDefault();
    var name = $("r_name").value.trim(), desc = $("r_desc").value.trim();
    if(!name){ $("roleEditorError").textContent = "请填写岗位名称"; $("roleEditorError").classList.add("show"); return; }
    var perms = Array.prototype.slice.call($("rolePermsGrid").querySelectorAll("input[data-rp]:checked")).map(function(el: Dyn){ return el.getAttribute("data-rp"); });
    if(perms.indexOf("prod:view") < 0) perms.unshift("prod:view");
    var subs = Array.prototype.slice.call($("roleSubGrid").querySelectorAll("input[data-rsub]:checked")).map(function(el: Dyn){ return el.getAttribute("data-rsub"); });
    var roles = getRolesList();
    if(state.roleEditId){
      var idx = roles.findIndex(function(x){ return x.id === state.roleEditId; });
      if(idx >= 0){ roles[idx].name = name; roles[idx].desc = desc; roles[idx].permissions = perms; roles[idx].manageableRoles = subs; }
    }else{
      roles.push({ id:"role_" + Date.now(), name:name, builtin:false, desc:desc, permissions:perms, manageableRoles:subs });
    }
    state.meta.roles = roles;
    saveMetaStore().then(function(){
      closeOverlay("roleOverlay");
      renderAuth();
      renderAccountsPage();
      toast("角色权限已保存");
    }).catch(function(err){ $("roleEditorError").textContent = err.message; $("roleEditorError").classList.add("show"); });
  }
  function deleteCustomRole(roleId?: Dyn){
    if(!hasPerm("role:manage")) return;
    var roles = getRolesList().filter(function(x){ return x.id !== roleId || x.builtin; });
    state.meta.roles = roles;
    saveMetaStore().then(function(){ renderAccountsPage(); toast("已删除自定义角色"); });
  }

  /* 灯箱 */
  function openImageLightboxDirect(url: Dyn, label?: Dyn){
    var safe = safeImgUrl(url); if(!safe) return;
    state.lbItems = [{ url: safe, label: label || "图片预览", tab: label || "图片", rawIdx: 0 }];
    state.lbIndex = 0;
    renderLightbox(); $("imageLightbox").classList.add("show"); document.body.style.overflow = "hidden";
  }
  function openLightbox(code: Dyn, startIdx?: Dyn){
    var r = findRecord(code); if(!r) return;
    var items = [];
    if(r["产品主图"]) items.push({ url:r["产品主图"], label:r["产品中文名称"]+" · 产品主图", tab:"产品主图", rawIdx:0 });
    if(r["产品SKU图"]) items.push({ url:r["产品SKU图"], label:r["产品中文名称"]+" · SKU 图", tab:"产品 SKU 图", rawIdx:1 });
    if(!items.length) return;
    state.lbItems = items;
    var idx = items.findIndex(function(x){ return x.rawIdx === startIdx; });
    state.lbIndex = idx >= 0 ? idx : 0;
    renderLightbox(); $("imageLightbox").classList.add("show"); document.body.style.overflow = "hidden";
  }
  function renderLightbox(){
    var it = state.lbItems[state.lbIndex]; if(!it) return;
    $("lbImg").src = it.url; $("lbCap").textContent = it.label;
    $("lbSwitch").hidden = state.lbItems.length < 2;
    if(state.lbItems.length >= 2){
      $("lbSwitch").innerHTML = state.lbItems.map(function(x: Dyn, i: Dyn){
        return '<button class="seg-btn'+(i===state.lbIndex?" active":"")+'" type="button" data-lb-idx="'+i+'">'+esc(x.tab)+'</button>';
      }).join("");
    }
  }
  function closeLightbox(){ $("imageLightbox").classList.remove("show"); if(!document.querySelector(".overlay.show")) document.body.style.overflow = ""; }

  /* 筛选重置与保存视图 */
  function resetCatalogFilters(){
    state.query=""; state.catId=""; state.tagId=""; state.shelfId=""; state.currency=""; state.owner="";
    state.minPrice=""; state.maxPrice=""; state.minComp="";
    state.chkLow=false; state.chkOut=false; state.chkMissingImg=false; state.chkNoOwner=false;
    state.sortField=""; state.sortDir="asc"; state.page=1;
    $("searchInput").value=""; $("catFilter").value=""; $("tagFilter").value=""; $("shelfFilter").value="";
    $("currencyFilter").value=""; $("ownerFilter").value=""; $("sortSelect").value="";
    $("minPriceInput").value=""; $("maxPriceInput").value=""; $("minCompInput").value="";
    $("chkLowStock").checked=false; $("chkOutStock").checked=false; $("chkMissingImg").checked=false; $("chkNoOwner").checked=false;
    $("savedViewSelect").value="";
    applyCatalogView();
  }
  function applySavedView(id?: Dyn){
    var v = (state.meta.savedViews || []).find(function(x: Dyn){ return x.id === id; });
    if(!v || !v.filters) return;
    var f = v.filters;
    state.query = f.query || ""; state.catId = f.catId || ""; state.tagId = f.tagId || ""; state.shelfId = f.shelfId || "";
    state.currency = f.currency || ""; state.owner = f.owner || "";
    state.minPrice = f.minPrice || ""; state.maxPrice = f.maxPrice || ""; state.minComp = f.minComp || "";
    state.chkLow = !!f.chkLow; state.chkOut = !!f.chkOut; state.chkMissingImg = !!f.chkMissingImg; state.chkNoOwner = !!f.chkNoOwner;
    state.page = 1;
    $("searchInput").value = state.query; $("catFilter").value = state.catId; $("tagFilter").value = state.tagId; $("shelfFilter").value = state.shelfId;
    $("currencyFilter").value = state.currency; $("ownerFilter").value = state.owner;
    $("minPriceInput").value = state.minPrice; $("maxPriceInput").value = state.maxPrice; $("minCompInput").value = state.minComp;
    $("chkLowStock").checked = state.chkLow; $("chkOutStock").checked = state.chkOut;
    $("chkMissingImg").checked = state.chkMissingImg; $("chkNoOwner").checked = state.chkNoOwner;
    navigateTo("catalog");
    toast("已应用视图：" + v.name);
  }

  /* =========================================================
     EVENT BINDINGS
     ========================================================= */
  applyBrandLogos();

  /* 侧边栏折叠持久化 */
  function syncSidebarToggleAria(){
    var collapsed = $("workbench").classList.contains("side-collapsed");
    $("sidebarToggleBtn").setAttribute("aria-expanded", collapsed ? "false" : "true");
    $("sidebarToggleBtn").title = collapsed ? "展开侧边栏 (⌘\\)" : "收起侧边栏 (⌘\\)";
  }
  try{ if(localStorage.getItem(SIDE_COLLAPSE_KEY) === "1") $("workbench").classList.add("side-collapsed"); }catch(e){}
  syncSidebarToggleAria();
  function toggleSidebar(){
    if(window.innerWidth <= 920){
      var open = $("workbench").classList.toggle("mobile-open");
      $("sideMask").classList.toggle("show", open);
    }else{
      var c = $("workbench").classList.toggle("side-collapsed");
      try{ localStorage.setItem(SIDE_COLLAPSE_KEY, c ? "1" : "0"); }catch(e){}
      syncSidebarToggleAria();
    }
  }
  $("sidebarToggleBtn").addEventListener("click", toggleSidebar);
  $("mobileMenuBtn").addEventListener("click", toggleSidebar);
  $("sideMask").addEventListener("click", function(){ $("workbench").classList.remove("mobile-open"); $("sideMask").classList.remove("show"); });
  window.addEventListener("resize", function(){
    if(window.innerWidth > 920){
      $("workbench").classList.remove("mobile-open");
      $("sideMask").classList.remove("show");
    }
  });
  $("sideNav").addEventListener("click", function(e){
    var btn = e.target.closest("button[data-page]");
    if(btn) navigateTo(btn.getAttribute("data-page"));
  });

  /* 登录与管理员注册（注册表单以弹窗形式出现） */
  function openAdminRegModal(){
    $("adminRegError").classList.remove("show");
    openOverlay("adminRegOverlay");
    setTimeout(function(){ $("regAdminAccount").focus(); }, 60);
  }
  function closeAdminRegModal(){ closeOverlay("adminRegOverlay"); }
  function checkHasAdmin(){
    if(SERVER_MODE){
      return fetch("/api/auth/has-admin", {cache:"no-store"}).then(function(r){ return r.json(); }).then(function(d){ return !!(d && d.hasAdmin); }).catch(function(){ return false; });
    }
    return Promise.resolve(loadAccounts().some(function(a){ return normalizeRoleId(a.role) === "admin"; }));
  }
  function refreshAdminRegState(){
    checkHasAdmin().then(function(hasAdmin){
      if(hasAdmin && $("adminRegOverlay").classList.contains("show")){
        closeAdminRegModal();
        openOverlay("adminExistsOverlay");
      }
    });
  }
  function doRegisterAdmin(){
    var errEl = $("adminRegError");
    errEl.classList.remove("show");
    var account = $("regAdminAccount").value.trim();
    var no = ($("regAdminNo").value || "A001").trim();
    var name = $("regAdminName").value.trim() || account;
    var phone = ($("regAdminPhone") && $("regAdminPhone").value || "").trim();
    var pwd = $("regAdminPwd").value.trim();
    var pwd2 = $("regAdminPwd2").value.trim();
    if(!account || !no || pwd.length < 4){
      errEl.textContent = "请填写登录账号与工号，且密码至少 4 位";
      errEl.classList.add("show"); return;
    }
    if(pwd !== pwd2){
      errEl.textContent = "两次输入的密码不一致";
      errEl.classList.add("show"); return;
    }
    checkHasAdmin().then(function(hasAdmin){
      if(hasAdmin){
        closeAdminRegModal();
        openOverlay("adminExistsOverlay");
        return;
      }
      if(SERVER_MODE){
        return api("/api/auth/register-admin", {method:"POST", body:{name:name, no:no, phone:phone, account:account, password:pwd, companyPrefix: ($("regOrderPrefix") ? $("regOrderPrefix").value.trim() : "")}}).then(function(d){
          setToken(d.token); state.currentUser = d.user; writeSession(d.user);
          closeAdminRegModal(); renderAuth(); loadAllData();
          toast("管理员注册成功，已自动登录，接下来带你完成初始设置");
          openOnboarding();
        });
      }
      var list = loadAccounts();
      list.push({account:account, name:name, no:no, phone:phone, password:pwd, role:"admin"});
      saveAccounts(list);
      var u = {account:account, name:name, no:no, phone:phone, role:"admin"};
      state.currentUser = u; writeSession(u);
      closeAdminRegModal(); renderAuth(); loadAllData();
      toast("管理员注册成功，已自动登录，接下来带你完成初始设置");
      openOnboarding();
    }).catch(function(err){
      errEl.textContent = (err && err.message) || "注册失败";
      errEl.classList.add("show");
    });
  }
  $("pwdToggle").addEventListener("click", function(){
    var inp = $("loginPassword"), show = inp.type === "password";
    inp.type = show ? "text" : "password"; $("eyeSlash").style.display = show ? "none" : "block";
  });
  $("loginForm").addEventListener("submit", function(e){ e.preventDefault(); doLogin($("loginAccount").value, $("loginPassword").value); });
  $("openAdminRegBtn").addEventListener("click", function(){
    checkHasAdmin().then(function(hasAdmin){
      if(hasAdmin){ openOverlay("adminExistsOverlay"); return; }
      openAdminRegModal();
    });
  });
  if($("adminRegClose")) $("adminRegClose").addEventListener("click", function(){ closeAdminRegModal(); });
  if($("adminRegOverlay")) $("adminRegOverlay").addEventListener("click", function(e){ if(e.target === $("adminRegOverlay")) closeAdminRegModal(); });
  $("backToLoginBtn").addEventListener("click", function(){ closeAdminRegModal(); });
  if($("adminExistsClose")) $("adminExistsClose").addEventListener("click", function(){ closeOverlay("adminExistsOverlay"); });
  if($("adminExistsOk")) $("adminExistsOk").addEventListener("click", function(){ closeOverlay("adminExistsOverlay"); });
  if($("adminExistsOverlay")) $("adminExistsOverlay").addEventListener("click", function(e){ if(e.target === $("adminExistsOverlay")) closeOverlay("adminExistsOverlay"); });
  $("adminRegForm").addEventListener("submit", function(e){ e.preventDefault(); doRegisterAdmin(); });
  if($("f_imgUrlBtn")){
    $("f_imgUrlBtn").addEventListener("click", function(){
      var raw = ($("f_imgUrlInput").value || "").trim();
      if(!/^https?:\/\//i.test(raw)){ toast("请输入有效的 http/https 图片链接", "error"); return; }
      $("load_产品主图").hidden = false; uploadingCount++; $("formSubmit").disabled = true;
      fetchAndPersistImageUrl(raw).then(function(localUrl){
        $("f_产品主图").value = localUrl; $("f_imgUrlInput").value = "";
        updateImgPreview("产品主图"); saveDraft();
        toast("图片已下载并保存到项目目录");
      }).catch(function(err){
        toast((err && err.message) || "图片链接保存失败", "error");
      }).then(function(){
        $("load_产品主图").hidden = true; uploadingCount = Math.max(0, uploadingCount - 1); $("formSubmit").disabled = uploadingCount > 0;
      });
    });
  }
  $("brandSplash").addEventListener("click", finishSplash);
  $("bsSkip").addEventListener("click", function(e){ e.stopPropagation(); finishSplash(); });

  /* 顶栏与用户菜单 */
  $("addBtn").addEventListener("click", function(){ openForm("add"); });
  $("emptyAddBtn").addEventListener("click", function(){ openForm("add"); });
  $("topExportBtn").addEventListener("click", function(){
    var rows = state.pageId === "catalog" ? state.filtered : state.all;
    exportCsvRows(rows, "产品管理数据库_" + todayStr() + ".csv");
  });
  $("syncBtn").addEventListener("click", function(){ loadAllData().then(function(){ toast("已同步最新数据"); }); });
  $("retryBtn").addEventListener("click", loadAllData);
  $("userMenuBtn").addEventListener("click", function(e){ e.stopPropagation(); toggleUserMenu(); });
  document.addEventListener("click", function(e){ if(!e.target.closest(".user-menu-wrap")) closeUserMenu(); });
  $("menuLogoutBtn").addEventListener("click", doLogout);
  $("menuPwdBtn").addEventListener("click", function(){
    closeUserMenu(); $("pwdSub").textContent = state.currentUser.name + "（" + state.currentUser.account + "）";
    $("oldPwd").value=""; $("newPwd").value=""; $("newPwd2").value=""; $("pwdError").classList.remove("show");
    openOverlay("pwdOverlay");
  });
  /* 多设备实时同步（SSE）与局域网连接面板 */
  var sseSource: Dyn = null, sseRefreshTimer: Dyn = null;
  function disconnectRealtimeSync(){
    if(sseRefreshTimer){ clearTimeout(sseRefreshTimer); sseRefreshTimer = null; }
    if(sseSource){ try{ sseSource.close(); }catch(e){} sseSource = null; }
  }
  function connectRealtimeSync(){
    if(!SERVER_MODE || !state.currentUser || !getToken() || typeof EventSource === "undefined") return;
    if(sseSource && sseSource.readyState !== 2) return;
    disconnectRealtimeSync();
    try{
      sseSource = new EventSource("/api/events?token=" + encodeURIComponent(getToken()));
      sseSource.addEventListener("change", function(ev: Dyn){
        if(!state.currentUser) return;
        var scope = "all";
        try{ scope = (JSON.parse(ev.data || "{}").scope) || "all"; }catch(e){}
        if(sseRefreshTimer) clearTimeout(sseRefreshTimer);
        sseRefreshTimer = setTimeout(function(){
          sseRefreshTimer = null;
          loadAllData().then(function(){
            if(scope === "accounts" && state.pageId === "accounts") renderAccountsPage();
          });
        }, 420);
      });
    }catch(e){}
  }
  function openLanInfoModal(){
    closeUserMenu();
    if(!SERVER_MODE){ toast("当前为本地单机模式，请通过 start.sh / start.bat 启动局域网主机服务", "error"); return; }
    if($("lanInfoBackupBtn")) $("lanInfoBackupBtn").hidden = !hasPerm("role:manage");
    $("lanUrlList").innerHTML = '<div style="font-size:13px;color:var(--ink-3)">正在获取本机局域网地址…</div>';
    openOverlay("lanInfoOverlay");
    api("/api/server-info").then(function(info){
      var urls = (info && info.urls && info.urls.length) ? info.urls : [window.location.origin];
      var online = Math.max(1, Number((info && info.onlineClients) || 1));
      $("lanSyncBadge").textContent = "已连接 · 当前在线 " + online + " 台设备";
      $("lanUrlList").innerHTML = urls.map(function(u: Dyn){
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:#fff">' +
          '<code style="font-size:13px;font-weight:600;color:var(--ink);word-break:break-all">' + esc(u) + '</code>' +
          '<button class="btn btn-sm btn-secondary" type="button" data-copy-lan="' + esc(u) + '">复制</button>' +
        '</div>';
      }).join("");
    }).catch(function(e){
      $("lanUrlList").innerHTML = '<div style="font-size:13px;color:var(--red)">获取失败：' + esc((e && e.message) || "请重试") + '</div>';
    });
  }
  /* 管理员专属：共享数据设置（绑定无人值守共享主机 / 公司云服务器） */
  function shareErr(msg?: Dyn){
    var el = $("shareError");
    if(el){ el.textContent = msg || ""; el.classList.toggle("show", !!msg); }
  }
  function normalizeShareUrl(raw?: Dyn){
    var u = String(raw || "").trim().replace(/\/+$/, "");
    if(!u) return "";
    if(!/^https?:\/\//i.test(u)) u = "http://" + u;
    return u;
  }
  function switchToShareHost(url: Dyn, pwd?: Dyn){
    var u = normalizeShareUrl(url);
    if(!u){ shareErr("请先选择或填写共享主机地址"); return false; }
    try{ sessionStorage.setItem("emp_pending_relogin", JSON.stringify({ identifier: state.currentUser.account, password: pwd || $("shareAdminPwd").value.trim() })); }catch(e){}
    if(window.EMP_DESKTOP && typeof window.EMP_DESKTOP.saveConfig === "function"){
      return window.EMP_DESKTOP.saveConfig({ serverUrl: u }).then(function(){ return true; })
        .catch(function(e){ shareErr((e && e.message) || "切换失败"); return false; });
    }
    window.location.href = u + "/?app=web";
    return true;
  }
  function bindShareHost(){
    shareErr("");
    if(!state.currentUser || !isAdmin()){ shareErr("仅管理员（老板）账号可绑定共享主机"); return; }
    var u = normalizeShareUrl($("shareHostUrl").value);
    var code = String($("sharePairCode").value || "").replace(/[\s-]/g, "");
    var pwd = String($("shareAdminPwd").value || "").trim();
    if(!u){ shareErr("请先选择或填写共享主机地址"); return; }
    if(!/^\d{6}$/.test(code)){ shareErr("请输入共享主机窗口显示的 6 位一次性配对码"); return; }
    if(pwd.length < 4){ shareErr("请输入当前管理员账号密码，用于把老板账号同步到共享主机"); return; }
    var btn = $("shareBindBtn");
    btn.disabled = true; btn.textContent = "绑定中…";
    fetch(u + "/api/host/pair", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        code: code, account: state.currentUser.account, name: state.currentUser.name,
        no: state.currentUser.no, password: pwd
      })
    }).then(function(r){ return r.text().then(function(txt){
      var d: Row = {}; try{ d = txt ? JSON.parse(txt) : {}; }catch(e){}
      if(!r.ok) throw new Error(d.error || ("HTTP " + r.status));
      return d;
    }); }).then(function(){
      try{ sessionStorage.setItem("emp_pending_relogin", JSON.stringify({ identifier: state.currentUser.account, password: pwd })); }catch(e){}
      return switchToShareHost(u);
    }).then(function(ok){
      btn.disabled = false; btn.textContent = "配对并设为共享主机";
      if(ok) toast("共享主机已绑定，正在切换到共享数据…");
    }).catch(function(e){
      btn.disabled = false; btn.textContent = "配对并设为共享主机";
      shareErr((e && e.message) || "绑定失败，请检查地址与配对码");
    });
  }
  /* 首次注册管理员后：共享数据库设置向导（5 选 1，分步引导） */
  var wizChoice = "";
  var wizDir = "";
  var wizLanUrl = "";
  function wizErr(msg?: Dyn){
    var el = $("wizardError");
    if(el){ el.textContent = msg || ""; el.classList.toggle("show", !!msg); }
  }
  function parseJoinText(raw?: Dyn){
    var txt = String(raw || "").trim();
    var u = (txt.match(/https?:\/\/[^\s\n，,]+/i) || [])[0] || "";
    u = normalizeShareUrl(u);
    var spaced = txt.match(/\b(\d{3})\s+(\d{3})\b/);
    var plain = txt.match(/(?:加入码|配对码|验证码|码)[^\d]{0,8}(\d{6})\b/);
    var code = spaced ? (spaced[1] + spaced[2]) : (plain ? plain[1] : "");
    if(!code){
      var m6 = txt.match(/\b\d{6}\b/);
      if(m6) code = m6[0];
    }
    return { url: u, code: code };
  }
  function wizStep2Html(mode?: Dyn){
    var tail =
      '<div class="wiz-actions"><button id="wizConnectBtn" class="btn btn-primary" type="button">连接并绑定</button></div>' +
      '<div id="wizResult" class="wiz-result"></div>';
    var joinBox =
      '<div class="f-item"><label for="wizJoinText">加入信息（地址 + 一次性加入码）</label>' +
      '<textarea id="wizJoinText" rows="3" style="width:100%;border:1px solid var(--border-strong);border-radius:8px;padding:8px 10px;font-size:12.5px;color:var(--ink);background:var(--surface);resize:vertical" placeholder="粘贴例如：员工连接地址：http://192.168.1.50:8080  一次性加入码：123 456"></textarea></div>' +
      '<div class="f-item" style="margin-top:10px"><label for="wizPwd">当前老板管理员密码（同步老板账号到新主机时用到）</label>' +
      '<input id="wizPwd" type="password" placeholder="输入老板账号密码" autocomplete="current-password"></div>' + tail;
    if(mode === "local" || mode === "nas"){
      var isNas = mode === "nas";
      return '<div class="wiz-step">' + (isNas
          ? 'NAS 只是存放数据的硬盘，程序仍跑在这台电脑上。先把 NAS 映射成电脑上的一个盘，再选存放文件夹。'
          : '数据保存在这台电脑，其他电脑装同一个客户端会自动搜到它。') + '</div>' +
        '<ol class="wiz-step-list">' +
        (isNas ? '<li>把 NAS 映射为电脑上的盘符（Windows「映射网络驱动器」→ Z:\\；Mac 访达「连接服务器」→ smb://NAS地址；Linux 挂载 SMB/NFS）。</li>' : '') +
        '<li>选择或确认数据库文件存放位置（现有数据会自动迁移过去，不会丢）。</li>' +
        '<li>点「一键让其他电脑连我」，员工就能自动连上。</li></ol>' +
        '<label style="display:flex;align-items:center;gap:7px;margin:0 0 8px;font-size:12.5px;color:var(--ink-2);cursor:pointer">' +
        '<input id="wizShareLan" type="checkbox" style="accent-color:var(--accent)">允许局域网内其他电脑连我（默认仅本机访问；点下方一键按钮会自动开启）</label>' +
        '<div class="wiz-box" id="wizDirBox">当前存放位置：' + esc(wizDir || "读取中…") + '</div>' +
        '<div class="wiz-actions">' +
        '<button id="wizPickDirBtn" class="btn" type="button">' + (isNas ? '选择 NAS 上的文件夹' : '选择存放位置') + '</button>' +
        '<button id="wizBindLocalBtn" class="btn btn-primary" type="button">一键让其他电脑连我</button>' +
        '<button id="wizCopyAddrBtn" class="btn" type="button" style="display:none">复制员工连接地址</button></div>' +
        '<div id="wizResult" class="wiz-result"></div>';
    }
    if(mode === "host"){
      return '<div class="wiz-step">由另一台专用电脑运行共享数据库，老板在自己电脑上连过去即可。</div>' +
        '<ol class="wiz-step-list">' +
        '<li>在准备当共享主机的电脑上装同一个安装包，托盘点「设为无人值守共享主机…」。</li>' +
        '<li>那台电脑会显示员工连接地址和一次性加入码，点「一键复制加入信息」。</li>' +
        '<li>粘贴到下面，点「连接并绑定」。员工装同一个客户端会自动搜到主机，无需配置。</li></ol>' + joinBox;
    }
    if(mode === "cloud"){
      return '<div class="wiz-step">使用自己购买的云服务器（如阿里云 / 腾讯云 Linux），24 小时在线、外网也能访问。</div>' +
        '<ol class="wiz-step-list">' +
        '<li>点下面下载服务器部署包，上传到你的云服务器。</li>' +
        '<li>在服务器上运行一键安装脚本：<div class="wiz-code">unzip EMP-Server-Deploy.zip -d emp-deploy && sudo bash emp-deploy/install.sh</div></li>' +
        '<li>安装完成后终端会显示员工连接地址和一次性加入码，复制粘贴到下面即可。</li></ol>' +
        '<div class="wiz-actions"><a class="btn" href="/api/deploy-package" download="EMP-Server-Deploy.zip">下载服务器部署包 (.zip)</a></div>' + joinBox;
    }
    return '<div class="wiz-step">公司自有服务器机房由 IT 部署，数据在公司内网，不经过任何外部服务。</div>' +
      '<ol class="wiz-step-list">' +
      '<li>把下面下载的一键部署包交给公司 IT，在机房服务器上运行（含开机自启、Nginx / HTTPS 示例与备份脚本）。</li>' +
      '<li>IT 配置好公司内网地址后，会给你员工连接地址和一次性加入码。</li>' +
      '<li>粘贴到下面，点「连接并绑定」；员工装同一个客户端即可在公司内网自动连上。</li></ol>' +
      '<div class="wiz-actions"><a class="btn" href="/api/deploy-package" download="EMP-Server-Deploy.zip">下载服务器部署包 (.zip)</a></div>' + joinBox;
  }
  function openShareWizard(){
    closeUserMenu();
    if(!isAdmin()){ toast("仅管理员（老板）账号可设置共享数据库", "error"); return; }
    wizChoice = ""; wizErr(""); wizLanUrl = "";
    var opts = $("wizardOptions");
    if(opts) Array.prototype.forEach.call(opts.querySelectorAll(".wiz-opt"), function(b: Dyn){ b.classList.remove("selected"); });
    $("wizardStep1").style.display = "";
    $("wizardStep2").style.display = "none";
    $("wizardBackBtn").style.display = "none";
    $("wizardNextBtn").disabled = true;
    $("wizardNextBtn").textContent = "下一步";
    if(SERVER_MODE){
      api("/api/storage/config").then(function(d){ wizDir = (d && d.dataDir) || ""; }).catch(function(){});
    }
    openOverlay("wizardOverlay");
  }
  function wizardPickDir(){
    wizErr("");
    if(!window.EMP_DESKTOP || typeof window.EMP_DESKTOP.pickDataDir !== "function"){
      wizErr("请在桌面客户端里选择存放位置"); return;
    }
    window.EMP_DESKTOP.pickDataDir(wizDir).then(function(p){
      if(!p || p.canceled || !p.path) return;
      return api("/api/storage/config", {method:"POST", body:{dataDir: p.path}}).then(function(d){
        wizDir = (d && d.dataDir) || p.path;
        var box = $("wizDirBox");
        if(box) box.textContent = "当前存放位置：" + wizDir + (d && d.migrated ? "（现有数据已自动迁移，不会丢）" : "");
        $("wizResult").textContent = "存放位置已设置";
      });
    }).catch(function(e){ wizErr((e && e.message) || "切换存放位置失败"); });
  }
  function wizardBindLocal(): Promise<unknown> {
    wizErr("");
    if(!window.EMP_DESKTOP || typeof window.EMP_DESKTOP.localBindHost !== "function"){
      wizErr("请在桌面客户端里一键开启共享"); return;
    }
    window.EMP_DESKTOP.localBindHost().then(function(r){
      if(!r || !r.ok) throw new Error((r && r.error) || "开启共享失败");
      wizLanUrl = r.lanUrl || window.location.origin;
      $("wizResult").textContent = "已开启局域网访问！员工连接地址：" + wizLanUrl;
      var cb = $("wizShareLan");
      if(cb) cb.checked = true;
      var copy = $("wizCopyAddrBtn");
      if(copy) copy.style.display = "";
    }).catch(function(e){ wizErr((e && e.message) || "开启共享失败"); });
  }
  function wizardConnect(){
    wizErr("");
    var parsed = parseJoinText($("wizJoinText") && $("wizJoinText").value);
    var pwd = String(($("wizPwd") && $("wizPwd").value) || "").trim();
    if(!parsed.url){ wizErr("请先粘贴或填写共享主机 / 服务器地址"); return; }
    if(parsed.code && pwd.length < 4){ wizErr("请输入当前老板管理员密码，用于同步老板账号到新主机"); return; }
    var btn = $("wizConnectBtn");
    btn.disabled = true; btn.textContent = "连接中…";
    var chain: Promise<unknown> = Promise.resolve();
    if(parsed.code){
      chain = fetch(parsed.url + "/api/host/pair", {
        method:"POST",
        headers:{ "Content-Type": "application/json" },
        cache:"no-store",
        body: JSON.stringify({ code: parsed.code, account: state.currentUser.account, name: state.currentUser.name, no: state.currentUser.no, password: pwd })
      }).then(function(r){ return r.text().then(function(txt){
        var d: Row = {}; try{ d = txt ? JSON.parse(txt) : {}; }catch(e){}
        if(!r.ok) throw new Error(d.error || ("HTTP " + r.status));
        return d;
      }); });
    }
    chain.then(function(){ return switchToShareHost(parsed.url, pwd); }).then(function(ok){
      btn.disabled = false; btn.textContent = "连接并绑定";
      if(ok){ closeOverlay("wizardOverlay"); toast("共享数据库已连接，正在切换…"); }
    }).catch(function(e){
      btn.disabled = false; btn.textContent = "连接并绑定";
      wizErr((e && e.message) || "连接失败，请检查地址与加入信息");
    });
  }
  if($("wizardOptions")){
    $("wizardOptions").addEventListener("click", function(e){
      var b = e.target.closest(".wiz-opt");
      if(!b) return;
      wizChoice = b.getAttribute("data-wiz") || "";
      Array.prototype.forEach.call($("wizardOptions").querySelectorAll(".wiz-opt"), function(x: Dyn){ x.classList.toggle("selected", x === b); });
      $("wizardNextBtn").disabled = false;
    });
  }
  if($("wizardStep2")){
    $("wizardStep2").addEventListener("click", function(e){
      var b = e.target.closest("button");
      if(!b) return;
      if(b.id === "wizPickDirBtn") wizardPickDir();
      else if(b.id === "wizBindLocalBtn") wizardBindLocal();
      else if(b.id === "wizCopyAddrBtn" && wizLanUrl){
        if(window.EMP_DESKTOP && window.EMP_DESKTOP.copyText) window.EMP_DESKTOP.copyText(wizLanUrl).then(function(){ toast("员工连接地址已复制"); });
        else toast("员工连接地址：" + wizLanUrl);
      }
      else if(b.id === "wizConnectBtn") wizardConnect();
    });
  }
  if($("wizardNextBtn")){
    $("wizardNextBtn").addEventListener("click", function(){
      if(!wizChoice) return;
      if($("wizardStep1").style.display !== "none"){
        wizErr("");
        $("wizardStep2").innerHTML = wizStep2Html(wizChoice);
        $("wizardStep1").style.display = "none";
        $("wizardStep2").style.display = "";
        $("wizardBackBtn").style.display = "";
        $("wizardNextBtn").textContent = "完成";
      } else {
        closeOverlay("wizardOverlay");
        toast("共享数据库设置完成，可继续分配员工账号");
      }
    });
  }
  if($("wizardBackBtn")){
    $("wizardBackBtn").addEventListener("click", function(){
      wizErr("");
      $("wizardStep2").style.display = "none";
      $("wizardStep1").style.display = "";
      $("wizardBackBtn").style.display = "none";
      $("wizardNextBtn").textContent = "下一步";
    });
  }
  if($("wizardSkipBtn")) $("wizardSkipBtn").addEventListener("click", function(){ closeOverlay("wizardOverlay"); });
  if($("wizardClose")) $("wizardClose").addEventListener("click", function(){ closeOverlay("wizardOverlay"); });

  /* 登录页：连接公司共享主机（不注册本机账号直接接入；主机未绑定管理员时可顺便创建老板账号并自动登录） */
  var jhBusy = false;
  function jhErr(msg?: Dyn){
    var el = $("jhError");
    if(!el) return;
    el.textContent = msg || "";
    el.classList.toggle("show", !!msg);
  }
  function jhSetBusy(b?: Dyn){
    jhBusy = !!b;
    var btn = $("jhConnect");
    if(btn){ btn.disabled = !!b; btn.textContent = b ? "连接中…" : "连接并进入"; }
  }
  function jhParse(raw?: Dyn){
    var txt = String(raw || "").trim();
    if(!txt) return { url: "", code: "" };
    var p = parseJoinText(txt);
    var url = p.url;
    if(!url){
      var t = txt.replace(/\s+/g, "");
      if(/^[a-z0-9.\-]+(:\d+)?(\/[^\s]*)?$/i.test(t)) url = normalizeShareUrl(t);
    }
    return { url: url || "", code: p.code || "" };
  }
  function jhSyncAdminBox(){
    var box = $("jhAdminBox");
    if(!box) return;
    var p = jhParse($("jhJoinText") && $("jhJoinText").value);
    box.hidden = !(p.url && p.code);
  }
  function jhFetch(url: Dyn, opts: Dyn, ms?: Dyn){
    opts = opts || {};
    if(typeof AbortController === "function"){
      var ctl = new AbortController();
      opts.signal = ctl.signal;
      var timer = setTimeout(function(){ try{ ctl.abort(); }catch(e){} }, ms || 6000);
      return fetch(url, opts).then(function(r){ clearTimeout(timer); return r; }, function(e){ clearTimeout(timer); throw e; });
    }
    return fetch(url, opts);
  }
  function jhScanHosts(){
    var box = $("jhDiscovered");
    if(!box) return;
    box.innerHTML = '<span class="jh-empty">正在搜索局域网内的共享主机…</span>';
    var disc = window.EMP_DESKTOP && typeof window.EMP_DESKTOP.discoverHosts === "function"
      ? window.EMP_DESKTOP.discoverHosts() : Promise.resolve([]);
    Promise.resolve(disc).then(function(list){
      var arr = Array.isArray(list) ? list : [];
      if(!arr.length){
        box.innerHTML = '<span class="jh-empty">没搜到局域网共享主机。可以在下面粘贴主机窗口显示的加入信息，或直接填写主机地址（例如 http://192.168.1.50:8080）。</span>';
        return;
      }
      box.innerHTML = arr.map(function(h){
        var u = String(h.url || "");
        return '<button class="jh-host" type="button" data-jh-host="' + esc(u) + '"><span><strong>' + esc(h.hostname || h.ip || "EMP 共享主机") + '</strong><small>' + esc(u) + '</small></span><span class="jh-host-pick">选用</span></button>';
      }).join("");
    }).catch(function(){
      box.innerHTML = '<span class="jh-empty">搜索失败，可直接填写主机地址。</span>';
    });
  }
  function jhOpen(){
    if(!$("joinHostOverlay")) return;
    jhErr("");
    jhSyncAdminBox();
    openOverlay("joinHostOverlay");
    jhScanHosts();
  }
  function jhSwitchHost(url: Dyn, handoff?: Dyn){
    var u = normalizeShareUrl(url);
    var hs = "";
    if(handoff && handoff.token){
      hs = "#emp_pair=" + encodeURIComponent(JSON.stringify({
        token: handoff.token,
        rememberToken: handoff.rememberToken || "",
        account: handoff.account || ""
      }));
    } else if(handoff && handoff.joined){
      hs = "#emp_joined=1";
    }
    if(window.EMP_DESKTOP && typeof window.EMP_DESKTOP.saveConfig === "function"){
      return Promise.resolve(window.EMP_DESKTOP.saveConfig({ serverUrl: u, handoff: handoff || null })).then(function(){ return true; });
    }
    window.location.href = u + "/?app=web" + hs;
    return Promise.resolve(true);
  }
  function jhConnect(){
    if(jhBusy) return;
    jhErr("");
    var p = jhParse($("jhJoinText") && $("jhJoinText").value);
    if(!p.url){ jhErr("请先粘贴共享主机的加入信息，或填写主机地址（例如 http://192.168.1.50:8080）"); return; }
    var base = p.url;
    jhSetBusy(true);
    jhFetch(base + "/api/host/status", { cache: "no-store" }, 6000).then(function(r){
      if(!r.ok) throw new Error("这个地址不是可用的 EMP 共享主机（HTTP " + r.status + "）");
      return r.json();
    }).then(function(st){
      if(!st || !st.hostId) throw new Error("这个地址不是 EMP 共享主机，请检查地址是否填错");
      if(st.paired){
        /* 主机已有管理员：直接切过去，用公司分配的账号登录（本机无需注册管理员） */
        return jhSwitchHost(base, { joined: true });
      }
      if(!p.code){
        $("jhAdminBox").hidden = false;
        throw new Error("这台共享主机还没有绑定管理员。请在主机窗口点「一键复制加入信息」，把地址和 6 位加入码一起粘贴进来。");
      }
      $("jhAdminBox").hidden = false;
      var account = String(($("jhAccount") && $("jhAccount").value) || "").trim() || "admin";
      var name = String(($("jhName") && $("jhName").value) || "").trim() || account;
      var pwd = String(($("jhPwd") && $("jhPwd").value) || "").trim();
      if(pwd.length < 4){
        try{ $("jhPwd").focus(); }catch(e){}
        throw new Error("请填写管理员密码（至少 4 位）：这台主机还没有管理员，需要创建老板账号，只需设置这一次");
      }
      return jhFetch(base + "/api/host/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ code: p.code, account: account, name: name, no: "A001", password: pwd })
      }, 10000).then(function(r){
        return r.text().then(function(txt){
          var d: Row = {}; try{ d = txt ? JSON.parse(txt) : {}; }catch(e){}
          if(!r.ok) throw new Error(d.error || ("绑定失败（HTTP " + r.status + "）"));
          return d;
        });
      }).then(function(d){
        if(!d || !d.token) throw new Error("共享主机没有返回登录凭证，请重试");
        return jhSwitchHost(base, {
          token: d.token,
          rememberToken: d.rememberToken || "",
          account: (d.user && d.user.account) || account
        });
      });
    }).then(function(){
      jhSetBusy(false);
      closeOverlay("joinHostOverlay");
    }).catch(function(err){
      jhSetBusy(false);
      var msg = (err && err.message) || "连接失败，请检查地址与加入信息";
      if(/Failed to fetch|NetworkError|Load failed|aborted|abort/i.test(msg)){
        msg = "无法连接到这台主机：请确认地址正确、共享主机已开启，并且两台电脑在同一局域网（或服务器可公网访问）";
      }
      jhErr(msg);
    });
  }
  if($("jhClose")) $("jhClose").addEventListener("click", function(){ closeOverlay("joinHostOverlay"); });
  if($("jhCancel")) $("jhCancel").addEventListener("click", function(){ closeOverlay("joinHostOverlay"); });
  if($("joinHostOverlay")) $("joinHostOverlay").addEventListener("click", function(e){ if(e.target === $("joinHostOverlay")) closeOverlay("joinHostOverlay"); });
  if($("jhRescanBtn")) $("jhRescanBtn").addEventListener("click", jhScanHosts);
  if($("jhConnect")) $("jhConnect").addEventListener("click", jhConnect);
  if($("jhJoinText")){
    $("jhJoinText").addEventListener("input", jhSyncAdminBox);
    $("jhJoinText").addEventListener("keydown", function(e){
      if((e.metaKey || e.ctrlKey) && e.key === "Enter"){ e.preventDefault(); jhConnect(); }
    });
  }
  if($("jhDiscovered")){
    $("jhDiscovered").addEventListener("click", function(e){
      var b = e.target.closest("[data-jh-host]");
      if(!b) return;
      var u = b.getAttribute("data-jh-host") || "";
      var ta = $("jhJoinText");
      if(ta){ ta.value = u; ta.focus(); }
      Array.prototype.forEach.call($("jhDiscovered").querySelectorAll(".jh-host"), function(x: Dyn){ x.classList.toggle("sel", x === b); });
      jhErr("");
      jhSyncAdminBox();
    });
  }

  /* 初始设置引导（安装 / 首次注册管理员后的 5 步向导：使用方式 / 企业信息 / 外观 / AI 接入 / 数据位置） */
  var OB_DONE_KEY = "emp_onboarding_v1";
  var OB_THEME_KEY = "emp_appearance_v1";
  var obState: Dyn = null;
  var OB_STEPS = [
    { t:"你打算怎么使用 EMP？", s:"选择数据库放在哪里、由哪台设备运行。只影响数据存放方式，之后随时可在「共享数据库设置」里更改。" },
    { t:"填写企业信息与 Logo", s:"这些内容会出现在采购订货单、对账单抬头和界面品牌位置；也可以先跳过，稍后在「设置 → 企业信息」里修改。" },
    { t:"选择界面外观", s:"挑一个顺眼的显示模式，点一下立即生效，之后可在「设置 → 外观」调整。" },
    { t:"让 AI 助手直接帮你干活", s:"填一次接入密钥，点一下「一键接入」，AI 就能帮你查库存、录产品、改价格。暂时不用可以跳过。" },
    { t:"数据存放与完成", s:"确认数据存放位置和即将生效的设置，全部完成后就可以开始使用了。" }
  ];
  function obReadTheme(){
    try{ var ap = JSON.parse(localStorage.getItem(OB_THEME_KEY) || "{}") || {}; return ap.theme || "light"; }catch(e){ return "light"; }
  }
  function obThemeLabel(t?: Dyn){ return t === "dark" ? "深色" : (t === "auto" ? "跟随系统" : "浅色"); }
  function obCheckSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  }
  function obRadioHtml(){ return '<span class="ob-radio">' + obCheckSvg() + '</span>'; }
  function obDefaultState(){
    var co = getCompanyProfile();
    return {
      step: 1, mode: "solo", hostBound: false, lanUrl: "",
      joinText: "", joinPwd: "",
      co: {
        name: (co.name && co.name !== DEFAULT_COMPANY.name) ? co.name : "",
        enName: (co.enName && co.enName !== DEFAULT_COMPANY.enName) ? co.enName : "",
        contact: co.contact || "",
        phone: co.phone || "",
        address: co.address || ""
      },
      logos: Array.isArray(co.logos) ? co.logos.slice(0, 5) : [],
      theme: obReadTheme(),
      aiKey: "", aiToolsData: null as Dyn, aiToolsLoading: false, aiDone: {},
      dir: "", dirLoaded: false, busy: false, msg: "", msgType: ""
    };
  }
  function obArtSolo(){
    return '<svg width="164" height="98" viewBox="0 0 164 98" fill="none" stroke-linecap="round" stroke-linejoin="round">'
      + '<rect x="44" y="14" width="76" height="48" rx="6" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M30 62h104l-7 12H37l-7-12Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M72 68h20" stroke="currentColor" stroke-width="1.6"/>'
      + '<ellipse cx="82" cy="31" rx="13" ry="5.5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>'
      + '<path d="M69 31v10c0 3 5.8 5.5 13 5.5s13-2.5 13-5.5V31" stroke="var(--accent)" stroke-width="1.6"/>'
      + '<path d="M69 36.5c0 3 5.8 5.5 13 5.5s13-2.5 13-5.5" stroke="var(--accent)" stroke-width="1.6"/>'
      + '</svg>';
  }
  function obArtHost(){
    return '<svg width="164" height="98" viewBox="0 0 164 98" fill="none" stroke-linecap="round" stroke-linejoin="round">'
      + '<rect x="60" y="10" width="46" height="34" rx="5" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M75 54h16M83 44v10" stroke="currentColor" stroke-width="1.6"/>'
      + '<ellipse cx="83" cy="24" rx="8.5" ry="4" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>'
      + '<path d="M74.5 24v7c0 2.2 3.8 4 8.5 4s8.5-1.8 8.5-4v-7" stroke="var(--accent)" stroke-width="1.5"/>'
      + '<rect x="14" y="46" width="28" height="34" rx="4" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<rect x="124" y="46" width="28" height="34" rx="4" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M48 40c-8 0-10 8-10 14M118 40c8 0 10 8 10 14" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="2.5 4"/>'
      + '<circle cx="42" cy="54" r="2" fill="var(--accent)"/><circle cx="122" cy="54" r="2" fill="var(--accent)"/>'
      + '<path d="M20 56h16M20 64h10M130 56h16M130 64h10" stroke="currentColor" stroke-width="1.5"/>'
      + '</svg>';
  }
  function obArtJoin(){
    return '<svg width="164" height="98" viewBox="0 0 164 98" fill="none" stroke-linecap="round" stroke-linejoin="round">'
      + '<rect x="18" y="16" width="38" height="64" rx="6" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M26 30h22M26 42h22M26 54h22M26 66h12" stroke="currentColor" stroke-width="1.5"/>'
      + '<circle cx="47" cy="66" r="2" fill="var(--accent)"/>'
      + '<path d="M64 48h28m0 0-6-6m6 6-6 6" stroke="var(--accent)" stroke-width="1.6"/>'
      + '<rect x="100" y="22" width="48" height="32" rx="5" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M94 54h60l-6 8H100l-6-8Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>'
      + '<path d="M112 34h16M112 41h24" stroke="currentColor" stroke-width="1.5"/>'
      + '</svg>';
  }
  function obStep1Html(){
    var m = obState.mode;
    function card(id: Dyn, title: Dyn, desc: Dyn, art: Dyn){
      return '<button type="button" class="ob-card' + (m === id ? " sel" : "") + '" data-ob-mode="' + id + '">'
        + '<div class="ob-card-art">' + art + '</div>'
        + '<div class="ob-card-body"><div><div class="ob-card-tt">' + title + '</div><div class="ob-card-desc">' + desc + '</div></div>' + obRadioHtml() + '</div>'
        + '</button>';
    }
    var cards = card("solo", "仅本机使用", "数据存放在这台电脑，默认仅本机可访问；适合一个人先把产品库用起来。", obArtSolo())
      + card("host", "本机作为共享主机", "这台电脑当共享数据库主机，同事安装同一个客户端就会自动连上你。", obArtHost())
      + card("join", "加入公司已有主机", "数据在另一台电脑、NAS、云服务器或机房，粘贴加入信息即可连上。", obArtJoin());
    var extra = "";
    if(m === "solo"){
      extra = '<div class="ob-subbox">最省心的用法：不用配置网络，数据只保存在这台电脑上。以后想给同事用，随时可在「共享数据库设置」开启局域网共享。</div>';
    } else if(m === "host"){
      if(obState.hostBound){
        extra = '<div class="ob-subbox ok"><strong>已开启局域网共享。</strong>同事在他们的电脑上安装同一个客户端后会自动搜到这台主机，也可以发给他们连接地址：'
          + '<div class="wiz-code" style="margin:8px 0">' + esc(obState.lanUrl || location.origin) + '</div>'
          + '<button type="button" class="ob-btn ob-btn-ghost" id="obCopyLanBtn" style="height:32px;padding:0 12px;font-size:12.5px">复制员工连接地址</button></div>';
      } else {
        extra = '<div class="ob-subbox">点「继续」会在这台电脑开启局域网共享，员工装同一个客户端后会自动发现并连接你。'
          + (window.EMP_DESKTOP ? '' : '（当前不是在桌面客户端里打开，无法自动开启；可以在桌面客户端中操作，或尝试下方完整向导。）') + '</div>';
      }
    } else {
      extra = '<div class="ob-form" style="grid-template-columns:1fr;max-width:640px;margin-top:16px">'
        + '<div class="ob-field"><label for="obJoinText">加入信息（共享主机地址 + 一次性加入码）</label>'
        + '<textarea id="obJoinText" class="ob-inp" rows="3" placeholder="粘贴例如：员工连接地址：http://192.168.1.50:8080  一次性加入码：123 456">' + esc(obState.joinText) + '</textarea></div>'
        + '<div class="ob-field"><label for="obJoinPwd">当前管理员密码（把老板账号同步到共享主机时用到）</label>'
        + '<input id="obJoinPwd" class="ob-inp" type="password" placeholder="输入你的管理员密码" autocomplete="current-password" value="' + esc(obState.joinPwd) + '"></div>'
        + '</div>'
        + '<div class="ob-note" style="margin-top:10px">主机可以在它的「共享数据库设置」里找到连接地址和一次性加入码；员工账号由主机分配，不需要在这里配置。</div>';
    }
    if(obState.msg) extra += '<div class="ob-subbox ' + (obState.msgType || "err") + '">' + esc(obState.msg) + '</div>';
    var foot = '<div class="ob-note" style="margin-top:18px">需要 NAS 盘、云服务器或公司机房部署？<button type="button" class="ob-link" id="obOpenShareWizardBtn" style="margin-left:6px">打开完整共享设置向导</button></div>';
    return '<div class="ob-grid ob-grid-3">' + cards + '</div>' + extra + foot;
  }
  function obLogosHtml(){
    if(!obState.logos.length) return "";
    return '<div class="ob-logo-thumbs">' + obState.logos.map(function(l: Dyn, i: Dyn){
      return '<div class="ob-logo-thumb"><img src="' + esc(l.url) + '" alt=""><button type="button" data-ob-logo-del="' + i + '" aria-label="移除 Logo">×</button></div>';
    }).join("") + '</div>';
  }
  function obStep2Html(){
    var c = obState.co;
    return '<div class="ob-form">'
      + '<div class="ob-field"><label for="obCoName">企业中文名称</label><input id="obCoName" class="ob-inp" type="text" placeholder="例如：深圳某某贸易有限公司" value="' + esc(c.name) + '"></div>'
      + '<div class="ob-field"><label for="obCoEnName">企业英文名称</label><input id="obCoEnName" class="ob-inp" type="text" placeholder="例如：Shenzhen XX Trading Co., Ltd." value="' + esc(c.enName) + '"></div>'
      + '<div class="ob-field"><label for="obCoContact">默认联系人</label><input id="obCoContact" class="ob-inp" type="text" placeholder="例如：张经理" value="' + esc(c.contact) + '"></div>'
      + '<div class="ob-field"><label for="obCoPhone">联系电话</label><input id="obCoPhone" class="ob-inp" type="text" placeholder="例如：138-0000-0000" value="' + esc(c.phone) + '"></div>'
      + '<div class="ob-field full"><label for="obCoAddress">企业 / 办公地址</label><input id="obCoAddress" class="ob-inp" type="text" placeholder="例如：某某省某某市某某路 100 号" value="' + esc(c.address) + '"></div>'
      + '<div class="ob-field full"><label>企业 Logo（可选 · 最多 5 张）</label>'
      + '<input id="obLogoFile" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" multiple hidden>'
      + '<button type="button" class="ob-logo-drop" id="obLogoDrop"><div><strong>点击上传企业 Logo</strong><span>自动替换侧栏图标、登录页与单据抬头，支持 PNG 透明底 / JPG / WebP / SVG</span></div></button>'
      + obLogosHtml()
      + '</div></div>'
      + (obState.msg ? '<div class="ob-subbox ' + (obState.msgType || "err") + '">' + esc(obState.msg) + '</div>'
          : '<div class="ob-note" style="margin-top:14px">不确定也没关系：可以先留空，随时在「设置 → 企业信息」里修改。</div>');
  }
  function obTpHtml(cls?: Dyn){
    return '<div class="ob-tp ' + cls + '"><div class="ob-tp-side"><i></i><i></i><i></i><i></i></div>'
      + '<div class="ob-tp-main"><b class="t1"></b><b class="t2"></b><b class="t3"></b><b class="t4"></b></div></div>';
  }
  function obStep3Html(){
    var items = [
      ["light", "浅色", "白底清爽，日常办公和打印预览最清晰"],
      ["dark", "深色", "夜间使用更护眼，降低屏幕亮度"],
      ["auto", "跟随系统", "跟随电脑系统外观自动切换浅色 / 深色"]
    ];
    return '<div class="ob-grid ob-grid-3">' + items.map(function(it){
      return '<button type="button" class="ob-card' + (obState.theme === it[0] ? " sel" : "") + '" data-ob-theme-pick="' + it[0] + '">'
        + '<div class="ob-card-art">' + obTpHtml(it[0]) + '</div>'
        + '<div class="ob-card-body"><div><div class="ob-card-tt">' + it[1] + '</div><div class="ob-card-desc">' + it[2] + '</div></div>' + obRadioHtml() + '</div>'
        + '</button>';
    }).join("") + '</div>'
      + (obState.msg ? '<div class="ob-subbox ' + (obState.msgType || "err") + '">' + esc(obState.msg) + '</div>'
          : '<div class="ob-note" style="margin-top:14px">点一下即可实时预览效果；打印单据始终使用浅色样式，不受影响。</div>');
  }
  function obStep4Html(){
    var canDesk = !!(window.EMP_DESKTOP && window.EMP_DESKTOP.aiQuickSetup);
    var toolsHtml = "";
    if(!SERVER_MODE){
      toolsHtml = '<div class="ob-subbox">当前未连接服务端，无法生成密钥；请启动 EMP 服务端后再接入 AI。</div>';
    } else if(!canDesk){
      toolsHtml = '<div class="ob-subbox">网页版不提供一键写入配置：可以先把 <strong>sk_emp_...</strong> 密钥复制保存，装好桌面客户端后，在「设置 → AI Agent 接入」里点一下就能自动写入 Cursor、WorkBuddy、AccioWork 等工具。</div>';
    } else if(obState.aiToolsLoading){
      toolsHtml = '<div class="ob-note" style="margin-top:14px">正在检测这台电脑已安装的 AI 工具…</div>';
    } else {
      var data = obState.aiToolsData;
      var list = (data && Array.isArray(data.tools)) ? data.tools.filter(function(t: Dyn){ return t.installed; }) : [];
      if(list.length){
        toolsHtml = '<div class="ob-field" style="margin-top:20px"><label style="font-size:13px;font-weight:650;color:var(--ink)">第 2 步：点一下「一键接入」，自动写好配置</label>'
          + '<div class="ob-note">只显示这台电脑已安装的 AI 工具；会自动放好桥接文件并合并写入配置，不会覆盖你原来配的其他工具。</div>'
          + '<div class="ob-tools">' + list.map(function(t: Dyn){
              var done = !!obState.aiDone[t.id];
              return '<button type="button" class="ob-tool' + (done ? " done" : "") + '" data-ob-tool="' + esc(t.id) + '"' + (done ? " disabled" : "")
                + '><span class="ob-tool-l">' + esc(t.name) + '</span><span class="ob-tool-r">' + (done ? "已接入 ✓" : "一键接入") + '</span></button>';
            }).join("") + '</div><div class="ob-msg" id="obAiMsg"></div></div>';
      } else {
        toolsHtml = '<div class="ob-subbox">这台电脑上暂未检测到已安装的 AI 工具（支持 Cursor、WorkBuddy、AccioWork、Antigravity、TRAE、Codex 等 12 家）。可以先生成密钥保存，装好工具后再到「AI Agent 接入」里一键配置。</div>';
      }
    }
    var keyField = '<div class="ob-field"><label for="obAiKey">AI 接入密钥（sk_emp_...）</label>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<input id="obAiKey" class="ob-inp" style="flex:1;min-width:180px" type="text" autocomplete="off" spellcheck="false" placeholder="粘贴已有密钥，或点右侧生成一个" value="' + esc(obState.aiKey) + '">'
      + ((SERVER_MODE && hasPerm("role:manage")) ? '<button type="button" class="ob-btn ob-btn-ghost" id="obGenKeyBtn" style="height:42px">生成密钥</button>' : '')
      + '<button type="button" class="ob-btn ob-btn-ghost" id="obCopyKeyBtn" style="height:42px">复制</button>'
      + '</div><div class="ob-note">密钥只保存在这台电脑和你的服务端上；之后可在「设置 → AI Agent 接入」查看或吊销。</div></div>';
    return '<div class="ob-form" style="grid-template-columns:1fr;max-width:720px">' + keyField + '</div>' + toolsHtml;
  }
  function obModeSummary(){
    if(obState.mode === "host") return obState.hostBound ? ("本机作为共享主机" + (obState.lanUrl ? "（" + obState.lanUrl + "）" : "")) : "本机作为共享主机（未开启）";
    if(obState.mode === "join") return "加入公司共享主机";
    return "仅本机使用";
  }
  function obCompanySummary(){
    var name = (obState.co.name || "").trim();
    if(!name && !obState.logos.length) return "暂未填写";
    return (name || "使用默认名称") + (obState.logos.length ? " · Logo " + obState.logos.length + " 张" : "");
  }
  function obAiSummary(){
    var n = 0; for(var k in obState.aiDone){ if(obState.aiDone[k]) n++; }
    if(n) return "已接入 " + n + " 个 AI 工具";
    if((obState.aiKey || "").trim()) return "已填写密钥，待接入工具";
    return "暂未配置";
  }
  function obStep5Html(){
    var dirText = obState.dirLoaded ? (obState.dir || "未设置") : "读取中…";
    var pickBtn = (SERVER_MODE && window.EMP_DESKTOP && window.EMP_DESKTOP.pickDataDir)
      ? '<button type="button" class="ob-btn ob-btn-ghost" id="obPickDirBtn" style="height:34px;padding:0 14px;font-size:12.5px">更改位置</button>' : '';
    var rows = [
      { k: "使用方式", v: obModeSummary(), go: "1" },
      { k: "企业信息", v: obCompanySummary(), go: "2" },
      { k: "界面外观", v: obThemeLabel(obState.theme), go: "3" },
      { k: "AI 助手", v: obAiSummary(), go: "4" }
    ];
    var sum = rows.map(function(r){
      var skip = r.v.indexOf("暂未") === 0 || r.v.indexOf("未配置") === 0;
      return '<div class="ob-sum-row"><span class="ob-sum-ic' + (skip ? " skip" : "") + '">' + (skip ? "–" : obCheckSvg()) + '</span>'
        + '<span class="ob-sum-l">' + r.k + '</span><span class="ob-sum-v">' + esc(r.v) + '</span>'
        + '<button type="button" class="ob-sum-edit" data-ob-goto="' + r.go + '">修改</button></div>';
    }).join("");
    return '<div class="ob-dirbox"><div><div class="ob-dirbox-t">当前数据存放位置</div><div class="ob-dirbox-p" id="obDirPath">' + esc(dirText) + '</div></div>' + pickBtn + '</div>'
      + '<div class="ob-summary">' + sum + '</div>'
      + (obState.msg ? '<div class="ob-subbox ' + (obState.msgType || "err") + '">' + esc(obState.msg) + '</div>'
          : '<div class="ob-note" style="margin-top:14px">全部设置随时都能在「设置」里修改；完成后就会用这里填写的内容生成企业抬头与品牌展示。</div>');
  }
  function obRender(){
    if(!obState) return;
    var i = Math.max(0, Math.min(4, obState.step - 1));
    if($("obNum")) $("obNum").textContent = obState.step + " / 5";
    var bars: Dyn = $("obBars") ? $("obBars").children : [];
    for(var b = 0; b < bars.length; b++) bars[b].className = (b < obState.step) ? "on" : "";
    if($("obTitle")) $("obTitle").textContent = OB_STEPS[i].t;
    if($("obSub")) $("obSub").textContent = OB_STEPS[i].s;
    var box = $("obContent");
    if(!box) return;
    if(obState.step === 1) box.innerHTML = obStep1Html();
    else if(obState.step === 2) box.innerHTML = obStep2Html();
    else if(obState.step === 3) box.innerHTML = obStep3Html();
    else if(obState.step === 4) box.innerHTML = obStep4Html();
    else box.innerHTML = obStep5Html();
    if($("obBack")) $("obBack").style.display = obState.step > 1 ? "" : "none";
    if($("obNext")){
      $("obNext").disabled = !!obState.busy;
      $("obNext").innerHTML = obState.step === 5 ? "完成设置" : '继续 <span class="ob-kbd">↵</span>';
    }
    if($("obBack")) $("obBack").disabled = !!obState.busy;
    if($("obLater")) $("obLater").disabled = !!obState.busy;
    if(obState.step === 4) obLoadAiToolsOnce();
    if(obState.step === 5) obLoadDirOnce();
  }
  function obGoto(n?: Dyn){
    if(!obState) return;
    obState.step = n;
    obState.msg = ""; obState.msgType = "";
    var body = $("obBody"); if(body) body.scrollTop = 0;
    obRender();
  }
  function obSetBusy(b?: Dyn){
    if(!obState) return;
    obState.busy = !!b;
    var nx = $("obNext"), bk = $("obBack"), lt = $("obLater");
    if(nx){ nx.disabled = !!b; if(b) nx.innerHTML = "处理中…"; }
    if(bk) bk.disabled = !!b;
    if(lt) lt.disabled = !!b;
    if(nx && !b) nx.innerHTML = obState.step === 5 ? "完成设置" : '继续 <span class="ob-kbd">↵</span>';
  }
  function obFinish(msg?: Dyn){
    try{ localStorage.setItem(OB_DONE_KEY, "1"); }catch(e){}
    if(obState) obState.busy = false;
    closeOverlay("onboardOverlay");
    if(msg) toast(msg);
  }
  function obGatherStep2(){
    if($("obCoName")) obState.co.name = $("obCoName").value.trim();
    if($("obCoEnName")) obState.co.enName = $("obCoEnName").value.trim();
    if($("obCoContact")) obState.co.contact = $("obCoContact").value.trim();
    if($("obCoPhone")) obState.co.phone = $("obCoPhone").value.trim();
    if($("obCoAddress")) obState.co.address = $("obCoAddress").value.trim();
  }
  function obSaveCompany(){
    return new Promise(function(resolve){
      var cur = getCompanyProfile();
      var next = Object.assign({}, cur, {
        name: obState.co.name || DEFAULT_COMPANY.name,
        enName: obState.co.enName || "",
        contact: obState.co.contact || "",
        phone: obState.co.phone || "",
        address: obState.co.address || "",
        logos: obState.logos.slice(0, 5)
      });
      state.meta = state.meta || {};
      state.meta.company = next;
      applyBrandLogos();
      var syncMap: Record<string, Dyn> = { name:"coNameInp", enName:"coEnNameInp", contact:"coContactInp", phone:"coPhoneInp", address:"coAddressInp" };
      Object.keys(syncMap).forEach(function(k){ var el = $(syncMap[k]); if(el) el.value = next[k] || ""; });
      if($("aboutModalCompanyName")) $("aboutModalCompanyName").textContent = next.name;
      if($("setAboutCompanyName")) $("setAboutCompanyName").textContent = next.name;
      if(SERVER_MODE){
        api("/api/meta", {method:"PUT", body:{company: next}}).then(function(res){
          if(res && res.meta) state.meta = Object.assign({}, state.meta, res.meta);
          resolve({ ok: true });
        }).catch(function(err){
          resolve({ ok: false, error: (err && err.message) || "保存企业信息失败" });
        });
      } else {
        if(typeof saveMetaStore === "function"){ try{ saveMetaStore(); }catch(e){} }
        resolve({ ok: true });
      }
    });
  }
  function obProcessLogo(file?: Dyn){
    return new Promise(function(resolve, reject){
      if(!file || !/^image\//i.test(file.type || "")) return reject(new Error("请选择有效的图片文件"));
      if(file.size > 15 * 1024 * 1024) return reject(new Error("单张 Logo 请控制在 15 MB 以内"));
      var reader = new FileReader();
      reader.onerror = function(){ reject(new Error("读取图片失败")); };
      reader.onload = function(){
        var img = new Image();
        img.onerror = function(){ reject(new Error("无法解析该图片格式")); };
        img.onload = function(){
          var w = img.naturalWidth || img.width || 256, h = img.naturalHeight || img.height || 256;
          var maxDim = 1000;
          if(/svg/i.test(file.type || "") && Math.max(w, h) < 512){
            var up = 512 / Math.max(1, Math.max(w, h)); w = Math.round(w * up); h = Math.round(h * up);
          } else if(w > maxDim || h > maxDim){
            var sc = Math.min(maxDim / w, maxDim / h); w = Math.max(1, Math.round(w * sc)); h = Math.max(1, Math.round(h * sc));
          }
          var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
          var ctx = cv.getContext("2d"); ctx.clearRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
          var lum = 0.35;
          try{
            var sw = Math.min(96, w), sh = Math.min(96, h);
            var scv = document.createElement("canvas"); scv.width = sw; scv.height = sh;
            var sctx = scv.getContext("2d"); sctx.drawImage(cv, 0, 0, sw, sh);
            var px = sctx.getImageData(0, 0, sw, sh).data, sum = 0, cnt = 0;
            for(var p = 0; p < px.length; p += 4){
              if(px[p + 3] >= 40){ sum += (0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255; cnt++; }
            }
            if(cnt > 0) lum = Math.round((sum / cnt) * 1000) / 1000;
          }catch(e){}
          var dataUrl = cv.toDataURL("image/png");
          if(dataUrl.length > 2.4 * 1024 * 1024){
            var wp = cv.toDataURL("image/webp", 0.92);
            if(/^data:image\/webp/i.test(wp)) dataUrl = wp;
          }
          var finish = function(finalUrl: Dyn){
            resolve({
              id: "logo_" + Date.now() + "_" + Math.random().toString(16).slice(2, 6),
              url: finalUrl, name: String(file.name || "logo.png").slice(0, 100),
              width: w, height: h, aspect: Math.round((w / Math.max(1, h)) * 100) / 100, luminance: lum, slot: "auto"
            });
          };
          if(SERVER_MODE){
            api("/api/upload-image", {method:"POST", body:{dataUrl: dataUrl, fileName: file.name || "logo.png"}})
              .then(function(r){ finish(r.url); }).catch(reject);
          } else finish(dataUrl);
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }
  function obHandleLogos(fileList?: Dyn){
    var files = Array.prototype.slice.call(fileList || []).filter(function(f: Dyn){ return /^image\//i.test(f.type || ""); });
    if(!files.length) return;
    var remain = 5 - obState.logos.length;
    if(remain <= 0){
      obState.msg = "最多可上传 5 张企业 Logo，请先移除不需要的图片"; obState.msgType = "err"; obRender(); return;
    }
    var picked = files.slice(0, remain);
    obState.msg = ""; obState.msgType = "";
    Promise.all(picked.map(obProcessLogo)).then(function(items){
      obState.logos = obState.logos.concat(items).slice(0, 5);
      obState.msg = "已添加 " + items.length + " 张 Logo，将在点「继续」时保存并应用";
      obState.msgType = "ok";
      obRender();
    }).catch(function(err){
      obState.msg = (err && err.message) || "Logo 处理失败"; obState.msgType = "err"; obRender();
    });
  }
  function obPickTheme(val?: Dyn){
    obState.theme = val;
    try{
      var ap = JSON.parse(localStorage.getItem(OB_THEME_KEY) || "{}") || {};
      ap.theme = val;
      localStorage.setItem(OB_THEME_KEY, JSON.stringify(ap));
    }catch(e){}
    var dummy = document.querySelector('#apThemeGrid [data-ap-theme="' + val + '"]');
    if(dummy){ try{ dummy.click(); }catch(e){} }
    else {
      var dark = (val === "dark") || (val === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.body.classList.toggle("theme-dark", !!dark);
      if(window.EMP_DESKTOP && window.EMP_DESKTOP.setTitleBarTheme) window.EMP_DESKTOP.setTitleBarTheme(!!dark);
    }
    obState.msg = ""; obState.msgType = "";
    obRender();
  }
  function obAiMsg(text: Dyn, kind?: Dyn){
    var m = $("obAiMsg");
    if(!m) return;
    m.style.color = kind === "err" ? "var(--red)" : (kind === "ok" ? "var(--green)" : "var(--ink-2)");
    m.textContent = text || "";
  }
  function obLoadAiToolsOnce(){
    if(!obState) return;
    if(window.EMP_DESKTOP && window.EMP_DESKTOP.getAiKey && !obState.aiKey){
      Promise.resolve(window.EMP_DESKTOP.getAiKey()).then(function(k){
        if(k && !obState.aiKey){ obState.aiKey = String(k); if($("obAiKey") && obState.step === 4) $("obAiKey").value = obState.aiKey; }
      }).catch(function(){});
    }
    if(obState.aiToolsData || obState.aiToolsLoading) return;
    if(!(window.EMP_DESKTOP && window.EMP_DESKTOP.aiQuickTools)) return;
    obState.aiToolsLoading = true;
    Promise.resolve(window.EMP_DESKTOP.aiQuickTools()).then(function(d){
      obState.aiToolsData = d || { tools: [], installed: [] };
      obState.aiToolsLoading = false;
      if(obState.step === 4) obRender();
    }).catch(function(){
      obState.aiToolsData = { tools: [], installed: [] };
      obState.aiToolsLoading = false;
      if(obState.step === 4) obRender();
    });
  }
  function obGenKey(){
    if(!SERVER_MODE || !hasPerm("role:manage")){ obAiMsg("仅管理员可生成接入密钥", "err"); return; }
    var btn = $("obGenKeyBtn");
    if(btn){ btn.disabled = true; btn.textContent = "生成中…"; }
    api("/api/ai-keys", {method:"POST", body:{account: state.currentUser.account, label:"初始设置"}}).then(function(res){
      var k = (res && res.apiKey) || "";
      if(btn){ btn.disabled = false; btn.textContent = "生成密钥"; }
      if(!k){ obAiMsg("生成失败：服务端未返回密钥", "err"); return; }
      obState.aiKey = k;
      if($("obAiKey")) $("obAiKey").value = k;
      if(window.EMP_DESKTOP && window.EMP_DESKTOP.saveAiKey){ try{ window.EMP_DESKTOP.saveAiKey(k); }catch(e){} }
      obAiMsg("已生成并填入密钥，请妥善保存；点下方「一键接入」就能写入 AI 工具。", "ok");
    }).catch(function(err){
      if(btn){ btn.disabled = false; btn.textContent = "生成密钥"; }
      obAiMsg((err && err.message) || "生成失败，请稍后重试", "err");
    });
  }
  function obRunAiQuick(tool: Dyn, btn?: Dyn){
    var key = String(($("obAiKey") ? $("obAiKey").value : obState.aiKey) || "").trim();
    if(!/^sk_emp_[A-Za-z0-9]{20,}$/.test(key)){
      obAiMsg("请先填入或生成 sk_emp_... 接入密钥", "err");
      var inp = $("obAiKey"); if(inp) inp.focus();
      return;
    }
    obState.aiKey = key;
    btn.disabled = true;
    var rt = btn.querySelector(".ob-tool-r"); if(rt) rt.textContent = "写入中…";
    obAiMsg("正在放好桥接文件并写入配置，请稍候…", "info");
    Promise.resolve(window.EMP_DESKTOP.saveAiKey ? window.EMP_DESKTOP.saveAiKey(key) : null).then(function(){
      return window.EMP_DESKTOP.aiQuickSetup({ tool: tool, apiKey: key });
    }).then(function(r){
      if(!r || !r.ok){
        btn.disabled = false; if(rt) rt.textContent = "一键接入";
        obAiMsg((r && r.error) || "接入失败，请稍后重试", "err");
        return;
      }
      obState.aiDone[tool] = true;
      btn.classList.add("done"); btn.disabled = true;
      if(rt) rt.textContent = "已接入 ✓";
      obAiMsg("已配好 " + r.name + "：" + r.restart + "（原配置如有已自动备份）", "ok");
      toast(r.name + " 已一键接入，重启后即可使用");
    }).catch(function(err){
      btn.disabled = false; if(rt) rt.textContent = "一键接入";
      obAiMsg((err && err.message) || "接入失败，请稍后重试", "err");
    });
  }
  function obLoadDirOnce(){
    if(!obState || obState.dirLoaded || !SERVER_MODE) return;
    obState.dirLoaded = true;
    api("/api/storage/config").then(function(d){
      obState.dir = (d && d.dataDir) || "";
      var el = $("obDirPath"); if(el) el.textContent = obState.dir || "未设置";
    }).catch(function(){
      var el = $("obDirPath"); if(el) el.textContent = "读取失败，稍后可在设置中查看";
    });
  }
  function obPickDir(){
    if(!(window.EMP_DESKTOP && window.EMP_DESKTOP.pickDataDir)){ toast("请在桌面客户端里更换存放位置", "error"); return; }
    window.EMP_DESKTOP.pickDataDir(obState.dir).then(function(p){
      if(!p || p.canceled || !p.path) return;
      return api("/api/storage/config", {method:"POST", body:{dataDir: p.path}}).then(function(d){
        obState.dir = (d && d.dataDir) || p.path;
        var el = $("obDirPath"); if(el) el.textContent = obState.dir + (d && d.migrated ? "（现有数据已自动迁移，不会丢）" : "");
        toast("数据存放位置已更新");
      });
    }).catch(function(err){ toast((err && err.message) || "更改存放位置失败", "error"); });
  }
  function obNext(){
    if(!obState || obState.busy) return;
    var step = obState.step;
    if(step === 1){
      if(obState.mode === "solo"){ obGoto(2); return; }
      if(obState.mode === "host"){
        if(obState.hostBound){ obGoto(2); return; }
        if(!(window.EMP_DESKTOP && typeof window.EMP_DESKTOP.localBindHost === "function")){
          obState.msg = "需要在本机桌面客户端里才能一键开启局域网共享；也可以点下方「打开完整共享设置向导」查看其他方式。";
          obState.msgType = "err"; obRender(); return;
        }
        obSetBusy(true);
        window.EMP_DESKTOP.localBindHost().then(function(r){
          obSetBusy(false);
          if(!r || !r.ok){ obState.msg = (r && r.error) || "开启局域网共享失败"; obState.msgType = "err"; obRender(); return; }
          obState.hostBound = true;
          obState.lanUrl = r.lanUrl || location.origin;
          obState.msg = ""; obState.msgType = "";
          obRender();
          toast("已开启局域网共享");
        }).catch(function(err){
          obSetBusy(false);
          obState.msg = (err && err.message) || "开启局域网共享失败"; obState.msgType = "err"; obRender();
        });
        return;
      }
      var raw = $("obJoinText") ? $("obJoinText").value : obState.joinText;
      var pwd = String(($("obJoinPwd") ? $("obJoinPwd").value : obState.joinPwd) || "").trim();
      var parsed = parseJoinText(raw);
      if(!parsed.url){ obState.msg = "请先粘贴共享主机的加入信息（地址 + 一次性加入码）"; obState.msgType = "err"; obRender(); return; }
      if(parsed.code && pwd.length < 4){ obState.msg = "请输入当前管理员密码，用于把老板账号同步到共享主机"; obState.msgType = "err"; obRender(); return; }
      obSetBusy(true);
      var chain: Promise<unknown> = Promise.resolve();
      if(parsed.code){
        chain = fetch(parsed.url + "/api/host/pair", {
          method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
          body: JSON.stringify({ code: parsed.code, account: state.currentUser.account, name: state.currentUser.name, no: state.currentUser.no, password: pwd })
        }).then(function(r){
          return r.text().then(function(txt){
            var d: Row = {}; try{ d = txt ? JSON.parse(txt) : {}; }catch(e){}
            if(!r.ok) throw new Error(d.error || ("HTTP " + r.status));
            return d;
          });
        });
      }
      chain.then(function(){ return switchToShareHost(parsed.url, pwd); }).then(function(ok){
        obSetBusy(false);
        if(ok === false) throw new Error("切换共享主机失败，请检查地址");
        obFinish("已切换到共享主机");
      }).catch(function(err){
        obSetBusy(false);
        obState.msg = (err && err.message) || "连接失败，请检查地址与加入信息"; obState.msgType = "err"; obRender();
      });
      return;
    }
    if(step === 2){
      obGatherStep2();
      obSetBusy(true);
      obSaveCompany().then(function(r: Row){
        obSetBusy(false);
        if(!r.ok){ obState.msg = r.error || "保存企业信息失败"; obState.msgType = "err"; obRender(); return; }
        obGoto(3);
      });
      return;
    }
    if(step === 3){ obGoto(4); return; }
    if(step === 4){
      if($("obAiKey")) obState.aiKey = $("obAiKey").value.trim();
      if(obState.aiKey && window.EMP_DESKTOP && window.EMP_DESKTOP.saveAiKey){ try{ window.EMP_DESKTOP.saveAiKey(obState.aiKey); }catch(e){} }
      obGoto(5); return;
    }
    obFinish("初始设置完成，欢迎使用 EMP");
  }
  function openOnboarding(){
    closeUserMenu();
    if(!state.currentUser || !isAdmin()){ toast("仅管理员（老板）账号可使用初始设置引导", "error"); return; }
    obState = obDefaultState();
    var mark = $("topLogoMark");
    if(mark && mark.src && $("obBrandMark")) $("obBrandMark").src = mark.src;
    obRender();
    openOverlay("onboardOverlay");
  }
  var obAutoChecked = false;
  /* 安装后首次登录（含老版本升级）自动带出一次初始设置引导；完成或「稍后设置」后不再自动弹 */
  function obMaybeAutoOpen(){
    if(obAutoChecked) return;
    obAutoChecked = true;
    try{
      if(localStorage.getItem(OB_DONE_KEY)) return;
      if(!state.currentUser || !isAdmin()) return;
      setTimeout(function(){
        try{
          if(localStorage.getItem(OB_DONE_KEY)) return;
          if(!state.currentUser || !isAdmin()) return;
          var ov = $("onboardOverlay");
          if(ov && ov.classList.contains("show")) return;
          openOnboarding();
        }catch(e){}
      }, 700);
    }catch(e){}
  }
  if($("obNext")) $("obNext").addEventListener("click", obNext);
  if($("obBack")) $("obBack").addEventListener("click", function(){
    if(!obState || obState.busy || obState.step <= 1) return;
    if(obState.step === 2) obGatherStep2();
    if(obState.step === 4 && $("obAiKey")) obState.aiKey = $("obAiKey").value.trim();
    obGoto(obState.step - 1);
  });
  if($("obLater")) $("obLater").addEventListener("click", function(){ if(obState && !obState.busy) obFinish(""); });
  if($("obContent")){
    $("obContent").addEventListener("click", function(e){
      if(!obState) return;
      var t = e.target;
      var b = t.closest("[data-ob-mode]");
      if(b){ obState.mode = b.getAttribute("data-ob-mode"); obState.msg = ""; obState.msgType = ""; obRender(); return; }
      b = t.closest("[data-ob-theme-pick]");
      if(b){ obPickTheme(b.getAttribute("data-ob-theme-pick")); return; }
      b = t.closest("[data-ob-logo-del]");
      if(b){ var di = Number(b.getAttribute("data-ob-logo-del")); if(di >= 0){ obState.logos.splice(di, 1); obRender(); } return; }
      if(t.closest("#obLogoDrop")){ if($("obLogoFile")) $("obLogoFile").click(); return; }
      b = t.closest("[data-ob-tool]");
      if(b){ obRunAiQuick(b.getAttribute("data-ob-tool"), b); return; }
      b = t.closest("[data-ob-goto]");
      if(b){ obGoto(Number(b.getAttribute("data-ob-goto"))); return; }
      if(t.closest("#obOpenShareWizardBtn")){ closeOverlay("onboardOverlay"); openShareWizard(); return; }
      if(t.closest("#obCopyLanBtn")){ copyText(obState.lanUrl || location.origin, t.closest("#obCopyLanBtn")); return; }
      if(t.closest("#obPickDirBtn")){ obPickDir(); return; }
      if(t.closest("#obGenKeyBtn")){ obGenKey(); return; }
      if(t.closest("#obCopyKeyBtn")){
        var kv = String(($("obAiKey") ? $("obAiKey").value : "") || "").trim();
        if(!kv){ obAiMsg("还没有密钥，先点「生成密钥」或粘贴一个", "err"); return; }
        copyText(kv, t.closest("#obCopyKeyBtn")); return;
      }
    });
    $("obContent").addEventListener("change", function(e){
      if(e.target && e.target.id === "obLogoFile") obHandleLogos(e.target.files);
    });
    $("obContent").addEventListener("input", function(e){
      if(!obState || !e.target) return;
      if(e.target.id === "obAiKey") obState.aiKey = e.target.value;
      else if(e.target.id === "obJoinText") obState.joinText = e.target.value;
      else if(e.target.id === "obJoinPwd") obState.joinPwd = e.target.value;
    });
  }
  document.addEventListener("keydown", function(e){
    var ov = $("onboardOverlay");
    if(!ov || !ov.classList.contains("show") || !obState || obState.busy) return;
    if(e.key === "Escape"){ obFinish(""); return; }
    if(e.key === "Enter" && !e.shiftKey){
      var t = e.target;
      if(t && t.tagName === "TEXTAREA") return;
      if(t && t.closest && t.closest("button")) return;
      e.preventDefault();
      obNext();
    }
  });
  if($("deskOnboardBtn")) $("deskOnboardBtn").addEventListener("click", function(){
    var pop = $("deskUserPop"); if(pop) pop.classList.remove("open");
    openOnboarding();
  });
  if($("mMeOnboardBtn")) $("mMeOnboardBtn").addEventListener("click", openOnboarding);

  /* 桌面软件 / 手机软件 原生外壳检测与交互绑定（普通网页访问完全不受影响） */
  (function initNativeAppShell(){
    var params = new URLSearchParams(window.location.search || "");
    var appParam = params.get("app");
    var isStandalonePwa = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || (window.navigator && window.navigator.standalone === true);
    var isDesktopApp = appParam === "desktop" || !!window.EMP_DESKTOP;
    var isPdaApp = appParam === "pda" || !!window.EMPPda;
    var isMobileApp = appParam === "mobile" || isPdaApp || !!window.Capacitor || (isStandalonePwa && window.innerWidth <= 920);
    if(isDesktopApp) document.body.classList.add("app-desktop");
    else if(isMobileApp) document.body.classList.add("app-mobile");
    if(isPdaApp) document.body.classList.add("app-pda");
    if(isDesktopApp && window.EMP_DESKTOP && window.EMP_DESKTOP.onServerStatus){
      var lastStatusMode = "";
      window.EMP_DESKTOP.onServerStatus(function(st){
        if(!st || !st.mode || st.mode === lastStatusMode) return;
        lastStatusMode = st.mode;
        setTimeout(function(){
          if(st.mode === "shared") toast("已自动连接共享主机，无需手动配置地址");
          else if(st.mode === "builtin") toast("已切换为本机数据模式，联网后会自动重连共享主机");
        }, 600);
      });
    }
    if(isDesktopApp && ((window.EMP_DESKTOP && window.EMP_DESKTOP.platform === "darwin") || /Mac/i.test(navigator.platform || ""))){
      document.body.classList.add("os-mac");
    }else if(isDesktopApp && ((window.EMP_DESKTOP && window.EMP_DESKTOP.platform === "win32") || /Win/i.test(navigator.platform || ""))){
      document.body.classList.add("os-win");
    }
    // Windows 自绘窗口按钮：最小化 / 最大化-还原 / 关闭（不再使用会画出白色块的系统 titleBarOverlay）
    if(isDesktopApp && document.body.classList.contains("os-win") && window.EMP_DESKTOP && window.EMP_DESKTOP.winControl){
      var winMaxBtn = $("winMaxBtn");
      var setWinMaxed = function(maxed: Dyn){
        if(!winMaxBtn) return;
        winMaxBtn.classList.toggle("is-max", !!maxed);
        var label = maxed ? "向下还原" : "最大化";
        winMaxBtn.title = label;
        winMaxBtn.setAttribute("aria-label", label);
      };
      var winAct = function(action: Dyn){
        try{
          Promise.resolve(window.EMP_DESKTOP.winControl(action)).then(function(r){
            if(r && typeof r.maximized === "boolean") setWinMaxed(r.maximized);
          }).catch(function(){});
        }catch(e){}
      };
      if($("winMinBtn")) $("winMinBtn").addEventListener("click", function(){ winAct("minimize"); });
      if(winMaxBtn) winMaxBtn.addEventListener("click", function(){ winAct("maximize"); });
      if($("winCloseBtn")) $("winCloseBtn").addEventListener("click", function(){ winAct("close"); });
      if(window.EMP_DESKTOP.getWinState){
        try{ Promise.resolve(window.EMP_DESKTOP.getWinState()).then(function(r){ if(r) setWinMaxed(r.maximized); }).catch(function(){}); }catch(e){}
      }
      if(window.EMP_DESKTOP.onWinState){
        window.EMP_DESKTOP.onWinState(function(st){ if(st) setWinMaxed(st.maximized); });
      }
    }

    var deskDock = $("deskUserDock"), deskPop = $("deskUserPop");
    if(deskDock && deskPop){
      deskDock.addEventListener("click", function(e){
        e.stopPropagation();
        deskPop.classList.toggle("open");
      });
      document.addEventListener("click", function(e){
        if(!e.target.closest("#deskUserDock") && !e.target.closest("#deskUserPop")) deskPop.classList.remove("open");
      });
    }
    var closeDeskPop = function(){ if(deskPop) deskPop.classList.remove("open"); };
    if($("deskLanBtn")) $("deskLanBtn").addEventListener("click", function(){ closeDeskPop(); openLanInfoModal(); });
    if($("deskBackupBtn")) $("deskBackupBtn").addEventListener("click", function(){ closeDeskPop(); downloadServerBackup(); });
    if($("deskShareBtn")) $("deskShareBtn").addEventListener("click", function(){ closeDeskPop(); openShareWizard(); });
    if($("shareClose")) $("shareClose").addEventListener("click", function(){ closeOverlay("shareOverlay"); });
    if($("shareBindBtn")) $("shareBindBtn").addEventListener("click", bindShareHost);
    if($("shareConnectBtn")) $("shareConnectBtn").addEventListener("click", function(){ shareErr(""); switchToShareHost($("shareHostUrl").value); });
    if($("shareCopyBtn")) $("shareCopyBtn").addEventListener("click", function(){
      var u = normalizeShareUrl($("shareHostUrl").value) || window.location.origin;
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(u).then(function(){ toast("员工连接地址已复制：" + u); }); }
      else toast("员工连接地址：" + u);
    });
    if($("shareDiscovered")) $("shareDiscovered").addEventListener("click", function(e){
      var b = e.target.closest("[data-share-pick]");
      if(b){ $("shareHostUrl").value = b.getAttribute("data-share-pick"); shareErr(""); }
    });
    function checkAppUpdate(){
      var curVer = "{{APP_VERSION}}", curBuild = "2026.12.26";
      var checkRemoteRelease = function(localVer: Dyn, localBuild: Dyn){
        if(!(window.EMP_DESKTOP && window.EMP_DESKTOP.getUpdateConfig)){
          toast("当前已是最新版本（v" + localVer + " · Build " + localBuild + "）");
          return;
        }
        window.EMP_DESKTOP.getUpdateConfig().then(function(ucfg){
          if(!ucfg || !ucfg.enabled || !ucfg.repo){
            toast("当前已是最新版本（v" + localVer + " · Build " + localBuild + "）");
            return;
          }
          fetch("https://api.github.com/repos/" + ucfg.repo + "/releases/latest", {cache:"no-store"})
            .then(function(r){ return r.ok ? r.json() : null; })
            .then(function(rel){
              var tag = rel && rel.tag_name ? String(rel.tag_name).replace(/^v/i, "") : "";
              if(tag && tag !== localVer){
                toast("发现新版本 v" + tag + "，正在打开下载页…");
                if(rel.html_url) window.open(rel.html_url, "_blank");
              }else{
                toast("当前已是最新版本（v" + localVer + " · Build " + localBuild + "）");
              }
            }).catch(function(){
              toast("当前已是最新版本（v" + localVer + " · Build " + localBuild + "）");
            });
        }).catch(function(){
          toast("当前已是最新版本（v" + localVer + " · Build " + localBuild + "）");
        });
      };
      if(!SERVER_MODE){
        checkRemoteRelease(curVer, curBuild);
        return;
      }
      toast("正在检查主机版本…");
      fetch("/api/health", {cache:"no-store"}).then(function(r){ return r.json(); }).then(function(d){
        var sv = (d && d.version) || curVer, sb = (d && d.build) || curBuild;
        if(sv !== curVer || sb !== curBuild){
          toast("发现主机新版本 v" + sv + "，正在刷新同步…");
          setTimeout(function(){ window.location.reload(); }, 900);
        }else{
          checkRemoteRelease(sv, sb);
        }
      }).catch(function(){
        toast("检查更新失败，请确认与局域网主机连接正常", "error");
      });
    }
    /* 网页端下载客户端（服务端本地安装包目录，离线可用） */
    function fmtClientSize(bytes: Dyn){
      var n = Number(bytes) || 0;
      if(n < 1024) return n + " B";
      if(n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
      return (n / (1024 * 1024)).toFixed(1) + " MB";
    }
    function detectClientPlatform(){
      var ua = navigator.userAgent || "";
      if(/Windows/i.test(ua)) return "win";
      if(/Android/i.test(ua)) return "android";
      if(/Macintosh|Mac OS X/i.test(ua)) return "mac-arm64";
      if(/Linux/i.test(ua)) return "linux-deb";
      return "win";
    }
    function openClientDownloadModal(){
      if(!$("clientDownloadOverlay")) return;
      openOverlay("clientDownloadOverlay");
      var hint = $("clientDownloadHint"), list = $("clientDownloadList"), extBox = $("clientDownloadExternal");
      hint.textContent = "正在读取可用安装包…";
      list.innerHTML = "";
      extBox.innerHTML = "";
      extBox.hidden = true;
      if(!SERVER_MODE){
        hint.textContent = "离线预览模式无法下载客户端，请连接服务端后使用。";
        return;
      }
      var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, 8000) : null;
      var reqOpts: RequestInit = {cache:"no-store"};
      if(ctrl) reqOpts.signal = ctrl.signal;
      fetch("/api/client-packages", reqOpts).then(function(r){
        if(!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).then(function(d){
        if(timer) clearTimeout(timer);
        var pkgs = (d && Array.isArray(d.packages)) ? d.packages : [];
        var externalUrl = (d && d.externalUrl) || "";
        var rec = detectClientPlatform();
        if(!pkgs.length && !externalUrl){
          hint.textContent = "当前服务端未内置安装包，请联系管理员获取安装文件（可将安装包放入数据目录的 client-packages 文件夹）。";
          return;
        }
        hint.textContent = "选择与你设备对应的安装包，下载后双击安装即可；覆盖安装不会删除已有数据。";
        if(pkgs.length){
          var ordered = pkgs.slice().sort(function(a: Dyn,b: Dyn){ return (a.platform === rec ? -1 : 0) - (b.platform === rec ? -1 : 0); });
          ordered.forEach(function(p: Dyn){
            var row = document.createElement("a");
            row.className = "m-me-row";
            row.href = p.url;
            row.setAttribute("download", p.filename || "");
            row.style.textDecoration = "none";
            row.style.borderRadius = "10px";
            var isRec = p.platform === rec;
            if(isRec) row.style.background = "var(--surface-subtle)";
            var l = document.createElement("span");
            l.textContent = p.label + (isRec ? " · 推荐" : "");
            var r = document.createElement("span");
            r.className = "m-me-row-sub";
            r.textContent = (p.version ? "v" + p.version + " · " : "") + fmtClientSize(p.size) + " · 下载 ›";
            row.appendChild(l); row.appendChild(r);
            list.appendChild(row);
          });
        }else{
          var empty = document.createElement("div");
          empty.style.cssText = "font-size:13px;color:var(--ink-2)";
          empty.textContent = "服务端暂未内置安装包，可从官方下载页获取。";
          list.appendChild(empty);
        }
        if(externalUrl){
          extBox.hidden = false;
          var link = document.createElement("a");
          link.className = "btn btn-secondary";
          link.style.cssText = "width:100%;justify-content:center";
          link.href = externalUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "打开官方下载页 ↗";
          extBox.appendChild(link);
        }
      }).catch(function(e){
        if(timer) clearTimeout(timer);
        var reason = (e && e.name === "AbortError") ? "请求超时" : (e && e.message && e.message !== "Failed to fetch" ? e.message : "网络请求失败");
        hint.textContent = "读取安装包列表失败（" + reason + "）。请确认访问地址与服务端一致，或联系管理员。";
      });
    }
    function closeClientDownloadModal(){ if($("clientDownloadOverlay")) closeOverlay("clientDownloadOverlay"); }
    if($("clientDownloadClose")) $("clientDownloadClose").addEventListener("click", closeClientDownloadModal);
    if($("clientDownloadOverlay")) $("clientDownloadOverlay").addEventListener("click", function(e){ if(e.target === this) closeClientDownloadModal(); });
    ["loginDownloadClientBtn","setDownloadClientBtn","deskDownloadClientBtn","mMeDownloadClientBtn","topDownloadClientBtn"].forEach(function(id){
      if($(id)) $(id).addEventListener("click", function(){ if(deskPop) deskPop.classList.remove("open"); openClientDownloadModal(); });
    });
    /* 设置 / 外观 / 意见反馈 / 切换账号 全端共用逻辑 */
    var PREFS_KEY = "emp_prefs_v1", AP_KEY = "emp_appearance_v1", FB_LOCAL_KEY = "emp_feedback_v1";
    var FONT_SCALES: Record<string, Dyn> = { 1:{z:"0.92", label:"小（92%）"}, 2:{z:"1", label:"默认（100%）"}, 3:{z:"1.05", label:"中大（105%）"}, 4:{z:"1.10", label:"大（110%）"}, 5:{z:"1.16", label:"特大（116%）"} };
    var LANG_NAV: Record<string, Dyn> = {
      "zh-CN": { overview:"概览看板", catalog:"产品目录", taxonomy:"分类与标签", inventory:"库存与预警", scan:"扫码出入库", suppliers:"供应商", orders:"采购订货单", bills:"账期账单", media:"图片素材", quality:"数据质量", audit:"变更记录", io:"导入与导出", accounts:"账号与权限" },
      "en": { overview:"Overview", catalog:"Products", taxonomy:"Categories", inventory:"Inventory", scan:"Scan Stock", suppliers:"Suppliers", orders:"Purchase Orders", bills:"Credit Bills", media:"Media Library", quality:"Data Quality", audit:"Audit Log", io:"Import / Export", accounts:"Accounts & Roles" }
    };
    var wakeLockSentinel: Dyn = null;
    function readPrefs(){ try{ return Object.assign({lang:"zh-CN", fontSize:2, pageSize:20, currency:"RMB", wakeLock:false, realtime:true, splash:true}, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}")); }catch(e){ return {lang:"zh-CN", fontSize:2, pageSize:20, currency:"RMB", wakeLock:false, realtime:true, splash:true}; } }
    function savePrefs(p: Dyn){ try{ localStorage.setItem(PREFS_KEY, JSON.stringify(p)); }catch(e){} }
    function applyPrefs(p?: Row){
      p = p || readPrefs();
      if(window.EMP_DESKTOP && window.EMP_DESKTOP.setLanguage) window.EMP_DESKTOP.setLanguage(p.lang || "zh-CN");
      var fs = FONT_SCALES[p.fontSize] || FONT_SCALES[2];
      document.documentElement.style.zoom = fs.z;
      if($("prefFontHint")) $("prefFontHint").textContent = "当前：" + fs.label;
      var dict = LANG_NAV[p.lang] || LANG_NAV["zh-CN"];
      document.querySelectorAll(".side-item[data-page]").forEach(function(btn){
        var pg = btn.getAttribute("data-page"), lbl = btn.querySelector(".s-label");
        if(lbl && dict[pg]) lbl.textContent = dict[pg];
      });
      if(p.pageSize && [20,50,100,200].indexOf(Number(p.pageSize)) >= 0){
        state.pageSize = Number(p.pageSize);
        if($("pageSizeLabel")) $("pageSizeLabel").textContent = state.pageSize + " 条/页";
        if($("pageSizeMenu")) $("pageSizeMenu").querySelectorAll(".ps-dd-opt").forEach(function(b){ b.classList.toggle("active", Number(b.getAttribute("data-ps")) === state.pageSize); });
      }
      if(p.currency && $("f_成本货币")) $("f_成本货币").value = p.currency;
      if(p.wakeLock && navigator.wakeLock && navigator.wakeLock.request){
        navigator.wakeLock.request("screen").then(function(s){ wakeLockSentinel = s; }).catch(function(){});
      }else if(!p.wakeLock && wakeLockSentinel){
        try{ wakeLockSentinel.release(); }catch(e){} wakeLockSentinel = null;
      }
      if(SERVER_MODE && state.currentUser){
        if(p.realtime === false) disconnectRealtimeSync();
        else connectRealtimeSync();
      }
    }
    function readAp(){ try{ return Object.assign({theme:"light", accent:"#0071E3", density:"normal"}, JSON.parse(localStorage.getItem(AP_KEY) || "{}")); }catch(e){ return {theme:"light", accent:"#0071E3", density:"normal"}; } }
    function applyAppearance(ap?: Row): void {
      ap = ap || readAp();
      var dark = ap.theme === "dark" || (ap.theme === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.body.classList.toggle("theme-dark", !!dark);
      if(window.EMP_DESKTOP && window.EMP_DESKTOP.setTitleBarTheme) window.EMP_DESKTOP.setTitleBarTheme(!!dark);
      document.body.classList.toggle("density-compact", ap.density === "compact");
      if(ap.accent){
        document.documentElement.style.setProperty("--accent", ap.accent);
        document.documentElement.style.setProperty("--blue", ap.accent);
      }
      document.querySelectorAll("[data-ap-theme]").forEach(function(b){ b.classList.toggle("btn-primary", b.getAttribute("data-ap-theme") === ap.theme); });
      document.querySelectorAll("[data-ap-density]").forEach(function(b){ b.classList.toggle("btn-primary", b.getAttribute("data-ap-density") === ap.density); });
      document.querySelectorAll("[data-ap-accent]").forEach(function(b){ b.style.borderColor = (b.getAttribute("data-ap-accent") === ap.accent) ? "var(--ink)" : "transparent"; });
      applyBrandLogos();
    }
    applyAppearance();
    applyPrefs();
    function syncFlatDd(key: string, val: string, labelMap?: Row): void {
      var box = document.querySelector('[data-flat-dd="'+key+'"]'); if(!box) return;
      var lbl = box.querySelector(".flat-dd-btn span");
      if(lbl) lbl.textContent = (labelMap && labelMap[val]) ? labelMap[val] : String(val);
      box.querySelectorAll(".flat-dd-opt").forEach(function(o){ o.classList.toggle("active", o.getAttribute("data-dd-val") === String(val)); });
    }
    function syncProfileAvatar(){
      var u = state.currentUser;
      paintAvatar($("profAvatar"), u);
      if($("profAvatarRemoveBtn")) $("profAvatarRemoveBtn").hidden = !avatarUrl(u);
    }
    function saveAvatarDataUrl(dataUrl: Dyn){
      var u = state.currentUser;
      if(!u) return;
      var done = function(updated: Dyn){
        state.currentUser = Object.assign({}, state.currentUser, { avatar: updated.avatar || "" });
        writeSession(state.currentUser);
        renderAuth(); syncProfileAvatar();
        if(state.pageId === "overview") updateHeroClock();
        toast("头像已更新");
      };
      if(SERVER_MODE){
        api("/api/me/avatar", { method:"POST", body: dataUrl ? { dataUrl: dataUrl } : { clear:true } }).then(function(d){
          done((d && d.user) || { avatar: d && d.url });
        }).catch(function(err){ toast((err && err.message) || "头像上传失败", "error"); });
        return;
      }
      var list = loadAccounts();
      var idx = list.findIndex(function(a){ return a.account === u.account; });
      if(idx >= 0){ list[idx].avatar = dataUrl || ""; saveAccounts(list); }
      done({ avatar: dataUrl || "" });
    }
    if($("profAvatarUploadBtn")) $("profAvatarUploadBtn").addEventListener("click", function(){
      if($("profAvatarFile")) $("profAvatarFile").click();
    });
    if($("profAvatarRemoveBtn")) $("profAvatarRemoveBtn").addEventListener("click", function(){
      saveAvatarDataUrl("");
    });
    if($("profAvatarFile")) $("profAvatarFile").addEventListener("change", function(e){
      var file = e.target.files && e.target.files[0];
      e.target.value = "";
      if(!file) return;
      if(!/^image\/(png|jpeg|webp)$/i.test(file.type)){ toast("仅支持 PNG / JPG / WebP 格式头像", "error"); return; }
      if(file.size > 2 * 1024 * 1024){ toast("头像大小不能超过 2 MB", "error"); return; }
      var reader = new FileReader();
      reader.onload = function(){ saveAvatarDataUrl(String(reader.result || "")); };
      reader.onerror = function(){ toast("读取头像文件失败", "error"); };
      reader.readAsDataURL(file);
    });
    function syncAllSettingsUI(){
      var p = readPrefs(), ap = readAp();
      syncFlatDd("lang", p.lang || "zh-CN", {"zh-CN":"简体中文", "en":"English"});
      syncFlatDd("pageSize", String(p.pageSize || 20), {"20":"20 条/页","50":"50 条/页","100":"100 条/页","200":"200 条/页"});
      syncFlatDd("currency", p.currency || "RMB");
      syncFlatDd("theme", ap.theme || "light", {light:"浅色", dark:"深色", auto:"跟随系统"});
      syncFlatDd("density", ap.density || "normal", {normal:"标准舒适", compact:"紧凑高密"});
      if($("prefFontSize")) $("prefFontSize").value = String(p.fontSize || 2);
      if($("prefWakeLock")) $("prefWakeLock").checked = !!p.wakeLock;
      if($("prefRealtime")) $("prefRealtime").checked = p.realtime !== false;
      if($("prefSplash")) $("prefSplash").checked = p.splash !== false;
      syncWeatherSelectorsUI();
      syncProfileAvatar();
      var cu = state.currentUser;
      if($("profAccountInp")) $("profAccountInp").value = (cu && cu.account) || "";
      if($("profNoInp")) $("profNoInp").value = (cu && cu.no) || "";
      if($("profRoleInp")) $("profRoleInp").value = cu ? roleLabel(cu.role) : "";
      if($("profNameInp")) $("profNameInp").value = (cu && cu.name) || "";
      if($("profPhoneInp")) $("profPhoneInp").value = (cu && cu.phone) || "";
      if($("setBackupZipBtn")) $("setBackupZipBtn").hidden = !(hasPerm("role:manage") && SERVER_MODE);
      if($("setNavAiBtn")) $("setNavAiBtn").hidden = !(hasPerm("role:manage") && SERVER_MODE);
      var co = getCompanyProfile();
      if($("coNameInp")) $("coNameInp").value = co.name || "";
      if($("coEnNameInp")) $("coEnNameInp").value = co.enName || "";
      if($("coAddressInp")) $("coAddressInp").value = co.address || "";
      if($("coContactInp")) $("coContactInp").value = co.contact || "";
      if($("coPhoneInp")) $("coPhoneInp").value = co.phone || "";
      if($("coEmailInp")) $("coEmailInp").value = co.email || "";
      if($("coWarehouseInp")) $("coWarehouseInp").value = co.warehouseText || "";
      if($("coWhContactInp")) $("coWhContactInp").value = co.warehouseContact || "";
      if($("aboutModalCompanyName")) $("aboutModalCompanyName").textContent = co.name || "示例企业有限公司";
      if($("setAboutCompanyName")) $("setAboutCompanyName").textContent = co.name || "示例企业有限公司";
      var canEditCo = hasPerm("role:manage") || hasPerm("tax:manage");
      ["coNameInp","coEnNameInp","coAddressInp","coContactInp","coPhoneInp","coEmailInp","coWarehouseInp","coWhContactInp"].forEach(function(id){
        if($(id)) $(id).disabled = !canEditCo;
      });
      if($("setSaveCompanyBtn")) $("setSaveCompanyBtn").hidden = !canEditCo;
      if($("coPermHint")) $("coPermHint").textContent = canEditCo ? "保存后立即同步到所有终端与采购订货单模板" : "仅管理员/主管可修改企业抬头信息（当前仅可查看）";
      var opAdmin = !!(state.currentUser && normalizeRoleId(state.currentUser.role) === "admin" && SERVER_MODE);
      if($("opCurrentInp")) $("opCurrentInp").value = String((co || {}).orderPrefix || "EMP");
      ["opNewInp","opConfirmInp","opConfirmChk"].forEach(function(id){ if($(id)) $(id).disabled = !opAdmin; });
      if($("opSaveBtn")) $("opSaveBtn").hidden = !opAdmin;
      if($("opPermHint")) $("opPermHint").textContent = opAdmin ? "仅管理员可修改，需二次确认" : "仅管理员可修改（当前仅可查看）";
      renderCompanyLogosUI();
      applyBrandLogos();
      /* 同步服务端数据存储路径与管理员迁移控制 */
      var isAdminServer = !!(SERVER_MODE && hasPerm("role:manage"));
      var isLocalDesk = !!(window.EMP_DESKTOP && (location.hostname === "127.0.0.1" || location.hostname === "localhost"));
      if($("setStorageEditRow")) $("setStorageEditRow").hidden = !isAdminServer;
      if($("setPickStorageDirBtn")) $("setPickStorageDirBtn").hidden = !(isAdminServer && isLocalDesk && window.EMP_DESKTOP.pickDataDir);
      if($("setOpenDataDirBtn")) $("setOpenDataDirBtn").hidden = !(isLocalDesk && window.EMP_DESKTOP.openLocalPath);
      if($("setDataDirText")){
        if(SERVER_MODE){
          api("/api/storage/config").then(function(info){
            if(info && info.dataDir){
              $("setDataDirText").textContent = info.dataDir + (info.isCustom ? "（已自定义路径）" : "（服务端项目默认目录）");
              if($("setStorageDirInp")) $("setStorageDirInp").value = info.dataDir;
              if($("setResetStorageDirBtn")) $("setResetStorageDirBtn").hidden = !info.isCustom;
            }
          }).catch(function(){ $("setDataDirText").textContent = "共享服务端 data/ 目录"; });
        }else{
          $("setDataDirText").textContent = "当前仅在浏览器本地预览（请启动公司服务端节点运行）";
        }
      }
      /* 同步手机端极简偏好设置页 */
      if($("mSetLangVal")) $("mSetLangVal").textContent = (p.lang === "en") ? "English" : "简体中文";
      var LANG_THEME_LABELS: Record<string, Dyn> = {light:"浅色", dark:"深色", auto:"跟随系统"};
      if($("mSetThemeVal")) $("mSetThemeVal").textContent = LANG_THEME_LABELS[ap.theme || "light"] || "浅色";
      var fShort: Record<string, Dyn> = {1:"小", 2:"默认", 3:"中大", 4:"大", 5:"特大"};
      if($("mSetFontVal")) $("mSetFontVal").textContent = fShort[p.fontSize || 2] || "默认";
      if($("mSetPageVal")) $("mSetPageVal").textContent = (p.pageSize || 20) + " 条/页";
      if($("mSetRealtime")) $("mSetRealtime").checked = p.realtime !== false;
      if($("mSetWakeLock")) $("mSetWakeLock").checked = !!p.wakeLock;
      if($("mSetSplash")) $("mSetSplash").checked = p.splash !== false;
      if($("mSetAiTutRow")) $("mSetAiTutRow").hidden = !SERVER_MODE;
      if($("mSetAiAdminRow")) $("mSetAiAdminRow").hidden = !(hasPerm("role:manage") && SERVER_MODE);
      if($("mSetBackupRow")) $("mSetBackupRow").hidden = !(hasPerm("role:manage") && SERVER_MODE);
      if($("mSetStorageRow")){
        $("mSetStorageRow").hidden = !SERVER_MODE;
        if(SERVER_MODE){
          api("/api/storage/config").then(function(info){
            if(info && info.dataDir && $("mSetStorageVal")) $("mSetStorageVal").textContent = info.dataDir;
          }).catch(function(){});
        }
      }
    }
    function switchSettingsTab(tab: Dyn){
      document.querySelectorAll("[data-set-tab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-set-tab") === tab); });
      document.querySelectorAll("[data-set-pane]").forEach(function(p){ p.hidden = p.getAttribute("data-set-pane") !== tab; });
      if(tab === "ai") loadAiKeysPanel();
    }
    function openSettingsModal(tab: Dyn){
      closeUserMenu(); closeDeskPop();
      syncAllSettingsUI();
      applyPrefs(); applyAppearance();
      var explicitTab = (typeof tab === "string" && tab) ? tab : "";
      if((window.innerWidth <= 680 || document.body.classList.contains("app-mobile")) && (!explicitTab || explicitTab === "general")){
        $("mobileSettingsOverlay").classList.add("show");
        return;
      }
      if($("mobileSettingsOverlay")) $("mobileSettingsOverlay").classList.remove("show");
      switchSettingsTab(explicitTab || "general");
      openOverlay("settingsOverlay");
    }
    if($("mSetBackBtn")) $("mSetBackBtn").addEventListener("click", function(){ $("mobileSettingsOverlay").classList.remove("show"); });
    if($("mSetLangRow")) $("mSetLangRow").addEventListener("click", function(){
      var p = readPrefs(); p.lang = (p.lang === "en") ? "zh-CN" : "en";
      savePrefs(p); applyPrefs(p); syncAllSettingsUI();
    });
    if($("mSetThemeRow")) $("mSetThemeRow").addEventListener("click", function(){
      var order = ["light","dark","auto"], ap = readAp();
      ap.theme = order[(order.indexOf(ap.theme || "light") + 1) % order.length];
      try{ localStorage.setItem(AP_KEY, JSON.stringify(ap)); }catch(e){}
      applyAppearance(ap); syncAllSettingsUI();
    });
    if($("mSetFontRow")) $("mSetFontRow").addEventListener("click", function(){
      var p = readPrefs(); p.fontSize = ((Number(p.fontSize) || 2) % 5) + 1;
      savePrefs(p); applyPrefs(p); syncAllSettingsUI();
    });
    if($("mSetPageRow")) $("mSetPageRow").addEventListener("click", function(){
      var opts = [20, 50, 100, 200], p = readPrefs();
      p.pageSize = opts[(opts.indexOf(Number(p.pageSize) || 20) + 1) % opts.length];
      savePrefs(p); applyPrefs(p); syncAllSettingsUI();
      if(state.pageId === "catalog") applyCatalogView();
    });
    ["mSetRealtime","mSetWakeLock","mSetSplash"].forEach(function(id){
      if($(id)) $(id).addEventListener("change", function(){
        var p = readPrefs();
        p.realtime = !!$("mSetRealtime").checked;
        p.wakeLock = !!$("mSetWakeLock").checked;
        p.splash = !!$("mSetSplash").checked;
        savePrefs(p); applyPrefs(p); syncAllSettingsUI();
      });
    });
    function openAppearanceModal(){ openSettingsModal("appearance"); }
    function collectAndApplyPrefs(){
      var p = readPrefs();
      if($("prefFontSize")) p.fontSize = Number($("prefFontSize").value) || 2;
      if($("prefWakeLock")) p.wakeLock = !!$("prefWakeLock").checked;
      if($("prefRealtime")) p.realtime = !!$("prefRealtime").checked;
      if($("prefSplash")) p.splash = !!$("prefSplash").checked;
      savePrefs(p); applyPrefs(p); syncAllSettingsUI();
      if(state.pageId === "catalog") applyCatalogView();
    }
    ["prefFontSize","prefWakeLock","prefRealtime","prefSplash"].forEach(function(id){
      if($(id)) $(id).addEventListener(id === "prefFontSize" ? "input" : "change", collectAndApplyPrefs);
    });
    document.querySelectorAll("[data-set-tab]").forEach(function(btn){
      btn.addEventListener("click", function(){ switchSettingsTab(btn.getAttribute("data-set-tab")); });
    });
    document.querySelectorAll(".flat-dd[data-flat-dd]").forEach(function(dd){
      var key = dd.getAttribute("data-flat-dd");
      var btn = dd.querySelector(".flat-dd-btn");
      btn.addEventListener("click", function(e){
        e.stopPropagation();
        var wasOpen = dd.classList.contains("open");
        document.querySelectorAll(".flat-dd.open").forEach(function(x){ x.classList.remove("open"); });
        if(!wasOpen) dd.classList.add("open");
      });
      dd.addEventListener("click", function(e){
        var opt = e.target.closest(".flat-dd-opt"); if(!opt) return;
        var val = opt.getAttribute("data-dd-val");
        dd.classList.remove("open");
        if(key === "lang" || key === "pageSize" || key === "currency"){
          var p = readPrefs();
          p[key] = (key === "pageSize") ? Number(val) : val;
          savePrefs(p); applyPrefs(p); syncAllSettingsUI();
          if(key === "pageSize" && state.pageId === "catalog") applyCatalogView();
        }else if(key === "theme" || key === "density"){
          var ap = readAp(); ap[key] = val;
          try{ localStorage.setItem(AP_KEY, JSON.stringify(ap)); }catch(err){}
          applyAppearance(ap); syncAllSettingsUI();
        }
      });
    });
    document.addEventListener("click", function(e){
      if(!e.target.closest(".flat-dd")) document.querySelectorAll(".flat-dd.open").forEach(function(x){ x.classList.remove("open"); });
    });
    if($("setSearchInput")) $("setSearchInput").addEventListener("input", function(){
      var q = ($("setSearchInput").value || "").trim().toLowerCase();
      if(q) switchSettingsTab("general");
      document.querySelectorAll("[data-set-pane='general'] .set-row").forEach(function(r){
        var txt = (r.textContent + " " + (r.getAttribute("data-set-kw") || "")).toLowerCase();
        r.style.display = (!q || txt.indexOf(q) >= 0) ? "" : "none";
      });
    });
    if($("setOpenLanBtn")) $("setOpenLanBtn").addEventListener("click", function(){ closeOverlay("settingsOverlay"); openLanInfoModal(); });
    if($("setOpenDataDirBtn")) $("setOpenDataDirBtn").addEventListener("click", function(){
      var dir = $("setStorageDirInp") ? $("setStorageDirInp").value.trim() : "";
      if(dir && window.EMP_DESKTOP && window.EMP_DESKTOP.openLocalPath) window.EMP_DESKTOP.openLocalPath(dir);
    });
    if($("setPickStorageDirBtn")) $("setPickStorageDirBtn").addEventListener("click", function(){
      if(!window.EMP_DESKTOP || !window.EMP_DESKTOP.pickDataDir) return;
      var cur = $("setStorageDirInp") ? $("setStorageDirInp").value.trim() : "";
      window.EMP_DESKTOP.pickDataDir(cur).then(function(res){
        if(res && !res.canceled && res.path && $("setStorageDirInp")) $("setStorageDirInp").value = res.path;
      }).catch(function(){});
    });
    function applyServerStoragePath(targetDir: Dyn){
      api("/api/storage/config", {method:"POST", body:{dataDir:targetDir}}).then(function(res){
        if(res && res.unchanged){ toast("路径未变化"); return; }
        syncAllSettingsUI();
        toast(res && res.migrated ? "服务端数据与图片已迁移至新路径并实时生效" : "服务端已切换至新数据目录并实时生效");
      }).catch(function(err){ toast((err && err.message) || "更改存储路径失败", "error"); });
    }
    if($("setApplyStorageDirBtn")) $("setApplyStorageDirBtn").addEventListener("click", function(){
      var val = $("setStorageDirInp") ? $("setStorageDirInp").value.trim() : "";
      if(!val){ toast("请填写或选择服务端目标目录", "error"); return; }
      applyServerStoragePath(val);
    });
    if($("setResetStorageDirBtn")) $("setResetStorageDirBtn").addEventListener("click", function(){
      applyServerStoragePath("__default__");
    });
    if($("setBackupZipBtn")) $("setBackupZipBtn").addEventListener("click", downloadServerBackup);
    function collectCompanyInputs(){
      var curCo = getCompanyProfile();
      return {
        name: ($("coNameInp") ? $("coNameInp").value.trim() : "") || curCo.name || DEFAULT_COMPANY.name,
        enName: $("coEnNameInp") ? $("coEnNameInp").value.trim() : (curCo.enName || ""),
        address: $("coAddressInp") ? $("coAddressInp").value.trim() : (curCo.address || ""),
        contact: $("coContactInp") ? $("coContactInp").value.trim() : (curCo.contact || ""),
        phone: $("coPhoneInp") ? $("coPhoneInp").value.trim() : (curCo.phone || ""),
        email: $("coEmailInp") ? $("coEmailInp").value.trim() : (curCo.email || ""),
        warehouseText: $("coWarehouseInp") ? $("coWarehouseInp").value.trim() : (curCo.warehouseText || ""),
        warehouseContact: $("coWhContactInp") ? $("coWhContactInp").value.trim() : (curCo.warehouseContact || ""),
        orderPrefix: String(curCo.orderPrefix || "").trim(),
        logos: Array.isArray(curCo.logos) ? curCo.logos.slice(0, 5) : []
      };
    }
    function persistCompanyProfile(nextCo: Dyn, okMsg: Dyn){
      state.meta.company = nextCo;
      applyBrandLogos();
      renderCompanyLogosUI();
      if(SERVER_MODE){
        return api("/api/meta", {method:"PUT", body:{company:nextCo}}).then(function(res){
          if(res && res.meta) state.meta = Object.assign({}, state.meta, res.meta);
          syncAllSettingsUI();
          if(okMsg) toast(okMsg);
        }).catch(function(err){ toast((err && err.message) || "保存企业信息失败", "error"); });
      }
      return saveMetaStore().then(function(){
        syncAllSettingsUI();
        if(okMsg) toast(okMsg);
      });
    }
    function renderCompanyLogosUI(){
      var grid = $("coLogoGrid"), drop = $("coLogoDrop"), hint = $("coLogoCountHint"), resetBtn = $("coLogoResetBtn");
      if(!grid || !drop) return;
      var co = getCompanyProfile();
      var logos = co.logos || [];
      var canEditCo = hasPerm("role:manage") || hasPerm("tax:manage");
      var isDark = document.body.classList.contains("theme-dark");
      var matched = matchBrandLogos(logos, isDark);
      drop.hidden = !canEditCo;
      drop.classList.toggle("is-full", logos.length >= 5);
      if(resetBtn) resetBtn.hidden = !(canEditCo && logos.length > 0);
      if(hint){
        hint.textContent = logos.length
          ? ("已上传 " + logos.length + " / 5 张 · 已自动匹配更换全站 UI 对应位置的 Logo")
          : "已上传 0 / 5 张 · 当前使用默认 EMP Logo";
      }
      if(!logos.length){
        grid.hidden = true;
        grid.innerHTML = "";
        return;
      }
      grid.hidden = false;
      grid.innerHTML = logos.map(function(l: Dyn, idx: Dyn){
        var uses = (matched.usageMap && matched.usageMap[l.id]) || [];
        var dimTxt = (l.width && l.height) ? (l.width + "×" + l.height) : "Logo";
        var shapeTxt = Number(l.aspect) >= 1.45 ? "横版" : (Number(l.aspect) <= 0.72 ? "竖版" : "方形");
        var toneTxt = Number(l.luminance) >= 0.70 ? "浅色反白" : "深色/彩色";
        var badgesHtml = uses.length
          ? uses.map(function(u: Dyn){ return '<span class="co-logo-badge">' + esc(u) + '</span>'; }).join("")
          : '<span class="co-logo-badge muted">备用未分配</span>';
        var optsHtml = LOGO_SLOTS.map(function(s){
          return '<option value="' + esc(s.id) + '"' + (l.slot === s.id ? ' selected' : '') + '>' + esc(s.label) + '</option>';
        }).join("");
        return '<div class="co-logo-card" data-co-logo-idx="' + idx + '">' +
          '<div class="co-logo-thumb" data-co-logo-preview="' + idx + '" title="点击放大预览">' +
            '<img src="' + esc(l.url) + '" alt="' + esc(l.name || ("Logo " + (idx + 1))) + '">' +
          '</div>' +
          '<div class="co-logo-meta"><span>' + esc(dimTxt + " · " + shapeTxt) + '</span><span>' + esc(toneTxt) + '</span></div>' +
          '<div class="co-logo-badges">' + badgesHtml + '</div>' +
          '<select class="co-logo-sel" data-co-logo-slot="' + idx + '"' + (canEditCo ? '' : ' disabled') + ' aria-label="Logo 用途">' + optsHtml + '</select>' +
          (canEditCo ? (
            '<div class="co-logo-acts">' +
              '<div style="display:flex;gap:4px">' +
                '<button class="co-logo-act" type="button" data-co-logo-move="-1" data-idx="' + idx + '"' + (idx === 0 ? ' disabled' : '') + ' title="前移">←</button>' +
                '<button class="co-logo-act" type="button" data-co-logo-move="1" data-idx="' + idx + '"' + (idx === logos.length - 1 ? ' disabled' : '') + ' title="后移">→</button>' +
              '</div>' +
              '<button class="co-logo-act danger" type="button" data-co-logo-del="' + idx + '">删除</button>' +
            '</div>'
          ) : '') +
        '</div>';
      }).join("");
    }
    function processLogoFile(file: Dyn){
      return new Promise(function(resolve, reject){
        if(!file || !/^image\//i.test(file.type || "")) return reject(new Error("请选择有效的图片文件"));
        if(file.size > 15 * 1024 * 1024) return reject(new Error("单张 Logo 请控制在 15 MB 以内"));
        var reader = new FileReader();
        reader.onerror = function(){ reject(new Error("读取图片失败")); };
        reader.onload = function(){
          var rawUrl = String(reader.result || "");
          var img = new Image();
          img.onerror = function(){ reject(new Error("无法解析该图片格式")); };
          img.onload = function(){
            var w = img.naturalWidth || img.width || 256;
            var h = img.naturalHeight || img.height || 256;
            var maxDim = 1000;
            if(/svg/i.test(file.type || "") && Math.max(w, h) < 512){
              var up = 512 / Math.max(1, Math.max(w, h));
              w = Math.round(w * up); h = Math.round(h * up);
            }else if(w > maxDim || h > maxDim){
              var sc = Math.min(maxDim / w, maxDim / h);
              w = Math.max(1, Math.round(w * sc)); h = Math.max(1, Math.round(h * sc));
            }
            var cv = document.createElement("canvas");
            cv.width = w; cv.height = h;
            var ctx = cv.getContext("2d");
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            var lum = 0.35;
            try{
              var sw = Math.min(96, w), sh = Math.min(96, h);
              var scv = document.createElement("canvas");
              scv.width = sw; scv.height = sh;
              var sctx = scv.getContext("2d");
              sctx.drawImage(cv, 0, 0, sw, sh);
              var px = sctx.getImageData(0, 0, sw, sh).data;
              var sum = 0, cnt = 0;
              for(var p = 0; p < px.length; p += 4){
                if(px[p + 3] >= 40){
                  sum += (0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255;
                  cnt++;
                }
              }
              if(cnt > 0) lum = Math.round((sum / cnt) * 1000) / 1000;
            }catch(e){}
            var dataUrl = cv.toDataURL("image/png");
            if(dataUrl.length > 2.4 * 1024 * 1024){
              var wp = cv.toDataURL("image/webp", 0.92);
              if(/^data:image\/webp/i.test(wp)) dataUrl = wp;
            }
            var finishItem = function(finalUrl: Dyn){
              resolve({
                id: "logo_" + Date.now() + "_" + Math.random().toString(16).slice(2, 6),
                url: finalUrl,
                name: String(file.name || "logo.png").slice(0, 100),
                width: w,
                height: h,
                aspect: Math.round((w / Math.max(1, h)) * 100) / 100,
                luminance: lum,
                slot: "auto"
              });
            };
            if(SERVER_MODE){
              api("/api/upload-image", {method:"POST", body:{dataUrl:dataUrl, fileName:file.name || "logo.png"}})
                .then(function(r){ finishItem(r.url); })
                .catch(reject);
            }else{
              finishItem(dataUrl);
            }
          };
          img.src = rawUrl;
        };
        reader.readAsDataURL(file);
      });
    }
    function handleCompanyLogoFiles(fileList: Dyn){
      var canEditCo = hasPerm("role:manage") || hasPerm("tax:manage");
      if(!canEditCo){ toast("仅管理员/主管可上传企业 Logo", "error"); return; }
      var co = getCompanyProfile();
      var curLogos = (co.logos || []).slice();
      var remain = 5 - curLogos.length;
      if(remain <= 0){ toast("最多可上传 5 张企业 Logo，请先删除不需要的图片", "error"); return; }
      var files: File[] = Array.prototype.slice.call(fileList || []).filter(function(f: File){ return /^image\//i.test(f.type || ""); });
      if(!files.length){ toast("请选择图片文件（PNG/JPG/WebP/SVG）", "error"); return; }
      var truncated = files.length > remain;
      files = files.slice(0, remain);
      if($("coLogoDropTitle")) $("coLogoDropTitle").textContent = "正在上传并智能匹配界面 Logo…";
      Promise.all(files.map(processLogoFile)).then(function(items){
        var nextCo = collectCompanyInputs();
        nextCo.logos = curLogos.concat(items).slice(0, 5);
        var msg = "已上传 " + items.length + " 张 Logo，并自动匹配更换界面 Logo" + (truncated ? "（已达 5 张上限）" : "");
        return persistCompanyProfile(nextCo, msg);
      }).catch(function(err){
        toast((err && err.message) || "Logo 上传失败", "error");
      }).then(function(){
        if($("coLogoDropTitle")) $("coLogoDropTitle").textContent = "点击或拖拽上传企业 Logo（支持 PNG 透明底 / JPG / WebP / SVG）";
        if($("coLogoFileInp")) $("coLogoFileInp").value = "";
      });
    }
    if($("coLogoDrop") && $("coLogoFileInp")){
      $("coLogoDrop").addEventListener("click", function(){
        if(getCompanyProfile().logos.length >= 5){ toast("最多上传 5 张 Logo，请先删除后再上传", "error"); return; }
        $("coLogoFileInp").click();
      });
      $("coLogoDrop").addEventListener("keydown", function(e){
        if(e.key === "Enter" || e.key === " "){ e.preventDefault(); $("coLogoDrop").click(); }
      });
      $("coLogoDrop").addEventListener("dragover", function(e){ e.preventDefault(); $("coLogoDrop").classList.add("dragover"); });
      $("coLogoDrop").addEventListener("dragleave", function(){ $("coLogoDrop").classList.remove("dragover"); });
      $("coLogoDrop").addEventListener("drop", function(e){
        e.preventDefault(); $("coLogoDrop").classList.remove("dragover");
        if(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) handleCompanyLogoFiles(e.dataTransfer.files);
      });
      $("coLogoFileInp").addEventListener("change", function(){
        if($("coLogoFileInp").files && $("coLogoFileInp").files.length) handleCompanyLogoFiles($("coLogoFileInp").files);
      });
    }
    if($("coLogoGrid")){
      $("coLogoGrid").addEventListener("change", function(e){
        var sel = e.target.closest("select[data-co-logo-slot]");
        if(!sel) return;
        var idx = Number(sel.getAttribute("data-co-logo-slot"));
        var val = sel.value;
        var nextCo = collectCompanyInputs();
        if(!nextCo.logos[idx]) return;
        if(val !== "auto"){
          nextCo.logos.forEach(function(item: Dyn, i: Dyn){ if(i !== idx && item.slot === val) item.slot = "auto"; });
        }
        nextCo.logos[idx].slot = val;
        persistCompanyProfile(nextCo, "已更新 Logo 匹配位置并同步界面");
      });
      $("coLogoGrid").addEventListener("click", function(e){
        var prev = e.target.closest("[data-co-logo-preview]");
        if(prev){
          var pIdx = Number(prev.getAttribute("data-co-logo-preview")) || 0;
          var logos = getCompanyProfile().logos || [];
          if(!logos.length) return;
          state.lbItems = logos.map(function(l: Dyn, i: Dyn){
            return { url: l.url, label: "企业 Logo " + (i + 1) + (l.name ? " · " + l.name : ""), tab: "Logo " + (i + 1), rawIdx: i };
          });
          state.lbIndex = Math.max(0, Math.min(pIdx, state.lbItems.length - 1));
          renderLightbox(); $("imageLightbox").classList.add("show"); document.body.style.overflow = "hidden";
          return;
        }
        var mv = e.target.closest("button[data-co-logo-move]");
        if(mv){
          var idx = Number(mv.getAttribute("data-idx"));
          var dir = Number(mv.getAttribute("data-co-logo-move"));
          var nextCo = collectCompanyInputs();
          var targetIdx = idx + dir;
          if(targetIdx < 0 || targetIdx >= nextCo.logos.length) return;
          var tmp = nextCo.logos[idx]; nextCo.logos[idx] = nextCo.logos[targetIdx]; nextCo.logos[targetIdx] = tmp;
          persistCompanyProfile(nextCo, "已调整 Logo 顺序并更新匹配");
          return;
        }
        var del = e.target.closest("button[data-co-logo-del]");
        if(del){
          var dIdx = Number(del.getAttribute("data-co-logo-del"));
          var nextCo2 = collectCompanyInputs();
          nextCo2.logos.splice(dIdx, 1);
          persistCompanyProfile(nextCo2, nextCo2.logos.length ? "已删除该 Logo 并重新匹配界面" : "已清空自定义 Logo，恢复默认品牌图标");
        }
      });
    }
    if($("coLogoResetBtn")) $("coLogoResetBtn").addEventListener("click", function(){
      var nextCo = collectCompanyInputs();
      nextCo.logos = [];
      persistCompanyProfile(nextCo, "已恢复默认 EMP Logo");
    });
    if($("setSaveCompanyBtn")) $("setSaveCompanyBtn").addEventListener("click", function(){
      persistCompanyProfile(collectCompanyInputs(), SERVER_MODE ? "企业抬头信息与 Logo 已保存并同步" : "企业抬头信息已保存（本地预览）");
    });
    if($("opSaveBtn")) $("opSaveBtn").addEventListener("click", function(){
      var msg = $("opMsg");
      var hint = function(t: Dyn, bad?: Dyn){
        if(!msg) return;
        msg.textContent = t;
        msg.style.color = bad ? "#DC2626" : "var(--ink-3, #8E96A4)";
      };
      if(!SERVER_MODE) return hint("订单前缀由共享主机管理，本地预览模式不可修改", true);
      var next = ($("opNewInp") ? $("opNewInp").value.trim() : "").toUpperCase();
      var again = ($("opConfirmInp") ? $("opConfirmInp").value.trim() : "").toUpperCase();
      var checked = !!($("opConfirmChk") && $("opConfirmChk").checked);
      if(/[0O1IL]/.test(next)) return hint("前缀不能包含易混淆字符 0 / O / 1 / I / L", true);
      if(!/^[A-HJ-NP-Z2-9]{2,6}$/.test(next)) return hint("前缀须为 2–6 位大写字母或数字，禁止中文、空格与连字符", true);
      if(!checked || again !== next) return hint("请勾选二次确认，并再次输入新前缀「" + next + "」", true);
      api("/api/company/order-prefix", {method:"PUT", body:{prefix:next, confirm:true, confirmText:next}}).then(function(d: Dyn){
        if(state.meta && state.meta.company) state.meta.company.orderPrefix = d.prefix;
        if($("opNewInp")) $("opNewInp").value = "";
        if($("opConfirmInp")) $("opConfirmInp").value = "";
        if($("opConfirmChk")) $("opConfirmChk").checked = false;
        syncAllSettingsUI();
        hint("历史单号不变，新单号使用新前缀（" + (d.oldPrefix || "") + " → " + (d.prefix || "") + "）；新前缀从 1 开始计数");
        toast("历史单号不变，新单号使用新前缀");
      }).catch(function(err: Dyn){ hint((err && err.message) || "修改失败", true); });
    });

    /* AI Agent 接入中心（API Key 管理、防换 IP 桥接器与手把手接入教程） */
    var aiPanelState = { tpl: "bridge", lastKey: "", lanBase: "", mdnsUrl: "" };
    var aiTutState = { conn: "bridge", tool: "antigravity", useAppEngine: false };
    function getAiBaseUrl(kind: Dyn){
      if(kind === "mdns" && aiPanelState.mdnsUrl) return aiPanelState.mdnsUrl;
      if(aiPanelState.lanBase) return aiPanelState.lanBase;
      return (location.origin && location.origin !== "null") ? location.origin : "http://主机IP:8080";
    }
    function buildBridgeJson(token: Dyn, useAppEngine: Dyn){
      var isWin = /win/i.test(navigator.platform || "") || (window.EMP_DESKTOP && window.EMP_DESKTOP.platform === "win32");
      var scriptPath = isWin ? "D:\\\\EMP\\\\emp-mcp-bridge.js" : "~/emp-mcp-bridge.js";
      var cmd = "node";
      var envObj = { EMP_API_KEY: token };
      if(useAppEngine){
        cmd = (window.EMP_DESKTOP && window.EMP_DESKTOP.execPath)
          ? window.EMP_DESKTOP.execPath
          : (isWin ? "C:\\\\Users\\\\你的用户名\\\\AppData\\\\Local\\\\Programs\\\\EMP\\\\EMP.exe"
                   : "/Applications/EMP.app/Contents/MacOS/EMP");
        envObj = Object.assign(envObj || {}, { ELECTRON_RUN_AS_NODE: "1", EMP_API_KEY: token });
      }
      return JSON.stringify({
        mcpServers: {
          "emp": {
            command: cmd,
            args: [scriptPath],
            env: envObj
          }
        }
      }, null, 2);
    }
    function buildAiSnippet(mode: Dyn, token: Dyn, useAppEngine: Dyn){
      var tok = token || "sk_emp_在此填入管理员签发的密钥";
      if(mode === "bridge") return buildBridgeJson(tok, useAppEngine);
      if(mode === "mdns" || mode === "ip"){
        var base = getAiBaseUrl(mode === "mdns" ? "mdns" : "ip");
        return JSON.stringify({
          mcpServers: {
            "emp": {
              url: base + "/mcp",
              headers: { Authorization: "Bearer " + tok }
            }
          }
        }, null, 2);
      }
      var ipBase = getAiBaseUrl("ip");
      if(mode === "codex"){
        return "# 粘贴到 ~/.codex/config.toml\n[mcp_servers.emp]\nurl = \"" + ipBase + "/mcp?apiKey=" + tok + "\"";
      }
      return "OpenAPI 3.0 导入地址：\n" + ipBase + "/api/openapi.json\n\n" +
             "AI 协作指南（Skill）：\n" + ipBase + "/api/ai/skill.md\n\n" +
             "鉴权请求头：\nAuthorization: Bearer " + tok;
    }
    function buildToolSnippet(tool: Dyn, conn: Dyn, tok: Dyn, useApp: Dyn){
      var obj;
      try {
        obj = JSON.parse(buildAiSnippet(conn === "bridge" ? "bridge" : conn, tok, useApp));
      } catch(e) { obj = { mcpServers: { emp: {} } }; }
      var entry = obj.mcpServers.emp;
      if(tool === "cline"){
        if(conn !== "bridge") entry.type = "streamableHttp";
        entry.disabled = false;
      } else if(tool === "codebuddy"){
        entry.type = conn === "bridge" ? "stdio" : "streamableHttp";
      } else if(tool === "gemini" && conn !== "bridge"){
        entry.httpUrl = entry.url; delete entry.url;
      }
      return JSON.stringify(obj, null, 2);
    }
    function renderAiConfigPreview(){
      var pre = $("aiConfigPreview"); if(!pre) return;
      pre.textContent = buildAiSnippet(aiPanelState.tpl, aiPanelState.lastKey, false);
      if($("aiDownloadBridgeBtn")){
        $("aiDownloadBridgeBtn").href = aiPanelState.lastKey
          ? ("/api/ai/bridge.js?key=" + encodeURIComponent(aiPanelState.lastKey))
          : "/api/ai/bridge.js";
      }
      document.querySelectorAll("[data-ai-tpl]").forEach(function(b){
        var act = b.getAttribute("data-ai-tpl") === aiPanelState.tpl;
        b.style.borderColor = act ? "var(--accent)" : "";
        b.style.color = act ? "var(--accent)" : "";
      });
    }
    function renderAiTutorial(){
      var tok = ($("aiTutKeyInp") ? $("aiTutKeyInp").value.trim() : "") || aiPanelState.lastKey || "sk_emp_在此填入管理员给你的密钥";
      var conn = aiTutState.conn;
      var tool = aiTutState.tool;
      var useApp = !!($("aiTutUseAppEngine") && $("aiTutUseAppEngine").checked);
      if($("aiTutEngineRow")) $("aiTutEngineRow").style.display = (conn === "bridge" && tool !== "doubao" && tool !== "coze") ? "flex" : "none";
      if($("aiTutDlBridgeBtn")){
        $("aiTutDlBridgeBtn").style.display = (conn === "bridge" && tool !== "doubao" && tool !== "coze") ? "inline-flex" : "none";
        $("aiTutDlBridgeBtn").href = (tok && tok.indexOf("sk_emp_") === 0 && tok.indexOf("在此") < 0)
          ? ("/api/ai/bridge.js?key=" + encodeURIComponent(tok))
          : "/api/ai/bridge.js";
      }
      document.querySelectorAll("[data-ai-tut-conn]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-ai-tut-conn") === conn); });
      document.querySelectorAll("[data-ai-tut-tool]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-ai-tut-tool") === tool); });

      var isWin = /win/i.test(navigator.platform || "") || (window.EMP_DESKTOP && window.EMP_DESKTOP.platform === "win32");
      var savedHint = isWin ? "D:\\EMP\\emp-mcp-bridge.js（并把下方 args 里的路径改成你实际保存的位置）" : "你电脑的用户目录（例如 ~/emp-mcp-bridge.js，或把下面 args 路径改成你放的位置）";
      var bridgeStep = conn === "bridge"
        ? ("点击下方 <b>「下载桥接文件」</b>，保存到 " + savedHint + "。<i>（它会自动在公司局域网找主机，以后断电重启换 IP 也不用改任何配置）</i>")
        : (conn === "mdns" ? "直接复制下方 <code>.local</code> 主机名配置即可（不需要下载任何文件；如果公司网络屏蔽了主机名，请改回「防断电免固定 IP」）。"
                          : "直接复制下方当前局域网 IP 配置（注意：若明天断电重启主机 IP 变了，需重新复制新地址）。");

      var headingMap: Record<string, Dyn> = {
        antigravity: "Antigravity · 接入步骤",
        workbuddy: "WorkBuddy · 接入步骤",
        acciowork: "AccioWork · 接入步骤",
        trae: "TRAE（国内版 / 国际版）· 接入步骤",
        codex: "Codex · 接入步骤",
        claude: "Claude · 接入步骤",
        cursor: "Cursor · 接入步骤",
        cline: "Cline（VS Code）· 接入步骤",
        codebuddy: "腾讯 CodeBuddy · 接入步骤",
        gemini: "Gemini CLI · 接入步骤",
        windsurf: "Windsurf · 接入步骤",
        doubao: "豆包 / 千问办公 · 接入说明",
        coze: "扣子（Coze）及其他平台 · 接入步骤"
      };
      var codeText = buildAiSnippet(conn === "bridge" ? "bridge" : conn, tok, useApp);
      var steps = [];
      var hint = "不会找配置文件时，也可以把下面整段内容直接发给你的本地 AI 助手，让它自己帮你配进 MCP 里。";

      if(tool === "antigravity"){
        steps = [bridgeStep, "打开 <b>Antigravity</b>，点击右上角 <b>··· 菜单 → MCP Servers → Manage MCP Servers → View raw config</b>。", "把下面这段内容粘贴到打开的配置文件中并保存，刷新一下 MCP 即可使用。"];
      }else if(tool === "workbuddy"){
        steps = [bridgeStep, "打开 <b>WorkBuddy</b>，进入 <b>设置 → MCP / 扩展工具 → 手动添加（JSON）</b>。", "复制下方代码粘贴进去保存；如果 WorkBuddy 问你要命令行，也可直接把下方内容发给 WorkBuddy 对话框让它帮你添加。"];
      }else if(tool === "acciowork"){
        steps = [bridgeStep, "打开 <b>AccioWork</b>，在 <b>设置 → 工具与 MCP → 导入 JSON 配置</b> 中打开配置框。", "粘贴下方配置并保存，看到 <code>emp</code> 亮起绿灯即可直接用中文指挥它录产品。"];
      }else if(tool === "trae"){
        steps = [bridgeStep, "打开 <b>TRAE</b> 右上角齿轮 <b>设置 → MCP → 添加 → 手动添加（原始配置 JSON）</b>。", "将下方内容完整粘贴保存，等待几秒看到工具列表加载出来即可。"];
      }else if(tool === "codex"){
        steps = [bridgeStep, "用记事本或编辑器打开电脑上的 <code>~/.codex/config.toml</code>（Windows 在 <code>C:\\Users\\你的用户名\\.codex\\config.toml</code>）。", "把下面这段配置加到文件末尾并保存，重启 Codex 即可生效。"];
        if(conn === "bridge"){
          var bCmd = useApp ? ((window.EMP_DESKTOP && window.EMP_DESKTOP.execPath) || "EMP 桌面端路径") : "node";
          var bPath = isWin ? "D:\\\\EMP\\\\emp-mcp-bridge.js" : "~/emp-mcp-bridge.js";
          codeText = "[mcp_servers.emp]\ncommand = \"" + bCmd.replace(/\\/g, "\\\\") + "\"\nargs = [\"" + bPath + "\"]\n" +
                     (useApp ? ("env = { ELECTRON_RUN_AS_NODE = \"1\", EMP_API_KEY = \"" + tok + "\" }")
                             : ("env = { EMP_API_KEY = \"" + tok + "\" }"));
        }else{
          codeText = "[mcp_servers.emp]\nurl = \"" + getAiBaseUrl(conn === "mdns" ? "mdns" : "ip") + "/mcp?apiKey=" + tok + "\"";
        }
      }else if(tool === "claude"){
        steps = [bridgeStep, "打开 <b>Claude Desktop</b> 设置 → <b>Developer → Edit Config</b>（或 Claude Code 终端执行）。", "把下方 JSON 粘贴到 <code>claude_desktop_config.json</code> 保存并重启 Claude。"];
      }else if(tool === "cursor"){
        steps = [bridgeStep, "打开 <b>Cursor</b> → <b>Settings → Tools &amp; MCP → New MCP Server</b>（或直接打开 <code>~/.cursor/mcp.json</code>）。", "把下方内容粘贴到 <code>mcpServers</code> 里保存，回到 Tools &amp; MCP 看到 <code>emp</code> 亮绿即可。"];
        codeText = buildToolSnippet(tool, conn, tok, useApp);
      }else if(tool === "cline"){
        steps = [bridgeStep, "打开 VS Code 的 <b>Cline</b> 面板 → 顶部 <b>MCP 服务器</b> 图标 → <b>Configure → 配置 MCP 服务器</b>（打开 <code>cline_mcp_settings.json</code>）。", "把下方内容粘贴到 <code>mcpServers</code> 里保存，重启 Cline 即可看到工具列表。"];
        codeText = buildToolSnippet(tool, conn, tok, useApp);
      }else if(tool === "codebuddy"){
        steps = [bridgeStep, "打开 <b>腾讯 CodeBuddy</b> → 输入框左下角 <b>+ → 配置 MCP</b>（打开 <code>~/.codebuddy/mcp.json</code>，Windows 在 <code>%USERPROFILE%\\.codebuddy\\mcp.json</code>）。", "把下方内容粘贴到 <code>mcpServers</code> 里保存，回到「我的 MCP」显示已连接即可。"];
        codeText = buildToolSnippet(tool, conn, tok, useApp);
      }else if(tool === "gemini"){
        steps = [bridgeStep, "用编辑器打开 <code>~/.gemini/settings.json</code>（Windows 在 <code>C:\\Users\\你的用户名\\.gemini\\settings.json</code>）。", "把下方内容加入 <code>mcpServers</code> 保存，重启 Gemini CLI 即可（也可运行 <code>gemini mcp list</code> 确认）。"];
        codeText = buildToolSnippet(tool, conn, tok, useApp);
      }else if(tool === "windsurf"){
        steps = [bridgeStep, "打开 <b>Windsurf</b> → <b>Windsurf Settings → Cascade → Plugins → 查看原始配置</b>（打开 <code>~/.codeium/windsurf/mcp_config.json</code>）。", "把下方内容粘贴到 <code>mcpServers</code> 里保存，点插件列表的刷新按钮即可。"];
        codeText = buildToolSnippet(tool, conn, tok, useApp);
      }else if(tool === "doubao"){
        steps = [
          "<b>重要提醒</b>：豆包网页版 / 千问办公网页版跑在互联网云端，<u>无法直接连接公司内网电脑</u>；如果只是用电脑办公，建议用左边的 WorkBuddy / TRAE / AccioWork。",
          "如果你们将来把EMP 服务端部署到了 <b>云服务器或映射了公网域名</b>，则在平台的「自定义插件 / API 工具」里导入下面的 OpenAPI 地址。",
          "或者直接把 <b>技能指南文档</b> 传给豆包/千问对话，按文档字段格式生成表格后一键导入产品库。"
        ];
        codeText = buildAiSnippet("openapi", tok, false);
        hint = "当前公司主机仅在局域网内，如暂时没上云，可让本地 AI 整理好产品，或用 TRAE / WorkBuddy / Antigravity 直连。";
      }else{
        steps = [
          "若该 Agent 支持 <b>MCP 协议</b>，优先使用标准 MCP JSON 粘贴导入（断电防换 IP 请先下载 <code>emp-mcp-bridge.js</code>）。",
          "若为 <b>扣子 / Dify / n8n 等工作流平台</b>（需主机有公网地址或与服务端同机部署），选择「导入 OpenAPI」，填入下方地址与 Bearer 密钥。"
        ];
        codeText = buildAiSnippet("openapi", tok, false);
      }

      if($("aiTutStepHeading")) $("aiTutStepHeading").textContent = headingMap[tool] || "接入步骤";
      if($("aiTutSteps")) $("aiTutSteps").innerHTML = steps.map(function(s){ return "<li>" + s + "</li>"; }).join("");
      if($("aiTutCode")) $("aiTutCode").textContent = codeText;
      if($("aiTutHint")) $("aiTutHint").textContent = hint;
    }
    function renderAiQuickTools(data: Dyn){
      var box = $("aiQuickTools");
      if(!box) return;
      var list = (data && Array.isArray(data.tools)) ? data.tools : [];
      var installed = (data && Array.isArray(data.installed)) ? data.installed : [];
      var show = installed.length ? list.filter(function(t: Dyn){ return t.installed; }) : list;
      if(!show.length){ box.innerHTML = '<span style="font-size:12.5px;color:var(--ink-2)">暂未检测到已安装的 AI 工具，请先安装后再打开本页面。</span>'; return; }
      box.innerHTML = show.map(function(t: Dyn){
        return '<button class="ai-pill-btn" type="button" data-ai-quick="' + esc(t.id) + '">一键接入 ' + esc(t.name) + '</button>';
      }).join("");
    }
    function runAiQuickSetup(tool: Dyn, btn: Dyn){
      var key = String(($("aiTutKeyInp") && $("aiTutKeyInp").value) || "").trim();
      var msg = $("aiQuickMsg");
      if(!/^sk_emp_[A-Za-z0-9]{20,}$/.test(key)){
        if(msg){ msg.style.color = "var(--red)"; msg.textContent = "请先在第 1 步粘贴老板发给你的 sk_emp_... 接入密钥"; }
        return;
      }
      var orig = btn.textContent;
      btn.disabled = true; btn.textContent = "正在写入配置…";
      if(msg){ msg.style.color = "var(--ink-2)"; msg.textContent = "正在自动放好桥接文件并写入配置，请稍候…"; }
      Promise.resolve(window.EMP_DESKTOP.saveAiKey(key)).then(function(){
        return window.EMP_DESKTOP.aiQuickSetup({ tool: tool, apiKey: key });
      }).then(function(r){
        btn.disabled = false; btn.textContent = orig;
        if(!r || !r.ok){
          if(msg){ msg.style.color = "var(--red)"; msg.textContent = (r && r.error) || "接入失败，请展开下方手动配置"; }
          return;
        }
        if(msg){
          msg.style.color = "var(--green)";
          msg.innerHTML = "已配好 <b>" + esc(r.name) + "</b>！" + esc(r.restart) + "。<br><span style=\"font-size:11.5px;color:var(--ink-2)\">配置已写入 " + esc(r.configPath) + "（原配置如有已自动备份）</span>";
        }
        toast(r.name + " 已一键接入，重启后即可使用");
      }).catch(function(e){
        btn.disabled = false; btn.textContent = orig;
        if(msg){ msg.style.color = "var(--red)"; msg.textContent = (e && e.message) || "接入失败，请展开下方手动配置"; }
      });
    }
    function openAiTutorialModal(){
      var canQuick = !!(window.EMP_DESKTOP && typeof window.EMP_DESKTOP.aiQuickSetup === "function");
      var quick = $("aiQuickSection"), manual = $("aiManualWrap");
      if(quick) quick.style.display = canQuick ? "" : "none";
      if(manual) manual.open = !canQuick;
      if(canQuick){
        if($("aiQuickMsg")) $("aiQuickMsg").textContent = "";
        Promise.all([
          window.EMP_DESKTOP.getAiKey ? Promise.resolve(window.EMP_DESKTOP.getAiKey()) : Promise.resolve(""),
          window.EMP_DESKTOP.aiQuickTools ? Promise.resolve(window.EMP_DESKTOP.aiQuickTools()) : Promise.resolve(null)
        ]).then(function(res){
          if(res[0] && $("aiTutKeyInp") && !$("aiTutKeyInp").value.trim()) $("aiTutKeyInp").value = res[0];
          renderAiQuickTools(res[1]);
        }).catch(function(){});
      }
      if(SERVER_MODE && !aiPanelState.lanBase){
        api("/api/server-info").then(function(info){
          if(info){
            if(Array.isArray(info.urls) && info.urls.length) aiPanelState.lanBase = (/^(127\.0\.0\.1|localhost)/i.test(location.hostname)) ? info.urls[0] : location.origin;
            if(info.mdnsUrl) aiPanelState.mdnsUrl = info.mdnsUrl;
          }
          renderAiTutorial();
        }).catch(function(){});
      }
      if(aiPanelState.lastKey && $("aiTutKeyInp") && !$("aiTutKeyInp").value.trim()){
        $("aiTutKeyInp").value = aiPanelState.lastKey;
      }
      renderAiTutorial();
      openOverlay("aiTutorialOverlay");
    }
    function renderAiKeysList(keys: Dyn){
      var box = $("aiKeyListBox"); if(!box) return;
      if(!keys || !keys.length){
        box.innerHTML = '<div class="set-row"><div class="set-row-l"><span>暂未开通任何 AI 接入密钥</span></div></div>';
        return;
      }
      box.innerHTML = keys.map(function(k: Dyn){
        var statText = (k.useCount > 0 ? ("已调用 " + k.useCount + " 次 · 最近 " + (k.lastUsedAt || "-")) : "尚未使用") +
                       " · 权限：" + esc(k.roleName) + (k.accountExists ? "" : "（原账号已删除）");
        var toggleLbl = k.enabled ? "停用" : "启用";
        return '<div class="set-row" style="gap:12px">' +
          '<div class="set-row-l">' +
            '<strong>' + esc(k.label) + ' <small style="font-weight:500;color:#8E96A4">· ' + esc(k.accountName) + ' (' + esc(k.account) + ')</small></strong>' +
            '<span style="font-family:&quot;Noto Sans Mono&quot;,&quot;DejaVu Sans Mono&quot;,monospace;font-size:11.5px">' + esc(k.keyPrefix) + (k.enabled ? "" : ' <b style="color:#D70015">已停用</b>') + '</span>' +
            '<span>' + statText + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex:none">' +
            '<button class="flat-dd-btn" type="button" data-ai-toggle="' + esc(k.id) + '" data-ai-en="' + (k.enabled ? "1" : "0") + '" style="min-width:auto;height:30px;padding:0 10px;font-size:12px">' + toggleLbl + '</button>' +
            '<button class="flat-dd-btn" type="button" data-ai-del="' + esc(k.id) + '" style="min-width:auto;height:30px;padding:0 10px;font-size:12px;color:#D70015;border-color:rgba(215,0,21,.25)">吊销</button>' +
          '</div>' +
        '</div>';
      }).join("");
    }
    function loadAiKeysPanel(){
      if(!SERVER_MODE || !hasPerm("role:manage")) return;
      renderAiConfigPreview();
      api("/api/ai-keys").then(function(d){
        if(d){
          if(Array.isArray(d.lanUrls) && d.lanUrls.length){
            aiPanelState.lanBase = (/^(127\.0\.0\.1|localhost)/i.test(location.hostname)) ? d.lanUrls[0] : location.origin;
          }
          if(d.mdnsUrl) aiPanelState.mdnsUrl = d.mdnsUrl;
        }
        renderAiConfigPreview();
        var sel = $("aiKeyAcctSel");
        if(sel && Array.isArray(d.accounts)){
          sel.innerHTML = d.accounts.map(function(a){
            return '<option value="' + esc(a.account) + '">' + esc(a.name) + ' (' + esc(a.account) + ' · ' + esc(a.roleName) + ')</option>';
          }).join("");
        }
        renderAiKeysList(d.keys || []);
      }).catch(function(err){
        if($("aiKeyListBox")) $("aiKeyListBox").innerHTML = '<div class="set-row"><div class="set-row-l"><span style="color:#D70015">' + esc((err && err.message) || "加载失败") + '</span></div></div>';
      });
    }
    if($("aiTplTabs")) $("aiTplTabs").addEventListener("click", function(e){
      var b = e.target.closest("[data-ai-tpl]"); if(!b) return;
      aiPanelState.tpl = b.getAttribute("data-ai-tpl");
      renderAiConfigPreview();
    });
    if($("aiOpenTutBtn")) $("aiOpenTutBtn").addEventListener("click", openAiTutorialModal);
    if($("setOpenAiTutBtn")) $("setOpenAiTutBtn").addEventListener("click", function(){ closeOverlay("settingsOverlay"); openAiTutorialModal(); });
    if($("aiTutClose")) $("aiTutClose").addEventListener("click", function(){ closeOverlay("aiTutorialOverlay"); });
    if($("aiTutorialOverlay")) $("aiTutorialOverlay").addEventListener("click", function(e){ if(e.target === $("aiTutorialOverlay")) closeOverlay("aiTutorialOverlay"); });
    if($("aiTutConnPills")) $("aiTutConnPills").addEventListener("click", function(e){
      var b = e.target.closest("[data-ai-tut-conn]"); if(!b) return;
      aiTutState.conn = b.getAttribute("data-ai-tut-conn");
      renderAiTutorial();
    });
    if($("aiTutToolPills")) $("aiTutToolPills").addEventListener("click", function(e){
      var b = e.target.closest("[data-ai-tut-tool]"); if(!b) return;
      aiTutState.tool = b.getAttribute("data-ai-tut-tool");
      renderAiTutorial();
    });
    if($("aiTutKeyInp")) $("aiTutKeyInp").addEventListener("input", renderAiTutorial);
    if($("aiQuickTools")) $("aiQuickTools").addEventListener("click", function(e){
      var b = e.target.closest("[data-ai-quick]");
      if(b) runAiQuickSetup(b.getAttribute("data-ai-quick"), b);
    });
    if($("aiTutUseAppEngine")) $("aiTutUseAppEngine").addEventListener("change", renderAiTutorial);
    if($("aiTutCopyBtn")) $("aiTutCopyBtn").addEventListener("click", function(){
      if($("aiTutCode")) copyText($("aiTutCode").textContent, $("aiTutCopyBtn"));
    });
    if($("aiKeyCreateBtn")) $("aiKeyCreateBtn").addEventListener("click", function(){
      var acct = $("aiKeyAcctSel") ? $("aiKeyAcctSel").value : "";
      var lbl = ($("aiKeyLabelInp") ? $("aiKeyLabelInp").value : "").trim() || "AI 助手";
      if(!acct){ toast("请先选择绑定员工账号", "error"); return; }
      api("/api/ai-keys", {method:"POST", body:{account:acct, label:lbl}}).then(function(res){
        aiPanelState.lastKey = res.apiKey || "";
        if($("aiKeyRevealCode")) $("aiKeyRevealCode").textContent = aiPanelState.lastKey;
        if($("aiKeyRevealBox")) $("aiKeyRevealBox").hidden = false;
        if($("aiKeyLabelInp")) $("aiKeyLabelInp").value = "";
        renderAiConfigPreview();
        loadAiKeysPanel();
        toast("已生成员工 AI 接入密钥");
      }).catch(function(err){ toast((err && err.message) || "生成失败", "error"); });
    });
    if($("aiKeyCopySecretBtn")) $("aiKeyCopySecretBtn").addEventListener("click", function(){
      if(aiPanelState.lastKey) copyText(aiPanelState.lastKey, $("aiKeyCopySecretBtn"));
    });
    if($("aiCopyConfigBtn")) $("aiCopyConfigBtn").addEventListener("click", function(){
      if($("aiConfigPreview")) copyText($("aiConfigPreview").textContent, $("aiCopyConfigBtn"));
    });
    if($("aiKeyListBox")) $("aiKeyListBox").addEventListener("click", function(e){
      var tg = e.target.closest("[data-ai-toggle]");
      if(tg){
        var id = tg.getAttribute("data-ai-toggle");
        var curEn = tg.getAttribute("data-ai-en") === "1";
        api("/api/ai-keys/" + encodeURIComponent(id), {method:"PATCH", body:{enabled:!curEn}}).then(function(){
          loadAiKeysPanel();
          toast(!curEn ? "已重新启用密钥" : "已停用密钥");
        }).catch(function(err){ toast((err && err.message) || "操作失败", "error"); });
        return;
      }
      var dl = e.target.closest("[data-ai-del]");
      if(dl){
        var kid = dl.getAttribute("data-ai-del");
        api("/api/ai-keys/" + encodeURIComponent(kid), {method:"DELETE"}).then(function(){
          loadAiKeysPanel();
          toast("已永久吊销该 AI 密钥");
        }).catch(function(err){ toast((err && err.message) || "吊销失败", "error"); });
      }
    });
    if($("setCheckUpdBtn")) $("setCheckUpdBtn").addEventListener("click", checkAppUpdate);
    if($("setFeedbackBtn")) $("setFeedbackBtn").addEventListener("click", function(){ closeOverlay("settingsOverlay"); openFeedbackModal(); });
    if($("previewSplashBtn")) $("previewSplashBtn").addEventListener("click", function(){
      closeOverlay("settingsOverlay");
      var sp = $("brandSplash"); splashBusy = true;
      clearTimeout(splashTimer); clearTimeout(splashLeave);
      sp.classList.remove("is-fading","is-running"); void sp.offsetWidth; sp.classList.add("is-running");
      splashTimer = setTimeout(finishSplash, 2150);
    });
    function openFeedbackModal(){
      closeUserMenu(); closeDeskPop();
      $("fbContent").value = "";
      $("fbContact").value = state.currentUser ? (state.currentUser.name || state.currentUser.account) : "";
      openOverlay("feedbackOverlay");
    }
    function doSwitchAccount(){
      closeUserMenu(); closeDeskPop();
      try{ localStorage.removeItem(LAST_ACCT_KEY); }catch(e){}
      doLogout();
      if($("loginAccount")){ $("loginAccount").value = ""; setTimeout(function(){ $("loginAccount").focus(); }, 50); }
      toast("请输入其他员工账号登录");
    }
    if($("settingsClose")) $("settingsClose").addEventListener("click", function(){ closeOverlay("settingsOverlay"); });
    if($("settingsOverlay")) $("settingsOverlay").addEventListener("click", function(e){ if(e.target === $("settingsOverlay")) closeOverlay("settingsOverlay"); });

    if($("apThemeGrid")) $("apThemeGrid").addEventListener("click", function(e){
      var b = e.target.closest("[data-ap-theme]"); if(!b) return;
      var ap = readAp(); ap.theme = b.getAttribute("data-ap-theme");
      try{ localStorage.setItem(AP_KEY, JSON.stringify(ap)); }catch(err){}
      applyAppearance(ap);
    });
    if($("apAccentGrid")) $("apAccentGrid").addEventListener("click", function(e){
      var b = e.target.closest("[data-ap-accent]"); if(!b) return;
      var ap = readAp(); ap.accent = b.getAttribute("data-ap-accent");
      try{ localStorage.setItem(AP_KEY, JSON.stringify(ap)); }catch(err){}
      applyAppearance(ap);
    });
    if($("apDensityGrid")) $("apDensityGrid").addEventListener("click", function(e){
      var b = e.target.closest("[data-ap-density]"); if(!b) return;
      var ap = readAp(); ap.density = b.getAttribute("data-ap-density");
      try{ localStorage.setItem(AP_KEY, JSON.stringify(ap)); }catch(err){}
      applyAppearance(ap);
    });
    ["appearanceClose","appearanceOk"].forEach(function(id){ if($(id)) $(id).addEventListener("click", function(){ closeOverlay("appearanceOverlay"); }); });
    if($("appearanceOverlay")) $("appearanceOverlay").addEventListener("click", function(e){ if(e.target === $("appearanceOverlay")) closeOverlay("appearanceOverlay"); });

    if($("feedbackForm")) $("feedbackForm").addEventListener("submit", function(e){
      e.preventDefault();
      var type = $("fbType").value, content = $("fbContent").value.trim(), contact = $("fbContact").value.trim();
      if(!content){ toast("请填写反馈内容", "error"); $("fbContent").focus(); return; }
      var done = function(){ closeOverlay("feedbackOverlay"); toast("已收到您的意见反馈，感谢支持"); };
      if(SERVER_MODE){
        api("/api/feedback", {method:"POST", body:{type:type, content:content, contact:contact}}).then(done).catch(function(err){ toast((err && err.message) || "提交失败", "error"); });
      }else{
        try{
          var arr = JSON.parse(localStorage.getItem(FB_LOCAL_KEY) || "[]");
          arr.unshift({type:type, content:content, contact:contact, time:nowStamp()});
          localStorage.setItem(FB_LOCAL_KEY, JSON.stringify(arr.slice(0, 100)));
        }catch(err){}
        done();
      }
    });
    ["feedbackClose","feedbackCancel"].forEach(function(id){ if($(id)) $(id).addEventListener("click", function(){ closeOverlay("feedbackOverlay"); }); });
    if($("feedbackOverlay")) $("feedbackOverlay").addEventListener("click", function(e){ if(e.target === $("feedbackOverlay")) closeOverlay("feedbackOverlay"); });

    var wxPicker: Record<string, Dyn> = { level: 0, iso: "", prov: "", city: "", dist: "", options: [], loading: false };
    function isoToFlag(iso: Dyn){
      var s = String(iso || "").toUpperCase();
      if(!/^[A-Z]{2}$/.test(s) || !String.fromCodePoint) return "";
      return String.fromCodePoint(127397 + s.charCodeAt(0), 127397 + s.charCodeAt(1));
    }
    function formatWxAddrSummary(loc: Dyn){
      var c = getCountryEntry(loc.countryIso);
      var parts = [c[1]];
      if(loc.stateName && loc.stateName !== c[1]) parts.push(loc.stateName);
      if(loc.cityName && loc.cityName !== "市辖区" && loc.cityName !== loc.stateName) parts.push(loc.cityName);
      if(loc.districtName && loc.districtName !== loc.cityName) parts.push(loc.districtName);
      if(parts.length === 1 && loc.city) parts.push(loc.city);
      return parts.join(" › ");
    }
    function syncWeatherSelectorsUI(){
      var wxLoc = readWeatherLoc();
      if($("setWxLocateSwitch")) $("setWxLocateSwitch").checked = wxLoc.mode === "auto" && !!wxLoc.enabled;
      if($("wxAddrLabel")) $("wxAddrLabel").textContent = formatWxAddrSummary(wxLoc);
    }
    function renderWxTabs(){
      var box = $("wxAddrTabs"); if(!box) return;
      var c = wxPicker.iso ? getCountryEntry(wxPicker.iso) : null;
      var isCn = wxPicker.iso === "CN";
      var isMuni = isCn && wxPicker.prov && (wxPicker.prov === "北京市" || wxPicker.prov === "天津市" || wxPicker.prov === "上海市" || wxPicker.prov === "重庆市");
      var defs = [
        { lv:0, val:c ? c[1] : "", ph:"国家 / 地区" },
        { lv:1, val:wxPicker.prov, ph:isCn ? "省份" : "省 / 州" },
        { lv:2, val:wxPicker.city, ph:"城市" },
        { lv:3, val:wxPicker.dist === "__ALL__" ? "不限（全市）" : wxPicker.dist, ph:"区 / 县" }
      ];
      var maxVis = !wxPicker.iso ? 0 : (!wxPicker.prov ? 1 : (!wxPicker.city ? 2 : (isCn ? 3 : 2)));
      if(wxPicker.level > maxVis) maxVis = wxPicker.level;
      var visibleDefs = defs.slice(0, maxVis + 1).filter(function(d){ return !(isMuni && d.lv === 2); });
      box.innerHTML = visibleDefs.map(function(d){
        var filled = !!d.val;
        var cls = "wx-tab" + (d.lv === wxPicker.level ? " active" : (filled ? " filled" : " future"));
        return '<button class="' + cls + '" type="button" data-wx-tab="' + d.lv + '">' + esc(filled ? d.val : d.ph) + '</button>';
      }).join("");
      if($("wxAddrSearch")){
        $("wxAddrSearch").placeholder = "搜索" + defs[wxPicker.level].ph + "…";
      }
    }
    function renderWxResult(){
      var box = $("wxAddrResult"); if(!box) return;
      var btn = $("wxAddrConfirmBtn");
      if(!wxPicker.iso){
        box.innerHTML = '<span style="color:var(--ink-3)">尚未选择地址</span>';
        if(btn) btn.disabled = true;
        return;
      }
      var c = getCountryEntry(wxPicker.iso);
      var parts = ['<span>' + isoToFlag(c[0]) + ' ' + esc(c[1]) + '</span>'];
      if(wxPicker.prov && wxPicker.prov !== c[1]) parts.push(esc(wxPicker.prov));
      if(wxPicker.city && wxPicker.city !== wxPicker.prov) parts.push(esc(wxPicker.city));
      if(wxPicker.dist && wxPicker.dist !== "__ALL__") parts.push(esc(wxPicker.dist));
      var canSave = !!wxPicker.city || (!!wxPicker.prov && wxPicker.iso !== "CN");
      var complete = wxPicker.iso === "CN" ? !!(wxPicker.city && wxPicker.dist) : !!wxPicker.city;
      var badge = complete
        ? '<span class="wx-result-badge ok">完整</span>'
        : (canSave ? '<span class="wx-result-badge ok">可选区县或直接确定</span>' : '<span class="wx-result-badge pending">进行中</span>');
      box.innerHTML = parts.join('<span style="color:var(--ink-3)">›</span>') + badge;
      if(btn) btn.disabled = !canSave;
    }
    function renderWxGrid(){
      var box = $("wxAddrGrid"); if(!box) return;
      if(wxPicker.loading){
        box.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:28px;color:var(--ink-3);font-size:13px">加载行政区划中…</div>';
        return;
      }
      var q = ($("wxAddrSearch") && $("wxAddrSearch").value || "").trim().toLowerCase();
      var opts = q ? wxPicker.options.filter(function(o: Dyn){
        return o.label.toLowerCase().indexOf(q) >= 0 || (o.sub && o.sub.toLowerCase().indexOf(q) >= 0);
      }) : wxPicker.options;
      if(!opts.length){
        box.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:28px;color:var(--ink-3);font-size:13px">未找到匹配结果</div>';
        return;
      }
      var curVal = wxPicker.level === 0 ? wxPicker.iso : (wxPicker.level === 1 ? wxPicker.prov : (wxPicker.level === 2 ? wxPicker.city : wxPicker.dist));
      box.innerHTML = opts.map(function(o: Dyn){
        var sel = o.val === curVal;
        return '<button class="wx-opt' + (sel ? ' selected' : '') + '" type="button" data-wx-opt="' + esc(o.val) + '">' +
          (o.flag ? ('<span class="wx-opt-flag">' + o.flag + '</span>') : '') +
          '<span class="wx-opt-name" title="' + esc(o.label) + '">' + esc(o.label) + '</span></button>';
      }).join("");
      box.scrollTop = 0;
    }
    function loadWxLevel(lv: Dyn){
      wxPicker.level = lv;
      if($("wxAddrSearch")) $("wxAddrSearch").value = "";
      renderWxTabs();
      renderWxResult();
      if(lv === 0){
        wxPicker.loading = false;
        wxPicker.options = GEO_COUNTRIES.map(function(c){ return { val:c[0], label:c[1], sub:c[2], flag:isoToFlag(c[0]) }; });
        renderWxGrid();
        return;
      }
      if(lv === 1){
        wxPicker.loading = true; renderWxGrid();
        if(wxPicker.iso === "CN"){
          loadCnGeoTree().then(function(tree){
            var provs = tree ? Object.keys(tree) : Object.keys(GEO_LOCAL_REGIONS.CN);
            wxPicker.loading = false;
            wxPicker.options = provs.map(function(p){ return { val:p, label:p }; });
            renderWxGrid();
          });
        }else{
          loadStatesForCountry(wxPicker.iso).then(function(states){
            wxPicker.loading = false;
            wxPicker.options = states.map(function(s: Dyn){ return { val:s, label:s }; });
            renderWxGrid();
          });
        }
        return;
      }
      if(lv === 2){
        wxPicker.loading = true; renderWxGrid();
        if(wxPicker.iso === "CN"){
          loadCnGeoTree().then(function(tree){
            var pObj = tree && tree[wxPicker.prov];
            var cList = pObj ? Object.keys(pObj) : ((GEO_LOCAL_REGIONS.CN && GEO_LOCAL_REGIONS.CN[wxPicker.prov]) || [wxPicker.prov]);
            if(cList.length === 1 && cList[0] === wxPicker.prov){
              wxPicker.city = cList[0];
              loadWxLevel(3);
              return;
            }
            wxPicker.loading = false;
            wxPicker.options = cList.map(function(c: Dyn){ return { val:c, label:c }; });
            renderWxGrid();
          });
        }else{
          loadCitiesForState(wxPicker.iso, wxPicker.prov).then(function(cities){
            wxPicker.loading = false;
            wxPicker.options = cities.map(function(c: Dyn){ return { val:c, label:c }; });
            renderWxGrid();
          });
        }
        return;
      }
      if(lv === 3){
        wxPicker.loading = true; renderWxGrid();
        loadCnGeoTree().then(function(tree){
          var pObj = tree && tree[wxPicker.prov];
          var dists = (pObj && pObj[wxPicker.city]) ? pObj[wxPicker.city] : [];
          wxPicker.loading = false;
          var opts = [{ val:"__ALL__", label:"不限（全市）" }];
          dists.forEach(function(d: Dyn){ if(d !== wxPicker.city) opts.push({ val:d, label:d }); });
          wxPicker.options = opts;
          renderWxGrid();
        });
      }
    }
    function openWxPicker(){
      var loc = readWeatherLoc();
      wxPicker.iso = getCountryEntry(loc.countryIso)[0];
      wxPicker.prov = loc.stateName || "";
      wxPicker.city = (loc.cityName && loc.cityName !== "市辖区") ? loc.cityName : wxPicker.prov;
      wxPicker.dist = loc.districtName || "";
      var startLv = (wxPicker.iso === "CN" && wxPicker.city) ? 3 : (wxPicker.city ? 2 : (wxPicker.prov ? 1 : 0));
      loadWxLevel(startLv);
    }
    function commitSelectedWxAddress(iso: Dyn, prov: Dyn, city: Dyn, dist: Dyn){
      var dd = $("wxAddrDd"); if(dd) dd.classList.remove("open");
      var realDist = (!dist || dist === "__ALL__") ? "" : dist;
      var baseCity = (city && city !== "市辖区") ? city : prov;
      var displayCity = realDist ? (baseCity === realDist ? baseCity : (baseCity + realDist)) : baseCity;
      var loc: Record<string, Dyn> = {
        mode: "manual", enabled: false,
        countryIso: iso, stateName: prov, cityName: city || "", districtName: realDist,
        city: displayCity, lat: null, lon: null
      };
      saveWeatherLoc(loc);
      syncWeatherSelectorsUI();
      fetchWeatherForLoc(loc, true).then(function(res: Dyn){
        if(res && res.ok){
          loc.lat = res.lat; loc.lon = res.lon;
          saveWeatherLoc(loc);
          toast("天气地址已切换为：" + displayCity);
        }else{
          toast("已切换地址：" + displayCity);
        }
      });
    }

    ["menuSettingsBtn","deskSettingsBtn","mMeSettingsBtn"].forEach(function(id){ if($(id)) $(id).addEventListener("click", openSettingsModal); });
    if($("setSaveProfileBtn")) $("setSaveProfileBtn").addEventListener("click", function(){
      if(!state.currentUser) return;
      var nextName = ($("profNameInp") && $("profNameInp").value || "").trim() || state.currentUser.account;
      var nextPhone = ($("profPhoneInp") && $("profPhoneInp").value || "").trim();
      var btn = $("setSaveProfileBtn");
      btn.disabled = true; btn.textContent = "保存中…";
      var done = function(updated: Dyn){
        btn.disabled = false; btn.textContent = "保存";
        state.currentUser = Object.assign({}, state.currentUser, { name: updated.name, phone: updated.phone || "" });
        writeSession(state.currentUser);
        renderAuth();
        if(state.pageId === "overview") updateHeroClock();
        toast("个人资料已更新");
      };
      if(SERVER_MODE){
        api("/api/me/profile", { method:"PUT", body:{ name:nextName, phone:nextPhone } }).then(function(d){
          done((d && d.user) || { name:nextName, phone:nextPhone });
        }).catch(function(err){
          btn.disabled = false; btn.textContent = "保存";
          toast((err && err.message) || "保存失败", "error");
        });
        return;
      }
      var list = loadAccounts();
      var idx = list.findIndex(function(a){ return a.account === state.currentUser.account; });
      if(idx >= 0){ list[idx].name = nextName; list[idx].phone = nextPhone; saveAccounts(list); }
      done({ name:nextName, phone:nextPhone });
    });
    if($("ovWxCityBtn")) $("ovWxCityBtn").addEventListener("click", function(){
      openSettingsModal("general");
      setTimeout(function(){
        var sec = $("setWxSection");
        if(sec && sec.scrollIntoView) sec.scrollIntoView({ behavior:"smooth", block:"center" });
      }, 120);
    });
    if($("wxAddrBtn")) $("wxAddrBtn").addEventListener("click", function(e){
      e.stopPropagation();
      var dd = $("wxAddrDd");
      var willOpen = !dd.classList.contains("open");
      document.querySelectorAll(".flat-dd.open").forEach(function(x){ x.classList.remove("open"); });
      if(willOpen){
        dd.classList.add("open");
        openWxPicker();
      }
    });
    if($("wxAddrMenu")) $("wxAddrMenu").addEventListener("click", function(e){ e.stopPropagation(); });
    if($("wxAddrSearch")) $("wxAddrSearch").addEventListener("input", renderWxGrid);
    if($("wxAddrClearBtn")) $("wxAddrClearBtn").addEventListener("click", function(){
      wxPicker.iso = ""; wxPicker.prov = ""; wxPicker.city = ""; wxPicker.dist = "";
      loadWxLevel(0);
    });
    if($("wxAddrTabs")) $("wxAddrTabs").addEventListener("click", function(e){
      var b = e.target.closest("[data-wx-tab]"); if(!b) return;
      var lv = Number(b.getAttribute("data-wx-tab"));
      if(lv >= wxPicker.level) return;
      if(lv === 0){ wxPicker.prov = ""; wxPicker.city = ""; wxPicker.dist = ""; }
      else if(lv === 1){ wxPicker.city = ""; wxPicker.dist = ""; }
      else if(lv === 2){ wxPicker.dist = ""; }
      loadWxLevel(lv);
    });
    if($("wxAddrGrid")) $("wxAddrGrid").addEventListener("click", function(e){
      var b = e.target.closest("[data-wx-opt]"); if(!b) return;
      var val = b.getAttribute("data-wx-opt");
      if(wxPicker.level === 0){
        wxPicker.iso = val; wxPicker.prov = ""; wxPicker.city = ""; wxPicker.dist = "";
        loadWxLevel(1);
      }else if(wxPicker.level === 1){
        wxPicker.prov = val; wxPicker.city = ""; wxPicker.dist = "";
        loadWxLevel(2);
      }else if(wxPicker.level === 2){
        wxPicker.city = val; wxPicker.dist = "";
        if(wxPicker.iso === "CN"){
          loadWxLevel(3);
        }else{
          renderWxTabs(); renderWxGrid(); renderWxResult();
        }
      }else if(wxPicker.level === 3){
        wxPicker.dist = val;
        renderWxTabs(); renderWxGrid(); renderWxResult();
      }
    });
    if($("wxAddrCancelBtn")) $("wxAddrCancelBtn").addEventListener("click", function(){
      var dd = $("wxAddrDd"); if(dd) dd.classList.remove("open");
    });
    if($("wxAddrConfirmBtn")) $("wxAddrConfirmBtn").addEventListener("click", function(){
      commitSelectedWxAddress(wxPicker.iso, wxPicker.prov, wxPicker.city, wxPicker.dist);
    });
    if($("setWxLocateSwitch")) $("setWxLocateSwitch").addEventListener("change", function(e){
      var sw = e.target;
      if(!sw.checked){
        var cur = readWeatherLoc();
        cur.mode = "manual"; cur.enabled = false;
        saveWeatherLoc(cur);
        toast("已关闭自动定位");
        return;
      }
      if(!navigator.geolocation){
        sw.checked = false;
        return toast("当前浏览器不支持地理定位，请直接选择地址", "error");
      }
      sw.disabled = true;
      navigator.geolocation.getCurrentPosition(function(pos){
        var loc = Object.assign(readWeatherLoc(), { mode:"auto", enabled:true, city:"", stateName:"", cityName:"", districtName:"", lat:pos.coords.latitude, lon:pos.coords.longitude });
        saveWeatherLoc(loc);
        fetchWeatherForLoc(loc, true).then(function(res: Dyn){
          sw.disabled = false;
          syncWeatherSelectorsUI();
      syncProfileAvatar();
      var cu = state.currentUser;
      if($("profAccountInp")) $("profAccountInp").value = (cu && cu.account) || "";
      if($("profNoInp")) $("profNoInp").value = (cu && cu.no) || "";
      if($("profRoleInp")) $("profRoleInp").value = cu ? roleLabel(cu.role) : "";
      if($("profNameInp")) $("profNameInp").value = (cu && cu.name) || "";
      if($("profPhoneInp")) $("profPhoneInp").value = (cu && cu.phone) || "";
          if(res && res.ok) toast("已定位至：" + (res.city || "当前位置"));
          else toast("已获取定位坐标，暂无法连接天气服务", "error");
        });
      }, function(err){
        sw.disabled = false;
        sw.checked = false;
        var msg = err && err.code === 1 ? "定位权限被拒绝，请在浏览器/系统设置中允许定位" : "定位失败，请直接选择地址";
        toast(msg, "error");
      }, { enableHighAccuracy:false, timeout:8000, maximumAge:300000 });
    });
    ["menuAppearanceBtn","deskAppearanceBtn","mMeAppearanceBtn"].forEach(function(id){ if($(id)) $(id).addEventListener("click", openAppearanceModal); });
    ["menuFeedbackBtn","deskFeedbackBtn","mMeFeedbackBtn"].forEach(function(id){ if($(id)) $(id).addEventListener("click", openFeedbackModal); });
    ["menuSwitchAcctBtn","deskSwitchAcctBtn","mMeSwitchAcctBtn"].forEach(function(id){ if($(id)) $(id).addEventListener("click", doSwitchAccount); });

    if($("deskPwdBtn")) $("deskPwdBtn").addEventListener("click", function(){ closeDeskPop(); $("menuPwdBtn").click(); });
    if($("deskUpdateBtn")) $("deskUpdateBtn").addEventListener("click", function(){ closeDeskPop(); checkAppUpdate(); });
    if($("deskAboutBtn")) $("deskAboutBtn").addEventListener("click", function(){ closeDeskPop(); $("menuAboutBtn").click(); });
    if($("deskLogoutBtn")) $("deskLogoutBtn").addEventListener("click", function(){ closeDeskPop(); doLogout(); });
    if($("deskSwitchModeBtn")) $("deskSwitchModeBtn").addEventListener("click", function(){
      closeDeskPop();
      if(window.EMP_DESKTOP && window.EMP_DESKTOP.openModeDialog) window.EMP_DESKTOP.openModeDialog();
    });

    if($("mSideAddBtn")) $("mSideAddBtn").addEventListener("click", function(){
      $("workbench").classList.remove("mobile-open");
      $("sideMask").classList.remove("show");
      openForm("add");
    });

    /* 手机端 1:1 右滑推开侧边栏 / 左滑推回主内容手势引擎 */
    (function initMobilePushDrawerGesture(){
      var shell = $("workbench"), side = $("sidebar"), mainCol = document.querySelector(".main-col"), tabBar = $("mobileTabBar");
      if(!shell || !side || !mainCol) return;
      var active = false, startX = 0, startY = 0, lastX = 0, lastT = 0, vx = 0, wasOpen = false, locked = false, drawerW = 286;
      function setProgress(p: Dyn){
        p = Math.max(0, Math.min(1, p));
        var tx = "translate3d(" + (p * drawerW).toFixed(1) + "px,0,0)";
        var rad = (p * 22).toFixed(1) + "px";
        mainCol.style.transform = tx;
        mainCol.style.borderRadius = rad + " 0 0 " + rad;
        if(tabBar){
          tabBar.style.transform = tx;
          tabBar.style.borderBottomLeftRadius = rad;
        }
        side.style.opacity = p.toFixed(3);
        side.style.transform = "translate3d(" + ((p - 1) * 22).toFixed(1) + "px,0,0)";
      }
      function clearInline(){
        mainCol.style.transform = ""; mainCol.style.borderRadius = "";
        if(tabBar){ tabBar.style.transform = ""; tabBar.style.borderBottomLeftRadius = ""; }
        side.style.opacity = ""; side.style.transform = "";
      }
      shell.addEventListener("touchstart", function(e){
        if(window.innerWidth > 920 || !state.currentUser || e.touches.length !== 1) return;
        if(document.querySelector(".overlay.show") || ($("mobileSettingsOverlay") && $("mobileSettingsOverlay").classList.contains("show"))) return;
        var t = e.touches[0];
        wasOpen = shell.classList.contains("mobile-open");
        if(!wasOpen && t.clientX > 44) return;
        drawerW = Math.min(Math.round(window.innerWidth * 0.8), 286);
        active = true; locked = false; startX = lastX = t.clientX; startY = t.clientY; lastT = Date.now(); vx = 0;
      }, {passive:true});
      shell.addEventListener("touchmove", function(e){
        if(!active) return;
        var t = e.touches[0], dx = t.clientX - startX, dy = t.clientY - startY;
        if(!locked){
          if(Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8){ active = false; return; }
          if(Math.abs(dx) < 8) return;
          if(!wasOpen && dx < 0){ active = false; return; }
          if(wasOpen && dx > 0){ active = false; return; }
          locked = true;
          shell.classList.add("mobile-dragging");
        }
        var now = Date.now(), dt = Math.max(1, now - lastT);
        vx = (t.clientX - lastX) / dt; lastX = t.clientX; lastT = now;
        var p = wasOpen ? (1 + dx / drawerW) : (dx / drawerW);
        setProgress(p);
      }, {passive:true});
      function endGesture(){
        if(!active) return;
        active = false;
        if(!locked) return;
        shell.classList.remove("mobile-dragging");
        var dx = lastX - startX;
        var p = wasOpen ? (1 + dx / drawerW) : (dx / drawerW);
        var shouldOpen = wasOpen ? !(p < 0.72 || vx < -0.35) : (p > 0.30 || vx > 0.35);
        clearInline();
        shell.classList.toggle("mobile-open", shouldOpen);
        $("sideMask").classList.toggle("show", shouldOpen);
      }
      shell.addEventListener("touchend", endGesture, {passive:true});
      shell.addEventListener("touchcancel", endGesture, {passive:true});
    })();

    if($("mAppMenuBtn")) $("mAppMenuBtn").addEventListener("click", function(){ $("mobileMenuBtn").click(); });
    if($("mAppAddBtn")) $("mAppAddBtn").addEventListener("click", function(){ openForm("add"); });
    if($("mAppHostBtn")) $("mAppHostBtn").addEventListener("click", openLanInfoModal);
    if($("mobileTabBar")) $("mobileTabBar").addEventListener("click", function(e){
      var b = e.target.closest("[data-m-tab]");
      if(!b) return;
      navigateTo(b.getAttribute("data-m-tab"));
    });
    if($("view-mobile-me")) $("view-mobile-me").addEventListener("click", function(e){
      var j = e.target.closest("[data-m-jump]");
      if(j) navigateTo(j.getAttribute("data-m-jump"));
    });
    if($("mMeLanBtn")) $("mMeLanBtn").addEventListener("click", openLanInfoModal);
    if($("mMeAiTutBtn")) $("mMeAiTutBtn").addEventListener("click", openAiTutorialModal);
    if($("mMeAiKeysBtn")) $("mMeAiKeysBtn").addEventListener("click", function(){ openSettingsModal("ai"); });
    if($("mSetAiTutRow")) $("mSetAiTutRow").addEventListener("click", function(){ $("mobileSettingsOverlay").classList.remove("show"); openAiTutorialModal(); });
    if($("mSetAiAdminRow")) $("mSetAiAdminRow").addEventListener("click", function(){ openSettingsModal("ai"); });
    if($("mSetStorageRow")) $("mSetStorageRow").addEventListener("click", function(){
      if(hasPerm("role:manage")) openSettingsModal("data");
      else toast("仅管理员可更改服务端数据存储路径");
    });
    if($("mSetBackupRow")) $("mSetBackupRow").addEventListener("click", downloadServerBackup);
    try{
      var capParam = new URLSearchParams(location.search).get("capOrigin");
      if(capParam) sessionStorage.setItem("emp_cap_origin", capParam);
    }catch(e){}
    if($("mMeSwitchHostBtn")) $("mMeSwitchHostBtn").addEventListener("click", function(){
      var capOrig = sessionStorage.getItem("emp_cap_origin") || "http://localhost";
      window.location.href = capOrig.replace(/\/+$/, "") + "/?reset=1";
    });
    if($("mMeBackupBtn")) $("mMeBackupBtn").addEventListener("click", downloadServerBackup);
    if($("mMeShareBtn")) $("mMeShareBtn").addEventListener("click", openShareWizard);
    if($("mMePwdBtn")) $("mMePwdBtn").addEventListener("click", function(){ $("menuPwdBtn").click(); });
    if($("mMeUpdateBtn")) $("mMeUpdateBtn").addEventListener("click", checkAppUpdate);
    if($("mMeAboutBtn")) $("mMeAboutBtn").addEventListener("click", function(){ $("menuAboutBtn").click(); });
    if($("mMeLogoutBtn")) $("mMeLogoutBtn").addEventListener("click", doLogout);
  })();

  if($("menuAboutBtn")) $("menuAboutBtn").addEventListener("click", function(){
    closeUserMenu();
    if($("aboutRunMode")) $("aboutRunMode").textContent = SERVER_MODE ? "局域网共享主机（实时同步）" : "本机单机模式";
    openOverlay("aboutOverlay");
  });
  if($("aboutClose")) $("aboutClose").addEventListener("click", function(){ closeOverlay("aboutOverlay"); });
  if($("aboutOverlay")) $("aboutOverlay").addEventListener("click", function(e){ if(e.target === $("aboutOverlay")) closeOverlay("aboutOverlay"); });
  if($("menuLanBtn")) $("menuLanBtn").addEventListener("click", openLanInfoModal);
  if($("lanInfoClose")) $("lanInfoClose").addEventListener("click", function(){ closeOverlay("lanInfoOverlay"); });
  if($("lanInfoOk")) $("lanInfoOk").addEventListener("click", function(){ closeOverlay("lanInfoOverlay"); });
  if($("lanInfoOverlay")) $("lanInfoOverlay").addEventListener("click", function(e){
    if(e.target === $("lanInfoOverlay")) return closeOverlay("lanInfoOverlay");
    var cp = e.target.closest("[data-copy-lan]");
    if(cp){
      var txt = cp.getAttribute("data-copy-lan");
      if(navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ toast("已复制局域网地址：" + txt); });
      else toast("请手动复制：" + txt);
    }
  });
  if($("lanInfoBackupBtn")) $("lanInfoBackupBtn").addEventListener("click", downloadServerBackup);
  $("menuBackupBtn").addEventListener("click", downloadServerBackup);
  $("ioExportServerBtn").addEventListener("click", downloadServerBackup);
  function downloadServerBackup(){
    closeUserMenu(); if(!SERVER_MODE) return;
    toast("正在打包全部数据与本地图片…");
    fetch("/api/backup/full", {headers:{"Authorization":"Bearer " + getToken()}, cache:"no-store"})
      .then(function(r){ if(!r.ok) throw new Error("完整备份下载失败"); return r.blob(); })
      .then(function(b){
        var u = URL.createObjectURL(b), a = document.createElement("a");
        a.href = u; a.download = "emp-full-backup-" + todayStr() + ".zip";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function(){ URL.revokeObjectURL(u); }, 5000);
        toast("完整备份包（含图片 .zip）已下载");
      })
      .catch(function(e){ toast((e && e.message) || "备份下载失败", "error"); });
  }

  /* 概览看板图表联动与快捷入口 */
  $("ovTrendMetric").addEventListener("change", function(e){ state.ovTrend = e.target.value; renderOverview(); });
  $("view-overview").addEventListener("click", function(e){
    var catJump = e.target.closest("[data-ov-cat-jump]");
    if(catJump){
      state.catId = catJump.getAttribute("data-ov-cat-jump");
      if($("catFilter")) $("catFilter").value = state.catId;
      state.page = 1; navigateTo("catalog"); return;
    }
    var aud = e.target.closest("[data-ov-audit-id]");
    if(aud){
      e.stopPropagation();
      openOverviewAuditDetail(aud.getAttribute("data-ov-audit-id")); return;
    }
    var qk = e.target.closest("[data-ov-quick]");
    if(qk){
      var qa = qk.getAttribute("data-ov-quick");
      if(qa === "add") openForm("add");
      else if(qa === "import") navigateTo("io");
      else if(qa === "order") openOrderComposer({ items: [] });
      else if(qa === "quality") navigateTo("quality");
      else if(qa === "export") exportCsvRows(state.all, "产品管理数据库_全部_" + todayStr() + ".csv");
      else if(qa === "inventory") navigateTo("inventory");
      return;
    }
    var j = e.target.closest("[data-jump]");
    if(j){
      var dest = j.getAttribute("data-jump");
      if(dest === "inventory-warn"){ state.invTab = "warn"; navigateTo("inventory"); }
      else if(dest === "media-missing"){ state.mediaTab = "missing"; navigateTo("media"); }
      else if(dest === "orders-draft"){ state.orderTab = "draft"; navigateTo("orders"); }
      else if(dest === "orders-ordered"){ state.orderTab = "ordered"; navigateTo("orders"); }
      else if(dest === "orders-unpaid"){ state.orderTab = "all"; navigateTo("orders"); }
      else if(dest === "catalog-recent" || dest === "catalog-today"){
        state.sortField = "更新时间"; state.sortDir = "desc";
        if($("sortSelect")) $("sortSelect").value = "更新时间:desc";
        state.page = 1; navigateTo("catalog");
      }else navigateTo(dest);
    }
  });

  /* 目录筛选事件 */
  var searchTimer: Dyn;
  $("searchInput").addEventListener("input", function(e){ state.query = e.target.value; state.page = 1; clearTimeout(searchTimer); searchTimer = setTimeout(applyCatalogView, 100); });
  $("searchClear").addEventListener("click", function(){ $("searchInput").value=""; state.query=""; state.page=1; applyCatalogView(); $("searchInput").focus(); });

  /* 顶栏全局产品快速搜索（网页端 + 桌面端共用） */
  var topSearchTimer: Dyn;
  function closeTopSearchResults(){ var box = $("topSearchResults"); if(box) box.hidden = true; }
  function openTopSearchResults(){
    var inp = $("topSearchInput"), box = $("topSearchResults"), clear = $("topSearchClear");
    if(!inp || !box) return;
    clear.hidden = !inp.value;
    var q = inp.value.trim().toLowerCase();
    if(!q){ box.innerHTML = ""; box.hidden = true; return; }
    var list = (state.all || []).filter(function(r: Dyn){
      var ext = getExt(r), cat = getCatById(ext.categoryId);
      return [r["产品货号"],r["产品中文名称"],r["SKU号"],r["产品规格"],r["负责人"],r["备注"],cat?cat.name:""].join(" ").toLowerCase().indexOf(q) >= 0;
    }).slice(0, 8);
    box.innerHTML = list.length
      ? list.map(function(r: Dyn){
          return '<button class="top-search-item" type="button" data-key="'+esc(recordKeyOf(r))+'">'
            + '<b>'+esc(r["产品货号"] || "")+' · '+esc(r["产品中文名称"] || "未命名产品")+'</b>'
            + '<small>'+esc([r["SKU号"],r["产品规格"],r["负责人"]].filter(Boolean).join(" · ") || "点击查看详情")+'</small></button>';
        }).join("") + '<div class="top-search-foot">回车查看目录中的全部匹配结果</div>'
      : '<div class="top-search-empty">没有匹配的产品</div>';
    box.hidden = false;
  }
  $("topSearchInput").addEventListener("input", function(){ clearTimeout(topSearchTimer); topSearchTimer = setTimeout(openTopSearchResults, 100); });
  $("topSearchInput").addEventListener("focus", function(){ if($("topSearchInput").value.trim()) openTopSearchResults(); });
  $("topSearchInput").addEventListener("keydown", function(e){
    if(e.key === "Escape"){ closeTopSearchResults(); $("topSearchInput").blur(); return; }
    if(e.key === "Enter"){
      e.preventDefault();
      var q = $("topSearchInput").value;
      state.query = q; state.page = 1;
      $("searchInput").value = q;
      closeTopSearchResults();
      if(state.pageId !== "catalog") navigateTo("catalog");
      applyCatalogView();
    }
  });
  $("topSearchClear").addEventListener("click", function(){
    $("topSearchInput").value = ""; $("topSearchClear").hidden = true; closeTopSearchResults(); $("topSearchInput").focus();
  });
  $("topSearchResults").addEventListener("click", function(e){
    var btn = e.target.closest(".top-search-item"); if(!btn) return;
    var key = btn.getAttribute("data-key");
    closeTopSearchResults(); $("topSearchInput").value = ""; $("topSearchClear").hidden = true;
    if(state.pageId !== "catalog") navigateTo("catalog");
    openDetail(key);
  });
  document.addEventListener("click", function(e){
    if(!(e.target instanceof Node) || !$("topSearchWrap").contains(e.target)) closeTopSearchResults();
  });
  $("catFilter").addEventListener("change", function(e){ state.catId = e.target.value; state.page = 1; applyCatalogView(); });
  $("tagFilter").addEventListener("change", function(e){ state.tagId = e.target.value; state.page = 1; applyCatalogView(); });
  $("shelfFilter").addEventListener("change", function(e){ state.shelfId = e.target.value; state.page = 1; applyCatalogView(); });
  $("currencyFilter").addEventListener("change", function(e){ state.currency = e.target.value; state.page = 1; applyCatalogView(); });
  $("ownerFilter").addEventListener("change", function(e){ state.owner = e.target.value; state.page = 1; applyCatalogView(); });
  $("sortSelect").addEventListener("change", function(e){ var p = e.target.value.split(":"); state.sortField=p[0]||""; state.sortDir=p[1]||"asc"; state.page=1; applyCatalogView(); });
  $("toggleAdvBtn").addEventListener("click", function(){ $("advFilters").hidden = !$("advFilters").hidden; });
  $("minPriceInput").addEventListener("input", function(e){ state.minPrice = e.target.value; state.page=1; applyCatalogView(); });
  $("maxPriceInput").addEventListener("input", function(e){ state.maxPrice = e.target.value; state.page=1; applyCatalogView(); });
  $("minCompInput").addEventListener("input", function(e){ state.minComp = e.target.value; state.page=1; applyCatalogView(); });
  $("chkLowStock").addEventListener("change", function(e){ state.chkLow = e.target.checked; state.page=1; applyCatalogView(); });
  $("chkOutStock").addEventListener("change", function(e){ state.chkOut = e.target.checked; state.page=1; applyCatalogView(); });
  $("chkMissingImg").addEventListener("change", function(e){ state.chkMissingImg = e.target.checked; state.page=1; applyCatalogView(); });
  $("chkNoOwner").addEventListener("change", function(e){ state.chkNoOwner = e.target.checked; state.page=1; applyCatalogView(); });
  $("resetBtn").addEventListener("click", resetCatalogFilters);
  $("emptyResetBtn").addEventListener("click", resetCatalogFilters);
  $("savedViewSelect").addEventListener("change", function(e){ if(e.target.value){ applySavedView(e.target.value); e.target.value=""; } });
  $("saveViewBtn").addEventListener("click", function(){
    var name = window.prompt("为当前筛选条件命名（如：张三-低库存）：");
    if(!name || !name.trim()) return;
    state.meta.savedViews = state.meta.savedViews || [];
    state.meta.savedViews.push({
      id:"view_" + Date.now(), name:name.trim(),
      filters:{ query:state.query, catId:state.catId, tagId:state.tagId, shelfId:state.shelfId, currency:state.currency, owner:state.owner, minPrice:state.minPrice, maxPrice:state.maxPrice, minComp:state.minComp, chkLow:state.chkLow, chkOut:state.chkOut, chkMissingImg:state.chkMissingImg, chkNoOwner:state.chkNoOwner }
    });
    saveViewsStore().then(function(){ rebuildFilterOptions(); toast("已保存筛选视图：" + name.trim()); });
  });
  document.querySelectorAll("[data-cat-mode]").forEach(function(b){
    b.addEventListener("click", function(){ state.catMode = b.getAttribute("data-cat-mode"); renderCatalog(); });
  });
  document.querySelectorAll("th.sortable button").forEach(function(b){
    b.addEventListener("click", function(){
      var f = b.getAttribute("data-sort");
      if(state.sortField !== f){ state.sortField = f; state.sortDir = "asc"; } else state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      state.page = 1; applyCatalogView();
    });
  });
  $("activeChips").addEventListener("click", function(e){
    var b = e.target.closest("button[data-rm-chip]"); if(!b) return;
    var k = b.getAttribute("data-rm-chip");
    if(k==="query"){ state.query=""; $("searchInput").value=""; }
    else if(k==="cat"){ state.catId=""; $("catFilter").value=""; }
    else if(k==="tag"){ state.tagId=""; $("tagFilter").value=""; }
    else if(k==="shelf"){ state.shelfId=""; $("shelfFilter").value=""; }
    else if(k==="currency"){ state.currency=""; $("currencyFilter").value=""; }
    else if(k==="owner"){ state.owner=""; $("ownerFilter").value=""; }
    else if(k==="price"){ state.minPrice=""; state.maxPrice=""; $("minPriceInput").value=""; $("maxPriceInput").value=""; }
    else if(k==="comp"){ state.minComp=""; $("minCompInput").value=""; }
    else if(k==="low"){ state.chkLow=false; $("chkLowStock").checked=false; }
    else if(k==="out"){ state.chkOut=false; $("chkOutStock").checked=false; }
    else if(k==="img"){ state.chkMissingImg=false; $("chkMissingImg").checked=false; }
    else if(k==="noOwner"){ state.chkNoOwner=false; $("chkNoOwner").checked=false; }
    state.page = 1; applyCatalogView();
  });
  if($("pageSizeBtn")){
    $("pageSizeBtn").addEventListener("click", function(e){
      e.stopPropagation();
      var open = $("pageSizeDd").classList.toggle("open");
      $("pageSizeBtn").setAttribute("aria-expanded", open ? "true" : "false");
    });
    $("pageSizeMenu").addEventListener("click", function(e){
      var opt = e.target.closest("[data-ps]"); if(!opt) return;
      var val = Number(opt.getAttribute("data-ps")) || 20;
      state.pageSize = val; state.page = 1;
      $("pageSizeLabel").textContent = val + " 条/页";
      $("pageSizeMenu").querySelectorAll(".ps-dd-opt").forEach(function(b){ b.classList.toggle("active", b === opt); });
      $("pageSizeDd").classList.remove("open");
      $("pageSizeBtn").setAttribute("aria-expanded", "false");
      applyCatalogView();
    });
    document.addEventListener("click", function(e){
      if($("pageSizeDd") && !e.target.closest("#pageSizeDd")){
        $("pageSizeDd").classList.remove("open");
        $("pageSizeBtn").setAttribute("aria-expanded", "false");
      }
    });
  }
  $("pageControls").addEventListener("click", function(e){ var b = e.target.closest("button[data-page]"); if(b && !b.disabled){ state.page = Number(b.getAttribute("data-page"))||1; applyCatalogView(); } });

  /* 全选 & 批量操作栏 */
  $("toggleAllSpuBtn").addEventListener("click", function(){
    var multi = groupRecordsBySpu(state.filtered).filter(function(g: Dyn){ return g.rows.length > 1; });
    var allExp = multi.every(function(g: Dyn){ return state.expandedSpus.has(g.code); });
    if(allExp) multi.forEach(function(g: Dyn){ state.expandedSpus.delete(g.code); });
    else multi.forEach(function(g: Dyn){ state.expandedSpus.add(g.code); });
    renderCatalog();
  });
  $("selectAllPage").addEventListener("change", function(e){
    var groups = groupRecordsBySpu(state.filtered);
    var start = (state.page - 1) * state.pageSize;
    groups.slice(start, start + state.pageSize).forEach(function(g: Dyn){
      g.rows.forEach(function(r: Dyn){ var rk = recordKeyOf(r); if(e.target.checked) state.selected.add(rk); else state.selected.delete(rk); });
    });
    renderCatalog();
  });
  $("batchSelectFiltered").addEventListener("click", function(){ state.filtered.forEach(function(r: Dyn){ state.selected.add(recordKeyOf(r)); }); renderCatalog(); });
  $("batchClear").addEventListener("click", function(){ state.selected.clear(); renderCatalog(); });
  $("batchExport").addEventListener("click", function(){
    var picked = state.all.filter(function(r: Dyn){ return state.selected.has(recordKeyOf(r)); });
    exportCsvRows(picked, "产品管理数据库_已选" + picked.length + "条_" + todayStr() + ".csv");
  });
  $("batchOrderBtn").addEventListener("click", function(){
    var items = Array.from(state.selected).map(findRecord).filter(Boolean).map(function(r){ return makeOrderItemFromRecord(r, 100); });
    if(!items.length) return;
    openOrderComposer({ items: items });
  });
  $("batchBarcodeBtn").addEventListener("click", function(){ openLabelPrintModal(Array.from(state.selected)); });
  $("batchCatBtn").addEventListener("click", function(){ openBatchEdit("cat"); });
  $("batchShelfBtn").addEventListener("click", function(){ openBatchEdit("shelf"); });
  $("batchOwnerBtn").addEventListener("click", function(){ openBatchEdit("owner"); });
  $("batchPriceBtn").addEventListener("click", function(){ openBatchEdit("price"); });
  $("batchDelete").addEventListener("click", function(){ openDeleteConfirm(Array.from(state.selected)); });

  /* 子视图标签切换与点击委托 */
  document.querySelectorAll("[data-tax-tab]").forEach(function(b){ b.addEventListener("click", function(){ state.taxTab = b.getAttribute("data-tax-tab"); renderTaxonomy(); }); });
  $("addTaxBtn").addEventListener("click", function(){ openTaxModal(state.taxTab === "shelves" ? "shelf" : (state.taxTab === "categories" ? "cat" : "tag")); });
  document.querySelectorAll("[data-inv-tab]").forEach(function(b){ b.addEventListener("click", function(){ state.invTab = b.getAttribute("data-inv-tab"); renderInventory(); }); });
  $("invSearchInput").addEventListener("input", function(e){ state.invQuery = e.target.value; renderInventory(); });
  $("invRestockOrderBtn").addEventListener("click", function(){
    var items: Dyn = [];
    state.all.forEach(function(r: Dyn){
      var ext = getExt(r);
      if(ext.stock < ext.safetyStock || ext.stock <= 0){
        var suggest = Math.max(10, ext.safetyStock * 2 - ext.stock);
        items.push(makeOrderItemFromRecord(r, suggest));
      }
    });
    if(!items.length){ toast("当前所有产品库存充足，无需补货"); return; }
    openOrderComposer({ items: items });
  });
  $("supSearchInput").addEventListener("input", function(e){ state.supQuery = e.target.value; renderSuppliers(); });
  $("addSupBtn").addEventListener("click", function(){ openSupModal(null); });
  $("supForm").addEventListener("submit", submitSupForm);
  $("s_payment").addEventListener("change", function(e){ $("s_creditCycle").hidden = e.target.value !== "账期"; });

  document.querySelectorAll("[data-order-tab]").forEach(function(b){ b.addEventListener("click", function(){ state.orderTab = b.getAttribute("data-order-tab"); renderOrders(); }); });
  $("orderSearchInput").addEventListener("input", function(e){ state.orderQuery = e.target.value; renderOrders(); });
  $("newOrderBtn").addEventListener("click", function(){ openOrderComposer({ items: [] }); });
  $("po_supplier").addEventListener("change", function(e){
    var s = getSupById(e.target.value);
    if(s){
      $("po_supplierName").value = s.name;
      $("po_supplierContact").value = s.contact || "";
      $("po_supplierPhone").value = s.phone || "";
      if(s.payment){ $("po_payment").value = s.payment; }
      applySupplierPaymentToOrder(s, true);
      syncOrderPaymentPanel();
    }
  });
  $("po_payment").addEventListener("change", function(){ syncOrderPaymentPanel(); });
  bindQrDropzone("supQr", "s_payQrUrl", function(){ return isReadOnly(); });
  bindQrDropzone("poQr", "po_payQrUrl", function(){ return isReadOnly(); });
  bindQrDropzone("psQr", "ps_payQrUrl", function(){
    var o = state.orders.find(function(x: Dyn){ return x.id === state.poSettleOrderId; });
    return isReadOnly() || !!(o && o.paidStatus === "paid");
  });
  $("psCopyCardBtn").addEventListener("click", function(e){
    var v = $("ps_bankCard").value.trim();
    if(!v) return toast("暂无可复制的银行卡号", "error");
    copyText(v, e.currentTarget);
  });
  $("psCopyDigitalBtn").addEventListener("click", function(e){
    var v = $("ps_digitalAccount").value.trim();
    if(!v) return toast("暂无可复制的账号", "error");
    copyText(v, e.currentTarget);
  });
  $("poSettleSaveInfo").addEventListener("click", function(){ submitOrderSettle(false); });
  $("poSettleForm").addEventListener("submit", function(e){ e.preventDefault(); submitOrderSettle(true); });
  $("poSettleRevert").addEventListener("click", revertOrderSettle);
  $("poAddProductBtn").addEventListener("click", function(){
    var code = $("poAddProductSelect").value;
    if(!code){ toast("请先选择一款产品", "error"); return; }
    var r = findRecord(code); if(!r) return;
    state.orderItems.push(makeOrderItemFromRecord(r, 100));
    $("poAddProductSelect").value = "";
    renderOrderComposerItems();
  });
  $("poItemsBody").addEventListener("input", function(e){
    var f = e.target.getAttribute("data-po-field"), idx = Number(e.target.getAttribute("data-idx"));
    if(!f || !isFinite(idx) || !state.orderItems[idx]) return;
    state.orderItems[idx][f] = (f === "qty" || f === "unitPrice") ? Number(e.target.value) : e.target.value;
    var sub = (Number(state.orderItems[idx].qty)||0) * (Number(state.orderItems[idx].unitPrice)||0);
    var subEl = $("poItemsBody").querySelector('[data-po-sub="'+idx+'"]');
    if(subEl) subEl.textContent = "￥" + formatPrice(sub);
    updateOrderTotalsUI();
  });
  $("poItemsBody").addEventListener("click", function(e){
    var rm = e.target.closest("button[data-po-rm]"); if(!rm) return;
    state.orderItems.splice(Number(rm.getAttribute("data-po-rm")), 1);
    renderOrderComposerItems();
  });
  $("orderSaveDraft").addEventListener("click", function(){ saveOrderFromComposer("draft", false); });
  $("orderForm").addEventListener("submit", function(e){ e.preventDefault(); saveOrderFromComposer("ordered", true); });
  $("poPreviewEdit").addEventListener("click", function(){ var id = state.previewOrderId; closeOverlay("poPreviewOverlay"); openOrderComposer({ orderId: id }); });
  $("poPrintBtn").addEventListener("click", printOrderPdf);
  if($("poPreviewTplSel")) $("poPreviewTplSel").addEventListener("change", function(e){
    var nextId = e.target.value;
    state.meta.activePoTemplateId = nextId;
    refreshOrderPreviewModal();
    if(SERVER_MODE){
      api("/api/meta", {method:"PUT", body:{activePoTemplateId: nextId}}).then(function(res){
        if(res && res.meta) state.meta = Object.assign({}, state.meta, res.meta);
      }).catch(function(){});
    }else{
      saveMetaStore();
    }
    toast("已切换订货单模板");
  });

  /* 可视化画布订货单模板设计器（支持 7 套内置模板 + 画表格 / 画横线 / 画竖线 / 画框 / 拖拽缩放） */
  var ptState: Record<string, Dyn> = {
    doc: null,
    tool: "select",
    selectedElId: null,
    selectedCell: null,
    zoom: 0.85,
    grid: true,
    livePreview: false,
    previewOrderId: null,
    undoStack: [],
    redoStack: [],
    drag: null
  };
  function getSampleOrderForTpl(orderId?: Dyn){
    var real = orderId ? state.orders.find(function(x: Dyn){ return x.id === orderId; }) : state.orders[0];
    if(real) return real;
    var firstProd = state.all[0] || null;
    return {
      orderNo: generateOrderNo(),
      orderDate: todayStr(),
      supplierName: "示例供应商有限公司",
      supplierContact: "陈经理",
      supplierPhone: "138-0000-8888",
      payment: "账期",
      invoice: "增值税普通发票",
      delivery: "托运快递",
      packReq: "按约定包装方式",
      qualReq: "符合样品及质检标准",
      shipDate: "按双方约定交期",
      maker: state.currentUser ? (state.currentUser.name || state.currentUser.account) : "张采购",
      reviewer: "李主管",
      items: [
        firstProd ? makeOrderItemFromRecord(firstProd, 100) : {
          code: "OP-SAMPLE-001", name: "示例商品名称", sku: "STD-01",
          spec: "标准规格 / 原色", pack: "常规包装", qty: 100, unit: "个", unitPrice: 12.5, note: "演示明细"
        }
      ]
    };
  }
  function clonePoDoc(doc?: Dyn){ return JSON.parse(JSON.stringify(doc)); }
  function pushPtUndo(){
    if(!ptState.doc) return;
    ptState.undoStack.push(JSON.stringify(ptState.doc));
    if(ptState.undoStack.length > 35) ptState.undoStack.shift();
    ptState.redoStack = [];
    syncPtUndoBtns();
  }
  function syncPtUndoBtns(){
    if($("ptUndoBtn")) $("ptUndoBtn").disabled = !ptState.undoStack.length;
    if($("ptRedoBtn")) $("ptRedoBtn").disabled = !ptState.redoStack.length;
  }
  function setPtTool(tool?: Dyn){
    ptState.tool = tool || "select";
    document.querySelectorAll("[data-pt-tool]").forEach(function(b){
      b.classList.toggle("active", b.getAttribute("data-pt-tool") === ptState.tool);
    });
    if($("ptStage")) $("ptStage").classList.toggle("is-drawing", ptState.tool !== "select");
    var hints: Record<string, Dyn> = {
      select: "提示：点击元素拖拽移动或缩放；点击表格单元格可直接编辑内容、合并或增减行列",
      table: "画表格模式：在白色纸张上按住鼠标左键拖动框出表格区域",
      hline: "画横线模式：在白色纸张上按住鼠标左键水平拖动绘制横线",
      vline: "画竖线模式：在白色纸张上按住鼠标左键垂直拖动绘制竖线",
      rect: "画矩形框模式：在白色纸张上按住鼠标左键拖动绘制方框/印章区"
    };
    if($("ptToolHint")) $("ptToolHint").textContent = hints[ptState.tool] || hints.select;
  }
  function syncPtTplSelector(){
    var sel = $("ptTplSelect");
    if(!sel || !ptState.doc) return;
    var all = getAllPoTemplates();
    sel.innerHTML = all.map(function(t){
      return '<option value="' + esc(t.id) + '">' + esc(t.name) + (t.builtin ? "" : "（自定义）") + '</option>';
    }).join("");
    if(!all.some(function(t){ return t.id === ptState.doc.id; })){
      sel.innerHTML += '<option value="' + esc(ptState.doc.id) + '">' + esc(ptState.doc.name) + '</option>';
    }
    sel.value = ptState.doc.id;
    if($("ptDelTplBtn")) $("ptDelTplBtn").hidden = !!ptState.doc.builtin;
    if($("poTplResetBtn")) $("poTplResetBtn").hidden = !ptState.doc.builtin;
  }
  function renderPtCanvas(){
    var cv = $("ptCanvas"), wrap = $("ptCanvasWrap");
    if(!cv || !ptState.doc) return;
    var res = buildOrderSheetHtml(
      getSampleOrderForTpl(ptState.previewOrderId),
      ptState.doc,
      {
        designMode: true,
        resolveVars: ptState.livePreview,
        selectedElId: ptState.selectedElId,
        selectedCell: ptState.selectedCell
      }
    );
    cv.classList.toggle("show-grid", !!ptState.grid);
    cv.style.fontFamily = res.fontFamily;
    cv.style.minHeight = (res.height || 1123) + "px";
    cv.innerHTML = res.html;
    if(wrap){
      wrap.style.transform = "scale(" + ptState.zoom + ")";
      wrap.style.height = Math.round((res.height || 1123) * ptState.zoom) + "px";
      wrap.style.width = Math.round(794 * ptState.zoom) + "px";
    }
  }
  function getSelectedPtEl(){
    if(!ptState.doc || !ptState.selectedElId) return null;
    return (ptState.doc.elements || []).find(function(e: Dyn){ return e.id === ptState.selectedElId; }) || null;
  }
  function elKindLabel(k?: Dyn){
    var EL_KIND_LABELS: Record<string, Dyn> = { text:"文本框", logo:"企业 Logo", hline:"横线", vline:"竖线", rect:"矩形框", table:"自定义表格", items_table:"商品明细表", barcode:"条形码" };
    return EL_KIND_LABELS[k] || k;
  }
  function renderPtInspector(){
    var box = $("ptInspector");
    if(!box || !ptState.doc) return;
    var el = getSelectedPtEl();
    var varOptions = '<option value="">+ 插入动态字段…</option>' + PO_VAR_OPTIONS.map(function(v){
      return '<option value="' + esc(v.token) + '">' + esc(v.label) + '</option>';
    }).join("");
    if(!el){
      var layersHtml = (ptState.doc.elements || []).map(function(item: Dyn, idx: Dyn){
        var sub = item.kind === "text" ? String(item.text || "").split("\n")[0].slice(0, 14) : (item.kind === "table" ? (item.rows + "×" + item.cols) : "");
        return '<button class="po-layer-item" type="button" data-pt-sel-el="' + esc(item.id) + '"><span>' + (idx + 1) + '. ' + esc(elKindLabel(item.kind)) + '</span><span style="color:var(--ink-3);font-size:11px">' + esc(sub) + '</span></button>';
      }).join("");
      box.innerHTML =
        '<div class="po-insp-sec">模板全局设置</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-mini"><label>模板名称</label><input id="pi_tplName" type="text" value="' + esc(ptState.doc.name) + '"></div>' +
          '<div class="po-insp-mini"><label>默认字体</label><select id="pi_tplFont"><option value="sans"' + (ptState.doc.fontFamily === "sans" ? " selected" : "") + '>现代无衬线（苹方/黑体）</option><option value="classic"' + (ptState.doc.fontFamily === "classic" ? " selected" : "") + '>经典公文（宋体/衬线）</option></select></div>' +
          '<div style="font-size:11.5px;color:var(--ink-3);line-height:1.5">' + esc(ptState.doc.desc || "A4 纵向 (794×1123 px) 可视化画布") + '</div>' +
        '</div>' +
        '<div class="po-insp-sec">画布图层 (' + (ptState.doc.elements || []).length + ')</div>' +
        '<div style="display:flex;flex-direction:column;gap:5px">' + (layersHtml || '<div style="font-size:12px;color:var(--ink-3)">画布暂无元素</div>') + '</div>';
      return;
    }

    var geomHtml =
      '<div class="po-insp-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
          '<strong style="font-size:12.5px">' + esc(elKindLabel(el.kind)) + '</strong>' +
          '<div style="display:flex;gap:4px">' +
            '<button class="co-logo-act" type="button" id="pi_dupEl">复制</button>' +
            '<button class="co-logo-act danger" type="button" id="pi_delEl">删除</button>' +
          '</div>' +
        '</div>' +
        '<div class="po-insp-grid4">' +
          '<div class="po-insp-mini"><label>X</label><input id="pi_x" type="number" value="' + Math.round(el.x) + '"></div>' +
          '<div class="po-insp-mini"><label>Y</label><input id="pi_y" type="number" value="' + Math.round(el.y) + '"></div>' +
          '<div class="po-insp-mini"><label>宽 W</label><input id="pi_w" type="number" value="' + Math.round(el.w) + '"></div>' +
          '<div class="po-insp-mini"><label>高 H</label><input id="pi_h" type="number" value="' + Math.round(el.h) + '"></div>' +
        '</div>' +
      '</div>';

    var detailHtml = "";
    if(el.kind === "text"){
      detailHtml =
        '<div class="po-insp-sec">文本与字段</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-mini"><label>快速插入字段变量</label><select id="pi_textVar">' + varOptions + '</select></div>' +
          '<div class="po-insp-mini"><label>文本内容（支持换行与 {{变量}}）</label><textarea id="pi_textVal" style="width:100%;min-height:84px;padding:7px;border-radius:8px;border:1px solid var(--border-strong);font-size:12.5px">' + esc(el.text) + '</textarea></div>' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>字号 (px)</label><input id="pi_fontSize" type="number" min="8" max="48" value="' + el.fontSize + '"></div>' +
            '<div class="po-insp-mini"><label>字重</label><select id="pi_fontWeight"><option value="normal"' + (el.fontWeight === "normal" ? " selected" : "") + '>常规</option><option value="bold"' + (el.fontWeight === "bold" ? " selected" : "") + '>加粗</option></select></div>' +
            '<div class="po-insp-mini"><label>水平对齐</label><select id="pi_align"><option value="left"' + (el.align === "left" ? " selected" : "") + '>左对齐</option><option value="center"' + (el.align === "center" ? " selected" : "") + '>居中</option><option value="right"' + (el.align === "right" ? " selected" : "") + '>右对齐</option></select></div>' +
            '<div class="po-insp-mini"><label>垂直对齐</label><select id="pi_valign"><option value="top"' + (el.valign === "top" ? " selected" : "") + '>顶部</option><option value="middle"' + (el.valign === "middle" ? " selected" : "") + '>居中</option><option value="bottom"' + (el.valign === "bottom" ? " selected" : "") + '>底部</option></select></div>' +
            '<div class="po-insp-mini"><label>文字颜色</label><input id="pi_color" type="color" value="' + el.color + '" style="padding:2px"></div>' +
            '<div class="po-insp-mini"><label>字间距 / 内边距</label><div style="display:flex;gap:4px"><input id="pi_letterSpacing" type="number" min="0" max="20" value="' + el.letterSpacing + '" title="字间距"><input id="pi_padding" type="number" min="0" max="24" value="' + el.padding + '" title="内边距"></div></div>' +
          '</div>' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>边框粗细 (0=无)</label><input id="pi_borderWidth" type="number" min="0" max="4" value="' + el.borderWidth + '"></div>' +
            '<div class="po-insp-mini"><label>边框颜色</label><input id="pi_borderColor" type="color" value="' + (el.borderColor || "#CBD5E1") + '" style="padding:2px"></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
            '<label style="font-size:11.5px;color:var(--ink-2)">背景底色</label>' +
            '<div style="display:flex;gap:6px;align-items:center"><input id="pi_bgColor" type="color" value="' + (el.bgColor || "#F8FAFC") + '" style="width:42px;height:26px;padding:1px"><button class="co-logo-act" type="button" id="pi_clearBg">透明</button></div>' +
          '</div>' +
        '</div>';
    }else if(el.kind === "hline" || el.kind === "vline"){
      detailHtml =
        '<div class="po-insp-sec">线条样式</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>线型</label><select id="pi_lineStyle"><option value="solid"' + (el.lineStyle === "solid" ? " selected" : "") + '>实线</option><option value="dashed"' + (el.lineStyle === "dashed" ? " selected" : "") + '>虚线</option><option value="dotted"' + (el.lineStyle === "dotted" ? " selected" : "") + '>点线</option><option value="double"' + (el.lineStyle === "double" ? " selected" : "") + '>双线</option></select></div>' +
            '<div class="po-insp-mini"><label>粗细 (px)</label><input id="pi_thickness" type="number" min="1" max="8" value="' + el.thickness + '"></div>' +
            '<div class="po-insp-mini"><label>线条颜色</label><input id="pi_lineColor" type="color" value="' + el.color + '" style="padding:2px"></div>' +
          '</div>' +
        '</div>';
    }else if(el.kind === "rect"){
      detailHtml =
        '<div class="po-insp-sec">矩形框样式</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>边框线型</label><select id="pi_rectStyle"><option value="solid"' + (el.borderStyle === "solid" ? " selected" : "") + '>实线</option><option value="dashed"' + (el.borderStyle === "dashed" ? " selected" : "") + '>虚线</option><option value="dotted"' + (el.borderStyle === "dotted" ? " selected" : "") + '>点线</option></select></div>' +
            '<div class="po-insp-mini"><label>边框粗细</label><input id="pi_rectBw" type="number" min="0" max="6" value="' + el.borderWidth + '"></div>' +
            '<div class="po-insp-mini"><label>边框颜色</label><input id="pi_rectBc" type="color" value="' + el.borderColor + '" style="padding:2px"></div>' +
            '<div class="po-insp-mini"><label>圆角 (px)</label><input id="pi_rectRad" type="number" min="0" max="24" value="' + el.radius + '"></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
            '<label style="font-size:11.5px;color:var(--ink-2)">填充背景</label>' +
            '<div style="display:flex;gap:6px;align-items:center"><input id="pi_rectFill" type="color" value="' + (el.fillColor || "#F8FAFC") + '" style="width:42px;height:26px;padding:1px"><button class="co-logo-act" type="button" id="pi_rectClearFill">透明</button></div>' +
          '</div>' +
        '</div>';
    }else if(el.kind === "logo"){
      detailHtml =
        '<div class="po-insp-sec">Logo 对齐</div>' +
        '<div class="po-insp-card"><div class="po-insp-mini"><label>水平对齐</label><select id="pi_logoFit"><option value="left"' + (el.fit === "left" ? " selected" : "") + '>靠左</option><option value="center"' + (el.fit === "center" ? " selected" : "") + '>居中</option><option value="right"' + (el.fit === "right" ? " selected" : "") + '>靠右</option></select></div></div>';
    }else if(el.kind === "barcode"){
      detailHtml =
        '<div class="po-insp-sec">条码设置</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-mini"><label>条码绑定内容</label><input id="pi_bcVal" type="text" value="' + esc(el.value || "{{order.orderNo}}") + '"></div>' +
          '<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px"><span>下方显示单号文本</span><input id="pi_bcText" type="checkbox" class="chk"' + (el.showText ? " checked" : "") + '></label>' +
        '</div>';
    }else if(el.kind === "table"){
      var cRow = ptState.selectedCell ? ptState.selectedCell.r : 0;
      var cCol = ptState.selectedCell ? ptState.selectedCell.c : 0;
      if(cRow >= el.rows) cRow = 0;
      if(cCol >= el.cols) cCol = 0;
      var cellObj = (el.cells && el.cells[cRow] && el.cells[cRow][cCol]) ? el.cells[cRow][cCol] : { text:"" };
      detailHtml =
        '<div class="po-insp-sec">自定义表格结构 (' + el.rows + '行 × ' + el.cols + '列)</div>' +
        '<div class="po-insp-card">' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
            '<button class="co-logo-act" type="button" id="pi_tblAddRow">+ 行</button>' +
            '<button class="co-logo-act" type="button" id="pi_tblDelRow">- 行</button>' +
            '<button class="co-logo-act" type="button" id="pi_tblAddCol">+ 列</button>' +
            '<button class="co-logo-act" type="button" id="pi_tblDelCol">- 列</button>' +
          '</div>' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>边框模式</label><select id="pi_tblMode"><option value="all"' + (el.borderMode === "all" ? " selected" : "") + '>全网格线</option><option value="outer"' + (el.borderMode === "outer" ? " selected" : "") + '>仅外框线</option><option value="horizontal"' + (el.borderMode === "horizontal" ? " selected" : "") + '>仅水平线</option><option value="none"' + (el.borderMode === "none" ? " selected" : "") + '>无边框</option></select></div>' +
            '<div class="po-insp-mini"><label>边框颜色</label><input id="pi_tblBc" type="color" value="' + el.borderColor + '" style="padding:2px"></div>' +
            '<div class="po-insp-mini"><label>线宽 (px)</label><input id="pi_tblBw" type="number" min="1" max="3" value="' + el.borderWidth + '"></div>' +
            '<div class="po-insp-mini"><label>字号 (px)</label><input id="pi_tblFs" type="number" min="8" max="20" value="' + el.fontSize + '"></div>' +
          '</div>' +
        '</div>' +
        '<div class="po-insp-sec">单元格编辑（第 ' + (cRow + 1) + ' 行 · 第 ' + (cCol + 1) + ' 列）</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-mini"><label>插入字段到当前单元格</label><select id="pi_cellVar">' + varOptions + '</select></div>' +
          '<div class="po-insp-mini"><label>单元格内容</label><textarea id="pi_cellText" style="width:100%;min-height:66px;padding:6px;border-radius:7px;border:1px solid var(--border-strong);font-size:12px">' + esc(cellObj.text || "") + '</textarea></div>' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>对齐</label><select id="pi_cellAlign"><option value="left"' + (cellObj.align === "left" ? " selected" : "") + '>左对齐</option><option value="center"' + (cellObj.align === "center" ? " selected" : "") + '>居中</option><option value="right"' + (cellObj.align === "right" ? " selected" : "") + '>右对齐</option></select></div>' +
            '<div class="po-insp-mini"><label>第 ' + (cCol + 1) + ' 列宽 (%)</label><input id="pi_cellColW" type="number" min="5" max="80" value="' + ((el.colWidths && el.colWidths[cCol]) || 25) + '"></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
            '<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer"><input id="pi_cellBold" type="checkbox" class="chk"' + (cellObj.bold ? " checked" : "") + '><span>加粗</span></label>' +
            '<div style="display:flex;gap:4px;align-items:center"><span style="font-size:11px;color:var(--ink-3)">底色</span><input id="pi_cellBg" type="color" value="' + (cellObj.bg || "#F8FAFC") + '" style="width:36px;height:24px;padding:1px"><button class="co-logo-act" type="button" id="pi_cellClearBg">无</button></div>' +
          '</div>' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
            '<button class="co-logo-act" type="button" id="pi_cellMergeR">向右合并</button>' +
            '<button class="co-logo-act" type="button" id="pi_cellMergeD">向下合并</button>' +
            '<button class="co-logo-act" type="button" id="pi_cellSplit">拆分单元格</button>' +
          '</div>' +
        '</div>';
    }else if(el.kind === "items_table"){
      var colsHtml = (el.columns || []).map(function(c: Dyn, i: Dyn){
        return '<div class="po-tpl-col-item">' +
          '<input type="checkbox" class="chk" data-pi-col-vis="' + i + '"' + (c.visible ? " checked" : "") + '>' +
          '<input type="text" data-pi-col-lbl="' + i + '" value="' + esc(c.label.replace(/\n/g, " / ")) + '">' +
          '<input type="number" min="2" max="60" value="' + esc(c.width) + '" data-pi-col-w="' + i + '">' +
          '<div class="po-tpl-col-moves">' +
            '<button class="po-tpl-col-mv" type="button" data-pi-col-mv="-1" data-idx="' + i + '"' + (i === 0 ? " disabled" : "") + '>↑</button>' +
            '<button class="po-tpl-col-mv" type="button" data-pi-col-mv="1" data-idx="' + i + '"' + (i === el.columns.length - 1 ? " disabled" : "") + '>↓</button>' +
          '</div>' +
        '</div>';
      }).join("");
      detailHtml =
        '<div class="po-insp-sec">商品明细表样式</div>' +
        '<div class="po-insp-card">' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>表头背景</label><input id="pi_itThBg" type="color" value="' + el.headerBg + '" style="padding:2px"></div>' +
            '<div class="po-insp-mini"><label>表头文字</label><input id="pi_itThTxt" type="color" value="' + el.headerColor + '" style="padding:2px"></div>' +
            '<div class="po-insp-mini"><label>边框颜色</label><input id="pi_itBc" type="color" value="' + el.borderColor + '" style="padding:2px"></div>' +
            '<div class="po-insp-mini"><label>字号 / 行高</label><div style="display:flex;gap:4px"><input id="pi_itFs" type="number" min="8" max="16" value="' + el.fontSize + '"><input id="pi_itRh" type="number" min="26" max="140" value="' + el.rowHeight + '"></div></div>' +
          '</div>' +
          '<div class="po-insp-grid2">' +
            '<div class="po-insp-mini"><label>补齐空行数</label><input id="pi_itMinRows" type="number" min="0" max="15" value="' + (el.minEmptyRows || 0) + '"></div>' +
            '<div class="po-insp-mini"><label>合计行标题</label><input id="pi_itTotLbl" type="text" value="' + esc(el.totalLabel || "合计金额") + '"></div>' +
          '</div>' +
          '<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px"><span>显示合计金额行</span><input id="pi_itShowTot" type="checkbox" class="chk"' + (el.showTotalRow ? " checked" : "") + '></label>' +
          '<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px"><span>显示人民币大写</span><input id="pi_itShowUp" type="checkbox" class="chk"' + (el.showUpperTotal ? " checked" : "") + '></label>' +
        '</div>' +
        '<div class="po-insp-sec">明细列显示与排序</div>' +
        '<div class="po-tpl-col-list">' + colsHtml + '</div>';
    }
    box.innerHTML = geomHtml + detailHtml;
  }

  function openPoTemplateEditor(previewOrderId?: Dyn){
    if(!hasPerm("po:manage") && !hasPerm("role:manage") && !hasPerm("tax:manage")){
      toast("当前岗位无权编辑订货单模板", "error"); return;
    }
    ptState.doc = clonePoDoc(getActivePoTemplate());
    ptState.previewOrderId = previewOrderId || null;
    ptState.selectedElId = null;
    ptState.selectedCell = null;
    ptState.undoStack = [];
    ptState.redoStack = [];
    setPtTool("select");
    syncPtUndoBtns();
    syncPtTplSelector();
    renderPtCanvas();
    renderPtInspector();
    openOverlay("poTplOverlay");
  }
  if($("poTemplateBtn")) $("poTemplateBtn").addEventListener("click", function(){ openPoTemplateEditor(null); });
  if($("poPreviewTplBtn")) $("poPreviewTplBtn").addEventListener("click", function(){ openPoTemplateEditor(state.previewOrderId); });

  if($("ptTplSelect")) $("ptTplSelect").addEventListener("change", function(e){
    var all = getAllPoTemplates();
    var target = all.find(function(t){ return t.id === e.target.value; });
    if(!target) return;
    pushPtUndo();
    ptState.doc = clonePoDoc(target);
    ptState.selectedElId = null;
    ptState.selectedCell = null;
    syncPtTplSelector();
    renderPtCanvas();
    renderPtInspector();
  });
  if($("ptSaveAsBtn")) $("ptSaveAsBtn").addEventListener("click", function(){
    if(!ptState.doc) return;
    var name = window.prompt("请输入新模板名称：", ptState.doc.name + "（副本）");
    if(!name || !name.trim()) return;
    var copy = clonePoDoc(ptState.doc);
    copy.id = "tpl_custom_" + Date.now();
    copy.name = name.trim().slice(0, 60);
    copy.builtin = false;
    state.meta.poTemplates = (state.meta.poTemplates || []).filter(function(t: Dyn){ return t.id !== copy.id; });
    state.meta.poTemplates.push(copy);
    state.meta.activePoTemplateId = copy.id;
    ptState.doc = clonePoDoc(copy);
    syncPtTplSelector();
    renderPtInspector();
    toast("已另存为新模板「" + copy.name + "」（点击右下角保存同步到服务端）");
  });
  if($("ptDelTplBtn")) $("ptDelTplBtn").addEventListener("click", function(){
    if(!ptState.doc || ptState.doc.builtin) return;
    if(!window.confirm("确定删除自定义模板「" + ptState.doc.name + "」？")) return;
    var delId = ptState.doc.id;
    state.meta.poTemplates = (state.meta.poTemplates || []).filter(function(t: Dyn){ return t.id !== delId; });
    state.meta.activePoTemplateId = "tpl_classic_cn";
    ptState.doc = clonePoDoc(getActivePoTemplate());
    ptState.selectedElId = null;
    ptState.selectedCell = null;
    syncPtTplSelector();
    renderPtCanvas();
    renderPtInspector();
    toast("已删除自定义模板");
  });
  if($("poTplResetBtn")) $("poTplResetBtn").addEventListener("click", function(){
    if(!ptState.doc || !ptState.doc.builtin) return;
    var orig = BUILTIN_PO_TEMPLATES.find(function(b){ return b.id === ptState.doc.id; });
    if(!orig) return;
    pushPtUndo();
    ptState.doc = clonePoDoc(orig);
    ptState.selectedElId = null;
    ptState.selectedCell = null;
    renderPtCanvas();
    renderPtInspector();
    toast("已恢复该预设模板的初始布局");
  });

  if($("ptDrawTools")) $("ptDrawTools").addEventListener("click", function(e){
    var btn = e.target.closest("button[data-pt-tool]");
    if(btn) setPtTool(btn.getAttribute("data-pt-tool"));
  });
  document.querySelectorAll("[data-pt-add]").forEach(function(b){
    b.addEventListener("click", function(){
      if(!ptState.doc) return;
      var kind = b.getAttribute("data-pt-add");
      pushPtUndo();
      var nid = "el_" + Date.now() + "_" + Math.random().toString(16).slice(2, 5);
      var off = ((ptState.doc.elements || []).length % 6) * 14;
      var el = null;
      if(kind === "text"){
        el = { id:nid, kind:"text", x:48 + off, y:100 + off, w:220, h:38, text:"双击或右侧编辑文本", fontSize:12, fontWeight:"normal", color:"#111111", bgColor:"", borderColor:"", borderWidth:0, align:"left", valign:"middle", padding:4, letterSpacing:0 };
      }else if(kind === "logo"){
        el = { id:nid, kind:"logo", x:48 + off, y:36 + off, w:160, h:50, fit:"left" };
      }else if(kind === "barcode"){
        el = { id:nid, kind:"barcode", x:520, y:36 + off, w:210, h:56, value:"{{order.orderNo}}", showText:true };
      }else if(kind === "items_table"){
        el = { id:nid, kind:"items_table", x:36, y:220 + off, w:722, h:300, headerBg:"#1E293B", headerColor:"#FFFFFF", borderColor:"#CBD5E1", fontSize:11, rowHeight:36, showTotalRow:true, totalLabel:"合计金额", showUpperTotal:true, minEmptyRows:0, columns:pickCols(null) };
      }
      if(!el) return;
      ptState.doc.elements.push(el);
      ptState.selectedElId = el.id;
      ptState.selectedCell = null;
      setPtTool("select");
      renderPtCanvas();
      renderPtInspector();
    });
  });
  if($("ptUndoBtn")) $("ptUndoBtn").addEventListener("click", function(){
    if(!ptState.undoStack.length) return;
    ptState.redoStack.push(JSON.stringify(ptState.doc));
    ptState.doc = JSON.parse(ptState.undoStack.pop());
    syncPtUndoBtns(); renderPtCanvas(); renderPtInspector();
  });
  if($("ptRedoBtn")) $("ptRedoBtn").addEventListener("click", function(){
    if(!ptState.redoStack.length) return;
    ptState.undoStack.push(JSON.stringify(ptState.doc));
    ptState.doc = JSON.parse(ptState.redoStack.pop());
    syncPtUndoBtns(); renderPtCanvas(); renderPtInspector();
  });
  if($("ptGridChk")) $("ptGridChk").addEventListener("change", function(e){ ptState.grid = !!e.target.checked; renderPtCanvas(); });
  if($("ptLivePreviewChk")) $("ptLivePreviewChk").addEventListener("change", function(e){ ptState.livePreview = !!e.target.checked; renderPtCanvas(); });
  if($("ptZoomSel")) $("ptZoomSel").addEventListener("change", function(e){ ptState.zoom = Number(e.target.value) || 0.85; renderPtCanvas(); });

  /* 画布拖拽移动、8 向缩放、鼠标拖动画表格 & 划线 */
  function snapPt(v?: Dyn){ return ptState.grid ? Math.round(v / 8) * 8 : Math.round(v); }
  function canvasPtFromEvt(ev?: Dyn){
    var rect = $("ptCanvas").getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(794, (ev.clientX - rect.left) / (ptState.zoom || 1))),
      y: Math.max(0, Math.min(1123, (ev.clientY - rect.top) / (ptState.zoom || 1)))
    };
  }
  if($("ptCanvas")){
    $("ptCanvas").addEventListener("mousedown", function(e){
      if(!ptState.doc || e.button !== 0) return;
      var pt = canvasPtFromEvt(e);
      if(ptState.tool !== "select"){
        e.preventDefault();
        var sx = snapPt(pt.x), sy = snapPt(pt.y);
        var mq = document.createElement("div");
        mq.className = "po-draw-marquee";
        mq.style.cssText = "left:" + sx + "px;top:" + sy + "px;width:2px;height:2px;";
        $("ptCanvas").appendChild(mq);
        ptState.drag = { mode:"draw", tool:ptState.tool, sx:sx, sy:sy, cx:sx, cy:sy, mq:mq };
        return;
      }
      var rhEl = e.target.closest(".po-rh");
      if(rhEl && ptState.selectedElId){
        var selObj = getSelectedPtEl();
        if(!selObj) return;
        e.preventDefault();
        pushPtUndo();
        ptState.drag = { mode:"resize", dir:rhEl.getAttribute("data-rh"), el:selObj, sx:pt.x, sy:pt.y, orig:{ x:selObj.x, y:selObj.y, w:selObj.w, h:selObj.h } };
        return;
      }
      var elNode = e.target.closest(".po-el");
      if(elNode){
        var eid = elNode.getAttribute("data-el-id");
        var hit = (ptState.doc.elements || []).find(function(x: Dyn){ return x.id === eid; });
        if(!hit) return;
        var cellTd = e.target.closest("td[data-cell-r]");
        var nextCell = (hit.kind === "table" && cellTd) ? { r:Number(cellTd.getAttribute("data-cell-r")), c:Number(cellTd.getAttribute("data-cell-c")) } : null;
        var changed = ptState.selectedElId !== hit.id || (nextCell && (!ptState.selectedCell || ptState.selectedCell.r !== nextCell.r || ptState.selectedCell.c !== nextCell.c));
        ptState.selectedElId = hit.id;
        ptState.selectedCell = nextCell;
        e.preventDefault();
        ptState.drag = { mode:"move", el:hit, sx:pt.x, sy:pt.y, orig:{ x:hit.x, y:hit.y }, moved:false };
        renderPtCanvas();
        if(changed) renderPtInspector();
        return;
      }
      if(ptState.selectedElId || ptState.selectedCell){
        ptState.selectedElId = null;
        ptState.selectedCell = null;
        renderPtCanvas();
        renderPtInspector();
      }
    });
    $("ptCanvas").addEventListener("dblclick", function(e){
      var elNode = e.target.closest(".po-el");
      if(!elNode) return;
      var eid = elNode.getAttribute("data-el-id");
      var hit = (ptState.doc.elements || []).find(function(x: Dyn){ return x.id === eid; });
      if(!hit) return;
      if(hit.kind === "text" && $("pi_textVal")){ $("pi_textVal").focus(); $("pi_textVal").select(); }
      else if(hit.kind === "table" && $("pi_cellText")){ $("pi_cellText").focus(); $("pi_cellText").select(); }
    });
  }
  document.addEventListener("mousemove", function(e){
    var d = ptState.drag;
    if(!d || !ptState.doc) return;
    var pt = canvasPtFromEvt(e);
    if(d.mode === "move"){
      var dx = pt.x - d.sx, dy = pt.y - d.sy;
      if(!d.moved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)){ pushPtUndo(); d.moved = true; }
      if(d.moved){
        d.el.x = Math.max(0, Math.min(794 - d.el.w, snapPt(d.orig.x + dx)));
        d.el.y = Math.max(0, Math.min(1123 - d.el.h, snapPt(d.orig.y + dy)));
        var domEl = $("ptCanvas").querySelector('.po-el[data-el-id="' + d.el.id + '"]');
        if(domEl){ domEl.style.left = d.el.x + "px"; domEl.style.top = d.el.y + "px"; }
      }
    }else if(d.mode === "resize"){
      var dx2 = pt.x - d.sx, dy2 = pt.y - d.sy, o = d.orig, dir = d.dir;
      var nx = o.x, ny = o.y, nw = o.w, nh = o.h;
      if(dir.indexOf("e") >= 0) nw = Math.max(16, snapPt(o.w + dx2));
      if(dir.indexOf("s") >= 0) nh = Math.max(12, snapPt(o.h + dy2));
      if(dir.indexOf("w") >= 0){ var rw = Math.max(16, snapPt(o.w - dx2)); nx = o.x + (o.w - rw); nw = rw; }
      if(dir.indexOf("n") >= 0){ var rh = Math.max(12, snapPt(o.h - dy2)); ny = o.y + (o.h - rh); nh = rh; }
      d.el.x = Math.max(0, nx); d.el.y = Math.max(0, ny); d.el.w = Math.min(794 - d.el.x, nw); d.el.h = Math.min(1123 - d.el.y, nh);
      var domR = $("ptCanvas").querySelector('.po-el[data-el-id="' + d.el.id + '"]');
      if(domR){
        domR.style.left = d.el.x + "px"; domR.style.top = d.el.y + "px";
        domR.style.width = d.el.w + "px";
        if(d.el.kind !== "hline") domR.style.height = d.el.h + "px";
      }
    }else if(d.mode === "draw"){
      d.cx = snapPt(pt.x); d.cy = snapPt(pt.y);
      var x1 = Math.min(d.sx, d.cx), y1 = Math.min(d.sy, d.cy);
      var w1 = Math.abs(d.cx - d.sx), h1 = Math.abs(d.cy - d.sy);
      if(d.tool === "hline"){
        d.mq.style.left = x1 + "px"; d.mq.style.top = (d.sy - 2) + "px"; d.mq.style.width = Math.max(8, w1) + "px"; d.mq.style.height = "4px";
        d.mq.textContent = "横线 " + Math.round(w1) + "px";
      }else if(d.tool === "vline"){
        d.mq.style.left = (d.sx - 2) + "px"; d.mq.style.top = y1 + "px"; d.mq.style.width = "4px"; d.mq.style.height = Math.max(8, h1) + "px";
        d.mq.textContent = "竖线 " + Math.round(h1) + "px";
      }else{
        d.mq.style.left = x1 + "px"; d.mq.style.top = y1 + "px"; d.mq.style.width = Math.max(8, w1) + "px"; d.mq.style.height = Math.max(8, h1) + "px";
        d.mq.textContent = Math.round(w1) + " × " + Math.round(h1);
      }
    }
  });
  document.addEventListener("mouseup", function(){
    var d = ptState.drag;
    if(!d) return;
    ptState.drag = null;
    if(d.mode === "move" || d.mode === "resize"){
      if(d.moved || d.mode === "resize"){
        if($("pi_x")) $("pi_x").value = String(Math.round(d.el.x));
        if($("pi_y")) $("pi_y").value = String(Math.round(d.el.y));
        if($("pi_w")) $("pi_w").value = String(Math.round(d.el.w));
        if($("pi_h")) $("pi_h").value = String(Math.round(d.el.h));
      }
      return;
    }
    if(d.mode === "draw"){
      if(d.mq && d.mq.parentNode) d.mq.parentNode.removeChild(d.mq);
      var x = Math.min(d.sx, d.cx), y = Math.min(d.sy, d.cy);
      var w = Math.abs(d.cx - d.sx), h = Math.abs(d.cy - d.sy);
      var nid = "el_" + Date.now() + "_" + Math.random().toString(16).slice(2, 5);
      var newEl = null;
      if(d.tool === "hline"){
        newEl = { id:nid, kind:"hline", x:x, y:d.sy, w:Math.max(64, w), h:2, color:"#1F2937", thickness:1.5, lineStyle:"solid" };
      }else if(d.tool === "vline"){
        newEl = { id:nid, kind:"vline", x:d.sx, y:y, w:2, h:Math.max(64, h), color:"#1F2937", thickness:1.5, lineStyle:"solid" };
      }else if(d.tool === "rect"){
        newEl = { id:nid, kind:"rect", x:x, y:y, w:Math.max(80, w), h:Math.max(40, h), borderColor:"#334155", borderWidth:1, borderStyle:"solid", fillColor:"", radius:0 };
      }else if(d.tool === "table"){
        var tw = Math.max(220, w), th = Math.max(72, h);
        var cCnt = w < 24 ? 4 : Math.min(8, Math.max(2, Math.round(tw / 130)));
        var rCnt = h < 24 ? 3 : Math.min(8, Math.max(2, Math.round(th / 32)));
        var cw = Array.from({ length:cCnt }, function(){ return Math.round(1000 / cCnt) / 10; });
        newEl = { id:nid, kind:"table", x:x, y:y, w:Math.min(794 - x, tw), h:th, rows:rCnt, cols:cCnt, colWidths:cw, borderColor:"#94A3B8", borderWidth:1, borderMode:"all", fontSize:11, cells:makeGridCells(rCnt, cCnt) };
      }
      if(newEl){
        pushPtUndo();
        ptState.doc.elements.push(newEl);
        ptState.selectedElId = newEl.id;
        ptState.selectedCell = newEl.kind === "table" ? { r:0, c:0 } : null;
        setPtTool("select");
        renderPtCanvas();
        renderPtInspector();
      }
    }
  });

  /* 右侧属性检查器事件委托（输入时仅刷画布，不销毁输入框焦点） */
  if($("ptInspector")){
    var inspBox = $("ptInspector");
    inspBox.addEventListener("input", function(e){
      if(!ptState.doc) return;
      var id = e.target.id;
      var val = e.target.value;
      if(id === "pi_tplName"){ ptState.doc.name = val; syncPtTplSelector(); return; }
      var el = getSelectedPtEl();
      if(!el) return;
      if(id === "pi_x"){ el.x = clampPoNum(val, 0, 780, el.x); renderPtCanvas(); return; }
      if(id === "pi_y"){ el.y = clampPoNum(val, 0, 1110, el.y); renderPtCanvas(); return; }
      if(id === "pi_w"){ el.w = clampPoNum(val, 8, 794, el.w); renderPtCanvas(); return; }
      if(id === "pi_h"){ el.h = clampPoNum(val, 2, 1100, el.h); renderPtCanvas(); return; }
      if(el.kind === "text"){
        if(id === "pi_textVal") el.text = val;
        else if(id === "pi_fontSize") el.fontSize = clampPoNum(val, 8, 48, 12);
        else if(id === "pi_color") el.color = val;
        else if(id === "pi_letterSpacing") el.letterSpacing = clampPoNum(val, 0, 20, 0);
        else if(id === "pi_padding") el.padding = clampPoNum(val, 0, 24, 2);
        else if(id === "pi_borderWidth"){ el.borderWidth = clampPoNum(val, 0, 4, 0); if(el.borderWidth > 0 && !el.borderColor) el.borderColor = "#CBD5E1"; }
        else if(id === "pi_borderColor") el.borderColor = val;
        else if(id === "pi_bgColor") el.bgColor = val;
        renderPtCanvas(); return;
      }
      if(el.kind === "hline" || el.kind === "vline"){
        if(id === "pi_thickness") el.thickness = clampPoNum(val, 1, 8, 1);
        else if(id === "pi_lineColor") el.color = val;
        renderPtCanvas(); return;
      }
      if(el.kind === "rect"){
        if(id === "pi_rectBw") el.borderWidth = clampPoNum(val, 0, 6, 1);
        else if(id === "pi_rectBc") el.borderColor = val;
        else if(id === "pi_rectRad") el.radius = clampPoNum(val, 0, 24, 0);
        else if(id === "pi_rectFill") el.fillColor = val;
        renderPtCanvas(); return;
      }
      if(el.kind === "barcode" && id === "pi_bcVal"){ el.value = val; renderPtCanvas(); return; }
      if(el.kind === "table"){
        var r = ptState.selectedCell ? ptState.selectedCell.r : 0;
        var c = ptState.selectedCell ? ptState.selectedCell.c : 0;
        var cell = (el.cells && el.cells[r] && el.cells[r][c]) ? el.cells[r][c] : null;
        if(id === "pi_tblBc") el.borderColor = val;
        else if(id === "pi_tblBw") el.borderWidth = clampPoNum(val, 1, 3, 1);
        else if(id === "pi_tblFs") el.fontSize = clampPoNum(val, 8, 20, 11);
        else if(id === "pi_cellText" && cell) cell.text = val;
        else if(id === "pi_cellBg" && cell) cell.bg = val;
        else if(id === "pi_cellColW" && el.colWidths) el.colWidths[c] = clampPoNum(val, 5, 80, 20);
        renderPtCanvas(); return;
      }
      if(el.kind === "items_table"){
        if(id === "pi_itThBg") el.headerBg = val;
        else if(id === "pi_itThTxt") el.headerColor = val;
        else if(id === "pi_itBc") el.borderColor = val;
        else if(id === "pi_itFs") el.fontSize = clampPoNum(val, 8, 16, 11);
        else if(id === "pi_itRh") el.rowHeight = clampPoNum(val, 26, 140, 36);
        else if(id === "pi_itMinRows") el.minEmptyRows = Math.min(15, Math.max(0, Math.round(Number(val) || 0)));
        else if(id === "pi_itTotLbl") el.totalLabel = val;
        else if(e.target.hasAttribute("data-pi-col-lbl")){
          var li = Number(e.target.getAttribute("data-pi-col-lbl"));
          if(el.columns[li]) el.columns[li].label = val.replace(/\s*\/\s*/g, "\n");
        }else if(e.target.hasAttribute("data-pi-col-w")){
          var wi = Number(e.target.getAttribute("data-pi-col-w"));
          if(el.columns[wi]) el.columns[wi].width = clampPoNum(val, 2, 60, 10);
        }
        renderPtCanvas();
      }
    });
    inspBox.addEventListener("change", function(e){
      if(!ptState.doc) return;
      var id = e.target.id;
      if(id === "pi_tplFont"){ pushPtUndo(); ptState.doc.fontFamily = e.target.value; renderPtCanvas(); return; }
      var el = getSelectedPtEl();
      if(!el) return;
      if(el.kind === "text"){
        if(id === "pi_textVar" && e.target.value){
          pushPtUndo(); el.text = (el.text || "") + e.target.value;
          e.target.value = "";
          if($("pi_textVal")) $("pi_textVal").value = el.text;
          renderPtCanvas(); return;
        }
        if(id === "pi_fontWeight") el.fontWeight = e.target.value;
        else if(id === "pi_align") el.align = e.target.value;
        else if(id === "pi_valign") el.valign = e.target.value;
        renderPtCanvas(); return;
      }
      if((el.kind === "hline" || el.kind === "vline") && id === "pi_lineStyle"){ el.lineStyle = e.target.value; renderPtCanvas(); return; }
      if(el.kind === "rect" && id === "pi_rectStyle"){ el.borderStyle = e.target.value; renderPtCanvas(); return; }
      if(el.kind === "logo" && id === "pi_logoFit"){ el.fit = e.target.value; renderPtCanvas(); return; }
      if(el.kind === "barcode" && id === "pi_bcText"){ el.showText = !!e.target.checked; renderPtCanvas(); return; }
      if(el.kind === "table"){
        var r = ptState.selectedCell ? ptState.selectedCell.r : 0;
        var c = ptState.selectedCell ? ptState.selectedCell.c : 0;
        var cell = (el.cells && el.cells[r] && el.cells[r][c]) ? el.cells[r][c] : null;
        if(id === "pi_tblMode") el.borderMode = e.target.value;
        else if(id === "pi_cellVar" && e.target.value && cell){
          pushPtUndo(); cell.text = (cell.text || "") + e.target.value;
          e.target.value = "";
          if($("pi_cellText")) $("pi_cellText").value = cell.text;
        }else if(id === "pi_cellAlign" && cell) cell.align = e.target.value;
        else if(id === "pi_cellBold" && cell) cell.bold = !!e.target.checked;
        renderPtCanvas(); return;
      }
      if(el.kind === "items_table"){
        if(id === "pi_itShowTot") el.showTotalRow = !!e.target.checked;
        else if(id === "pi_itShowUp") el.showUpperTotal = !!e.target.checked;
        else if(e.target.hasAttribute("data-pi-col-vis")){
          var vi = Number(e.target.getAttribute("data-pi-col-vis"));
          if(el.columns[vi]){
            if(!e.target.checked && el.columns.filter(function(x: Dyn){ return x.visible; }).length <= 1){
              e.target.checked = true; toast("至少保留 1 个显示列", "error"); return;
            }
            el.columns[vi].visible = !!e.target.checked;
          }
        }
        renderPtCanvas();
      }
    });
    inspBox.addEventListener("click", function(e){
      if(!ptState.doc) return;
      var selBtn = e.target.closest("[data-pt-sel-el]");
      if(selBtn){
        ptState.selectedElId = selBtn.getAttribute("data-pt-sel-el");
        var hit = getSelectedPtEl();
        ptState.selectedCell = (hit && hit.kind === "table") ? { r:0, c:0 } : null;
        renderPtCanvas(); renderPtInspector(); return;
      }
      var el = getSelectedPtEl();
      if(!el) return;
      var id = e.target.id;
      if(id === "pi_delEl"){
        pushPtUndo();
        ptState.doc.elements = ptState.doc.elements.filter(function(x: Dyn){ return x.id !== el.id; });
        ptState.selectedElId = null; ptState.selectedCell = null;
        renderPtCanvas(); renderPtInspector(); return;
      }
      if(id === "pi_dupEl"){
        pushPtUndo();
        var cp = clonePoDoc(el);
        cp.id = "el_" + Date.now() + "_" + Math.random().toString(16).slice(2, 5);
        cp.x = Math.min(760, cp.x + 16); cp.y = Math.min(1080, cp.y + 16);
        ptState.doc.elements.push(cp);
        ptState.selectedElId = cp.id;
        renderPtCanvas(); renderPtInspector(); return;
      }
      if(id === "pi_clearBg" && el.kind === "text"){ el.bgColor = ""; renderPtCanvas(); return; }
      if(id === "pi_rectClearFill" && el.kind === "rect"){ el.fillColor = ""; renderPtCanvas(); return; }
      if(el.kind === "table"){
        var r = ptState.selectedCell ? ptState.selectedCell.r : 0;
        var c = ptState.selectedCell ? ptState.selectedCell.c : 0;
        var cell = (el.cells && el.cells[r] && el.cells[r][c]) ? el.cells[r][c] : null;
        if(id === "pi_cellClearBg" && cell){ cell.bg = ""; renderPtCanvas(); return; }
        if(id === "pi_tblAddRow" && el.rows < 15){
          pushPtUndo(); el.rows++;
          el.cells.push(makeGridCells(1, el.cols)[0]);
          el.h = Math.min(1000, el.h + 28);
          renderPtCanvas(); renderPtInspector(); return;
        }
        if(id === "pi_tblDelRow" && el.rows > 1){
          pushPtUndo(); el.rows--; el.cells.pop();
          if(ptState.selectedCell && ptState.selectedCell.r >= el.rows) ptState.selectedCell.r = el.rows - 1;
          renderPtCanvas(); renderPtInspector(); return;
        }
        if(id === "pi_tblAddCol" && el.cols < 10){
          pushPtUndo(); el.cols++;
          el.colWidths.push(15);
          el.cells.forEach(function(row: Dyn){ row.push(makeGridCells(1, 1)[0][0]); });
          renderPtCanvas(); renderPtInspector(); return;
        }
        if(id === "pi_tblDelCol" && el.cols > 1){
          pushPtUndo(); el.cols--; el.colWidths.pop();
          el.cells.forEach(function(row: Dyn){ row.pop(); });
          if(ptState.selectedCell && ptState.selectedCell.c >= el.cols) ptState.selectedCell.c = el.cols - 1;
          renderPtCanvas(); renderPtInspector(); return;
        }
        if(id === "pi_cellMergeR" && cell){
          var nextC = c + (cell.colSpan || 1);
          if(nextC >= el.cols){ toast("右侧已无列可合并", "error"); return; }
          var rightCell = el.cells[r][nextC];
          if(!rightCell || rightCell.hidden || (rightCell.rowSpan || 1) !== (cell.rowSpan || 1)){ toast("跨行尺寸不一致，无法直接合并", "error"); return; }
          pushPtUndo();
          var addSpan = rightCell.colSpan || 1;
          for(var rr = r; rr < r + (cell.rowSpan || 1); rr++){
            for(var cc = nextC; cc < nextC + addSpan; cc++) el.cells[rr][cc].hidden = true;
          }
          cell.colSpan = (cell.colSpan || 1) + addSpan;
          renderPtCanvas(); renderPtInspector(); return;
        }
        if(id === "pi_cellMergeD" && cell){
          var nextR = r + (cell.rowSpan || 1);
          if(nextR >= el.rows){ toast("下方已无行可合并", "error"); return; }
          var downCell = el.cells[nextR][c];
          if(!downCell || downCell.hidden || (downCell.colSpan || 1) !== (cell.colSpan || 1)){ toast("跨列尺寸不一致，无法直接合并", "error"); return; }
          pushPtUndo();
          var addRSpan = downCell.rowSpan || 1;
          for(var rr2 = nextR; rr2 < nextR + addRSpan; rr2++){
            for(var cc2 = c; cc2 < c + (cell.colSpan || 1); cc2++) el.cells[rr2][cc2].hidden = true;
          }
          cell.rowSpan = (cell.rowSpan || 1) + addRSpan;
          renderPtCanvas(); renderPtInspector(); return;
        }
        if(id === "pi_cellSplit" && cell && ((cell.colSpan || 1) > 1 || (cell.rowSpan || 1) > 1)){
          pushPtUndo();
          for(var sr = r; sr < r + (cell.rowSpan || 1); sr++){
            for(var sc = c; sc < c + (cell.colSpan || 1); sc++){
              el.cells[sr][sc].hidden = false;
              el.cells[sr][sc].colSpan = 1;
              el.cells[sr][sc].rowSpan = 1;
            }
          }
          renderPtCanvas(); renderPtInspector(); return;
        }
      }
      if(el.kind === "items_table"){
        var mv = e.target.closest("button[data-pi-col-mv]");
        if(mv){
          var idx = Number(mv.getAttribute("data-idx")), dir = Number(mv.getAttribute("data-pi-col-mv"));
          var tidx = idx + dir;
          if(tidx < 0 || tidx >= el.columns.length) return;
          pushPtUndo();
          var tmp = el.columns[idx]; el.columns[idx] = el.columns[tidx]; el.columns[tidx] = tmp;
          renderPtCanvas(); renderPtInspector();
        }
      }
    });
  }
  if($("poTplSaveBtn")) $("poTplSaveBtn").addEventListener("click", function(){
    if(!ptState.doc) return;
    var norm = normalizePoTemplateDoc(ptState.doc);
    var list = (state.meta.poTemplates || []).slice();
    var idx = list.findIndex(function(t: Dyn){ return t.id === norm.id; });
    if(idx >= 0) list[idx] = norm; else list.push(norm);
    state.meta.poTemplates = list;
    state.meta.activePoTemplateId = norm.id;
    var savePromise = SERVER_MODE
      ? api("/api/meta", {method:"PUT", body:{poTemplates: list, activePoTemplateId: norm.id}}).then(function(res){
          if(res && res.meta) state.meta = Object.assign({}, state.meta, res.meta);
        })
      : saveMetaStore();
    savePromise.then(function(){
      closeOverlay("poTplOverlay");
      if($("poPreviewOverlay").classList.contains("show") && state.previewOrderId){
        refreshOrderPreviewModal();
      }
      toast("订货单模板「" + norm.name + "」已保存并生效");
    }).catch(function(err){ toast((err && err.message) || "保存模板失败", "error"); });
  });

  /* 自定义苹果风月份选择弹窗 */
  var mpYear = Number((todayStr().slice(0, 4))) || 2026;
  function renderMonthPopover(){
    $("mpYearLabel").textContent = mpYear + "年";
    var selectedYm = state.billMonth || todayStr().slice(0, 7);
    var curYm = todayStr().slice(0, 7);
    var yrData = computePeriodBills({ period:"year", anchorYm:mpYear + "-01", scope:state.billScope, cycleFilter:state.billCycleFilter, unsettledOnly:false, selectedMonths:null });
    var metaByYm: Record<string, Dyn> = {};
    yrData.monthMetas.forEach(function(m){ metaByYm[m.ym] = m; });
    var html = "";
    for(var m = 1; m <= 12; m++){
      var ym = mpYear + "-" + pad2(m);
      var info = metaByYm[ym];
      var cls = "mp-cell" + (ym === selectedYm ? " is-selected" : "") + (ym === curYm ? " is-today" : "");
      var dot = info && info.status === "unpaid" ? '<span class="mp-dot unpaid"></span>' : (info && info.status === "settled" ? '<span class="mp-dot settled"></span>' : '');
      var tip = info && info.status === "unpaid" ? ("待结 ￥" + fmtMoney(info.unpaidAmt)) : (info && info.status === "settled" ? "已结清" : "");
      html += '<button type="button" class="' + cls + '" data-mp-ym="' + ym + '" title="' + esc(tip) + '"><span>' + m + '月</span>' + dot + '</button>';
    }
    $("mpGrid").innerHTML = html;
  }
  function openMonthPopover(){
    mpYear = Number(String(state.billMonth || todayStr().slice(0, 7)).slice(0, 4)) || new Date().getFullYear();
    renderMonthPopover();
    $("billMonthPop").classList.add("open");
    $("billMonthBtn").setAttribute("aria-expanded", "true");
  }
  function closeMonthPopover(){
    var pop = $("billMonthPop"), btn = $("billMonthBtn");
    if(pop) pop.classList.remove("open");
    if(btn) btn.setAttribute("aria-expanded", "false");
  }

  /* 账期账单多周期事件 */
  document.querySelectorAll("[data-bill-period]").forEach(function(b){
    b.addEventListener("click", function(){
      var nextP = b.getAttribute("data-bill-period");
      if(state.billPeriod === nextP) return;
      state.billPeriod = nextP;
      state.billSelectedMonths = null;
      state.billUnsettledOnly = nextP !== "month";
      renderBills();
    });
  });
  $("billPrevMonth").addEventListener("click", function(){ shiftBillPeriod(-1); closeMonthPopover(); renderBills(); });
  $("billNextMonth").addEventListener("click", function(){ shiftBillPeriod(1); closeMonthPopover(); renderBills(); });
  $("billMonthBtn").addEventListener("click", function(e){
    e.stopPropagation();
    if($("billMonthPop").classList.contains("open")) closeMonthPopover(); else openMonthPopover();
  });
  $("mpPrevYear").addEventListener("click", function(e){ e.stopPropagation(); mpYear--; renderMonthPopover(); });
  $("mpNextYear").addEventListener("click", function(e){ e.stopPropagation(); mpYear++; renderMonthPopover(); });
  $("mpGrid").addEventListener("click", function(e){
    var b = e.target.closest("button[data-mp-ym]"); if(!b) return;
    state.billMonth = b.getAttribute("data-mp-ym");
    state.billSelectedMonths = null;
    closeMonthPopover();
    renderBills();
  });
  $("mpTodayBtn").addEventListener("click", function(){
    state.billMonth = todayStr().slice(0, 7);
    state.billSelectedMonths = null;
    closeMonthPopover();
    renderBills();
  });
  $("mpCloseBtn").addEventListener("click", closeMonthPopover);
  document.addEventListener("click", function(e){
    if($("billMonthPop") && $("billMonthPop").classList.contains("open") && !e.target.closest("#billMonthPickerWrap")) closeMonthPopover();
  });
  document.querySelectorAll("[data-bill-scope]").forEach(function(b){ b.addEventListener("click", function(){ state.billScope = b.getAttribute("data-bill-scope"); renderBills(); }); });
  $("billCycleFilter").addEventListener("change", function(e){ state.billCycleFilter = e.target.value || "all"; renderBills(); });
  $("billUnsettledOnly").addEventListener("change", function(e){ state.billUnsettledOnly = !!e.target.checked; state.billSelectedMonths = null; renderBills(); });
  $("billMonthChips").addEventListener("click", function(e){
    var btn = e.target.closest("button[data-bill-chip]"); if(!btn) return;
    var ym = btn.getAttribute("data-bill-chip");
    var res = currentBillResult();
    var set = new Set(res.activeMonths);
    if(set.has(ym)) set.delete(ym); else set.add(ym);
    state.billSelectedMonths = Array.from(set).sort();
    renderBills();
  });
  $("billPickUnpaidMonths").addEventListener("click", function(){
    state.billUnsettledOnly = true;
    state.billSelectedMonths = null;
    renderBills();
  });
  $("billPickAllMonths").addEventListener("click", function(){
    state.billUnsettledOnly = false;
    state.billSelectedMonths = currentBillResult().pInfo.months.slice();
    renderBills();
  });
  $("seedBillDemoBtn").addEventListener("click", function(){ seedMultiPeriodDemoData(false); });
  $("exportBillCsvBtn").addEventListener("click", exportMonthlyBillCsv);
  $("billDetailBody").addEventListener("click", function(e){
    var pv = e.target.closest("button[data-po-preview]");
    if(pv){ openOrderPreview(pv.getAttribute("data-po-preview")); }
  });
  $("billDetailPayBtn").addEventListener("click", function(){ openBillPayModal(state.billDetailKey); });
  $("billDetailPrintBtn").addEventListener("click", function(){ printMonthlyBillPdf(state.billDetailKey); });
  $("bp_fillFull").addEventListener("click", function(){ $("bp_paid").value = state.billPayDue.toFixed(2); });
  $("billPayForm").addEventListener("submit", function(e){
    e.preventDefault();
    var paid = Number($("bp_paid").value);
    if($("bp_paid").value === "" || !isFinite(paid) || paid < 0){
      $("billPayError").textContent = "请输入有效的付款金额（≥ 0）"; $("billPayError").classList.add("show"); return;
    }
    saveBillPayment(state.billPayKey, paid, $("bp_method").value, $("bp_date").value, $("bp_note").value, false).then(function(){
      closeOverlay("billPayOverlay");
      toast("已保存结算核销记录");
    });
  });
  document.querySelectorAll("[data-media-tab]").forEach(function(b){ b.addEventListener("click", function(){ state.mediaTab = b.getAttribute("data-media-tab"); renderMedia(); }); });
  $("qualityRulePills").addEventListener("click", function(e){
    var b = e.target.closest("button[data-qrule]"); if(!b) return;
    var r = b.getAttribute("data-qrule");
    state.qualityRule = state.qualityRule === r ? "" : r;
    renderQuality();
  });
  $("qualityClearFilter").addEventListener("click", function(){ state.qualityRule = ""; renderQuality(); });
  document.querySelectorAll("[data-audit-tab]").forEach(function(b){ b.addEventListener("click", function(){ state.auditTab = b.getAttribute("data-audit-tab"); renderAudit(); }); });
  $("auditSearchInput").addEventListener("input", function(e){ state.auditQuery = e.target.value; renderAudit(); });

  /* 导入导出页事件 */
  $("downloadTplBtn").addEventListener("click", function(){
    var headers = BUSINESS_FIELDS.map(escCsv).join(",");
    var ex = ["OP-DEMO-001","","示例产品名称","OP-DEMO-001-S","白色>标准款","","9.90","RMB","个","张三","示例备注","OPP袋","100个/箱"].map(escCsv).join(",");
    var blob = new Blob(["\ufeff" + headers + "\r\n" + ex + "\r\n"], {type:"text/csv;charset=utf-8"});
    var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href=u; a.download="产品管理数据库_导入模板.csv"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    toast("已下载标准模板");
  });
  $("importDropzone").addEventListener("click", function(){ $("importFileInput").click(); });
  $("importDropzone").addEventListener("dragover", function(e){ e.preventDefault(); $("importDropzone").classList.add("dragover"); });
  $("importDropzone").addEventListener("dragleave", function(){ $("importDropzone").classList.remove("dragover"); });
  $("importDropzone").addEventListener("drop", function(e){ e.preventDefault(); $("importDropzone").classList.remove("dragover"); if(e.dataTransfer.files[0]) handleImportFile(e.dataTransfer.files[0]); });
  $("importFileInput").addEventListener("change", function(e){ if(e.target.files[0]) handleImportFile(e.target.files[0]); });
  $("importDupPolicy").addEventListener("change", function(){ if(state.importRows.length) renderImportPreview(); });
  $("importConfirmBtn").addEventListener("click", function(){
    if(isReadOnly()) return;
    var policy = $("importDupPolicy").value;
    var recs = state.importRows.filter(function(x: Dyn){ return x.status==="new" || (x.status==="dup" && policy==="overwrite"); }).map(function(x: Dyn){ return x.rec; });
    if(!recs.length) return;
    $("importConfirmBtn").disabled = true; $("importConfirmBtn").textContent = "导入中…";
    getAdapter().batchImport(recs, policy).then(function(res: Dyn){
      return recordAudit({ category:"product", type:"导入", code:"CSV("+recs.length+")", name:"批量导入", change:"新增 "+(res.created||0)+" · 更新 "+(res.updated||0), detail:"CSV 批量导入" }).then(function(){ return res; });
    }).then(function(res: Dyn){
      state.importRows = []; $("importResultBox").hidden = true; $("importFileName").textContent = "点击选择 CSV 文件，或拖到此处";
      return loadAllData().then(function(){ toast("导入完成：新增 " + (res.created||0) + "，更新 " + (res.updated||0)); });
    }).catch(function(err: Dyn){ $("importAlert").textContent = err.message; $("importAlert").classList.add("show"); $("importConfirmBtn").disabled = false; $("importConfirmBtn").textContent = "重试导入"; });
  });
  $("ioExportAllBtn").addEventListener("click", function(){ exportCsvRows(state.all, "产品管理数据库_全部_" + todayStr() + ".csv"); });
  $("ioExportFilteredBtn").addEventListener("click", function(){
    computeCatalogFiltered();
    exportCsvRows(state.filtered, "产品管理数据库_筛选_" + todayStr() + ".csv");
  });

  /* 账号与角色权限页事件 */
  document.querySelectorAll("[data-acct-tab]").forEach(function(b){
    b.addEventListener("click", function(){ state.acctTab = b.getAttribute("data-acct-tab"); renderAccountsPage(); });
  });
  $("accountAddBtn").addEventListener("click", function(){ openAccountEditor(null); });
  $("roleAddBtn").addEventListener("click", function(){ openRoleEditor(null); });
  $("accountTableBody").addEventListener("click", function(e){
    var b = e.target.closest("button[data-aact]"); if(!b) return;
    var key = b.getAttribute("data-acc");
    if(b.getAttribute("data-aact") === "edit") openAccountEditor(key); else deleteAccount(key);
  });
  $("roleTableBody").addEventListener("click", function(e){
    var b = e.target.closest("button[data-ract]"); if(!b) return;
    var rid = b.getAttribute("data-rid");
    if(b.getAttribute("data-ract") === "edit") openRoleEditor(rid); else deleteCustomRole(rid);
  });
  $("roleForm").addEventListener("submit", saveRoleForm);

  /* 主内容区统一点击委托（详情 / 快捷库存 / 补图 / 分类跳转 / 复制 / 灯箱） */
  $("mainContent").addEventListener("click", function(e){
    var copyBtn = e.target.closest("button[data-copy]");
    if(copyBtn){ e.stopPropagation(); copyText(copyBtn.getAttribute("data-copy"), copyBtn); return; }

    var swap = e.target.closest("button[data-gswap]");
    if(swap){
      e.stopPropagation();
      var box = swap.closest(".gallery-media"), img = box && box.querySelector("img");
      if(img){ img.src = swap.getAttribute("data-gurl"); img.setAttribute("data-lb-start", swap.getAttribute("data-gidx")); }
      box.querySelectorAll(".gallery-img-switch button").forEach(function(b){ b.classList.toggle("active", b === swap); });
      return;
    }

    var spuTog = e.target.closest("button[data-spu-toggle]");
    if(spuTog){
      e.stopPropagation();
      var sc = spuTog.getAttribute("data-spu-toggle");
      if(state.expandedSpus.has(sc)) state.expandedSpus.delete(sc); else state.expandedSpus.add(sc);
      renderCatalog();
      return;
    }
    var spuChk = e.target.closest("input.spu-chk");
    if(spuChk){
      e.stopPropagation();
      var sc2 = spuChk.getAttribute("data-spu-code");
      state.all.filter(function(r: Dyn){ return r["产品货号"] === sc2; }).forEach(function(r: Dyn){
        var rk = recordKeyOf(r);
        if(spuChk.checked) state.selected.add(rk); else state.selected.delete(rk);
      });
      renderCatalog();
      return;
    }
    var spuRow = e.target.closest("tr[data-spu-row]");
    if(spuRow && !e.target.closest("button,a,input,label")){
      var sc3 = spuRow.getAttribute("data-spu-row");
      if(state.expandedSpus.has(sc3)) state.expandedSpus.delete(sc3); else state.expandedSpus.add(sc3);
      renderCatalog();
      return;
    }

    var chk = e.target.closest("input.row-chk");
    if(chk){ e.stopPropagation(); var c = chk.getAttribute("data-code"); if(chk.checked) state.selected.add(c); else state.selected.delete(c); renderCatalog(); return; }
    if(e.target.closest(".gallery-check")){ e.stopPropagation(); return; }

    var qm = e.target.closest("button[data-qmedia-code]");
    if(qm){
      e.stopPropagation();
      state.quickMediaTarget = { code:qm.getAttribute("data-qmedia-code"), field:qm.getAttribute("data-qmedia-field") };
      $("quickMediaFile").click();
      return;
    }

    var lb = e.target.closest("[data-lb-code]");
    if(lb){ e.stopPropagation(); openLightbox(lb.getAttribute("data-lb-code"), Number(lb.getAttribute("data-lb-start"))||0); return; }

    var qs = e.target.closest("button[data-quick-stock]");
    if(qs){
      e.stopPropagation();
      openStockModal(qs.getAttribute("data-quick-stock"), qs.getAttribute("data-stock-preset") || "in", Number(qs.getAttribute("data-suggest")) || 0);
      return;
    }

    var act = e.target.closest("button[data-act]");
    if(act){
      e.stopPropagation();
      var a = act.getAttribute("data-act"), code = act.getAttribute("data-code");
      if(a === "detail") openDetail(code);
      else if(a === "edit") openForm("edit", code);
      else if(a === "dup") openForm("dup", code);
      else if(a === "delete"){
        var spuMatches = state.all.filter(function(r: Dyn){ return r["产品货号"] === code; });
        var delKeys = (code.indexOf("::") < 0 && spuMatches.length > 1) ? spuMatches.map(recordKeyOf) : [code];
        openDeleteConfirm(delKeys);
      }
      return;
    }

    var fc = e.target.closest("button[data-filter-cat]");
    if(fc){ state.catId = fc.getAttribute("data-filter-cat"); $("catFilter").value = state.catId; navigateTo("catalog"); return; }
    var ft = e.target.closest("button[data-filter-tag]");
    if(ft){ state.tagId = ft.getAttribute("data-filter-tag"); $("tagFilter").value = state.tagId; navigateTo("catalog"); return; }
    var fs = e.target.closest("button[data-filter-shelf]");
    if(fs){ state.shelfId = fs.getAttribute("data-filter-shelf"); $("shelfFilter").value = state.shelfId; navigateTo("catalog"); return; }
    var es = e.target.closest("button[data-edit-shelf]"); if(es){ openTaxModal("shelf", es.getAttribute("data-edit-shelf")); return; }
    var ds = e.target.closest("button[data-del-shelf]");
    if(ds){
      var shid = ds.getAttribute("data-del-shelf");
      if(state.all.some(function(r: Dyn){ return getExt(r).shelfId === shid; })) return toast("该货架下仍有产品，请先调整产品货架后再删除", "error");
      state.meta.shelves = (state.meta.shelves || []).filter(function(x: Dyn){ return x.id !== shid; });
      Object.keys(state.meta.productExt || {}).forEach(function(k){
        if(state.meta.productExt[k] && state.meta.productExt[k].shelfId === shid) state.meta.productExt[k].shelfId = "";
      });
      saveMetaStore().then(function(){ rebuildFilterOptions(); renderCurrentPage(); toast("已删除货架"); });
      return;
    }

    var ec = e.target.closest("button[data-edit-cat]"); if(ec){ openTaxModal("cat", ec.getAttribute("data-edit-cat")); return; }
    var et = e.target.closest("button[data-edit-tag]"); if(et){ openTaxModal("tag", et.getAttribute("data-edit-tag")); return; }
    var dc = e.target.closest("button[data-del-cat]");
    if(dc){
      var cid = dc.getAttribute("data-del-cat");
      if(state.all.some(function(r: Dyn){ return getExt(r).categoryId === cid; })) return toast("该分类下仍有产品，请先调整产品分类后再删除", "error");
      state.meta.categories = state.meta.categories.filter(function(x: Dyn){ return x.id !== cid; });
      saveMetaStore().then(function(){ rebuildFilterOptions(); renderTaxonomy(); toast("已删除分类"); });
      return;
    }
    var dt = e.target.closest("button[data-del-tag]");
    if(dt){
      var tid = dt.getAttribute("data-del-tag");
      state.meta.tags = state.meta.tags.filter(function(x: Dyn){ return x.id !== tid; });
      Object.keys(state.meta.productExt || {}).forEach(function(k){
        var e2 = state.meta.productExt[k]; if(e2 && Array.isArray(e2.tagIds)) e2.tagIds = e2.tagIds.filter(function(x: Dyn){ return x !== tid; });
      });
      saveMetaStore().then(function(){ rebuildFilterOptions(); renderTaxonomy(); toast("已删除标签"); });
      return;
    }

    var supOrd = e.target.closest("button[data-sup-order]");
    if(supOrd){
      var sid = supOrd.getAttribute("data-sup-order");
      var bound = state.all.filter(function(r: Dyn){ return getExt(r).supplierId === sid; })
        .map(function(r: Dyn){ return makeOrderItemFromRecord(r, 100); });
      openOrderComposer({ supplierId: sid, items: bound });
      return;
    }
    var editSup = e.target.closest("button[data-edit-sup]");
    if(editSup){ openSupModal(editSup.getAttribute("data-edit-sup")); return; }
    var delSup = e.target.closest("button[data-del-sup]");
    if(delSup){
      var dsid = delSup.getAttribute("data-del-sup");
      state.meta.suppliers = (state.meta.suppliers || []).filter(function(x: Dyn){ return x.id !== dsid; });
      Object.keys(state.meta.productExt || {}).forEach(function(k){
        if(state.meta.productExt[k] && state.meta.productExt[k].supplierId === dsid) state.meta.productExt[k].supplierId = "";
      });
      saveMetaStore().then(function(){ renderCurrentPage(); toast("已删除供应商"); });
      return;
    }

    var poPrev = e.target.closest("button[data-po-preview]");
    if(poPrev){ openOrderPreview(poPrev.getAttribute("data-po-preview")); return; }
    var poEd = e.target.closest("button[data-po-edit]");
    if(poEd){ openOrderComposer({ orderId: poEd.getAttribute("data-po-edit") }); return; }
    var poConf = e.target.closest("button[data-po-confirm]");
    if(poConf){
      var cid2 = poConf.getAttribute("data-po-confirm");
      var ord = state.orders.find(function(x: Dyn){ return x.id === cid2; });
      if(ord){
        saveOrderStore(Object.assign({}, ord, { status:"ordered" }), true).then(function(){
          renderCurrentPage(); toast("已确认下单：" + (ord.orderNo || ord.id));
        });
      }
      return;
    }
    var poRec = e.target.closest("button[data-po-receive]");
    if(poRec){
      var rid = poRec.getAttribute("data-po-receive");
      var o2 = state.orders.find(function(x: Dyn){ return x.id === rid; });
      if(!o2) return;
      if(!window.confirm("确认订货单「" + (o2.orderNo || o2.id) + "」全部商品已到货并自动累加至本机库存？")) return;
      receiveOrderStore(rid).then(function(totalQty){
        renderCurrentPage();
        var isCr = (o2.payment || "账期") === "账期";
        toast(isCr
          ? ("已确认到货入库，共入库 " + totalQty + " 件，已归入「月度账单」")
          : ("已确认到货入库，共入库 " + totalQty + " 件；非账期订单请点击「货款结清」"));
      }).catch(function(err){ toast(err.message, "error"); });
      return;
    }
    var poSet = e.target.closest("button[data-po-settle]");
    if(poSet){ openOrderSettleModal(poSet.getAttribute("data-po-settle")); return; }
    var poDel = e.target.closest("button[data-po-del]");
    if(poDel){
      var delId = poDel.getAttribute("data-po-del");
      if(!window.confirm("确定删除该订货单？")) return;
      deleteOrderStore(delId).then(function(){ renderCurrentPage(); toast("已删除订货单"); });
      return;
    }

    var bd = e.target.closest("button[data-bill-detail]");
    if(bd){ openBillDetailModal(bd.getAttribute("data-bill-detail")); return; }
    var bp = e.target.closest("button[data-bill-pay]");
    if(bp){ openBillPayModal(bp.getAttribute("data-bill-pay")); return; }
    var bs = e.target.closest("button[data-bill-settle]");
    if(bs){
      var sk = bs.getAttribute("data-bill-settle"), resNow = currentBillResult();
      var g = resNow.groups.find(function(x){ return x.supKey === sk; });
      if(!g) return;
      var msg = "确认结清「" + g.supplierName + "」" + resNow.pInfo.shortLabel +
        (g.months.length > 1 ? ("（" + g.monthLabels.join("、") + "）") : "") +
        " 待付余额 ￥" + fmtMoney(g.unpaid) + "？";
      if(!window.confirm(msg)) return;
      saveBillPayment(sk, g.unpaid, g.billRec.method || "银行卡转账", todayStr(), resNow.pInfo.shortLabel + " 一键结清", true).then(function(){
        toast("已结清：" + g.supplierName);
      });
      return;
    }

    var av = e.target.closest("button[data-apply-view]"); if(av){ applySavedView(av.getAttribute("data-apply-view")); return; }
    var dv = e.target.closest("button[data-del-view]");
    if(dv){
      var vid = dv.getAttribute("data-del-view");
      state.meta.savedViews = (state.meta.savedViews || []).filter(function(x: Dyn){ return x.id !== vid; });
      saveViewsStore().then(function(){ rebuildFilterOptions(); renderIO(); toast("已删除视图"); });
      return;
    }

    var od = e.target.closest("[data-open-detail], tr.clickable[data-code], .gallery-card[data-code], .m-card[data-code]");
    if(od) openDetail(od.getAttribute("data-open-detail") || od.getAttribute("data-code"));
  });

  /* 素材页快捷补传本地图 */
  $("quickMediaFile").addEventListener("change", function(e){
    var file = e.target.files && e.target.files[0]; $("quickMediaFile").value = "";
    var t = state.quickMediaTarget; state.quickMediaTarget = null;
    if(!file || !t) return;
    var r = findRecord(t.code); if(!r) return;
    toast("正在上传" + t.field + "…");
    uploadProcessedImage(file).then(function(url){
      var updated = Object.assign({}, r, { "录入账号": currentAccount(), "更新时间": nowStamp() });
      updated[t.field] = url;
      return getAdapter().update(t.code, updated);
    }).then(function(){
      return recordAudit({ category:"product", type:"编辑", code:t.code, name:r["产品中文名称"], change:"补传" + t.field, detail:"素材中心快捷上传" });
    }).then(function(){ return loadAllData().then(function(){ toast("已更新" + t.field); }); })
      .catch(function(err){ toast(err.message, "error"); });
  });

  /* 表单图片上传 / 拖拽 / 粘贴 / 标签选择 */
  $("productForm").addEventListener("submit", submitForm);
  $("formTagPicker").addEventListener("click", function(e){
    var b = e.target.closest("button[data-pick-tag]"); if(!b) return;
    var id = b.getAttribute("data-pick-tag"), idx = state.formTagIds.indexOf(id);
    if(idx >= 0) state.formTagIds.splice(idx, 1); else state.formTagIds.push(id);
    renderFormTagPicker();
  });
  ["产品主图"].forEach(function(field){
    var drop = $("drop_" + field), fi = $("file_" + field);
    drop.addEventListener("click", function(e){ if(!e.target.closest("[data-up-clear]") && !e.target.closest("[data-up-replace]")) fi.click(); });
    drop.addEventListener("dragover", function(e){ e.preventDefault(); drop.classList.add("dragover"); });
    drop.addEventListener("dragleave", function(){ drop.classList.remove("dragover"); });
    drop.addEventListener("drop", function(e){ e.preventDefault(); drop.classList.remove("dragover"); if(e.dataTransfer.files[0]) handleFormImageUpload(field, e.dataTransfer.files[0]); });
    fi.addEventListener("change", function(e){ var f = e.target.files[0]; fi.value = ""; if(f) handleFormImageUpload(field, f); });
  });
  $("addSkuRowBtn").addEventListener("click", function(){
    var rows = state.formSkuRows || [];
    if(rows.length === 1 && !String(rows[0].sku || "").trim()) rows[0].sku = "0A";
    var last = rows[rows.length - 1] || {};
    rows.push({ origKey:"", sku: suggestNextSkuCode(rows), spec:"", skuImg:"", price: last.price || "", stock:0, safetyStock: last.safetyStock != null ? last.safetyStock : 10 });
    renderSkuEditorRows();
  });
  $("skuRowsBody").addEventListener("input", function(e){
    var f = e.target.getAttribute("data-sku-f"), idx = Number(e.target.getAttribute("data-idx"));
    if(!f || !isFinite(idx) || !state.formSkuRows[idx]) return;
    state.formSkuRows[idx][f] = e.target.value;
    saveDraft();
  });
  $("skuRowsBody").addEventListener("click", function(e){
    var clr = e.target.closest("button[data-sku-img-clr]");
    if(clr){ e.stopPropagation(); var ci = Number(clr.getAttribute("data-sku-img-clr")); if(state.formSkuRows[ci]){ state.formSkuRows[ci].skuImg = ""; renderSkuEditorRows(); } return; }
    var pick = e.target.closest("[data-sku-img-pick]");
    if(pick){ state.formSkuUploadIdx = Number(pick.getAttribute("data-sku-img-pick")); $("skuRowFileInput").click(); return; }
    var rm = e.target.closest("button[data-sku-rm]");
    if(rm){ var ri = Number(rm.getAttribute("data-sku-rm")); if(state.formSkuRows.length > 1){ state.formSkuRows.splice(ri, 1); renderSkuEditorRows(); } }
  });
  $("skuRowFileInput").addEventListener("change", function(e){
    var f = e.target.files && e.target.files[0]; $("skuRowFileInput").value = "";
    var idx = state.formSkuUploadIdx; state.formSkuUploadIdx = -1;
    if(!f || !state.formSkuRows[idx]) return;
    uploadingCount++;
    uploadProcessedImage(f).then(function(url){
      state.formSkuRows[idx].skuImg = url;
      renderSkuEditorRows();
      toast("已上传 SKU 图");
    }).catch(function(err){ toast((err && err.message) || "上传失败", "error"); })
      .then(function(){ uploadingCount = Math.max(0, uploadingCount - 1); });
  });
  $("productForm").addEventListener("click", function(e){
    var rep = e.target.closest("[data-up-replace]"); if(rep){ e.stopPropagation(); $("file_" + rep.getAttribute("data-up-replace")).click(); return; }
    var clr = e.target.closest("[data-up-clear]"); if(clr){ e.stopPropagation(); var f = clr.getAttribute("data-up-clear"); $("f_" + f).value = ""; updateImgPreview(f); saveDraft(); toast("已移除" + f); }
  });
  document.addEventListener("paste", function(e){
    var items = e.clipboardData && e.clipboardData.items; if(!items) return;
    var imgFile = null;
    for(var i = 0; i < items.length; i++){
      if(items[i].type && items[i].type.indexOf("image/") === 0){ imgFile = items[i].getAsFile(); if(imgFile) break; }
    }
    if(!imgFile) return;
    if($("formOverlay").classList.contains("show")){
      e.preventDefault();
      handleFormImageUpload("产品主图", imgFile);
    }else if($("supOverlay").classList.contains("show")){
      e.preventDefault(); handleQrUpload("supQr", "s_payQrUrl", imgFile);
    }else if($("orderOverlay").classList.contains("show") && $("po_payment").value === "微信/支付宝"){
      e.preventDefault(); handleQrUpload("poQr", "po_payQrUrl", imgFile);
    }else if($("poSettleOverlay").classList.contains("show") && !$("psDigitalSection").hidden && !$("poSettleSaveInfo").hidden){
      e.preventDefault(); handleQrUpload("psQr", "ps_payQrUrl", imgFile);
    }
  });
  $("productForm").addEventListener("input", function(e){ var n = e.target.getAttribute("name"); if(n) setFieldError(n, ""); updateNoteCount(); saveDraft(); });
  $("clearDraftBtn").addEventListener("click", function(){
    clearDraft();
    SPU_SHARED_FIELDS.forEach(function(f){ if($("f_"+f)) $("f_"+f).value = f==="成本货币"?"RMB":""; });
    state.formSkuRows = [{ origKey:"", sku:"", spec:"", skuImg:"", price:"", stock:0, safetyStock:10 }];
    renderSkuEditorRows(); updateNoteCount(); updateImgPreview("产品主图"); toast("已清空草稿");
  });

  /* 其他弹窗事件 */
  $("detailBody").addEventListener("click", function(e){
    var cp = e.target.closest("button[data-copy]"); if(cp){ copyText(cp.getAttribute("data-copy"), cp); return; }
    var lb = e.target.closest("[data-lb-code]"); if(lb) openLightbox(lb.getAttribute("data-lb-code"), Number(lb.getAttribute("data-lb-start"))||0);
  });
  $("detailEdit").addEventListener("click", function(){ var c = state.detailCode; closeOverlay("detailOverlay"); openForm("edit", c); });
  $("detailBarcodeBtn").addEventListener("click", function(){ var c = state.detailCode; closeOverlay("detailOverlay"); openLabelPrintModal([c]); });
  $("detailDup").addEventListener("click", function(){ var c = state.detailCode; closeOverlay("detailOverlay"); openForm("dup", c); });

  /* 标签打印中心 & 扫码出入库事件 */
  $("lblSizePreset").addEventListener("change", function(){ $("lblCustomWrap").hidden = $("lblSizePreset").value !== "custom"; renderLabelPreview(); });
  ["lblCustomW","lblCustomH","lblCopiesAll"].forEach(function(id){ $(id).addEventListener("input", renderLabelPreview); });
  ["lblShowName","lblShowSpec","lblShowPrice","lblShowQr","lblShowShelf","lblQrMode"].forEach(function(id){ $(id).addEventListener("change", renderLabelPreview); });
  $("sysPrintLabelBtn").addEventListener("click", sysPrintLabels);
  $("bleConnectBtn").addEventListener("click", connectBlePrinter);
  $("blePrintBtn").addEventListener("click", blePrintLabels);

  $("scanLookupForm").addEventListener("submit", function(e){ e.preventDefault(); handleScannedCode($("scanGunInput").value); });
  $("scanCamBtn").addEventListener("click", startScanCamera);
  $("scanCamStopBtn").addEventListener("click", stopScanCamera);
  $("scanPhotoBtn").addEventListener("click", function(){ $("scanPhotoFile").click(); });
  $("scanPhotoFile").addEventListener("change", function(e){ var f = e.target.files && e.target.files[0]; $("scanPhotoFile").value = ""; if(f) handleScanPhoto(f); });
  $("scanSkuPickGrid").addEventListener("click", function(e){
    var b = e.target.closest("button[data-scan-pick]"); if(!b) return;
    var r = findRecord(b.getAttribute("data-scan-pick")); if(r) selectScanRecord(r);
  });
  document.querySelectorAll("[data-scan-act]").forEach(function(b){ b.addEventListener("click", function(){ state.scanAction = b.getAttribute("data-scan-act"); syncScanTabs(); }); });
  document.querySelectorAll("[data-sc-add]").forEach(function(b){
    b.addEventListener("click", function(){
      var cur = Number($("sc_qty").value) || 0;
      $("sc_qty").value = Math.max(0, cur + Number(b.getAttribute("data-sc-add")));
    });
  });
  $("sc_printBtn").addEventListener("click", function(){ if(state.scanRecordKey) openLabelPrintModal([state.scanRecordKey]); });
  $("sc_clearBtn").addEventListener("click", function(){
    state.scanRecordKey = ""; $("scanActionCard").hidden = true; $("scanSkuPickCard").hidden = true;
    $("scanGunInput").value = ""; $("scanGunInput").focus();
  });
  $("scanSubmitForm").addEventListener("submit", submitScanAdjust);
  $("detailStock").addEventListener("click", function(){ var c = state.detailCode; closeOverlay("detailOverlay"); openStockModal(c, "in", 0); });
  $("detailDelete").addEventListener("click", function(){ var c = state.detailCode; closeOverlay("detailOverlay"); openDeleteConfirm([c]); });

  document.querySelectorAll("[data-stock-act]").forEach(function(b){ b.addEventListener("click", function(){ state.stockAction = b.getAttribute("data-stock-act"); syncStockTabs(); }); });
  $("stockForm").addEventListener("submit", submitStockForm);
  $("batchEditForm").addEventListener("submit", submitBatchEdit);
  $("taxForm").addEventListener("submit", submitTaxForm);
  $("taxColorSwatches").addEventListener("click", function(e){
    var b = e.target.closest("button[data-swatch]"); if(!b) return;
    state.taxEditColor = b.getAttribute("data-swatch");
    $("taxColorSwatches").querySelectorAll(".swatch-btn").forEach(function(x){ x.classList.toggle("active", x === b); });
  });
  $("accountForm").addEventListener("submit", saveAccountForm);
  $("confirmDelete").addEventListener("click", executeDelete);
  $("pwdForm").addEventListener("submit", function(e){
    e.preventDefault();
    var o = $("oldPwd").value.trim(), n1 = $("newPwd").value.trim(), n2 = $("newPwd2").value.trim();
    var showErr = function(m: Dyn){ $("pwdError").textContent = m; $("pwdError").classList.add("show"); };
    if(!o) return showErr("请输入当前密码");
    if(n1.length < 4) return showErr("新密码至少 4 位");
    if(n1 !== n2) return showErr("两次输入不一致");
    if(SERVER_MODE){
      api("/api/me/password", {method:"POST", body:{oldPassword:o, newPassword:n1}}).then(function(){ closeOverlay("pwdOverlay"); toast("密码已修改"); }).catch(function(err){ showErr(err.message); });
      return;
    }
    var list = loadAccounts(), idx = list.findIndex(function(a){ return a.account === state.currentUser.account; });
    if(idx < 0 || list[idx].password !== o) return showErr("当前密码不正确");
    list[idx].password = n1; saveAccounts(list); closeOverlay("pwdOverlay"); toast("密码已修改");
  });

  [["formOverlay","formClose","formCancel"],["detailOverlay","detailClose","detailDone"],["stockOverlay","stockClose","stockCancel"],
   ["batchEditOverlay","batchEditClose","batchEditCancel"],["taxOverlay","taxClose","taxCancel"],["supOverlay","supClose","supCancel"],
   ["orderOverlay","orderClose","orderCancel"],["poPreviewOverlay","poPreviewClose","poPreviewDone"],["poTplOverlay","poTplClose","poTplCancel"],["poSettleOverlay","poSettleClose","poSettleCancel"],
   ["billDetailOverlay","billDetailClose","billDetailDone"],["billPayOverlay","billPayClose","billPayCancel"],
   ["ovAuditOverlay","ovAuditClose","ovAuditDone"],
   ["labelOverlay","labelClose","labelDone"],
   ["accountOverlay","accountClose","accountCancel"],["roleOverlay","roleClose","roleCancel"],["confirmOverlay","confirmClose","confirmCancel"],["pwdOverlay","pwdClose","pwdCancel"],["pdaOverlay","pdaClose","pdaCancel"]].forEach(function(g){
    $(g[1]).addEventListener("click", function(){ closeOverlay(g[0]); });
    $(g[2]).addEventListener("click", function(){ closeOverlay(g[0]); });
    $(g[0]).addEventListener("click", function(e){ if(e.target === $(g[0])) closeOverlay(g[0]); });
  });
  $("lbClose").addEventListener("click", closeLightbox);
  $("imageLightbox").addEventListener("click", function(e){ if(e.target === $("imageLightbox")) closeLightbox(); });
  $("lbSwitch").addEventListener("click", function(e){ var b = e.target.closest("button[data-lb-idx]"); if(b){ state.lbIndex = Number(b.getAttribute("data-lb-idx"))||0; renderLightbox(); } });

  /* 全局快捷键 */
  document.addEventListener("keydown", function(e){
    if(splashBusy && ["Escape"," ","Enter"].indexOf(e.key) >= 0){ e.preventDefault(); finishSplash(); return; }
    if($("imageLightbox").classList.contains("show")){
      if(e.key === "Escape") return closeLightbox();
      if(state.lbItems.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")){
        state.lbIndex = (state.lbIndex + (e.key === "ArrowRight" ? 1 : -1) + state.lbItems.length) % state.lbItems.length;
        return renderLightbox();
      }
    }
    if(e.key === "Escape"){
      if($("billMonthPop") && $("billMonthPop").classList.contains("open")) return closeMonthPopover();
      if($("userPopover").classList.contains("open")) return closeUserMenu();
      return closeTopOverlay();
    }
    if(!state.currentUser) return;
    if((e.metaKey || e.ctrlKey) && e.key === "\\"){ e.preventDefault(); toggleSidebar(); return; }
    var inInp = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if(((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (!inInp && e.key === "/" && !document.querySelector(".overlay.show"))){
      e.preventDefault();
      if(state.pageId !== "catalog") navigateTo("catalog");
      var ts = $("topSearchInput");
      if(ts && ts.offsetParent !== null){ ts.focus(); ts.select(); }
      else { $("searchInput").focus(); $("searchInput").select(); }
    }
  });

  /* 启动检测（支持双击 index.html 自动探测并跳转本机 8080 共享服务端） */
  function probeLocalServerFromFile(base?: Dyn){
    return new Promise(function(resolve){
      var settled = false;
      var finish = function(ok: Dyn){ if(!settled){ settled = true; resolve(!!ok); } };
      setTimeout(function(){ finish(false); }, 900);
      fetch(base + "/api/health", {cache:"no-store"}).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
        if(d && d.ok && d.tableId === TABLE_META.databaseId) finish(true);
        else finish(false);
      }).catch(function(){
        var img = new Image();
        img.onload = function(){ finish(true); };
        img.onerror = function(){ finish(false); };
        img.src = base + "/emp-logo-mark.png?_t=" + Date.now();
      });
    });
  }
  function detectServerMode(): Promise<any> {
    if(!/^https?:$/.test(window.location.protocol)){
      var localBase = "http://127.0.0.1:8080";
      return probeLocalServerFromFile(localBase).then(function(ok){
        if(ok){
          window.location.replace(localBase + "/");
          return new Promise(function(){});
        }
        return false;
      });
    }
    var wantProject = new URLSearchParams(window.location.search || "").get("project") || "";
    return Promise.race([
      fetch("/api/health", {cache:"no-store"}).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
        if(wantProject && d && d.projectId && wantProject !== d.projectId){
          document.body.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font:14px/1.7 -apple-system,BlinkMacSystemFont,\'PingFang SC\',sans-serif;color:#1f2428;background:#F5F5F7"><div style="max-width:420px;background:#fff;border:1px solid #e5e5ea;border-radius:14px;padding:24px 26px"><h2 style="margin:0 0 8px;font-size:18px">项目编号不匹配</h2><p style="margin:0;color:#4A4A4F">此链接指向另一套数据库，已阻止连接以免误操作。请从共享主机重新获取员工连接地址。</p></div></div>';
          return new Promise(function(){});
        }
        return !!(d && d.ok && d.tableId === TABLE_META.databaseId);
      }).catch(function(){ return false; }),
      new Promise(function(res){ setTimeout(function(){ res(false); }, 2500); })
    ]);
  }
  function seedOfflineDemoIfEmpty(){
    try{
      if(localStorage.getItem("emp_demo_seeded_v1")) return;
      var curProds = readLocal(STORAGE_KEY, null);
      if(Array.isArray(curProds) && curProds.length > 0){ localStorage.setItem("emp_demo_seeded_v1", "1"); return; }
      var categories = [
        { id:"cat_home", name:"家居日用", desc:"居家收纳、桌面摆件与厨房日用" },
        { id:"cat_mini", name:"微缩模型", desc:"1:12 娃娃屋家具、门窗与装饰配件" },
        { id:"cat_craft", name:"文创礼赠", desc:"手账贴纸、礼盒包装与定制周边" },
        { id:"cat_hard", name:"五金配件", desc:"合页、拉手、连接件与金属辅料" },
        { id:"cat_pack", name:"包装耗材", desc:"OPP袋、瓦楞纸箱与气泡缓冲袋" }
      ];
      var tags = [
        { id:"tag_hot", name:"爆款热销", color:"#0071E3" },
        { id:"tag_new", name:"当季新品", color:"#34C759" },
        { id:"tag_oem", name:"支持定制", color:"#AF52DE" },
        { id:"tag_rush", name:"急需补货", color:"#FF3B30" }
      ];
      var suppliers = [
        { id:"sup_01", name:"义乌星辰工艺品厂", contact:"王厂长", phone:"138-0579-1001", leadDays:7, payment:"账期", creditCycle:"monthly", address:"浙江省义乌市稠江工业园 8 号" },
        { id:"sup_02", name:"杭州精工木艺有限公司", contact:"李经理", phone:"139-0571-2002", leadDays:10, payment:"账期", creditCycle:"quarterly", address:"浙江省杭州市萧山区科创路 16 号" },
        { id:"sup_03", name:"东莞恒达五金制品厂", contact:"陈主管", phone:"137-0769-3003", leadDays:5, payment:"现结", creditCycle:"monthly", address:"广东省东莞市长安镇振安路 88 号" },
        { id:"sup_04", name:"温州雅致包装材料厂", contact:"赵经理", phone:"136-0577-4004", leadDays:4, payment:"月结", creditCycle:"monthly", address:"浙江省温州市龙港市印刷产业园 5 号" }
      ];
      var td = todayStr();
      var specs = [
        ["DM-1001","1:12 原木复古尖顶门","DM-1001-W","原木色>带门框","8.60","个","cat_mini","sup_02",140,30,["tag_hot"],td+" 09:30"],
        ["DM-1001","1:12 原木复古尖顶门","DM-1001-B","胡桃色>带门框","9.20","个","cat_mini","sup_02",18,30,["tag_hot","tag_rush"],td+" 09:35"],
        ["DM-1002","1:12 欧式白色尖桩围栏","DM-1002-S","白色>15cm长","3.85","片","cat_mini","sup_01",320,50,["tag_hot"],td+" 10:10"],
        ["DM-1003","1:12 复古木质壁炉架","DM-1003-WD","胡桃木>中号","12.60","个","cat_mini","sup_02",0,20,["tag_rush"],"2026-12-24 14:20"],
        ["DM-1004","1:12 迷你陶瓷咖啡杯套装","DM-1004-WH","奶白色>6件套","6.40","套","cat_mini","sup_01",95,25,["tag_new"],"2026-12-22 11:05"],
        ["DM-1005","1:12 仿真微缩法式面包篮","DM-1005-A","原木篮>含8款","7.80","套","cat_mini","sup_01",64,20,["tag_new"],"2026-12-19 16:40"],
        ["DM-1006","1:12 迷你金属落地灯","DM-1006-GD","香槟金>可亮灯","15.50","盏","cat_mini","sup_03",12,25,["tag_oem","tag_rush"],"2026-12-18 10:15"],
        ["DM-1007","1:12 实木双人雕花床","DM-1007-IV","象牙白>含床品","19.80","套","cat_mini","sup_02",48,15,["tag_hot"],"2026-12-15 09:50"],
        ["DM-1008","1:12 迷你绿色龟背竹盆栽","DM-1008-GR","陶盆>高5.5cm","4.20","盆","cat_mini","sup_01",210,40,["tag_new"],"2026-12-10 15:12"],
        ["HM-2001","北欧桌面亚克力收纳盒","HM-2001-CL","透明>三格款","11.20","个","cat_home","sup_01",180,30,["tag_hot"],"2026-11-28 14:00"],
        ["HM-2002","便携折叠硅胶漱口杯","HM-2002-BL","雾霾蓝>200ml","4.90","个","cat_home","sup_01",260,50,["tag_oem"],"2026-11-24 11:20"],
        ["HM-2002","便携折叠硅胶漱口杯","HM-2002-PK","樱花粉>200ml","4.90","个","cat_home","sup_01",14,40,["tag_rush"],"2026-11-24 11:22"],
        ["HM-2003","竹木磁吸刀架底座","HM-2003-M","楠竹>24cm","22.50","个","cat_home","sup_02",72,20,["tag_hot"],"2026-11-18 17:05"],
        ["HM-2004","防滑植绒衣架 10支装","HM-2004-GY","浅灰色>成人款","13.80","组","cat_home","sup_01",155,30,["tag_hot"],"2026-11-12 09:45"],
        ["HM-2005","加厚玻璃密封储物罐","HM-2005-800","800ml>竹盖","8.90","个","cat_home","sup_01",0,25,["tag_rush"],"2026-11-05 13:30"],
        ["CR-3001","烫金和纸手账胶带礼盒","CR-3001-ST","星空系列>10卷","9.50","盒","cat_craft","sup_04",310,40,["tag_new","tag_oem"],"2026-10-26 10:10"],
        ["CR-3002","复古火漆印章铜头套装","CR-3002-RS","玫瑰浮雕>礼盒","16.80","套","cat_craft","sup_03",88,20,["tag_oem"],"2026-10-20 15:45"],
        ["CR-3003","便携金属书签礼盒装","CR-3003-LF","银杏叶>流苏款","5.60","盒","cat_craft","sup_03",195,30,["tag_hot"],"2026-10-14 09:18"],
        ["CR-3004","定制帆布环保托特包","CR-3004-BG","米白>12安加厚","7.20","个","cat_craft","sup_01",420,60,["tag_oem"],"2026-10-08 16:00"],
        ["CR-3005","木质万年历桌面摆件","CR-3005-OK","橡木原色>中号","14.20","个","cat_craft","sup_02",36,20,["tag_new"],"2026-09-25 11:30"],
        ["HW-4001","迷你黄铜合页 8×10mm","HW-4001-BR","古铜色>100只/包","6.80","包","cat_hard","sup_03",540,80,["tag_hot"],"2026-09-19 14:15"],
        ["HW-4002","微缩抽屉圆头拉手 4mm","HW-4002-GD","亮金色>50只/包","5.20","包","cat_hard","sup_03",280,60,["tag_hot"],"2026-09-11 10:40"],
        ["HW-4003","不锈钢自攻微螺丝 M1.4","HW-4003-SV","银色>500颗/盒","4.50","盒","cat_hard","sup_03",16,40,["tag_rush"],"2026-09-04 08:55"],
        ["HW-4004","强力钕铁硼薄片磁铁","HW-4004-6X2","6×2mm>100片","7.90","筒","cat_hard","sup_03",190,50,[],"2026-08-27 16:20"],
        ["HW-4005","精钢弯头防静电镊子","HW-4005-BK","黑色>ESD-15","3.60","把","cat_hard","sup_03",125,30,[],"2026-08-18 11:10"],
        ["PK-5001","加厚透明自粘 OPP 袋","PK-5001-1015","10×15cm>1000只","12.00","扎","cat_pack","sup_04",95,25,["tag_hot"],"2026-08-09 09:05"],
        ["PK-5002","三层特硬飞机盒 15×10×4","PK-5002-WH","白色>100个/捆","38.00","捆","cat_pack","sup_04",42,15,["tag_oem"],"2026-07-28 15:30"],
        ["PK-5003","双面气泡防震缓冲袋","PK-5003-1216","12×16cm>500只","24.50","袋","cat_pack","sup_04",0,15,["tag_rush"],"2026-07-21 13:50"],
        ["PK-5004","牛皮纸拉菲草填充丝","PK-5004-KR","本色>1kg/袋","11.50","袋","cat_pack","sup_04",68,20,[],"2026-07-14 10:25"],
        ["PK-5005","哑光烫银定制封口贴","PK-5005-SL","3×8cm>500枚/卷","8.40","卷","cat_pack","sup_04",130,30,["tag_oem"],"2026-07-06 16:45"]
      ];
      var prods: Row[] = [], ext: Row = {}, owners = ["张明","李敏","王涛"];
      specs.forEach(function(s, i){
        var rk: string = s[2] ? (String(s[0]) + "::" + String(s[2])) : String(s[0]);
        prods.push({
          "产品货号":s[0], "产品主图":"", "产品中文名称":s[1], "SKU号":s[2], "产品规格":s[3], "产品SKU图":"",
          "产品成本价":s[4], "成本货币":"RMB", "成本单位":s[5], "负责人":owners[i % 3],
          "备注":i % 4 === 0 ? "常规备货款，出货前需抽检外观" : "",
          "小包装":i % 2 === 0 ? "OPP袋+彩卡" : "气泡袋独立装", "装箱规格":(i % 3 === 0 ? "100" : "200") + s[5] + "/箱",
          "录入账号":"admin", "更新时间":s[11]
        });
        ext[rk] = { categoryId:s[6], tagIds:s[10], supplierId:s[7], stock:s[8], safetyStock:s[9] };
      });
      var orders = [
        { id:"po_demo_01", orderNo:"№. "+td.replace(/-/g,"")+"001", orderDate:td, supplierId:"sup_02", supplierName:"杭州精工木艺有限公司", supplierContact:"李经理", supplierPhone:"139-0571-2002", payment:"账期", creditCycle:"monthly", status:"draft", maker:"admin", createdBy:"admin", createdAt:td+" 09:40", updatedAt:td+" 09:40", totalAmount:1512, items:[{code:"DM-1003",name:"1:12 复古木质壁炉架",sku:"DM-1003-WD",spec:"胡桃木>中号",pack:"气泡袋",qty:120,unit:"个",unitPrice:12.6}] },
        { id:"po_demo_02", orderNo:"№. 20261226001", orderDate:"2026-12-26", supplierId:"sup_01", supplierName:"义乌星辰工艺品厂", supplierContact:"王厂长", supplierPhone:"138-0579-1001", payment:"现结", creditCycle:"monthly", paidStatus:"", status:"ordered", maker:"admin", createdBy:"admin", createdAt:"2026-12-26 14:10", updatedAt:"2026-12-26 14:10", totalAmount:1960, items:[{code:"HM-2002",name:"便携折叠硅胶漱口杯",sku:"HM-2002-PK",spec:"樱花粉>200ml",pack:"OPP袋",qty:400,unit:"个",unitPrice:4.9}] },
        { id:"po_demo_03", orderNo:"№. 20261222001", orderDate:"2026-12-22", supplierId:"sup_03", supplierName:"东莞恒达五金制品厂", supplierContact:"陈主管", supplierPhone:"137-0769-3003", payment:"现结", creditCycle:"monthly", paidStatus:"", status:"received", maker:"admin", createdBy:"admin", createdAt:"2026-12-22 10:30", updatedAt:"2026-12-25 16:00", totalAmount:2325, items:[{code:"DM-1006",name:"1:12 迷你金属落地灯",sku:"DM-1006-GD",spec:"香槟金>可亮灯",pack:"彩盒",qty:150,unit:"盏",unitPrice:15.5}] },
        { id:"po_demo_04", orderNo:"№. 20261215001", orderDate:"2026-12-15", supplierId:"sup_04", supplierName:"温州雅致包装材料厂", supplierContact:"赵经理", supplierPhone:"136-0577-4004", payment:"账期", creditCycle:"monthly", status:"received", maker:"admin", createdBy:"admin", createdAt:"2026-12-15 11:00", updatedAt:"2026-12-18 15:20", totalAmount:1900, items:[{code:"PK-5002",name:"三层特硬飞机盒 15×10×4",sku:"PK-5002-WH",spec:"白色>100个/捆",pack:"捆装",qty:50,unit:"捆",unitPrice:38}] }
      ];
      var audit = [
        { id:"log_demo_01", time:td+" 10:10", category:"product", type:"新增", code:"DM-1002::DM-1002-S", name:"1:12 欧式白色尖桩围栏", change:"新建产品档案", detail:"成本价 RMB 3.85 / 片", operator:"admin" },
        { id:"log_demo_02", time:td+" 09:40", category:"product", type:"订货单", code:"№. "+td.replace(/-/g,"")+"001", name:"杭州精工木艺有限公司", change:"新建订货单（1 款）", detail:"状态：草稿", operator:"admin" },
        { id:"log_demo_03", time:"2026-12-25 16:00", category:"inventory", type:"入库", code:"DM-1006::DM-1006-GD", name:"1:12 迷你金属落地灯", change:"+150 → 结余 162", detail:"采购单到货入库", operator:"admin" },
        { id:"log_demo_04", time:"2026-12-24 14:20", category:"inventory", type:"出库", code:"DM-1003::DM-1003-WD", name:"1:12 复古木质壁炉架", change:"-20 → 结余 0", detail:"外贸客户出货扣减", operator:"admin" }
      ];
      writeLocal(STORAGE_KEY, prods);
      var meta = Object.assign({}, DEFAULT_META, readLocal(META_KEY, {}) || {}, { categories:categories, tags:tags, suppliers:suppliers, productExt:ext });
      writeLocal(META_KEY, meta);
      if(!readLocal(ORDERS_KEY, null)) writeLocal(ORDERS_KEY, orders);
      if(!readLocal(AUDIT_KEY, null)) writeLocal(AUDIT_KEY, audit);
      localStorage.setItem("emp_demo_seeded_v1", "1");
    }catch(e){}
  }
  function boot(){
    try{
      if(!localStorage.getItem("emp_clean_reset_v1")){
        Object.keys(localStorage).forEach(function(k){
          if(k.indexOf("wb_") === 0) localStorage.removeItem(k);
        });
        Object.keys(sessionStorage).forEach(function(k){
          if(k.indexOf("wb_") === 0) sessionStorage.removeItem(k);
        });
        localStorage.setItem("emp_clean_reset_v1", "1");
      }
    }catch(e){}
    try{
      var lastAcct = localStorage.getItem(LAST_ACCT_KEY);
      if(lastAcct && $("loginAccount") && !$("loginAccount").value) $("loginAccount").value = lastAcct;
    }catch(e){}
    if(SERVER_MODE){
      fetch("/api/brand", {cache:"no-store"}).then(function(r){ return r.ok ? r.json() : null; }).then(function(b){
        if(b && typeof b === "object"){
          state.meta.company = Object.assign({}, DEFAULT_COMPANY, state.meta.company || {}, b);
          applyBrandLogos();
        }
      }).catch(function(){});
    }else{
      seedOfflineDemoIfEmpty();
      var localMeta = readLocal(META_KEY, null);
      if(localMeta && localMeta.company){
        state.meta.company = Object.assign({}, DEFAULT_COMPANY, localMeta.company);
        applyBrandLogos();
      }
    }
    var restore = function(u: Dyn, withSplash: Dyn){
      state.currentUser = u; writeSession(u); renderAuth();
      var p = loadAllData();
      /* 等启动动画结束、数据加载完成后再弹，避免引导页被闪屏盖住 */
      if(withSplash) playSplash(obMaybeAutoOpen);
      else if(p && p.then) p.then(obMaybeAutoOpen, obMaybeAutoOpen);
      else obMaybeAutoOpen();
      return p;
    };
    var rem = readRemember();
    if(SERVER_MODE){
      /* 从「连接公司共享主机」跳转过来：emp_pair = 绑定主机后自动登录；emp_joined = 已切到主机，提示用公司账号登录 */
      var jhHandoff = null, jhJoined = false;
      try{
        var jhHash = String(location.hash || "");
        var jhM = jhHash.match(/emp_pair=([^&]+)/);
        if(jhM){
          jhHandoff = JSON.parse(decodeURIComponent(jhM[1]));
          try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
        } else if(/emp_joined=1/.test(jhHash)){
          jhJoined = true;
          try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
        }
      }catch(e){ jhHandoff = null; jhJoined = false; }
      if(jhHandoff && jhHandoff.token){
        obAutoChecked = true;
        if(jhHandoff.rememberToken && jhHandoff.account){
          try{ writeRemember({ account: jhHandoff.account, token: jhHandoff.rememberToken }); }catch(e){}
        }
        setToken(String(jhHandoff.token));
        api("/api/me").then(function(d){ restore(d.user, true); }).catch(function(){
          setToken(""); clearSession(); renderAuth();
          var le = $("loginError");
          if(le){ le.textContent = "自动登录共享主机失败，请重新连接共享主机或手动登录"; le.classList.add("show"); }
        });
        return;
      }
      if(jhJoined){
        renderAuth();
        var ls = $("loginCardSub");
        if(ls){ ls.textContent = "已连接公司共享主机 · 请使用公司分配给你的账号登录"; }
        setTimeout(function(){ try{ if($("loginAccount")) $("loginAccount").focus(); }catch(e){} }, 80);
        return;
      }
      var pendingRelogin = null;
      try{
        var pr = sessionStorage.getItem("emp_pending_relogin");
        if(pr){ pendingRelogin = JSON.parse(pr); sessionStorage.removeItem("emp_pending_relogin"); }
      }catch(e){}
      if(pendingRelogin && pendingRelogin.identifier && pendingRelogin.password){
        api("/api/login", {method:"POST", body:{identifier:pendingRelogin.identifier, password:pendingRelogin.password}}).then(function(d){
          setToken(d.token); restore(d.user, false);
        }).catch(function(){ renderAuth(); });
        return;
      }
      if(getToken()){
        api("/api/me").then(function(d){ restore(d.user, false); }).catch(function(){ setToken(""); clearSession(); renderAuth(); });
        return;
      }
      if(rem && rem.token){
        api("/api/login/token", {method:"POST", body:{rememberToken:rem.token}}).then(function(d){
          setToken(d.token); restore(d.user, true);
        }).catch(function(){ clearRemember(); renderAuth(); });
        return;
      }
      renderAuth(); return;
    }
    var sess = readSession();
    if(sess){
      var a = findAccountByIdentifier(sess.account);
      if(a){ restore({account:a.account, name:a.name, no:a.no, phone:a.phone||"", role:a.role}, false); return; }
      clearSession();
    }
    if(rem && rem.account){
      var ra = findAccountByIdentifier(rem.account);
      if(ra){ restore({account:ra.account, name:ra.name, no:ra.no, phone:ra.phone||"", role:ra.role}, true); return; }
      clearRemember();
    }
    renderAuth();
  }
  detectServerMode().then(function(ok){ SERVER_MODE = ok; boot(); });
})();
