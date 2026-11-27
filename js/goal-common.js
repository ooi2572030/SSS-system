/* =========================================================
 * 目標・評価ポイント系画面 共通データ・共通関数
 * ※ js/common.js → js/skill-common.js の後に読み込むこと（esc / showToast / SKILL_DATA.user を使用）
 * ※ 評価ポイント（目標）のデータは、このファイルの GOAL_DATA を正とする
 * 【ダミーデータ】実装時にDBから取得する値に置き換える
 * ========================================================= */

const GOAL_DATA = {
    // 大きな目標（管理者が登録）
    //   year   : 対象年次（1〜3）
    //   job    : 対象職種（共通 / 開発 / 営業）
    //   public : 社員側の画面に見せる(true)／見せない(false)
    //   items  : 段階的な目標（小さな目標）。points は0.1刻み、1目標あたり合計5.0点まで
    goals: [
        {
            id: "g1", year: 1, job: "共通", title: "要件を理解し、設計書にまとめられる", public: true,
            items: [
                { id: "i1", label: "設計書を1本作成する",         points: 2.0, public: true },
                { id: "i2", label: "レビュー指摘ゼロで通過する",   points: 3.0, public: true }
            ]
        },
        {
            id: "g2", year: 2, job: "開発", title: "Webアプリの機能を1人で実装できる", public: true,
            items: [
                { id: "i3", label: "Djangoで一覧・登録・編集画面を実装できる",   points: 1.5, public: true },
                { id: "i4", label: "SQLで複数テーブルを結合して集計できる",       points: 1.5, public: true },
                { id: "i5", label: "JavaScriptで画面の入力チェックを実装できる", points: 1.0, public: true },
                { id: "i6", label: "（評価者用）設計の妥当性を説明できる",       points: 1.0, public: false }
            ]
        },
        {
            id: "g3", year: 2, job: "共通", title: "チームの進捗を主体的に管理できる", public: true,
            items: [
                { id: "i7", label: "週次報告を3か月継続する",       points: 2.0, public: true },
                { id: "i8", label: "課題を先回りして共有する",       points: 3.0, public: true }
            ]
        },
        {
            id: "g4", year: 2, job: "営業", title: "商談の流れを一人で進められる", public: true,
            items: [
                { id: "i9", label: "ロールプレイで合格する",         points: 5.0, public: true }
            ]
        },
        {
            id: "g5", year: 3, job: "開発", title: "後輩の指導ができる（準備中）", public: false,
            items: [
                { id: "i10", label: "レビューで後輩に助言する",       points: 5.0, public: true }
            ]
        }
    ],

    // 社員の自己申告（小さな目標ID → true）。ログインユーザー本人の分。
    // 保存先は社員ごとに分ける（localStorage の goal_checks_社員ID）
    checks: { i4: true, i7: true },

    // 評価ポイントの申請（承認待ち・承認済・一部承認・差戻し）。全社員分をまとめて持つ
    requests: []
};

/* 画面をまたいだ動作確認用の保存（実装時はDBへの保存に置き換える） */
const GOAL_STORE = {
    // 旧キー（goal_data / goal_checks）は使わない。他の機能と混ざらないよう sss_ を付ける
    checksKey() { return "sss_goal_checks_" + SKILL_DATA.user.id; },
    load() {
        const g = sssGet("sss_goal_data", null);
        const c = sssGet(this.checksKey(), null);
        const r = sssGet("sss_goal_requests", null);
        if (g) GOAL_DATA.goals = g;
        if (c) GOAL_DATA.checks = c;
        else if (SKILL_DATA.user.id !== "S0001") GOAL_DATA.checks = {};   // 初期の達成状況（ダミー）は山田 太郎のものだけ
        if (r) GOAL_DATA.requests = r;
    },
    saveGoals()    { sssSet("sss_goal_data", GOAL_DATA.goals); },
    saveChecks()   { sssSet(this.checksKey(), GOAL_DATA.checks); },
    saveRequests() { sssSet("sss_goal_requests", GOAL_DATA.requests); }
};
GOAL_STORE.load();

/* 計算用の共通関数 */
const GOAL_UTIL = {
    MAX_POINTS: 5.0,                       // 大きな目標1つあたりの満点
    round1: v => Math.round(v * 10) / 10,  // 0.1刻みに丸める

    // 部署名 → 職種（例：開発部 → 開発）。目標に職種が無い部署（人事部など）は、共通の目標だけが対象になる
    jobOf(department) { return String(department || "").replace(/部$/, ""); },

    // 大きな目標に振った点数の合計
    total(goal) {
        return GOAL_UTIL.round1(goal.items.reduce((s, it) => s + it.points, 0));
    },

    // 獲得点（チェック済みの小さな目標の合計）
    earned(goal, checks) {
        return GOAL_UTIL.round1(goal.items.filter(it => checks[it.id]).reduce((s, it) => s + it.points, 0));
    },

    // 達成状況
    status(goal, checks) {
        const n = goal.items.filter(it => checks[it.id]).length;
        if (n === 0) return { label: "未達成",   cls: "badge-pending" };
        if (n === goal.items.length) return { label: "達成済", cls: "badge-done" };
        return { label: "一部達成", cls: "badge-learning" };
    },

    // 社員に見せてよい目標だけを返す（公開の目標 × 自分の職種(共通を含む) × 公開の小さな目標）
    visibleGoals(user) {
        const job = GOAL_UTIL.jobOf(user.department);
        return GOAL_DATA.goals
            .filter(g => g.public && (g.job === "共通" || g.job === job))
            .map(g => ({ ...g, items: g.items.filter(it => it.public) }))
            .filter(g => g.items.length > 0);
    },

    // 年次スコア（その年の公開目標の獲得点の平均。0〜5.0）
    yearScore(year, user, checks) {
        const list = GOAL_UTIL.visibleGoals(user).filter(g => g.year === year);
        if (!list.length) return 0;
        const sum = list.reduce((s, g) => s + GOAL_UTIL.earned(g, checks), 0);
        return GOAL_UTIL.round1(sum / list.length);
    }
};
