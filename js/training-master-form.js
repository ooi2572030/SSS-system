/* 研修情報入力（新規登録・編集／人事担当者のみ。<body data-roles="hr"> で制御） */

var editingTrainingId = null;

var TRAINING_FIELDS = [
    ['name', 'trainingName', '研修名'],
    ['category', 'trainingCategory', '研修区分'],
    ['organizer', 'organizer', '主催部署'],
    ['trainingDate', 'trainingDate', '開催日'],
    ['trainingPlace', 'trainingPlace', '開催場所'],
    ['capacity', 'capacity', '定員'],
    ['targetUser', 'targetUser', '対象者'],
    ['description', 'description', '研修内容'],
    ['remark', 'remark', '備考']
];

function readForm() {
    var v = {};
    TRAINING_FIELDS.forEach(function (f) {
        var el = document.getElementById(f[1]);
        v[f[0]] = el ? el.value.trim() : '';
    });
    return v;
}

function checkForm(v, selfId) {
    if (!v.name) return '研修名は必須です';
    if (v.name.length > 50) return '研修名は50文字以内で入力してください';
    if (v.trainingDate && v.trainingDate < getToday()) return '開催日は今日以降の日付を入力してください';
    if (v.capacity && !/^[1-9][0-9]{0,4}$/.test(v.capacity)) return '定員は1以上の整数で入力してください';
    if (v.description.length > 500 || v.remark.length > 500) return '研修内容・備考は500文字以内で入力してください';
    var dup = getData(STORAGE_KEYS.TRAININGS).some(function (t) {
        return t.name === v.name && String(t.id) !== String(selfId);
    });
    if (dup) return '研修名「' + v.name + '」はすでに登録されています';
    return '';
}

function addTraining() {
    var v = readForm();
    var err = checkForm(v, null);
    if (err) { alert(err); return; }
    var list = getData(STORAGE_KEYS.TRAININGS);
    v.id = nextId(list);
    list.push(v);
    saveData(STORAGE_KEYS.TRAININGS, list);
    sssRecordChange(
        '登録',
        '研修マスタ',
        v.id,
        v.name,
        TRAINING_FIELDS.map(function (f) { return { name: f[2], before: '', after: v[f[0]] }; }).filter(function (x) { return x.after; })
    );
    clearTrainingFormAll();
    showToast('登録しました');
}

function loadEditTarget(id) {
    var t = getById(STORAGE_KEYS.TRAININGS, id);
    if (!t) return;
    editingTrainingId = t.id;
    TRAINING_FIELDS.forEach(function (f) {
        var el = document.getElementById(f[1]);
        if (el) el.value = t[f[0]] || '';
    });
    var modeEl = document.getElementById('editMode');
    if (modeEl) modeEl.textContent = '編集モード（編集中：' + t.name + '）';
    var btnAdd = document.getElementById('btnAdd');
    var btnUpdate = document.getElementById('btnUpdate');
    if (btnAdd) btnAdd.style.display = 'none';
    if (btnUpdate) btnUpdate.style.display = '';
}

function updateTraining() {
    if (editingTrainingId == null) {
        alert('編集する研修が見つかりません');
        return;
    }
    var list = getData(STORAGE_KEYS.TRAININGS);
    var t = list.filter(function (x) { return String(x.id) === String(editingTrainingId); })[0];
    if (!t) { alert('編集対象が見つかりません'); return; }
    var v = readForm();
    var err = checkForm(v, t.id);
    if (err) { alert(err); return; }
    var diffs = [];
    TRAINING_FIELDS.forEach(function (f) {
        if ((t[f[0]] || '') !== v[f[0]]) {
            diffs.push({ name: f[2], before: t[f[0]] || '', after: v[f[0]] });
        }
        t[f[0]] = v[f[0]];
    });
    if (!diffs.length) { alert('変更された項目がありません'); return; }
    saveData(STORAGE_KEYS.TRAININGS, list);
    sssRecordChange('更新', '研修マスタ', t.id, t.name, diffs);
    showToast('更新しました');
    location.href = 'training-master-list.html';
}

function clearTrainingFormAll() {
    TRAINING_FIELDS.forEach(function (f) {
        var el = document.getElementById(f[1]);
        if (el) el.value = '';
    });
    var catEl = document.getElementById('trainingCategory');
    if (catEl) catEl.value = '必須';
    editingTrainingId = null;
    var modeEl = document.getElementById('editMode');
    if (modeEl) modeEl.textContent = '新規登録モード（研修名は重複不可）';
    var btnAdd = document.getElementById('btnAdd');
    var btnUpdate = document.getElementById('btnUpdate');
    if (btnAdd) btnAdd.style.display = '';
    if (btnUpdate) btnUpdate.style.display = 'none';
    var dateInput = document.getElementById('trainingDate');
    if (dateInput) dateInput.min = getToday();
}

function enforceMinDate(dateInput) {
    if (!dateInput) return;
    var today = getToday();
    dateInput.min = today;
    if (dateInput.value && dateInput.value < today) {
        alert('開催日は今日以降の日付を入力してください');
        dateInput.value = '';
    }
}

function enforceCapacity(capInput) {
    if (!capInput) return;
    var raw = capInput.value.trim();
    if (!raw) return;
    if (!/^[1-9][0-9]{0,4}$/.test(raw)) {
        alert('定員は1以上の整数で入力してください');
        capInput.value = '';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    var dateInput = document.getElementById('trainingDate');
    if (dateInput) {
        dateInput.min = getToday();
        dateInput.addEventListener('change', function () {
            enforceMinDate(dateInput);
        });
    }

    var capInput = document.getElementById('capacity');
    if (capInput) {
        capInput.min = '1';
        capInput.step = '1';
        capInput.addEventListener('keydown', function (e) {
            if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+' || e.key === '.') {
                e.preventDefault();
            }
        });
        capInput.addEventListener('change', function () {
            enforceCapacity(capInput);
        });
    }

    var params = new URLSearchParams(location.search);
    var id = params.get('id');
    if (id) {
        loadEditTarget(id);
    }
});