/* 研修管理メニュー：利用状況の集計と、権限に合わせたメニューカードの出し分け */
document.addEventListener('DOMContentLoaded', function () {
    var u = sssUser();
    var manager = u.role === 'hr' || u.role === 'head';
    var apps = getData(STORAGE_KEYS.APPLICATIONS), recs = trainingRecords();
    if (manager) {
        apps = apps.filter(function (a) { return sssInScope(a.dept, a.unit); });
        recs = recs.filter(function (r) { return sssInScope(r.dept, r.unit); });
    } else {
        apps = apps.filter(function (a) { return a.empNo === u.id; });
        recs = recs.filter(function (r) { return r.empNo === u.id; });
    }
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
    set('trainingMasterCount', getData(STORAGE_KEYS.TRAININGS).length);
    set('applicationCount', apps.filter(function (a) { return a.status === '申請中'; }).length);
    set('historyCount', recs.filter(function (r) { return r.status === '受講済'; }).length);
    set('scopeNote', manager ? '閲覧範囲：' + sssScopeLabel(u) : '自分の分のみ表示しています');
 
    // data-roles を持つカードは、その権限の人にだけ表示する
    var cards = document.querySelectorAll('.menu-card[data-roles]');
    for (var i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-roles').split(',').indexOf(u.role) < 0) cards[i].style.display = 'none';
    }
});
 
 