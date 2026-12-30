"use strict";
/* 订单前缀 / 原子取号 / 冲突导入的隔离黑盒测试。
 * 只用 Node 内置模块：node:test + fetch + child_process，不引入任何依赖。
 * 运行：npm test
 */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const net = require("node:net");

const ROOT = path.resolve(__dirname, "..");
let tmpDir = "";
let proc = null;
let BASE = "";
let TOKEN = "";

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
    s.on("error", reject);
  });
}
async function call(apiPath, opts = {}) {
  const method = opts.method || "GET";
  const headers = { "Content-Type": "application/json" };
  if (opts.token || TOKEN) headers.Authorization = "Bearer " + (opts.token || TOKEN);
  const res = await fetch(BASE + apiPath, {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
  });
  const txt = await res.text();
  let data = {};
  try { data = txt ? JSON.parse(txt) : {}; } catch (e) { /* non-json */ }
  return { status: res.status, data };
}
async function waitHealth() {
  const deadline = Date.now() + 12000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(BASE + "/api/health");
      if (r.ok) return;
    } catch (e) { /* not up yet */ }
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error("isolated server did not become healthy");
}
function readCounters() {
  return JSON.parse(fs.readFileSync(path.join(tmpDir, "order-counters.json"), "utf8"));
}
function orders() { return call("/api/orders").then(r => r.data.orders); }
function seqOf(no) { return Number(String(no).split("-").pop()); }

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "emp-prefix-test-"));
  const port = await freePort();
  BASE = "http://127.0.0.1:" + port;
  const env = Object.assign({}, process.env, {
    PORT: String(port),
    HOST: "127.0.0.1",
    DATA_DIR: tmpDir,
    BACKUP_DIR: path.join(tmpDir, "backups"),
    STORAGE_CONFIG_FILE: path.join(tmpDir, "storage-config.json"),
    EMP_LEGACY_DATA_DIR: path.join(tmpDir, "no-legacy"),
    EMP_LEGACY_STORAGE_CONFIG_FILE: path.join(tmpDir, "no-legacy-config.json"),
    DISABLE_DISCOVERY: "1",
    DISCOVERY_PORT: String(port + 1)
  });
  delete env.NODE_OPTIONS;
  proc = spawn(process.execPath, [path.join(ROOT, "server.js")], { env, cwd: ROOT, stdio: "ignore" });
  await waitHealth();
  const reg = await call("/api/auth/register-admin", {
    method: "POST",
    body: { account: "admin", no: "A001", name: "管理员", password: "1234" }
  });
  assert.equal(reg.status, 200, "register-admin failed: " + JSON.stringify(reg.data));
  TOKEN = reg.data.token;
  const boot = await call("/api/company/order-prefix/bootstrap", { method: "POST", body: { prefix: "JY88" } });
  assert.equal(boot.status, 200, "bootstrap failed: " + JSON.stringify(boot.data));
  assert.equal(boot.data.prefix, "JY88");
});

after(async () => {
  if (proc && !proc.killed) proc.kill();
  if (tmpDir) {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) { /* best effort */ }
  }
});

test("1. 同前缀并发取号：序号唯一、连续、格式一致", async () => {
  const rs = await Promise.all(Array.from({ length: 12 }, (_, i) =>
    call("/api/orders", { method: "POST", body: { supplierName: "并发供应商 " + i, orderDate: "2026-12-30", orderNo: "客户端伪造的号" } })
  ));
  rs.forEach(r => assert.equal(r.status, 200, JSON.stringify(r.data)));
  const nos = rs.map(r => r.data.order.orderNo);
  assert.equal(new Set(nos).size, 12, "并发取号出现重复单号");
  const seqs = nos.map(seqOf).sort((a, b) => a - b);
  assert.deepEqual(seqs, Array.from({ length: 12 }, (_, i) => i + 1), "序号应连续从 1 递增");
  nos.forEach(no => assert.match(no, /^JY88-20261230-\d{4}$/, "单号格式不符合规范: " + no));
  const c = readCounters().find(x => x.company_prefix === "JY88" && x.biz_date === "2026-12-30");
  assert.equal(c.next_seq, 13, "计数表应推进到 13");
});

test("2. 改前缀后新旧桶隔离，新桶从 1 开始", async () => {
  const snap = (await orders()).map(o => o.orderNo);
  const change = await call("/api/company/order-prefix", {
    method: "PUT", body: { prefix: "AB2", confirm: true, confirmText: "AB2" }
  });
  assert.equal(change.status, 200, JSON.stringify(change.data));
  assert.equal(change.data.message, "历史单号不变，新单号使用新前缀");
  const created = await call("/api/orders", { method: "POST", body: { supplierName: "新前缀供应商", orderDate: "2026-12-30" } });
  assert.equal(created.status, 200);
  assert.equal(created.data.order.orderNo, "AB2-20261230-0001");
  assert.equal(created.data.order.seq, 1);
  assert.equal(created.data.order.companyPrefix, "AB2");
  const list = readCounters();
  const oldBucket = list.find(x => x.company_prefix === "JY88" && x.biz_date === "2026-12-30");
  const newBucket = list.find(x => x.company_prefix === "AB2" && x.biz_date === "2026-12-30");
  assert.ok(oldBucket && newBucket, "新旧前缀应各自独立计数桶");
  assert.equal(oldBucket.next_seq, 13, "旧桶不应被新前缀取号改动");
  assert.equal(newBucket.next_seq, 2, "新桶应从 1 开始");
  assert.deepEqual((await orders()).filter(o => snap.includes(o.orderNo)).map(o => o.orderNo).sort(), snap.sort(), "历史单号集合不变");
});

test("3. 历史单号不变（改前缀后回读 + 编辑订单强制锁定编号字段）", async () => {
  const before = (await orders()).map(o => ({ id: o.id, orderNo: o.orderNo, seq: o.seq }));
  const target = before[0];
  const put = await call("/api/orders/" + encodeURIComponent(target.id), {
    method: "PUT",
    body: { supplierName: "改名供应商", orderNo: "HACK-1", seq: 999, companyPrefix: "ZZZ", docType: "SO" }
  });
  assert.equal(put.status, 200);
  assert.equal(put.data.order.orderNo, target.orderNo, "编辑不得改变历史单号");
  assert.equal(put.data.order.seq, target.seq, "编辑不得改变序号");
  assert.equal(put.data.order.companyPrefix, "AB2", "编辑不得改变前缀归属");
  const afterList = await orders();
  assert.deepEqual(afterList.map(o => o.orderNo).sort(), before.map(o => o.orderNo).sort());
  const cfg = await call("/api/company/order-prefix");
  assert.equal(cfg.data.prefix, "AB2");
});

test("4. 非法前缀字符校验", async () => {
  const bad = ["A0", "ab", "中AB", "AB-CD", "A", "ABCDEFG", "A1I", "AB CD", "AB_CD", "A.O"];
  for (const p of bad) {
    const r = await call("/api/company/order-prefix", {
      method: "PUT", body: { prefix: p, confirm: true, confirmText: p }
    });
    assert.equal(r.status, 400, "非法前缀应被拒绝: " + p + " -> " + JSON.stringify(r.data));
    assert.ok(/前缀/.test(r.data.error), "错误提示应明确指向前缀规则");
  }
  const noConfirm = await call("/api/company/order-prefix", { method: "PUT", body: { prefix: "CD3" } });
  assert.equal(noConfirm.status, 400, "缺少二次确认应被拒绝");
  const cfg = await call("/api/company/order-prefix");
  assert.equal(cfg.data.prefix, "AB2", "被拒绝的修改不得生效");
  /* 合法的 2–6 位、不含易混字符的前缀可以正常通过 */
  const ok = await call("/api/company/order-prefix", {
    method: "PUT", body: { prefix: "CD3", confirm: true, confirmText: "CD3" }
  });
  assert.equal(ok.status, 200, JSON.stringify(ok.data));
  assert.equal(ok.data.prefix, "CD3");
});

test("5. 冲突导入拦截：预检 / reject 409 / skip 明确提示，禁止静默覆盖", async () => {
  const existing = (await orders())[0].orderNo;
  const incoming = [{ orderNo: existing, supplierName: "冲突单" }, { orderNo: "NEW-20261230-0001", supplierName: "干净单" }];
  const check = await call("/api/orders/import/check", { method: "POST", body: { orders: incoming } });
  assert.equal(check.status, 200);
  assert.equal(check.data.clean, false);
  assert.equal(check.data.conflicts.length, 1);
  assert.equal(check.data.conflicts[0].orderNo, existing);
  const countBefore = (await orders()).length;
  const reject = await call("/api/orders/import", { method: "POST", body: { orders: incoming } });
  assert.equal(reject.status, 409, "默认策略必须阻止冲突导入");
  assert.equal(reject.data.blocked, true);
  assert.match(reject.data.error, /订单号冲突/);
  assert.equal((await orders()).length, countBefore, "reject 不得写入任何订单");
  const overwrite = await call("/api/orders/import", { method: "POST", body: { orders: incoming, duplicatePolicy: "overwrite" } });
  assert.equal(overwrite.status, 400, "不允许覆盖策略");
  const skip = await call("/api/orders/import", { method: "POST", body: { orders: incoming, duplicatePolicy: "skip" } });
  assert.equal(skip.status, 200);
  assert.equal(skip.data.imported, 1);
  assert.equal(skip.data.skipped, 1);
  assert.equal(skip.data.conflicts[0].orderNo, existing, "跳过项必须明确列出");
  const after = await orders();
  assert.equal(after.length, countBefore + 1);
  assert.equal(after.filter(o => o.orderNo === existing).length, 1, "历史单号不得被覆盖");
  assert.ok(after.some(o => o.orderNo === "NEW-20261230-0001"), "干净单应导入成功");
  /* 批次内重复也要被检出 */
  const dup = await call("/api/orders/import/check", {
    method: "POST", body: { orders: [{ orderNo: "DUP-1" }, { orderNo: "DUP-1" }] }
  });
  assert.equal(dup.data.conflicts.length, 1);
  assert.match(String(dup.data.conflicts[0].reason), /批次内/);
});
