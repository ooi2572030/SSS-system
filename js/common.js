/* ==========================================================
   Skill Support System 共通JS（全画面で最初に読み込む。この1本だけ）
   ・ログイン中のユーザー（sessionStorage の "sss_user"）と権限（hr / head / staff）
   ・組織（部 ＞ 課）・社員マスタ（デモ用）
   ・ヘッダー／メニューの描画、権限ガード
   ・esc / showToast / 保存領域 / 操作ログ / 変更履歴の記録
   ========================================================== */
 
/* ---------- 権限・組織・社員マスタ（デモ用。実装時はDBから取得） ---------- */
var ROLE_NAME = { hr: '人事担当者', head: '部署責任者', staff: '一般社員' };
var ROLE_ICON = { hr: 'img/hr.jpg', head: 'img/manager.jpg', staff: 'img/employee.jpg' };
 
var ORG = [
    { name: '営業部', units: [{ name: '第一営業課', n: 20 }, { name: '第二営業課', n: 18 }] },
    { name: '開発部', units: [{ name: 'システム課', n: 17 }, { name: 'セキュリティ課', n: 14 }, { name: '基盤課', n: 14 }] },
    { name: '人事部', units: [{ name: '人事課', n: 7 }, { name: '研修課', n: 5 }] },
    { name: '総務部', units: [{ name: '総務課', n: 10 }, { name: '経理課', n: 6 }] },
    { name: '企画部', units: [{ name: '企画課', n: 12 }, { name: '広報課', n: 10 }] },
    { name: '製造部', units: [{ name: '製造第一課', n: 28 }, { name: '製造第二課', n: 24 }] }
];
ORG.forEach(function (d, i) {
    d.i = i; d.n = 0;
    d.units.forEach(function (u, k) { u.k = k; d.n += u.n; });
});
 
var SSS_MEMBERS = [
    { id: 'A0001', name: '企画 太郎', role: 'hr',    dept: '人事部', unit: '人事課',        title: '',    year: 5,  pw: 'admin123', email: 'kikaku.t@example.com', score: 3.5 },
    { id: 'B0001', name: '山田 一郎', role: 'head',  dept: '開発部', unit: '',            title: '部長', year: 15, pw: 'head123', email: 'yamada.i@example.com', score: 4.1 },
    { id: 'B0002', name: '加藤 恵',   role: 'head',  dept: '開発部', unit: 'セキュリティ課', title: '課長', year: 10, pw: 'head123', email: 'kato.m@example.com', score: 4.0 },
    { id: 'S0001', name: '山田 太郎', role: 'staff', dept: '開発部', unit: 'システム課',    title: '',    year: 2,  pw: 'staff123', email: 'yamada.t@example.com', score: 3.8 },
    { id: 'S0002', name: '佐藤 花子', role: 'staff', dept: '開発部', unit: 'システム課',    title: '',    year: 1,  pw: 'staff123', email: 'sato.h@example.com', score: 2.9 },
    { id: 'S0003', name: '鈴木 次郎', role: 'staff', dept: '営業部', unit: '第一営業課',    title: '',    year: 3,  pw: 'staff123', email: 'suzuki.j@example.com', score: 3.2 },
    { id: 'S0004', name: '高橋 美咲', role: 'staff', dept: '開発部', unit: 'セキュリティ課', title: '',    year: 2,  pw: 'staff123', email: 'takahashi.m@example.com', score: 3.0 },
    { id: 'S0005', name: '田中 健太', role: 'staff', dept: '開発部', unit: '基盤課',        title: '',    year: 1,  pw: 'staff123', email: 'tanaka.k@example.com', score: 2.4 },
    { id: 'S0006', name: '伊藤 葵',   role: 'staff', dept: '営業部', unit: '第二営業課',    title: '',    year: 2,  pw: 'staff123', email: 'ito.a@example.com', score: 3.6 },
    { id: 'S0007', name: '渡辺 翔',   role: 'staff', dept: '製造部', unit: '製造第一課',    title: '',    year: 3,  pw: 'staff123', email: 'watanabe.s@example.com', score: 2.7 },
    { id: 'S0008', name: '中村 さくら', role: 'staff', dept: '製造部', unit: '製造第二課',   title: '',    year: 1,  pw: 'staff123', email: 'nakamura.s@example.com', score: 3.1 },
    { id: 'S0009', name: '小林 大輔', role: 'staff', dept: '企画部', unit: '企画課',        title: '',    year: 3,  pw: 'staff123', email: 'kobayashi.d@example.com', score: 3.9 },
    { id: 'S0010', name: '松本 結衣', role: 'staff', dept: '企画部', unit: '広報課',        title: '',    year: 2,  pw: 'staff123', email: 'matsumoto.y@example.com', score: 3.3 },
    { id: 'S0011', name: '井上 颯太', role: 'staff', dept: '総務部', unit: '総務課',        title: '',    year: 1,  pw: 'staff123', email: 'inoue.s@example.com', score: 2.6 },
    { id: 'S0012', name: '木村 優奈', role: 'staff', dept: '総務部', unit: '経理課',        title: '',    year: 3,  pw: 'staff123', email: 'kimura.y@example.com', score: 3.4 },
    { id: 'S0013', name: '林 直樹',   role: 'staff', dept: '人事部', unit: '研修課',        title: '',    year: 2,  pw: 'staff123', email: 'hayashi.n@example.com', score: 2.8 },
    { id: 'S0014', name: '清水 彩香', role: 'staff', dept: '開発部', unit: 'システム課',    title: '',    year: 3,  pw: 'staff123', email: 'shimizu.a@example.com', score: 3.7 },
    { id: 'S0015', name: '岡田 蓮',   role: 'staff', dept: '営業部', unit: '第一営業課',    title: '',    year: 1,  pw: 'staff123', email: 'okada.r@example.com', score: 2.5 }
];
 
function sssMember(id) {
    for (var i = 0; i < SSS_MEMBERS.length; i++) if (SSS_MEMBERS[i].id === id) return SSS_MEMBERS[i];
    return null;
}
function sssToUser(m) {
    return {
        id: m.id, role: m.role, name: m.name, title: m.title || '', dept: m.dept, unit: m.unit, year: m.year,
        scope: m.role === 'head' ? { dept: m.dept, unit: m.unit } : { dept: '', unit: '' }
    };
}
 
var _sssMem = {};
function sssGet(key, def) {
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) {}
    if (raw === null || raw === undefined) raw = _sssMem[key] === undefined ? null : _sssMem[key];
    if (raw === null) return def;
    try { return JSON.parse(raw); } catch (e) { return def; }
}
function sssSet(key, val) {
    var s = JSON.stringify(val);
    _sssMem[key] = s;
    try { localStorage.setItem(key, s); } catch (e) {}
}
 
function sssLoggedIn() {
    try { var u = JSON.parse(sessionStorage.getItem('sss_user')); return !!(u && u.role && u.id); } catch (e) { return false; }
}
function sssUser() {
    try {
        var u = JSON.parse(sessionStorage.getItem('sss_user'));
        if (u && u.role && u.id) {
            var m = sssMember(u.id);
            return m ? sssToUser(m) : u;
        }
    } catch (e) {}
    var q = location.search.match(/[?&]as=(hr|head|staff)/);
    if (q) { try { sessionStorage.setItem('sss_demo_role', q[1]); } catch (e) {} }
    var role = 'hr';
    try { role = sessionStorage.getItem('sss_demo_role') || 'hr'; } catch (e) {}
    var pick = { hr: 'A0001', head: 'B0001', staff: 'S0001' }[role] || 'A0001';
    var d = sssToUser(sssMember(pick));
    d.demo = true;
    return d;
}
function sssLogin(id) {
    var m = sssMember(id);
    if (!m) return false;
    try { sessionStorage.setItem('sss_user', JSON.stringify({ id: m.id, role: m.role })); } catch (e) {}
    try { sessionStorage.removeItem('sss_demo_role'); } catch (e) {}
    sssLog('login', 'ログイン', m);
    return true;
}
function sssLogout() {
    sssLog('logout', 'ログアウト');
    try { sessionStorage.removeItem('sss_user'); sessionStorage.removeItem('sss_demo_role'); } catch (e) {}
}
 
function sssInScope(dept, unit, u) {
    u = u || sssUser();
    if (u.role === 'hr') return true;
    if (u.role !== 'head' || !u.scope || !u.scope.dept) return false;
    return dept === u.scope.dept && (!u.scope.unit || unit === u.scope.unit);
}
function sssScopeOrg(u) {
    u = u || sssUser();
    if (u.role === 'hr') return ORG;
    if (u.role !== 'head' || !u.scope || !u.scope.dept) return [];
    return ORG.filter(function (d) { return d.name === u.scope.dept; }).map(function (d) {
        var units = u.scope.unit ? d.units.filter(function (x) { return x.name === u.scope.unit; }) : d.units;
        return { name: d.name, i: d.i, n: d.n, units: units };
    });
}
function sssUnits(u) {
    var r = [];
    sssScopeOrg(u).forEach(function (d) { d.units.forEach(function (x) { r.push({ dept: d.name, unit: x.name, n: x.n, i: d.i, k: x.k }); }); });
    return r;
}
function sssScopeLabel(u) {
    u = u || sssUser();
    if (u.role === 'hr') return '全社';
    if (!u.scope || !u.scope.dept) return '（なし）';
    return u.scope.dept + (u.scope.unit ? ' ' + u.scope.unit : '');
}
function sssUnitVal(base, i, k, s) {
    var v = base + ((i * 7 + k * 13 + s * 5) % 11) - 5;
    return Math.max(0, Math.min(100, v));
}
function sssSetupOrgFilter(selDept, selUnit, onChange) {
    var u = sssUser(), org = sssScopeOrg(u);
    var fixDept = u.role === 'head', fixUnit = u.role === 'head' && !!u.scope.unit;
    function fillUnits() {
        var d = org.filter(function (x) { return x.name === selDept.value; })[0];
        selUnit.innerHTML = '<option value="">全課</option>' + (d ? d.units.map(function (x) { return '<option>' + esc(x.name) + '</option>'; }).join('') : '');
        selUnit.disabled = !d || fixUnit;
    }
    function init() {
        selDept.innerHTML = (fixDept ? '' : '<option value="">全部署</option>') + org.map(function (d) { return '<option>' + esc(d.name) + '</option>'; }).join('');
        selDept.disabled = fixDept;
        fillUnits();
        if (fixUnit) selUnit.value = u.scope.unit;
    }
    selDept.addEventListener('change', function () { fillUnits(); onChange(); });
    selUnit.addEventListener('change', onChange);
    init();
    return init;
}
 
/* ---------- 権限ガード ---------- */
function sssGuard(roles) {
    var u = sssUser();
    var cur = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
 
    var isTrainingPage = cur.indexOf('training-') === 0;
    if (isTrainingPage) {
        var allowed = false;
        if (u.role === 'head') {
            if (cur === 'training-index.html' || cur === 'training-approval.html') {
                allowed = true;
            }
        } else if (u.role === 'staff') {
            if (cur === 'training-index.html' || cur === 'training-apply.html' || cur === 'training-bulk.html' || cur === 'training-my-status.html') {
                allowed = true;
            }
        } else if (u.role === 'hr') {
            if (
                cur === 'training-index.html' ||
                cur === 'training-status.html' ||
                cur === 'training-master-list.html' ||
                cur === 'training-master-form.html' ||
                cur === 'training-history.html'
            ) {
                allowed = true;
            }
        }
 
        if (!allowed) {
            var m = document.querySelector('.main-content') || document.querySelector('.container') || document.querySelector('main');
            if (m) {
                m.className = 'main-content';
                m.innerHTML = '<h2 class="page-title">権限エラー</h2><div class="alert alert-error show">この画面を閲覧/編集する権限をあなたは持っていません。</div><p><a class="back-link" href="training-index.html">研修管理メニューへ戻る</a></p>';
            }
            return false;
        }
    }
 
    if (roles && roles.length && roles.indexOf(u.role) < 0) {
        var m2 = document.querySelector('.main-content') || document.querySelector('.container') || document.querySelector('main');
        if (m2) {
            m2.className = 'main-content';
            m2.innerHTML = '<h2 class="page-title">権限エラー</h2><div class="alert alert-error show">この画面を閲覧/編集する権限をあなたは持っていません。</div><p><a class="back-link" href="index.html">ホームへ戻る</a></p>';
        }
        return false;
    }
 
    return true;
}
 
document.addEventListener('DOMContentLoaded', function (ev) {
    var r = document.body && document.body.getAttribute('data-roles');
    if (!r) r = 'hr,head,staff';
    if (!sssGuard(r.split(',').map(function (s) { return s.trim(); }).filter(Boolean))) {
        window.SSS_DENIED = true;
        ev.stopImmediatePropagation();
    }
});
 
/* ---------- HTMLエスケープ・表示用の共通関数 ---------- */
function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"'\\]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '\\': '&#92;' }[c];
    });
}
var escapeHtml = esc;
function sssPad(n) { return (n < 10 ? '0' : '') + n; }
function getToday() {
    var d = new Date();
    return d.getFullYear() + '-' + sssPad(d.getMonth() + 1) + '-' + sssPad(d.getDate());
}
function sssNow() {
    var d = new Date();
    return getToday() + ' ' + sssPad(d.getHours()) + ':' + sssPad(d.getMinutes()) + ':' + sssPad(d.getSeconds());
}
function showToast(message) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.classList.remove('show'); }, 2800);
}
 
/* ---------- 操作ログ・変更履歴の記録 ---------- */
var SSS_LOG_KEY = 'sss_access_log', SSS_HIST_KEY = 'sss_change_history';
function sssLog(action, detail, who) {
    var u = who ? { id: who.id, name: who.name } : sssUser();
    var l = sssGet(SSS_LOG_KEY, []);
    l.push({ at: sssNow(), userId: u.id, userName: u.name, action: action, detail: detail || '', page: location.pathname.split('/').pop() });
    if (l.length > 500) l = l.slice(-500);
    sssSet(SSS_LOG_KEY, l);
}
function sssRecordChange(operation, targetType, targetId, targetName, items) {
    var u = sssUser();
    var h = sssGet(SSS_HIST_KEY, []), max = 0;
    h.forEach(function (x) { if (x.changeId > max) max = x.changeId; });
    h.push({
        changeId: max + 1, changedAt: sssNow(), changedBy: u.id, changedByName: u.name, operation: operation,
        targetType: targetType, targetId: String(targetId == null ? '' : targetId), targetName: targetName || '',
        details: (items || []).map(function (x) { return { item: x.name, before: x.before == null ? '' : String(x.before), after: x.after == null ? '' : String(x.after) }; })
    });
    if (h.length > 500) h = h.slice(-500);
    sssSet(SSS_HIST_KEY, h);
}
 
/* ---------- ヘッダー・メニュー ---------- */
var SSS_MENU = [
    { group: 'ホーム' },
    { href: 'index.html', label: 'ホーム' },
    { group: 'お知らせ' },
    { href: 'notification-list.html', label: 'お知らせ一覧' },
    { href: 'notification-post.html', label: 'お知らせ投稿', roles: ['hr', 'head'] },
    { href: 'notification-manage.html', label: '投稿済みお知らせ管理', roles: ['hr', 'head'] },
    { group: 'スキル・目標' },
    { href: 'skill-manage.html', label: 'スキル自己申告' },
    { href: 'skill-analysis.html', label: 'スキル分析・AI提案' },
    { href: 'skill-visualize.html', label: '育成状況ダッシュボード' },
    { href: 'skill-view.html', label: '目標・評価ポイント照会' },
    { href: 'skill-approval.html', label: '評価ポイント申請の承認', roles: ['hr', 'head'] },
    { href: 'skill-assign.html', label: '社員スキル紐付け・評価入力', roles: ['hr', 'head'] },
    { href: 'skill-report-out.html', label: '帳票出力', roles: ['hr', 'head'] },
    { href: 'skill-master.html', label: 'スキルマスタ管理', roles: ['hr'] },
    { href: 'skill-evaluation-master.html', label: '評価マスタ管理', roles: ['hr'] },
    { group: '研修' },
    { href: 'training-index.html', label: '研修管理メニュー' },
    { href: 'training-apply.html', label: '自己受講申請' },
    { href: 'training-my-status.html', label: '自己受講状況照会' },
    { href: 'training-approval.html', label: '受講申請承認', roles: ['hr', 'head'] },
    { href: 'training-status.html', label: '全社員受講状況照会', roles: ['hr', 'head'] },
    { href: 'training-master-list.html', label: '研修マスタ検索・一覧', roles: ['hr'] },
    { href: 'training-master-form.html', label: '研修情報入力', roles: ['hr'] },
    // { href: 'training-history.html', label: '受講履歴の一括登録', roles: ['hr'] },
    { group: '部署別分析', roles: ['hr', 'head'] },
    { href: 'dept-skill.html', label: '部署別スキル保有状況一覧', roles: ['hr', 'head'] },
    { href: 'dept-training.html', label: '部署別研修受講率一覧', roles: ['hr', 'head'] },
    { group: '社員情報' },
    { href: 'my-profile.html', label: 'マイページ' },
    { href: 'password-change.html', label: 'パスワード変更' },
    { href: 'employee-list.html', label: '社員情報管理', roles: ['hr'] },
    { group: '履歴・ログ管理', roles: ['hr'] },
    { href: 'change-history.html', label: '変更履歴', roles: ['hr'] },
    { href: 'access-log.html', label: 'アクセスログ照会', roles: ['hr'] },
    { group: 'アカウント' },
    { href: 'logout.html', label: 'ログアウト', cls: 'menu-logout' }
];
var SSS_LOGO_PAGES = ['login.html', 'password-reset.html'];
 
function sssRenderHeader() {
    var h = document.getElementById('header');
    if (!h) return;
    var cur = location.pathname.split('/').pop() || 'index.html';
    var pre = SSS_LOGO_PAGES.indexOf(cur) >= 0;
    var u = sssUser();
    var html = '<a class="header-left" href="' + (pre ? 'login.html' : 'index.html') + '">' +
        '<img class="header-icon" src="img/logo.png" alt="SSS"><span class="system-name">Skill Support System</span></a>';
    if (!pre) {
        html += '<div class="header-right">' +
            '<span class="role-chip">' + esc(ROLE_NAME[u.role] || '') + '</span>' +
            '<a class="user-profile-link" href="my-profile.html"><img class="user-icon" style="object-fit: cover;" src="' + (ROLE_ICON[u.role] || 'img/employee.jpg') + '" alt="' + esc(ROLE_NAME[u.role] || '') + '">' +
            '<span class="user-name">' + esc(u.name) + '</span></a>' +
            '<button type="button" class="hamburger-btn" aria-label="メニュー"><span></span><span></span><span></span></button></div>';
    }
    h.innerHTML = html;
 
    if (pre) return;
 
    var oldPanel = document.querySelector('.menu-panel');
    if (oldPanel) oldPanel.remove();
 
    var panel = document.createElement('nav');
    panel.className = 'menu-panel';
    var pend = null;
   
    SSS_MENU.forEach(function (p) {
        if (p.href) {
            var isTrainingMenu = p.href.indexOf('training-') === 0;
            if (isTrainingMenu) {
                if (u.role === 'head') {
                    if (p.href !== 'training-index.html' && p.href !== 'training-approval.html') return;
                } else if (u.role === 'staff') {
                    if (p.href !== 'training-index.html' && p.href !== 'training-apply.html' && p.href !== 'training-bulk.html' && p.href !== 'training-my-status.html') return;
                } else if (u.role === 'hr') {
                    // 一時非表示：training-history.html をメニューに出さない
                    if (
                        p.href !== 'training-index.html' &&
                        p.href !== 'training-status.html' &&
                        p.href !== 'training-master-list.html' &&
                        p.href !== 'training-master-form.html'
                    ) return;
                }
            }
        }
 
        if (p.roles && p.roles.indexOf(u.role) < 0) return;
        if (p.group) {
            pend = document.createElement('div');
            pend.className = 'menu-group';
            pend.textContent = p.group;
        } else {
            if (pend) { panel.appendChild(pend); pend = null; }
            var a = document.createElement('a');
            a.href = p.href;
            a.textContent = p.label;
            if (p.cls) a.className = p.cls;
            if (p.href === cur) a.className = (a.className ? a.className + ' ' : '') + 'current';
            panel.appendChild(a);
        }
    });
 
    document.body.appendChild(panel);
 
    var btn = h.querySelector('.hamburger-btn');
    if (btn) {
        btn.onclick = function (e) {
            e.stopPropagation();
            panel.classList.toggle('open');
        };
    }
 
    document.addEventListener('click', function (e) {
        if (!panel.contains(e.target) && (!btn || !btn.contains(e.target))) {
            panel.classList.remove('open');
        }
    });
 
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') panel.classList.remove('open');
    });
 
    if (!sssLoggedIn()) {
        var b = document.createElement('div');
        b.className = 'demo-banner';
        b.innerHTML = '未ログインのデモ表示です（' + esc(ROLE_NAME[u.role]) + 'として表示中。<code>?as=hr / head / staff</code> で切り替え） <a href="login.html">ログインする</a>';
        h.parentNode.insertBefore(b, h.nextSibling);
    }
}
 
if (document.getElementById('header')) sssRenderHeader();
else document.addEventListener('DOMContentLoaded', sssRenderHeader);