/* ==========================================================
   お知らせ 入力フォーム共通（投稿画面・編集画面で共用）
   部署責任者の場合：表示対象は「部署別」に固定し、部は自分の部署に固定する
   （責任者が課を持つ場合は課も固定）。js/common.js・js/notice-store.js の後に読み込む
   ========================================================== */
var NoticeForm = (function () {
    var $ = function (id) { return document.getElementById(id); };
    var TITLE_MAX = 50, BODY_MAX = 500;

    function audience() {
        var r = document.querySelector('input[name="nf-aud"]:checked');
        return r ? r.value : "";
    }
    function fillUnits(selected) {
        var dept = $("nf-dept").value, html = '<option value="">全課</option>';
        NOTICE_ORG.forEach(function (d) {
            if (d.name === dept) d.units.forEach(function (u) { html += '<option value="' + nEsc(u) + '">' + nEsc(u) + "</option>"; });
        });
        $("nf-unit").innerHTML = html;
        $("nf-unit").disabled = !dept;
        $("nf-unit").value = selected || "";
    }
    function toggleDept() {
        $("nf-dept-wrap").style.display = (audience() === "dept") ? "flex" : "none";
        if (audience() !== "dept") hideErr("err-dept");
    }
    function updateCounter(inputId, counterId, max) {
        var n = $(inputId).value.length, c = $(counterId);
        c.textContent = n + " / " + max;
        c.className = "nf-counter" + (n >= max ? " nf-counter-max" : "");
    }
    function showErr(id, msg) { var e = $(id); e.textContent = msg; e.style.display = "block"; }
    function hideErr(id) { var e = $(id); e.textContent = ""; e.style.display = "none"; }

    /* 部署責任者は、自分の部署宛ての「部署別」しか選べない */
    function lockForRole() {
        var u = noticeUser();
        if (u.role !== "head") return;
        var radios = document.querySelectorAll('input[name="nf-aud"]');
        for (var i = 0; i < radios.length; i++) {
            if (radios[i].value === "dept") radios[i].checked = true;
            else { var lb = radios[i].closest(".nf-aud-item"); if (lb) lb.style.display = "none"; radios[i].checked = false; }
        }
        $("nf-dept").value = u.scope.dept;
        fillUnits(u.scope.unit || $("nf-unit").value);
        $("nf-dept").disabled = true;
        if (u.scope.unit) $("nf-unit").disabled = true;
        toggleDept();
    }

    function init() {
        var h = '<option value="">選択してください</option>';
        NOTICE_ORG.forEach(function (d) { h += '<option value="' + nEsc(d.name) + '">' + nEsc(d.name) + "</option>"; });
        $("nf-dept").innerHTML = h;
        fillUnits("");
        $("nf-dept").addEventListener("change", function () { fillUnits(""); hideErr("err-dept"); });
        var radios = document.querySelectorAll('input[name="nf-aud"]');
        for (var i = 0; i < radios.length; i++) radios[i].addEventListener("change", function () { toggleDept(); hideErr("err-aud"); });
        $("nf-title").addEventListener("input", function () { updateCounter("nf-title", "cnt-title", TITLE_MAX); hideErr("err-title"); });
        $("nf-body").addEventListener("input", function () { updateCounter("nf-body", "cnt-body", BODY_MAX); hideErr("err-body"); });
        toggleDept();
        updateCounter("nf-title", "cnt-title", TITLE_MAX);
        updateCounter("nf-body", "cnt-body", BODY_MAX);
        lockForRole();
    }

    /* 画面に値をセットする（編集画面の初期表示・クリア用） */
    function setValues(n) {
        $("nf-title").value = n.title || "";
        $("nf-body").value = n.body || "";
        $("nf-importance").value = n.importance || "middle";
        var radios = document.querySelectorAll('input[name="nf-aud"]');
        for (var i = 0; i < radios.length; i++) radios[i].checked = (radios[i].value === n.audience);
        $("nf-dept").value = n.dept || "";
        fillUnits(n.unit || "");
        toggleDept();
        updateCounter("nf-title", "cnt-title", TITLE_MAX);
        updateCounter("nf-body", "cnt-body", BODY_MAX);
        ["err-title", "err-body", "err-aud", "err-dept"].forEach(hideErr);
        lockForRole();
    }

    function read() {
        var a = audience();
        return {
            title: $("nf-title").value.trim(),
            body: $("nf-body").value.trim(),
            importance: $("nf-importance").value,
            audience: a,
            dept: a === "dept" ? $("nf-dept").value : "",
            unit: a === "dept" ? $("nf-unit").value : ""
        };
    }

    /* 入力チェック：問題があれば項目の下にメッセージを出して false を返す */
    function validate(v) {
        var ok = true, first = null;
        function ng(id, msg, focusId) { showErr(id, msg); ok = false; if (!first) first = focusId; }
        ["err-title", "err-body", "err-aud", "err-dept"].forEach(hideErr);
        if (!v.title) ng("err-title", "タイトルを入力してください", "nf-title");
        else if (v.title.length > TITLE_MAX) ng("err-title", "タイトルは" + TITLE_MAX + "文字以内で入力してください", "nf-title");
        if (!v.body) ng("err-body", "本文を入力してください", "nf-body");
        else if (v.body.length > BODY_MAX) ng("err-body", "本文は" + BODY_MAX + "文字以内で入力してください", "nf-body");
        if (!v.audience) ng("err-aud", "表示対象を選択してください", "nf-aud-all");
        else if (v.audience === "dept" && !v.dept) ng("err-dept", "部署（部）を選択してください", "nf-dept");
        else if (!noticeHeadAudienceOk(v)) ng("err-aud", "部署責任者は、自分の部署（部・課）宛てにだけ投稿できます", "nf-title");
        if (first) { var el = $(first); if (el && el.focus) el.focus(); }
        return ok;
    }

    return { init: init, setValues: setValues, read: read, validate: validate };
})();
