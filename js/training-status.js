/* 全社員受講状況照会（人事担当者・部署責任者。部署責任者は責任者の部署・課の社員だけ表示）
   受講済（受講履歴）と、まだ承認されていない申請（申請中・却下）をまとめて表示する */
 
function scopedRecords() {
    return trainingRecords().filter(function (r) { return sssInScope(r.dept, r.unit); });
}
 
function loadStatus() {
    ['searchEmpNo', 'searchEmpName', 'searchTraining', 'searchStatus'].forEach(function (id) {
        var e = document.getElementById(id); if (e) e.value = '';
    });
    var rows = scopedRecords();
    renderStatus(rows); updateStatistics(rows);
}
 
function searchHistory() {
    var v = function (id) { return (document.getElementById(id).value || '').trim().toLowerCase(); };
    var empNo = v('searchEmpNo'), empName = v('searchEmpName'), tr = v('searchTraining'), st = document.getElementById('searchStatus').value;
    var rows = scopedRecords().filter(function (r) {
        return (!empNo || String(r.empNo).toLowerCase().indexOf(empNo) >= 0) &&
            (!empName || String(r.empName).toLowerCase().indexOf(empName) >= 0) &&
            (!tr || String(r.trainingName).toLowerCase().indexOf(tr) >= 0) &&
            (!st || r.status === st);
    });
    renderStatus(rows); updateStatistics(rows);
}
 
function renderStatus(data) {
    var tbody = document.getElementById('statusList');
    if (!tbody) return;
    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#888;padding:20px;">該当するデータはありません。</td></tr>';
        return;
    }
    var cls = { '受講済': 'status-complete', '申請中': 'status-pending', '却下': 'status-rejected' };
    tbody.innerHTML = data.map(function (r) {
        return '<tr><td>' + esc(r.empNo) + '</td><td>' + esc(r.empName) + '</td><td>' + esc(r.trainingName) + '</td><td>' + esc(r.completeDate) +
            '</td><td class="' + (cls[r.status] || '') + '">' + esc(r.status) + '</td></tr>';
    }).join('');
}
 
function updateStatistics(data) {
    var n = { '受講済': 0, '申請中': 0, '却下': 0 };
    data.forEach(function (r) { if (n[r.status] !== undefined) n[r.status]++; });
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
    set('completedCount', n['受講済']); set('pendingCount', n['申請中']); set('rejectedCount', n['却下']);
}
 
function clearSearch() { loadStatus(); }
 
document.addEventListener('DOMContentLoaded', loadStatus);