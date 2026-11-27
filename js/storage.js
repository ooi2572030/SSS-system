/* ==========================================================
   研修管理 データ保存（localStorage。実装時はDBのテーブルに置き換える）
   ・キー名は「sss_」で始めて、他の機能のデータと混ざらないようにする
   ・旧キー（trainings / applications / history）が残っていれば、初回に新キーへ移す
   ・js/common.js の後に読み込む
   ========================================================== */
var STORAGE_KEYS = {
    TRAININGS: 'sss_trainings',               // 研修マスタ
    APPLICATIONS: 'sss_training_applications', // 受講申請（自己申請）
    HISTORY: 'sss_training_history'            // 受講履歴（承認済み・CSV取込）。※変更履歴とは別物
};
 
function getData(key) { return sssGet(key, []) || []; }
function saveData(key, data) { sssSet(key, data); }
function addData(key, item) { var d = getData(key); d.push(item); saveData(key, d); }
function getById(key, id) { return getData(key).find(function (x) { return String(x.id) === String(id); }); }
function deleteData(key, id) { saveData(key, getData(key).filter(function (x) { return String(x.id) !== String(id); })); }
function nextId(list) { return list.reduce(function (m, x) { return Math.max(m, Number(x.id) || 0); }, 0) + 1; }
 
/* 初回の準備：旧キーからの移行と、デモ用の初期データ */
(function () {
    var OLD = { trainings: STORAGE_KEYS.TRAININGS, applications: STORAGE_KEYS.APPLICATIONS, history: STORAGE_KEYS.HISTORY };
    Object.keys(OLD).forEach(function (o) {
        try {
            var v = localStorage.getItem(o);
            if (v && !localStorage.getItem(OLD[o])) localStorage.setItem(OLD[o], v);
            if (v) localStorage.removeItem(o);
        } catch (e) {}
    });
 
    if (!sssGet(STORAGE_KEYS.TRAININGS, null)) {
        saveData(STORAGE_KEYS.TRAININGS, [
            { id: 1, name: 'Python基礎実践', category: '必須', organizer: '研修課', trainingDate: '2026-11-20', trainingPlace: '本社 研修室A', capacity: '30', targetUser: '1〜2年目', description: 'Pythonの基本文法と簡単なアプリ作成', remark: '' },
            { id: 2, name: '情報セキュリティ研修', category: '必須', organizer: 'セキュリティ課', trainingDate: '2026-12-05', trainingPlace: 'オンライン', capacity: '100', targetUser: '全社員', description: '情報セキュリティの基礎と事例', remark: '' },
            { id: 3, name: 'DX基礎研修', category: '選択', organizer: '企画課', trainingDate: '2026-12-15', trainingPlace: '本社 研修室B', capacity: '40', targetUser: '全社員', description: 'DXの考え方と事例', remark: '' }
        ]);
    }
    if (!sssGet(STORAGE_KEYS.APPLICATIONS, null)) {
        saveData(STORAGE_KEYS.APPLICATIONS, [
            { id: 2, empNo: 'S0002', empName: '佐藤 花子', dept: '開発部', unit: 'システム課', trainingId: 1, trainingName: 'Python基礎実践', completeDate: '2026-11-03', courseType: '社内研修', evidenceUrl: '', trainingContent: '基本文法の演習', remark: '', applyDate: '2026-11-05', status: '申請中' },
            { id: 1, empNo: 'S0001', empName: '山田 太郎', dept: '開発部', unit: 'システム課', trainingId: 2, trainingName: '情報セキュリティ研修', completeDate: '2026-10-28', courseType: 'eラーニング', evidenceUrl: '', trainingContent: '', remark: '', applyDate: '2026-10-30', status: '申請中' }
        ]);
    }
    if (!sssGet(STORAGE_KEYS.HISTORY, null)) saveData(STORAGE_KEYS.HISTORY, []);
})();
 
/* 受講状況の一覧用データ：承認済みの受講履歴 ＋ まだ承認されていない申請（申請中・却下）をまとめる */
function trainingRecords() {
    var hist = getData(STORAGE_KEYS.HISTORY), apps = getData(STORAGE_KEYS.APPLICATIONS);
    var rows = hist.map(function (h) {
        return { id: 'h' + h.id, empNo: h.empNo, empName: h.empName, dept: h.dept || '', unit: h.unit || '', trainingName: h.trainingName, completeDate: h.completeDate, status: h.status || '受講済', remark: '' };
    });
    apps.forEach(function (a) {
        if (a.status === '承認') return;   // 承認済みは受講履歴に入っている
        rows.push({ id: 'a' + a.id, empNo: a.empNo, empName: a.empName, dept: a.dept || '', unit: a.unit || '', trainingName: a.trainingName, completeDate: a.completeDate, status: a.status, remark: a.remark || '' });
    });
    return rows;
}
 
 