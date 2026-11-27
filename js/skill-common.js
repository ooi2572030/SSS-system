/* =========================================================
 * スキル系画面 共通データ・共通関数
 * ※ js/common.js の後に読み込むこと（sssUser / esc / showToast は common.js のものを使う）
 * 【ダミーデータ】実装時にDBから取得する値に置き換える
 * ========================================================= */

const SKILL_DATA = {
    // ログインユーザー情報（js/common.js の sssUser() から取得。目標レベルは年次1〜3で扱うので、4年目以降は3年目として計算する）
    user: (function () {
        var u = sssUser();
        return { id: u.id, name: u.name, year: Math.min(3, Math.max(1, u.year || 1)), department: u.dept, unit: u.unit, role: u.role };
    })(),

    // スキル一覧
    // level : 現在の申告レベル（0.0〜5.0、0.1刻み）
    // req   : 年次ごとの目標レベル
    skills: [
        { id: 1, category: "プログラミング", name: "Python",           level: 3.2, req: { 1: 2.0, 2: 3.0, 3: 4.0 } },
        { id: 2, category: "プログラミング", name: "Django",           level: 2.1, req: { 1: 1.5, 2: 2.5, 3: 3.5 } },
        { id: 3, category: "プログラミング", name: "JavaScript",       level: 1.6, req: { 1: 1.5, 2: 2.5, 3: 3.5 } },
        { id: 4, category: "フロントエンド", name: "HTML/CSS",         level: 3.5, req: { 1: 2.0, 2: 3.0, 3: 3.5 } },
        { id: 5, category: "データベース",   name: "SQL",              level: 2.8, req: { 1: 2.0, 2: 3.0, 3: 4.0 } },
        { id: 6, category: "インフラ",       name: "Linux",            level: 2.4, req: { 1: 1.5, 2: 2.5, 3: 3.0 } },
        { id: 7, category: "インフラ",       name: "AWS",              level: 1.0, req: { 1: 1.0, 2: 2.0, 3: 3.0 } },
        { id: 8, category: "ツール",         name: "Git / GitHub",     level: 3.0, req: { 1: 2.0, 2: 3.0, 3: 3.5 } },
        { id: 9, category: "ビジネス",       name: "ドキュメント作成", level: 2.5, req: { 1: 2.0, 2: 2.5, 3: 3.5 } }
    ],

    // 年次ごとの総合スコア目標（50点満点）
    targets: { 1: 20, 2: 30, 3: 40 },

    // 過去の総合スコア推移（「現在」は画面側で計算して末尾に追加）
    history: [
        { label: "1年目 上期", score: 6.0 },
        { label: "1年目 下期", score: 10.5 },
        { label: "2年目 上期", score: 17.0 },
        { label: "2年目 下期", score: 21.5 }
    ],

    // 資格・免許
    // status : 取得済 / 学習中 / 未取得 / 申請中
    qualifications: [
        { name: "基本情報技術者試験",               status: "取得済", acquired: "2025-04" },
        { name: "AWS Certified Cloud Practitioner", status: "学習中", acquired: null },
        { name: "TOEIC（600点以上）",               status: "未取得", acquired: null }
    ],

    // 研修一覧
    // status : 受講済 / 受講中 / 予定 / 未受講
    trainings: [
        { id: 1, name: "Python基礎研修",                 skills: ["Python"],          type: "社内研修",    duration: "3日間",    status: "受講済" },
        { id: 2, name: "Django実践ハンズオン",           skills: ["Django"],          type: "社内研修",    duration: "2日間",    status: "未受講" },
        { id: 3, name: "JavaScript入門（eラーニング）",   skills: ["JavaScript"],      type: "eラーニング", duration: "約10時間", status: "受講中" },
        { id: 4, name: "SQL集計・結合演習",              skills: ["SQL"],             type: "社内研修",    duration: "1日間",    status: "受講済" },
        { id: 5, name: "AWS Cloud Practitioner対策講座", skills: ["AWS"],             type: "外部研修",    duration: "2日間",    status: "予定" },
        { id: 6, name: "Linux基礎コマンド研修",          skills: ["Linux"],           type: "社内研修",    duration: "1日間",    status: "未受講" },
        { id: 7, name: "ビジネス文書作成講座",           skills: ["ドキュメント作成"], type: "外部研修",    duration: "半日",     status: "受講済" }
    ],

    // 評価ポイント（「ここができると評価が高い」一覧）
    evaluationPoints: [
        {
            goal: "2年目の目標：Webアプリの機能を1人で実装できる",
            items: [
                { label: "Djangoで一覧・登録・編集画面を実装できる",   points: 0.5, done: false },
                { label: "SQLで複数テーブルを結合して集計できる",       points: 0.5, done: true },
                { label: "JavaScriptで画面の入力チェックを実装できる", points: 0.5, done: false }
            ]
        },
        {
            goal: "2年目の目標：インフラの基礎を理解し、環境構築を補助できる",
            items: [
                { label: "Linuxの基本コマンドで設定ファイルを編集できる", points: 0.5, done: true },
                { label: "AWSの主要サービスの役割を説明できる",           points: 0.5, done: false }
            ]
        }
    ]
};

/* 計算用の共通関数 */
const SKILL_UTIL = {
    // そのスキルの今年の目標レベル
    req(skill) {
        return skill.req[SKILL_DATA.user.year];
    },

    // 不足分（目標 − 現在。0以下は0）
    gap(skill) {
        const g = SKILL_UTIL.req(skill) - skill.level;
        return Math.max(0, Math.round(g * 10) / 10);
    },

    // 総合スコア（各スキルの平均 × 10 ＝ 0〜50点）
    totalScore() {
        const skills = SKILL_DATA.skills;
        const avg = skills.reduce((sum, s) => sum + s.level, 0) / skills.length;
        return Math.round(avg * 10 * 10) / 10;
    },

    // 不足度の優先順位
    priority(gap) {
        if (gap <= 0) return { label: "達成", cls: "badge-done" };
        if (gap >= 1.0) return { label: "高", cls: "badge-high" };
        if (gap >= 0.5) return { label: "中", cls: "badge-mid" };
        return { label: "低", cls: "badge-low" };
    }
};

/* 社員一覧（人事担当者・部署責任者向けダミーデータ。社員IDは js/common.js の社員マスタと同じ）
 * skills : スキルID → 評価レベル（0は未保有扱い）
 * qualifications : 紐付け済みの資格 */
const EMPLOYEES = [
    {
        id: "S0001", name: "山田 太郎", department: "開発部", unit: "システム課", year: 2,
        skills: { 1: 3.2, 2: 2.1, 3: 1.6, 4: 3.5, 5: 2.8, 6: 2.4, 7: 1.0, 8: 3.0, 9: 2.5 },
        qualifications: [
            { name: "基本情報技術者試験", status: "取得済" },
            { name: "AWS Certified Cloud Practitioner", status: "学習中" }
        ]
    },
    {
        id: "S0002", name: "佐藤 花子", department: "開発部", unit: "システム課", year: 1,
        skills: { 1: 2.0, 2: 1.0, 3: 1.2, 4: 2.5, 5: 1.5, 6: 1.0, 7: 0.5, 8: 2.0, 9: 1.5 },
        qualifications: [
            { name: "TOEIC（600点以上）", status: "未取得" }
        ]
    },
    {
        id: "S0003", name: "鈴木 次郎", department: "営業部", unit: "第一営業課", year: 3,
        skills: { 1: 1.0, 2: 0.5, 3: 0.5, 4: 1.5, 5: 1.8, 6: 0.5, 7: 0, 8: 1.0, 9: 3.5 },
        qualifications: []
    }
];