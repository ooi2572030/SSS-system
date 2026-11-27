/* 受講申請承認（部署責任者のみ）
   ・部署責任者は、責任者の部署・課の社員の申請だけを扱える
   ・自分自身の申請は承認できない
   ・却下するときは理由が必須
   画面の権限は <body data-roles="head"> で制御（js/common.js） */
 
var selectedId = null;
 
// 自分の閲覧範囲の申請だけを返す
function scopedApplications() {
    return getData(STORAGE_KEYS.APPLICATIONS)
        .sort(function (a, b) { return b.id - a.id; });
}
 
function loadApplications() {
    var apps = scopedApplications();
    renderApplications(apps);
    updateStatistics(apps);
}
 
function updateStatistics(apps) {
    var c = { total: apps.length, wait: 0, ng: 0 };
    apps.forEach(function (a) {
        if (a.status === '申請中') c.wait++; else if (a.status === '却下') c.ng++;
    });
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
    set('totalCount', c.total); set('waitingCount', c.wait); set('rejectCount', c.ng);
}
 
function searchApplications() {
    var empNo = document.getElementById('searchEmpNo').value.trim().toLowerCase();
    var status = document.getElementById('searchStatus').value;
    renderApplications(scopedApplications().filter(function (a) {
        return (!empNo || String(a.empNo).toLowerCase().indexOf(empNo) >= 0) && (!status || a.status === status);
    }));
}
 
function renderApplications(data) {
    var tbody = document.getElementById('applicationList');
    if (!tbody) return;
    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#888;padding:20px;">申請データはありません。</td></tr>';
        return;
    }
    var cls = { '申請中': 'badge-gray', '承認': 'badge-green', '却下': 'badge-red' };
    tbody.innerHTML = data.map(function (a) {
        return '<tr><td>' + esc(a.id) + '</td><td>' + esc(a.empNo) + '</td><td>' + esc(a.empName) + '</td><td>' + esc(a.trainingName) +
            '</td><td>' + esc(a.completeDate) + '</td><td>' + esc(a.applyDate) + '</td>' +
            '<td><span class="badge ' + (cls[a.status] || 'badge-gray') + '">' + esc(a.status) + '</span></td>' +
            '<td>' + esc(a.status === '却下' ? (a.remark || '') : '-') + '</td>' +
            '<td><button type="button" class="btn-primary btn-sm" onclick="openModal(' + Number(a.id) + ')">詳細</button></td></tr>';
    }).join('');
}
 
function openModal(id) {
    var a = getById(STORAGE_KEYS.APPLICATIONS, id);
    if (!a) return;
    selectedId = a.id;
    document.getElementById('modalEmpNo').value = a.empNo;
    document.getElementById('modalEmpName').value = a.empName;
    document.getElementById('modalTraining').value = a.trainingName;
    document.getElementById('modalCompleteDate').value = a.completeDate;
    var rm = document.getElementById('modalRemark');
    rm.value = a.remark || '';
    var own = a.empNo === sssUser().id;
    var done = a.status !== '申請中';
    var locked = done || own;
    rm.readOnly = locked;

    // 承認済み・却下済み（または自分の申請）でも「閉じる」ボタンは表示する
    document.getElementById('modalActions').style.display = 'flex';
    document.getElementById('btnApprove').style.display = locked ? 'none' : '';
    document.getElementById('btnReject').style.display = locked ? 'none' : '';

    var msg = document.getElementById('modalMessage');
    msg.textContent = own ? '自分の申請は承認・却下できません。' : (done ? 'この申請はすでに「' + a.status + '」になっています。' : '');
    msg.style.display = msg.textContent ? 'block' : 'none';
    document.getElementById('approvalModal').classList.add('open');
}
 
function closeModal() {
    document.getElementById('approvalModal').classList.remove('open');
}
 
// 承認・却下の共通処理。戻り値：処理した申請（できなければ null）
function decide(id, status, remark) {
    var apps = getData(STORAGE_KEYS.APPLICATIONS);
    var t = apps.filter(function (a) { return String(a.id) === String(id); })[0];
    if (!t) { alert('この申請は処理できません'); return null; }
    if (t.empNo === sssUser().id) { alert('自分の申請は承認・却下できません'); return null; }
    if (t.status !== '申請中') { alert('この申請はすでに処理されています'); loadApplications(); return null; }

    var msg = 'この申請を「' + status + '」します。\n後から変更できませんが大丈夫ですか？\n（「はい（OK）」で確定、「いいえ（キャンセル）」で中止します）';
    if (!confirm(msg)) return null;

    var before = t.status;
    t.status = status; t.remark = remark;
    t.reviewedBy = sssUser().id; t.reviewedAt = sssNow();
    saveData(STORAGE_KEYS.APPLICATIONS, apps);
    sssRecordChange(status, '受講申請', t.id, t.empName + '／' + t.trainingName,
        [{ name: '状態', before: before, after: status }, { name: '備考／却下理由', before: '', after: remark }]);
    return t;
}
 
function approve(id) {
    var remark = document.getElementById('modalRemark').value.trim();
    var t = decide(id, '承認', remark);
    if (!t) return;
    // 受講履歴へ反映（同じ申請がすでにあれば重複させない）
    var hist = getData(STORAGE_KEYS.HISTORY);
    var i = hist.findIndex(function (h) { return h.applicationId === t.id; });
    var rec = { applicationId: t.id, empNo: t.empNo, empName: t.empName, dept: t.dept, unit: t.unit, trainingName: t.trainingName, completeDate: t.completeDate, status: '受講済' };
    if (i < 0) { rec.id = nextId(hist); hist.push(rec); } else { rec.id = hist[i].id; hist[i] = rec; }
    saveData(STORAGE_KEYS.HISTORY, hist);
    closeModal(); loadApplications(); showToast('承認しました');
}
 
function reject(id) {
    var remark = document.getElementById('modalRemark').value.trim();
    if (!remark) { alert('却下するときは、却下理由を入力してください'); document.getElementById('modalRemark').focus(); return; }
    if (!decide(id, '却下', remark)) return;
    closeModal(); loadApplications(); showToast('却下しました');
}
 
document.addEventListener('DOMContentLoaded', function () {
    loadApplications();
    var bg = document.getElementById('approvalModal');
    bg.addEventListener('click', function (e) { if (e.target === bg) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
});