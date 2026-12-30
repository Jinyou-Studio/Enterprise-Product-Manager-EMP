/**
 * ============================================================================
 * EMP 局域网共享协议 · 冻结类型（Agent A）
 * ============================================================================
 * 这是全栈唯一的类型真源：server.ts（主机服务）、src/app.ts（前端）、
 * desktop-app/main.ts（桌面生命周期）、mobile-app/www（Android/PDA）共同引用。
 * 运行时常量真源为 shared/lan-protocol.json，由 scripts/check-lan.py 强制校验
 * 各端内嵌常量、状态名词、文案与本协议不漂移。
 *
 * 冻结规则：新增状态 / 错误码 / 角色必须先改本文件与 lan-protocol.json，
 * 再让 check-lan.py 通过；禁止在业务页面里另造同义状态词。
 */

declare namespace EMPLan {

  /** 四种运行角色（基线 §3，全系统只允许这四个值） */
  type Role = "local" | "host_with_ui" | "headless_host" | "client";

  /**
   * 连接状态机（基线 §6）。客户端与 UI 只允许使用下列状态名词。
   * self_check          本机自检：网络 / 本地网络权限 / 发现能力
   * discovering         正在发起局域网发现
   * candidate_found     发现唯一主机，准备健康检查
   * multiple_hosts      发现多个主机，等待用户选择或按锁定实例选择
   * connecting          健康检查通过，建立连接
   * connected           已连接，保持心跳
   * waiting_host        发现不到主机，自动重试（不是错误，不弹红色技术报错）
   * host_starting       主机已启动但数据库 / API 尚未就绪
   * version_incompatible 协议版本不兼容，提示升级
   * pairing_required    需要业务操作员或管理员配对
   * local_no_network    本机没有网络
   * local_no_permission 本机未授予本地网络权限
   * local_discovery_disabled 本机发现能力被禁用
   * network_isolated    当前网络隔离了设备，需扫码配对 / 管理员地址
   */
  type ConnectionState =
    | "self_check"
    | "discovering"
    | "candidate_found"
    | "multiple_hosts"
    | "connecting"
    | "connected"
    | "waiting_host"
    | "host_starting"
    | "version_incompatible"
    | "pairing_required"
    | "local_no_network"
    | "local_no_permission"
    | "local_discovery_disabled"
    | "network_isolated";

  /** 健康检查分级（基线 §6，至少六档） */
  type HealthStage =
    | "process_stopped"
    | "db_unavailable"
    | "db_migrating"
    | "pairing_required"
    | "protocol_incompatible"
    | "ready";

  /** 错误归属：客户端提示必须区分本机问题与主机问题（基线 §6 / §10） */
  type ErrorCategory = "none" | "local" | "host";

  /** 冻结错误码（基线 §10） */
  type ErrorCode =
    | "NONE"
    | "LOCAL_NO_NETWORK"
    | "LOCAL_NO_LAN_PERMISSION"
    | "LOCAL_DISCOVERY_DISABLED"
    | "HOST_NOT_FOUND"
    | "HOST_NOT_STARTED"
    | "HOST_DB_STARTING"
    | "HOST_DB_UNAVAILABLE"
    | "HOST_VERSION_INCOMPATIBLE"
    | "HOST_PAIRING_REQUIRED"
    | "MULTIPLE_HOSTS"
    | "NETWORK_ISOLATED";

  /** 主机能力声明，广播只暴露必要非敏感信息 */
  type Capability =
    | "pim"
    | "wms"
    | "purchase_order"
    | "ai_agent"
    | "barcode_label"
    | "pda"
    | "backup_restore"
    | "diagnostics";

  /** 客户端自检结果 */
  interface SelfCheck {
    networkReady: boolean;
    lanPermission: boolean;
    discoveryAvailable: boolean;
    state: ConnectionState;
    code: ErrorCode;
  }

  /** UDP 发现请求：固定协议标识，不含任何敏感信息 */
  interface DiscoveryProbe {
    magic: "EMP_DISCOVER_V1";
  }

  /** UDP 发现应答 / 主动宣告（基线 §6 主机启动顺序第 5 步） */
  interface HostAnnounce {
    magic: "EMP_HOST_V1";
    instanceId: string;
    displayName: string;
    protocolVersion: number;
    port: number;
    hostname: string;
    ips: string[];
    needsPairing: boolean;
    capabilities: Capability[];
    healthStage: HealthStage;
    tableId: string;
    projectId: string;
    version: string;
  }

  /** GET /api/health 响应（分级健康检查语义） */
  interface HealthResponse {
    ok: boolean;
    instanceId: string;
    displayName: string;
    protocolVersion: number;
    healthStage: HealthStage;
    needsPairing: boolean;
    capabilities: Capability[];
    version: string;
    build: string;
    hostname: string;
    port: number;
    tableId: string;
    projectId: string;
    cachedRecords: number;
    time: string;
  }

  /** 发现到的主机候选；url 只作为"现查现用"的地址，不是客户端身份 */
  interface HostCandidate extends HostAnnounce {
    url: string;
    ip?: string;
  }

  /** 运行时自动写入用户数据目录的客户端身份（禁止缓存裸 IP 作为唯一身份） */
  interface ClientRuntimeState {
    lastHostInstanceId: string;
    lockedInstanceId: string;
    pinnedHostUrl: string;
    role: Role | "";
  }

  /** 管理员预置（安装参数 / 组策略 / 管理入口） */
  interface AdminPolicy {
    lockedInstanceId: string;
    pinnedHostUrl: string;
  }

  /** 状态机对外事件（桌面主进程 -> 引导页 / 工作台） */
  interface StateEvent {
    state: ConnectionState;
    code: ErrorCode;
    category: ErrorCategory;
    title: string;
    detail: string;
    candidates?: HostCandidate[];
    instanceId?: string;
    url?: string;
  }

  /** 主机端可导出诊断日志 / 客户端「复制诊断信息」 */
  interface DiagnosticReport {
    role: Role;
    state: ConnectionState;
    code: ErrorCode;
    protocolVersion: number;
    instanceId: string;
    lastHostInstanceId: string;
    pinnedHostUrl: string;
    version: string;
    platform: string;
    time: string;
    notes: string[];
  }
}
