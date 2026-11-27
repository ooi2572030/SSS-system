/* 研修マスタ 検索・一覧（人事担当者のみ。<body data-roles="hr"> で制御）
   ・1ページあたり10件表示＋ページネーション（< 前へ 1 2 次へ >） */

var PAGE_SIZE = 10;
var currentPage = 1;
var filteredTrainings = [];

function getFilteredData() {
    var n = (document.getElementById('searchName').value || '').trim().toLowerCase();
    var c = document.getElementById('searchCategory').value;
    return getData(STORAGE_KEYS.TRAININGS).filter(function (t) {
        return (!n || String(t.name).toLowerCase().indexOf(n) >= 0) && (!c || t.category === c);
    });
}

function renderPagination(totalItems) {
    var pager = document.getElementById('pagination');
    if (!pager) return;

    var totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    var html = '';
    html += '<button type="button" class="page-btn" ' + (currentPage <= 1 ? 'disabled' : '') +
        ' onclick="goToPage(' + (currentPage - 1) + ')">&lt; 前へ</button>';

    for (var p = 1; p <= totalPages; p++) {
        var activeClass = (p === currentPage) ? ' active' : '';
        html += '<button type="button" class="page-btn' + activeClass +
            '" onclick="goToPage(' + p + ')">' + p + '</button>';
    }

    html += '<button type="button" class="page-btn" ' + (currentPage >= totalPages ? 'disabled' : '') +
        ' onclick="goToPage(' + (currentPage + 1) + ')">次へ &gt;</button>';

    pager.innerHTML = html;
}

function renderTrainings(data) {
    var tbody = document.getElementById('trainingList');
    if (!tbody) return;

    filteredTrainings = Array.isArray(data) ? data : [];
    var totalPages = Math.max(1, Math.ceil(filteredTrainings.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    if (!filteredTrainings.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#888;padding:20px;">登録されている研修はありません。</td></tr>';
        renderPagination(0);
        return;
    }

    var start = (currentPage - 1) * PAGE_SIZE;
    var pageItems = filteredTrainings.slice(start, start + PAGE_SIZE);

    tbody.innerHTML = pageItems.map(function (t) {
        return '<tr>' +
            '<td><strong>' + esc(t.name) + '</strong></td>' +
            '<td>' + esc(t.category) + '</td>' +
            '<td>' + esc(t.trainingDate || '') + '</td>' +
            '<td>' + esc(t.organizer || '') + '</td>' +
            '<td style="text-align:center"><a href="training-master-form.html?id=' + encodeURIComponent(t.id) + '" class="btn-primary btn-sm" style="text-decoration:none;">編集</a></td>' +
            '<td style="text-align:center"><button type="button" class="btn-danger btn-sm" onclick="removeTraining(' + Number(t.id) + ')">削除</button></td>' +
            '</tr>';
    }).join('');

    renderPagination(filteredTrainings.length);
}

function goToPage(page) {
    var totalPages = Math.max(1, Math.ceil(filteredTrainings.length / PAGE_SIZE));
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderTrainings(filteredTrainings);
}

function loadTrainings() {
    renderTrainings(getData(STORAGE_KEYS.TRAININGS));
}

function searchTraining() {
    currentPage = 1;
    renderTrainings(getFilteredData());
}

function removeTraining(id) {
    var t = getById(STORAGE_KEYS.TRAININGS, id);
    if (!t) return;
    var used = getData(STORAGE_KEYS.APPLICATIONS).filter(function (a) { return String(a.trainingId) === String(t.id); }).length;
    var msg = '研修「' + t.name + '」を削除しますか？' + (used ? '\n（この研修への申請が' + used + '件あります。申請と受講履歴は残ります）' : '');
    if (!confirm(msg)) return;
    deleteData(STORAGE_KEYS.TRAININGS, t.id);
    sssRecordChange('削除', '研修マスタ', t.id, t.name, [{ name: '研修名', before: t.name, after: '' }]);
    renderTrainings(getFilteredData());
    showToast('削除しました');
}

document.addEventListener('DOMContentLoaded', loadTrainings);