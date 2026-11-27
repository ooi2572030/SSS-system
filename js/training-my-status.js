/* 自己受講状況照会（全員。ログイン中の本人の受講状況だけを表示する） */
 
function loadMyStatus() {
    var u = sssUser();
    var no = document.getElementById('searchEmpNo'), nm = document.getElementById('searchEmpName');
    if (no) { no.value = u.id; no.readOnly = true; }
    if (nm) { nm.value = u.name; nm.readOnly = true; }
 
    var tbody = document.getElementById('myStatusList');
    if (!tbody) return;
    var rows = trainingRecords().filter(function (r) { return r.empNo === u.id; })
        .sort(function (a, b) { return String(b.completeDate).localeCompare(String(a.completeDate)); });
 
    var n = { '受講済': 0, '申請中': 0, '却下': 0 };
    rows.forEach(function (r) { if (n[r.status] !== undefined) n[r.status]++; });
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
    set('completedCount', n['受講済']); set('pendingCount', n['申請中']); set('rejectedCount', n['却下']);
 
    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#888;padding:20px;">受講履歴・申請データはありません。</td></tr>';
        return;
    }
    var cls = { '受講済': 'status-complete', '申請中': 'status-pending', '却下': 'status-rejected' };
    tbody.innerHTML = rows.map(function (r) {
        return '<tr><td>' + esc(r.trainingName) + '</td><td>' + esc(r.completeDate) + '</td>' +
            '<td class="' + (cls[r.status] || '') + '"><strong>' + esc(r.status) + '</strong></td>' +
            '<td>' + (r.status === '却下' ? esc(r.remark || '（理由なし）') : '-') + '</td></tr>';
    }).join('');
}
 
function refreshMyStatus() { loadMyStatus(); }
 
document.addEventListener('DOMContentLoaded', loadMyStatus);
