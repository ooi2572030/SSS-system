/* （全員が自分の受講履歴を申請できる）
   js/common.js → js/storage.js の後に読み込む */
 
function loadTrainingOptions() {
    var select = document.getElementById('trainingSelect');
    if (!select) return;
    var html = '<option value="">選択してください</option>';
    getData(STORAGE_KEYS.TRAININGS).forEach(function (t) {
        html += '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>';
    });
    select.innerHTML = html;
}
 
// 研修名が変更されたとき、マスタから「開催日」「受講内容」「備考」を自動反映する
function onTrainingChange() {
    var trainingId = document.getElementById('trainingSelect').value;
    var contentArea = document.getElementById('trainingContent');
    var remarkArea = document.getElementById('remark');
    var dateArea = document.getElementById('completeDate');
 
    if (!trainingId) {
        contentArea.value = '';
        dateArea.value = '';
        return;
    }
 
    var training = getById(STORAGE_KEYS.TRAININGS, trainingId);
    if (training) {
        contentArea.value = training.description || '';
        remarkArea.value = training.remark || '';
        dateArea.value = training.trainingDate || '';
    } else {
        contentArea.value = '';
        dateArea.value = '';
    }
}
 
// 申請者は常にログイン中の本人（社員番号・氏名は画面で変更できない）
function loadCurrentUser() {
    var u = sssUser();
    var no = document.getElementById('empNo'), nm = document.getElementById('empName');
    if (no) { no.value = u.id; no.readOnly = true; }
    if (nm) { nm.value = u.name; nm.readOnly = true; }
}
 
function applyTraining() {
    var u = sssUser();
    var trainingId = document.getElementById('trainingSelect').value;
    var completeDate = document.getElementById('completeDate').value;
    var courseType = document.getElementById('courseType').value;
    var trainingContent = document.getElementById('trainingContent').value.trim();
    var remark = document.getElementById('remark').value.trim();
 
    if (!trainingId || !completeDate) { alert('研修名と受講日は必須です'); return; }
    // ※ 未来の日付でも申請できるように日付チェックを削除しました
    if (trainingContent.length > 500 || remark.length > 500) { alert('受講内容・備考は500文字以内で入力してください'); return; }
 
    var training = getById(STORAGE_KEYS.TRAININGS, trainingId);
    if (!training) { alert('選択した研修が見つかりません。画面を更新してください'); return; }
 
    var apps = getData(STORAGE_KEYS.APPLICATIONS);
    var dup = apps.some(function (a) {
        return a.empNo === u.id && String(a.trainingId) === String(training.id) && a.completeDate === completeDate && a.status !== '却下';
    });
    if (dup) { alert('同じ研修・受講日の申請がすでにあります'); return; }
 
    apps.push({
        id: nextId(apps), empNo: u.id, empName: u.name, dept: u.dept, unit: u.unit,
        trainingId: training.id, trainingName: training.name, completeDate: completeDate,
        courseType: courseType, evidenceUrl: '', trainingContent: trainingContent, remark: remark,
        applyDate: getToday(), status: '申請中'
    });
    saveData(STORAGE_KEYS.APPLICATIONS, apps);
    clearApplyForm();
    showToast('申請しました。部署責任者の承認をお待ちください');
}
 
function clearApplyForm() {
    var sel = document.getElementById('trainingSelect');
    if (sel) sel.selectedIndex = 0;
    var cType = document.getElementById('courseType');
    if (cType) cType.selectedIndex = 0;
    ['completeDate', 'trainingContent', 'remark'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
    });
}
 
document.addEventListener('DOMContentLoaded', function () {
    loadTrainingOptions();
    loadCurrentUser();
});