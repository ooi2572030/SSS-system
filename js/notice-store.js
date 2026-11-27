/* ==========================================================
   お知らせ 共通（データ保存・利用者・表示対象の判定）
   ・保存先はブラウザの localStorage（デモ用）。DB化するときは
     loadNotices / saveNotices / 既読の読み書き だけを差し替える。
   ・利用者・権限は js/common.js の sssUser() を使う（js/common.js を先に読み込むこと）。
   ・投稿・編集・削除ができるのは人事担当者と部署責任者。
       人事担当者：全部署のお知らせを扱える／表示対象は4種類から選べる
       部署責任者：自分の部署・課宛て（「部署別」）だけ投稿でき、編集・削除は自分の投稿のみ
   ========================================================== */
var NOTICE_KEY = "sss_notices";
var NOTICE_READ_KEY = "sss_notice_read";
var NOTICE_FLASH_KEY = "sss_notice_flash";

var NOTICE_ROLE_NAME = { hr: "人事担当者", head: "部署責任者", staff: "一般社員" };
var NOTICE_IMP = { high: "高（要対応）", middle: "中（おすすめ）", low: "低（一般）" };
var NOTICE_AUD = { all: "全社員", dept: "部署別", hr: "人事担当者のみ", hr_head: "人事担当者と部署責任者のみ" };

/* 組織（部 ＞ 課）：js/common.js の ORG から作る */
var NOTICE_ORG = ORG.map(function (d) { return { name: d.name, units: d.units.map(function (u) { return u.name; }) }; });

/* ---------- 共通ユーティリティ ---------- */
function nEsc(s) {
    return String(s == null ? "" : s)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
function nPad(n) { return (n < 10 ? "0" : "") + n; }
function noticeNow() {
    var d = new Date();
    return d.getFullYear() + "-" + nPad(d.getMonth() + 1) + "-" + nPad(d.getDate()) + " " + nPad(d.getHours()) + ":" + nPad(d.getMinutes());
}
function noticeDateView(s) { return s ? s.replace(/-/g, "/") : "―"; }

/* 保存領域（使えない環境では画面を開いている間だけメモリに保持） */
var _noticeMem = {};
function nGet(k) { try { var v = localStorage.getItem(k); return v === null ? _noticeMem[k] || null : v; } catch (e) { return _noticeMem[k] || null; } }
function nSet(k, v) { _noticeMem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }

/* ---------- 利用者（js/common.js のログイン情報をそのまま使う） ---------- */
function noticeUser() { return sssUser(); }
function noticeCanPost(u) { u = u || noticeUser(); return u.role === "hr" || u.role === "head"; }
/* 投稿済みのお知らせを、その利用者が編集・削除してよいか（人事担当者=すべて／部署責任者=自分の投稿のみ） */
function noticeCanEdit(n, u) {
    u = u || noticeUser();
    if (u.role === "hr") return true;
    return u.role === "head" && n.postedBy === u.id;
}
/* 部署責任者が選んでよい表示対象か（自分の部署の「部署別」のみ。責任者が課を持つ場合はその課のみ） */
function noticeHeadAudienceOk(v, u) {
    u = u || noticeUser();
    if (u.role !== "head") return true;
    return v.audience === "dept" && v.dept === u.scope.dept && (!u.scope.unit || v.unit === u.scope.unit);
}

/* ---------- お知らせデータ ---------- */
function noticeSeed() {
    return [
        { id: 1, title: "今期（2026年度 上期）のスキル自己申告のお願い", body: "今期のスキル自己申告期間です。マイページより必ず期限内（10/31）にご提出ください。",
          importance: "high", audience: "all", dept: "", unit: "", sender: "人事部", postedBy: "A0001", postedAt: "2026-10-28 10:00", updatedAt: "", link: "skill-manage.html", linkLabel: "申告画面へ" },
        { id: 2, title: "AIからの研修おすすめ提案", body: "あなたの不足スキルを補う「実践SQL・DB設計講座」がAIから新たに提案されています。",
          importance: "middle", audience: "all", dept: "", unit: "", sender: "AIシステム", postedBy: "A0001", postedAt: "2026-10-26 14:30", updatedAt: "", link: "skill-analysis.html", linkLabel: "詳細を見る" },
        { id: 3, title: "部下の研修受講申請の承認待ち", body: "配下のメンバーからの研修受講申請が3件届いています。内容を確認し、承認・差し戻し処理を行ってください。",
          importance: "high", audience: "hr_head", dept: "", unit: "", sender: "システム管理者", postedBy: "A0001", postedAt: "2026-10-25 09:15", updatedAt: "", link: "", linkLabel: "" },
        { id: 4, title: "システムメンテナンスのお知らせ", body: "10月22日（木）23:00〜翌2:00の間、定期メンテナンスのためシステムが一時停止します。",
          importance: "low", audience: "all", dept: "", unit: "", sender: "ITインフラ部", postedBy: "A0001", postedAt: "2026-10-20 11:00", updatedAt: "", link: "", linkLabel: "" }
    ];
}
function loadNotices() {
    var raw = nGet(NOTICE_KEY), list = null;
    if (raw) { try { list = JSON.parse(raw); } catch (e) { list = null; } }
    if (!list || !list.length) { list = noticeSeed(); saveNotices(list); nSet(NOTICE_READ_KEY, JSON.stringify({ "S0001": { 4: true } })); }
    /* 旧ファイル名（skill_manage.html など）で保存されたリンクを、新しい名前（skill-manage.html）に直す */
    list.forEach(function (n) { if (n.link && /^[a-z_]+\.html$/.test(n.link)) n.link = n.link.replace(/_/g, "-"); });
    return list;
}
function saveNotices(list) { nSet(NOTICE_KEY, JSON.stringify(list)); }
function getNotice(id) {
    var l = loadNotices();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
    return null;
}
function addNotice(n) {
    var l = loadNotices(), max = 0;
    l.forEach(function (x) { if (x.id > max) max = x.id; });
    n.id = max + 1;
    n.postedAt = noticeNow(); n.updatedAt = ""; n.postedBy = noticeUser().id;
    l.push(n); saveNotices(l);
    sssRecordChange("登録", "お知らせ", n.id, n.title, [
        { name: "タイトル", before: "", after: n.title }, { name: "重要度", before: "", after: NOTICE_IMP[n.importance] },
        { name: "表示対象", before: "", after: noticeAudienceLabel(n) }
    ]);
    return n;
}
function updateNotice(id, patch) {
    var l = loadNotices();
    for (var i = 0; i < l.length; i++) {
        if (String(l[i].id) === String(id)) {
            for (var k in patch) l[i][k] = patch[k];
            l[i].updatedAt = noticeNow();
            saveNotices(l);
            return l[i];
        }
    }
    return null;
}

/* お知らせを削除する（既読情報も一緒に消す） */
function deleteNotice(id) {
    var l = loadNotices(), t = null;
    var rest = l.filter(function (x) { if (String(x.id) === String(id)) { t = x; return false; } return true; });
    if (!t) return null;
    saveNotices(rest);
    var m = noticeReadMap();
    Object.keys(m).forEach(function (k) { delete m[k][id]; });
    nSet(NOTICE_READ_KEY, JSON.stringify(m));
    sssRecordChange("削除", "お知らせ", t.id, t.title, [{ name: "タイトル", before: t.title, after: "" }]);
    return t;
}

/* 表示対象の文言 */
function noticeAudienceLabel(n) {
    if (n.audience === "dept") return "部署別：" + n.dept + "（" + (n.unit ? n.unit : "全課") + "）";
    return NOTICE_AUD[n.audience] || "";
}
/* 利用者に表示してよいお知らせか */
function noticeCanView(n, u) {
    u = u || noticeUser();
    if (n.audience === "all") return true;
    if (n.audience === "hr") return u.role === "hr";
    if (n.audience === "hr_head") return u.role === "hr" || u.role === "head";
    if (n.audience === "dept") return u.dept === n.dept && (!n.unit || !u.unit || u.unit === n.unit);
    return false;
}

/* ---------- 既読（利用者ごと） ---------- */
function noticeReadMap() {
    var raw = nGet(NOTICE_READ_KEY), m = {};
    if (raw) { try { m = JSON.parse(raw) || {}; } catch (e) { m = {}; } }
    return m;
}
function noticeIsRead(id, u) { var m = noticeReadMap(); return !!(m[(u || noticeUser()).id] && m[(u || noticeUser()).id][id]); }
function noticeSetRead(id, read, u) {
    u = u || noticeUser();
    var m = noticeReadMap();
    if (!m[u.id]) m[u.id] = {};
    if (read) m[u.id][id] = true; else delete m[u.id][id];
    nSet(NOTICE_READ_KEY, JSON.stringify(m));
}

/* ---------- 完了メッセージを次の画面で表示する ---------- */
function noticeSetFlash(msg) { try { sessionStorage.setItem(NOTICE_FLASH_KEY, msg); } catch (e) {} }
function noticePopFlash() {
    var m = null;
    try { m = sessionStorage.getItem(NOTICE_FLASH_KEY); sessionStorage.removeItem(NOTICE_FLASH_KEY); } catch (e) {}
    return m;
}

/* ---------- 投稿・編集・管理の画面の入口チェック（人事担当者・部署責任者のみ） ---------- */
function noticeGuardPost() { return sssGuard(["hr", "head"]); }

/* ---------- トースト ---------- */
function noticeToast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("show");
    setTimeout(function () { t.classList.remove("show"); }, 3000);
}
