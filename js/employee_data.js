// ==========================================================================
//  社員情報管理（一覧・詳細・編集・新規登録）・マイページ・パスワード変更 専用の共通ファイル
//  ※チーム共通の common.js とは別ファイル。同じ名前の関数・変数を作らないように注意すること。
//  ※ <head> で読み込む（ヘッダーの描画・権限チェック・社員データの共有を担当する）
// ==========================================================================

// ==== ロゴ画像の場所（フォルダの配置に合わせて変更する） ====
const LOGO_PATH = '../img/icon1.jpg';

// ==== ログインユーザー ====
// チーム共通のログイン処理が sessionStorage の 'sss_user' に入れた値を使う。
// 未ログインで画面を直接開いた場合は、人事担当者として表示する（デモ用）。
// role: 'hr'（人事担当者） / 'head'（部署責任者） / 'staff'（一般社員）
const currentUser = (function () {
    try {
        const u = JSON.parse(sessionStorage.getItem('sss_user'));
        if (u && u.role) return u;
    } catch (e) { /* sessionStorage が使えない場合は下のデモ値 */ }
    return { id: '1001', name: '山田 太郎', role: 'hr' };
})();

// ==== 画面の利用制限（確認用の切り替えスイッチ） ====
// false: 社員情報管理の画面・マイページのどちらも、役割に関係なく開ける（確認用）
// true : 社員情報管理の画面は人事担当者だけ、マイページは人事担当者以外だけ。違う役割だと自分のホームへ戻される
const ENFORCE_ROLE_CHECK = false;

// 社員情報管理（一覧・詳細・編集・新規登録）を使えるのは人事担当者だけ
const isAdmin = currentUser.role === 'hr';
const homePage = isAdmin ? 'employee_list.html' : 'my_profile.html';

// 初回ログイン時の強制変更モード（パスワード変更画面を ?first=1 付きで開くと有効）
const mustChangePassword = new URLSearchParams(location.search).get('first') === '1';

// 画面ごとの利用対象チェック（'admin' = 人事担当者のみ / 'staff' = 人事担当者以外）
// force=true のときは、上のスイッチに関係なく必ずチェックする（編集画面など、一般ユーザーに見せない画面用）
// ※画面上の制御は見た目だけ。本番ではサーバー側でも必ず権限チェックすること
function requireRole(target, force) {
    if (!ENFORCE_ROLE_CHECK && !force) return;
    if ((target === 'admin' && !isAdmin) || (target === 'staff' && isAdmin)) {
        location.replace(homePage);
    }
}

// ==== 共通ヘッダー ====
// ※出力するHTML（クラス名・インラインスタイル）は、元の各画面のヘッダーと同一
function renderHeader() {
    const logoutHtml = '<a href="#" style="border-top: 1px solid #eee; margin-top: 5px; color: #dc3545;">ログアウト</a>';

    let menuHtml;
    if (mustChangePassword) {
        // 強制変更モード：パスワードを変更するまで、ログアウト以外の入口を出さない
        menuHtml = logoutHtml;
    } else {
        const menu = isAdmin
            ? [['employee_list.html', '社員情報管理（一覧）'],
               ['employee_form.html', '新規社員登録'],
               ['password_change.html', 'パスワード変更']]
            : [['my_profile.html', 'マイページ（個人スキル）'],
               ['password_change.html', 'パスワード変更']];
        menuHtml = menu.map(([href, label]) => `<a href="${href}">${label}</a>`).join('') + logoutHtml;
    }

    const userInner = `<div class="user-icon">👤</div><span class="user-name">${escapeHtml(currentUser.name)}</span>`;
    // 人事担当者はマイページを持たないので、ユーザー名はリンクにしない。強制変更モードでもリンクにしない（見た目は同じ）
    const userHtml = (isAdmin || mustChangePassword)
        ? `<div style="display: flex; align-items: center; gap: 8px; color: inherit;">${userInner}</div>`
        : `<a href="my_profile.html" class="user-profile-link" style="display: flex; align-items: center; gap: 8px; text-decoration: none; color: inherit;">${userInner}</a>`;

    const logoHref = mustChangePassword ? '#' : homePage;

    document.getElementById('header').innerHTML = `
        <a href="${logoHref}" class="header-left" style="text-decoration: none; display: flex; align-items: center; gap: 12px;">
            <img src="${LOGO_PATH}" alt="Logo" class="header-icon">
            <span class="system-name">SkillSupportSystem</span>
        </a>

        <div class="header-right">
            ${userHtml}

            <button class="hamburger-btn" id="menu-btn" aria-label="メニューを開く">
                <span></span><span></span><span></span>
            </button>

            <div class="dropdown-menu" id="dropdown">
                ${menuHtml}
            </div>
        </div>`;

    const menuBtn = document.getElementById('menu-btn');
    const dropdown = document.getElementById('dropdown');
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); dropdown.classList.toggle('active'); });
    window.addEventListener('click', () => { if (dropdown.classList.contains('active')) dropdown.classList.remove('active'); });
}
document.addEventListener('DOMContentLoaded', renderHeader);

// ==========================================================================
//  社員データ（画面をまたいで共有する。実装時はサーバーのDBに置き換える）
//  ※ブラウザの localStorage に保存する。使えない環境ではメモリ上だけで動く（ページを移ると消える）
// ==========================================================================

// 部・課は、固定の一覧から選ぶのではなく自由に入力する。
// 一度でも登録された部・課は、次回から入力欄の候補（ドロップダウン）に出る。
function knownDepartments() {
    return [...new Set(loadEmployees().map(e => e.dept).filter(Boolean))];
}
function knownSections(dept) {
    return [...new Set(loadEmployees().filter(e => e.dept === dept).map(e => e.section).filter(Boolean))];
}
// 入力欄の候補（<datalist>）を作り直す
function fillDatalist(id, values) {
    document.getElementById(id).innerHTML = values.map(v => `<option value="${escapeHtml(v)}"></option>`).join('');
}

const ROLE_LABEL = { hr: '人事担当者', head: '部署責任者', staff: '一般社員' };
// 役職アイコン（役職がひと目で分かるように、色と記号を分ける）
const ROLE_ICON = {
    hr:    { symbol: '🛡️', color: '#0056b3' },
    head:  { symbol: '⭐', color: '#e8890c' },
    staff: { symbol: '👤', color: '#6c757d' }
};

// 評価スコア（別ページ「評価スコア」の登録値。社員ごとに複数件。一覧・詳細ではその平均を表示する）
const evaluationScores = {
    '1001': [4.0, 3.5, 4.0], '1002': [3.0, 3.5], '1003': [4.5, 4.5, 4.0], '1004': [4.0, 4.0],
    '1005': [3.5, 3.0, 3.5], '1007': [3.0], '1008': [4.0, 3.5], '1009': [3.5, 4.0], '1012': [3.0, 3.0, 3.5]
};

// managedOrg：部署責任者が責任者になっている組織（'dept'＝その部 / 'section'＝その課 / ''＝なし）
const SAMPLE_EMPLOYEES = [
    { id: '1001', name: '山田 太郎', email: 'yamada@example.com',    hireDate: '2026-04-01', dept: '開発部', section: 'システム課',   role: 'staff', managedOrg: '' },
    { id: '1002', name: '佐藤 花子', email: 'sato@example.com',      hireDate: '2026-04-01', dept: '開発部', section: 'システム課',   role: 'staff', managedOrg: '' },
    { id: '1003', name: '鈴木 一郎', email: 'suzuki@example.com',    hireDate: '2018-04-01', dept: '開発部', section: 'システム課',   role: 'head',  managedOrg: 'dept' },
    { id: '1004', name: '高橋 次郎', email: 'takahashi@example.com', hireDate: '2020-04-01', dept: '開発部', section: 'システム課',   role: 'head',  managedOrg: 'section' },
    { id: '1005', name: '田中 美咲', email: 'tanaka@example.com',    hireDate: '2025-04-01', dept: '開発部', section: 'セキュリティ課', role: 'staff', managedOrg: '' },
    { id: '1006', name: '伊藤 健太', email: 'ito@example.com',       hireDate: '2025-04-01', dept: '開発部', section: '基盤課',       role: 'staff', managedOrg: '' },
    { id: '1007', name: '渡辺 真由', email: 'watanabe@example.com',  hireDate: '2026-04-01', dept: '営業部', section: '第一営業課',   role: 'staff', managedOrg: '' },
    { id: '1008', name: '中村 大輔', email: 'nakamura@example.com',  hireDate: '2024-04-01', dept: '営業部', section: '第一営業課',   role: 'staff', managedOrg: '' },
    { id: '1009', name: '小林 愛',   email: 'kobayashi@example.com', hireDate: '2025-04-01', dept: '営業部', section: '第二営業課',   role: 'staff', managedOrg: '' },
    { id: '1010', name: '加藤 翔',   email: 'kato@example.com',      hireDate: '2026-04-01', dept: '営業部', section: '第二営業課',   role: 'staff', managedOrg: '' },
    { id: '1011', name: '吉田 恵',   email: 'yoshida@example.com',   hireDate: '2019-04-01', dept: '人事部', section: '人事課',       role: 'hr',    managedOrg: '' },
    { id: '1012', name: '山本 純',   email: 'yamamoto@example.com',  hireDate: '2023-04-01', dept: '総務部', section: '総務課',       role: 'staff', managedOrg: '' },
    { id: '1013', name: '松本 里奈', email: 'matsumoto@example.com', hireDate: '2022-04-01', dept: '企画部', section: '企画課',       role: 'staff', managedOrg: '' }
];

const STORE_KEY = 'sss_employees_v3';
let memoryStore = null;

function loadEmployees() {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) return JSON.parse(raw);
        localStorage.setItem(STORE_KEY, JSON.stringify(SAMPLE_EMPLOYEES));
    } catch (e) {
        if (memoryStore) return memoryStore;
    }
    return SAMPLE_EMPLOYEES.map(e => Object.assign({}, e));
}
function saveEmployees(list) {
    memoryStore = list;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* メモリのみ */ }
}
function getEmployee(id) { return loadEmployees().find(e => e.id === id) || null; }
function addEmployee(emp) { const list = loadEmployees(); list.push(emp); saveEmployees(list); }
function updateEmployee(id, patch) {
    saveEmployees(loadEmployees().map(e => e.id === id ? Object.assign({}, e, patch) : e));
}
function deleteEmployee(id) { saveEmployees(loadEmployees().filter(e => e.id !== id)); }

// その組織（部／課）の、いまの責任者を探す（いなければ null）。excludeId は本人を除くときに指定する
function findCurrentManager(dept, section, org, excludeId) {
    if (org !== 'dept' && org !== 'section') return null;
    return loadEmployees().find(e =>
        e.role === 'head' && e.id !== excludeId && e.managedOrg === org && e.dept === dept &&
        (org === 'dept' || e.section === section)) || null;
}

// 表示用の値
function deptText(emp) {
    return emp.section ? `${emp.dept} / ${emp.section}` : emp.dept;
}
// 年次は入社年月日から計算する（4月始まりの年度）
function fiscalYear(date) { return date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1; }
function gradeOf(hireDate) {
    if (!hireDate) return 0;
    return Math.max(1, fiscalYear(new Date()) - fiscalYear(new Date(hireDate)) + 1);
}
// 評価スコアの平均（登録がなければ null）
function averageScore(id) {
    const list = evaluationScores[id];
    if (!list || list.length === 0) return null;
    return Math.round(list.reduce((a, b) => a + b, 0) / list.length * 10) / 10;
}
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// 役職アイコン（丸い小さなアイコン）
function roleIcon(role, size) {
    const r = ROLE_ICON[role] || ROLE_ICON.staff;
    const px = size || 22;
    return `<span title="${ROLE_LABEL[role] || ''}" style="display:inline-flex;align-items:center;justify-content:center;width:${px}px;height:${px}px;border-radius:50%;background:${r.color};font-size:${Math.round(px * 0.55)}px;line-height:1;vertical-align:middle;">${r.symbol}</span>`;
}