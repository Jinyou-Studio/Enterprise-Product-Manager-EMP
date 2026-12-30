#!/usr/bin/env python3
"""局域网共享协议冻结门禁（Agent A + Agent G）。

校验目标：
1. shared/lan-protocol.json 与 shared/lan-protocol.d.ts 的词表完全一致（冻结名词表）。
2. 各端内嵌的协议常量与唯一真源一致，禁止各端另造同义状态词。
3. 基线「禁止事项」静态检查（不得静默变本机主机、不得静默选主机、不得缓存裸 IP 作唯一身份等）。
4. 首次引导页与压缩包清单齐备。

用法：python3 scripts/check-lan.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


def fail(msg):
    print("FAIL: " + msg)
    sys.exit(1)


def ok(msg):
    print("PASS: " + msg)


proto = json.loads(read("shared/lan-protocol.json"))
dts = read("shared/lan-protocol.d.ts")

# --- 1. d.ts 与 json 词表一致 -------------------------------------------------
def union(block_name):
    m = re.search(r"type\s+" + block_name + r"\s*=\s*(.*?);", dts, re.S)
    if not m:
        fail("d.ts 缺少类型 " + block_name)
    return set(re.findall(r'"([A-Za-z_][A-Za-z0-9_]*)"', m.group(1)))


checks = [
    ("Role", "roles"),
    ("ConnectionState", "states"),
    ("HealthStage", "healthStages"),
    ("ErrorCode", "errorCodes"),
]
for type_name, key in checks:
    a, b = union(type_name), set(proto[key])
    if a != b:
        fail("%s 与 json.%s 不一致：d.ts-only=%s json-only=%s" % (
            type_name, key, sorted(a - b), sorted(b - a)))
ok("冻结词表（角色/状态/健康分级/错误码）d.ts == json")

caps = set(re.findall(r'"([a-z_][a-z0-9_]*)"', re.search(r"type Capability =(.*?);", dts, re.S).group(1)))
if caps != set(proto["capabilities"]):
    fail("Capability 与 json.capabilities 不一致")
ok("能力词表一致")

for state in proto["states"]:
    if state not in proto["messages"]:
        fail("状态 %s 缺少用户可读文案映射" % state)
for stage in proto["healthStages"]:
    if stage not in proto["healthMessages"]:
        fail("健康分级 %s 缺少文案" % stage)
for msg in proto["messages"].values():
    if msg["code"] not in proto["errorCodes"] or msg["category"] not in ("none", "local", "host"):
        fail("文案映射引用了未冻结的错误码/分类：" + str(msg))
ok("状态 -> 文案 -> 错误码/归属 映射完整（不统一显示技术报错）")

# --- 2. 各端内嵌协议常量一致 --------------------------------------------------
def assert_const(rel, pairs):
    s = read(rel)
    for pattern, expected in pairs:
        m = re.search(pattern, s)
        if not m:
            fail("%s 缺少协议常量 %s" % (rel, pattern))
        if m.group(1) != str(expected):
            fail("%s 常量 %s = %s，与真源 %s 不一致" % (rel, pattern, m.group(1), expected))
    ok(rel + " 协议常量与真源一致")


assert_const("server.ts", [
    (r'const LAN_PROTOCOL_VERSION\s*=\s*(\d+)\s*;', proto["protocolVersion"]),
    (r'const DISCOVERY_MAGIC\s*=\s*"([^"]+)"', proto["discoveryMagic"]),
    (r'const DISCOVERY_PORT\s*=\s*Number\(process\.env\.DISCOVERY_PORT\s*\|\|\s*(\d+)\)', proto["discoveryPort"]),
])
assert_const("desktop-app/main.ts", [
    (r'const LAN_PROTOCOL_VERSION\s*=\s*(\d+)\s*;', proto["protocolVersion"]),
    (r'const DISCOVERY_MAGIC\s*=\s*"([^"]+)"', proto["discoveryMagic"]),
    (r'const DISCOVERY_PORT\s*=\s*(\d+)\s*;', proto["discoveryPort"]),
])
# 移动端内嵌协议片段由唯一真源生成，逐项比对（不得各自定义重复协议）
mob = read("mobile-app/www/index.html")
mm = re.search(r'<script id="emp-lan-protocol" type="application/json">([\s\S]*?)</script>', mob)
if not mm:
    fail("mobile-app/www/index.html 缺少内嵌协议片段")
mob_proto = json.loads(mm.group(1))
for key in ("protocolVersion", "discoveryPort", "states", "messages", "healthMessages"):
    if mob_proto.get(key) != proto[key]:
        fail("移动端内嵌协议 %s 与真源不一致" % key)
ok("mobile-app/www/index.html 内嵌协议与真源逐项一致")
if 'LAN_PROTOCOL_FILE = os.path.join(ROOT, "shared", "lan-protocol.json")' not in read("scripts/assemble.py"):
    fail("assemble.py 未读取共享协议真源")
ok("scripts/assemble.py 读取共享协议真源")

# 前端产物注入共享真源（不得各自定义重复协议）
if "{{LAN_PROTOCOL_JSON}}" not in read("src/index_template.html"):
    fail("前端模板缺少 {{LAN_PROTOCOL_JSON}} 注入点")
if "Built index.html" not in read("scripts/assemble.py"):
    fail("assemble.py 缺少构建输出标记")

# --- 3. 禁止事项静态检查 ------------------------------------------------------
desktop = read("desktop-app/main.ts")
guide = read("desktop-app/mode-dialog.html")
mobile = read("mobile-app/www/index.html")

# 客户端解析路径（纯客户端状态机）绝不启动本机内置服务
m = re.search(r"async function resolveSharedHost\([^)]*\)[\s\S]*?\n}", desktop)
if not m:
    fail("缺少纯客户端连接流程 resolveSharedHost")
if "startBuiltinServer" in m.group(0):
    fail("员工机找不到主机时自动变成本机主机（禁止事项）")
m = re.search(r"async function resolveTargetServer\(\): Promise<string> \{[\s\S]*?\n}", desktop)
if not m or not re.search(r'cfg\.role === "client"\) return await resolveSharedHost', m.group(0)):
    fail("纯客户端角色未走共享主机解析流程")
if re.search(r"reconnectMisses\s*>=\s*2[\s\S]{0,200}?startBuiltinServer", desktop):
    fail("共享主机掉线后自动变成本机主机（禁止事项）")
if "loadWorkspaceUrl(found[0].url" in desktop:
    fail("发现多个主机时静默选第一个（禁止事项）")
# 员工电脑分支（HTML 区块，不含页面脚本）不得出现数据路径选择
bm = re.search(r'id="branchB"([\s\S]*?)id="statusPane"', guide)
branch_b = bm.group(1) if bm else ""
if "pickDataDir" in branch_b or "数据存储路径" in branch_b or "dataPath" in branch_b:
    fail("员工电脑分支出现选择本机数据存储路径（禁止事项）")
if "advancedNewHost" not in guide or 'id="advancedConfirm"' not in guide:
    fail("高级：仍然新建主机 缺少二次确认")
ok("禁止事项（自动变主机/静默选主机/员工分支数据路径/二次确认）检查通过")

required = [
    (desktop, "lastHostInstanceId", "客户端缓存主机实例 ID"),
    (desktop, "lockedInstanceId", "管理员锁定主机实例"),
    (desktop, '"client"', "纯客户端角色"),
    (desktop, "waiting_host", "等待服务器状态"),
    (desktop, "selectCandidate", "多主机候选选择/锁定"),
    (desktop, "lanSelfCheck", "本机自检"),
    (guide, "stepRole", "首次引导第一步选择角色"),
    (guide, "branchA", "共享服务器分支"),
    (guide, "branchB", "已有共享服务器分支"),
    (guide, "advancedNewHost", "高级：仍然新建主机"),
    (guide, "setupCompleted", "引导完成后保存角色，不反复询问"),
    (mobile, "emp_mobile_host_instance", "移动端实例 ID 缓存"),
    (mobile, "waiting_host", "移动端等待服务器状态"),
]
for text, token, label in required:
    if token not in text:
        fail("缺少 " + label + "（" + token + "）")
ok("禁止事项静态检查通过，状态机/角色/锁定/引导/兜底要点齐备")

# 打包清单：引导页与共享真源必须进安装包
pkg = json.loads(read("desktop-app/package.json"))
files = pkg["build"]["files"]
for f in ("mode-dialog.html", "host-service.html", "preload.js"):
    if f not in files:
        fail("desktop-app/package.json build.files 缺少 " + f)
if not any("lan-protocol.json" in json.dumps(x) for x in pkg["build"]["extraResources"]):
    fail("安装包未包含共享协议真源 lan-protocol.json")
ok("统一安装包清单包含引导页与共享协议真源")

print("LAN PROTOCOL CHECK: ALL PASS")
