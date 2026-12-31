(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const section = $("adminReleasesCard");
  if (!section || !window.supabase?.createClient) return;

  const SUPABASE_URL = "https://ivjkcfeijykqnivyvhrp.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Yk6aEZl4A5w17g6hY9MWZw_zK5DRRhM";
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  let editingId = null;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const safeUrl = (value) => {
    try {
      const url = new URL(String(value || ""));
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };
  const testLabels = {
    not_verified: "غير موثق",
    in_progress: "قيد الاختبار",
    passed: "ناجح",
    failed: "فاشل"
  };
  const showStatus = (message, kind = "notice") => {
    const box = $("platformReleasesStatus");
    box.textContent = message;
    box.className = "notice " + kind;
    box.classList.remove("hidden");
  };
  const clearStatus = () => {
    $("platformReleasesStatus").classList.add("hidden");
  };
  const resetForm = () => {
    editingId = null;
    $("platformReleaseForm").reset();
    $("platformReleaseId").value = "";
    $("platformReleaseFormTitle").textContent = "إضافة إصدار جديد";
    $("savePlatformRelease").textContent = "حفظ الإصدار";
    $("platformReleaseTest").value = "not_verified";
  };
  const formatDate = (value) => {
    if (!value) return "غير موثق";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "غير موثق" : d.toLocaleDateString("ar-YE", {year:"numeric",month:"long",day:"numeric"});
  };
  const render = (rows) => {
    $("platformReleaseCount").textContent = rows.length + " إصدار";
    if (!rows.length) {
      $("platformReleasesList").innerHTML = '<div class="card muted">لا توجد إصدارات مسجلة حتى الآن.</div>';
      return;
    }
    $("platformReleasesList").innerHTML = '<div style="overflow-x:auto"><table><thead><tr><th>الإصدار / التاريخ</th><th>الملفات المتأثرة</th><th>نوع التغيير</th><th>الاختبار</th><th>النشر</th><th>الرجوع</th><th>الإجراءات</th></tr></thead><tbody>' +
      rows.map((row) => {
        const deployment = safeUrl(row.deployment_url);
        const rollback = safeUrl(row.rollback_url);
        const files = Array.isArray(row.affected_files) ? row.affected_files : [];
        const statusClass = row.test_status === "passed" ? "success" : row.test_status === "failed" ? "error" : "notice";
        return '<tr>' +
          '<td><strong>' + escapeHtml(row.version_number) + '</strong><br><small>' + escapeHtml(formatDate(row.published_at)) + '</small></td>' +
          '<td>' + (files.length ? files.map(escapeHtml).join("<br>") : "—") + '</td>' +
          '<td>' + escapeHtml(row.change_type) + '</td>' +
          '<td><span class="status">' + escapeHtml(testLabels[row.test_status] || "غير موثق") + '</span></td>' +
          '<td>' + (deployment ? '<a href="' + escapeHtml(deployment) + '" target="_blank" rel="noopener noreferrer">فتح النشر</a>' : "—") + '</td>' +
          '<td>' + (row.rollback_deployment_id ? '<small>المعرّف: ' + escapeHtml(row.rollback_deployment_id) + '</small><br>' : "") +
            (rollback ? '<a href="' + escapeHtml(rollback) + '" target="_blank" rel="noopener noreferrer">فتح النسخة السابقة</a>' : "لم يحدد") + '</td>' +
          '<td><button type="button" class="secondary" data-release-edit="' + escapeHtml(row.id) + '">تعديل</button> <button type="button" class="danger" data-release-delete="' + escapeHtml(row.id) + '">حذف</button></td>' +
          '</tr>' +
          (row.notes ? '<tr><td colspan="7"><small><strong>ملاحظات:</strong> ' + escapeHtml(row.notes) + '</small></td></tr>' : "");
      }).join("") +
      '</tbody></table></div>';
    $("platformReleasesList").querySelectorAll("[data-release-edit]").forEach((button) => {
      button.addEventListener("click", () => editRelease(rows.find((r) => r.id === button.dataset.releaseEdit)));
    });
    $("platformReleasesList").querySelectorAll("[data-release-delete]").forEach((button) => {
      button.addEventListener("click", () => deleteRelease(button.dataset.releaseDelete));
    });
  };

  let cachedRows = [];
  const loadReleases = async () => {
    clearStatus();
    $("platformReleasesList").textContent = "جارٍ تحميل سجل الإصدارات…";
    const { data, error } = await db.from("platform_releases").select("*").order("created_at", {ascending:false});
    if (error) {
      $("platformReleasesList").textContent = "تعذر تحميل سجل الإصدارات. تأكد من تطبيق ترحيل قاعدة البيانات وأنك داخل حساب المدير.";
      showStatus("خطأ تحميل السجل: " + error.message, "error");
      return;
    }
    cachedRows = data || [];
    render(cachedRows);
  };

  const editRelease = (row) => {
    if (!row) return;
    editingId = row.id;
    $("platformReleaseId").value = row.id;
    $("platformReleaseVersion").value = row.version_number || "";
    $("platformReleaseDate").value = row.published_at ? String(row.published_at).slice(0,10) : "";
    $("platformReleaseFiles").value = (row.affected_files || []).join("\n");
    $("platformReleaseType").value = row.change_type || "تحسينات";
    $("platformReleaseTest").value = row.test_status || "not_verified";
    $("platformReleaseUrl").value = row.deployment_url || "";
    $("platformReleaseRollbackId").value = row.rollback_deployment_id || "";
    $("platformReleaseRollbackUrl").value = row.rollback_url || "";
    $("platformReleaseNotes").value = row.notes || "";
    $("platformReleaseFormTitle").textContent = "تعديل الإصدار " + row.version_number;
    $("savePlatformRelease").textContent = "حفظ التعديلات";
    $("platformReleaseForm").scrollIntoView({behavior:"smooth",block:"start"});
  };

  const deleteRelease = async (id) => {
    const row = cachedRows.find((r) => r.id === id);
    if (!row || !window.confirm("هل تريد حذف سجل الإصدار " + row.version_number + "؟")) return;
    const { error } = await db.from("platform_releases").delete().eq("id", id);
    if (error) return showStatus("تعذر حذف الإصدار: " + error.message, "error");
    if (editingId === id) resetForm();
    showStatus("تم حذف سجل الإصدار.", "success");
    await loadReleases();
  };

  $("platformReleaseForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();
    const version = $("platformReleaseVersion").value.trim();
    const files = $("platformReleaseFiles").value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (!version || !files.length) return showStatus("أدخل رقم الإصدار واسم ملف واحد على الأقل.", "error");
    const dateValue = $("platformReleaseDate").value;
    const { data: sessionData } = await db.auth.getSession();
    const payload = {
      version_number: version,
      published_at: dateValue ? new Date(dateValue + "T12:00:00").toISOString() : null,
      affected_files: files,
      change_type: $("platformReleaseType").value,
      test_status: $("platformReleaseTest").value,
      deployment_url: safeUrl($("platformReleaseUrl").value) || null,
      rollback_deployment_id: $("platformReleaseRollbackId").value.trim() || null,
      rollback_url: safeUrl($("platformReleaseRollbackUrl").value) || null,
      notes: $("platformReleaseNotes").value.trim() || null
    };
    if (!editingId && sessionData?.session?.user?.id) payload.created_by = sessionData.session.user.id;
    $("savePlatformRelease").disabled = true;
    try {
      const result = editingId
        ? await db.from("platform_releases").update(payload).eq("id", editingId)
        : await db.from("platform_releases").insert(payload);
      if (result.error) throw result.error;
      resetForm();
      showStatus("تم حفظ سجل الإصدار بنجاح.", "success");
      await loadReleases();
    } catch (error) {
      showStatus("تعذر حفظ الإصدار: " + (error.message || "خطأ غير معروف"), "error");
    } finally {
      $("savePlatformRelease").disabled = false;
    }
  });

  $("refreshPlatformReleases").addEventListener("click", loadReleases);
  $("cancelPlatformReleaseEdit").addEventListener("click", resetForm);
  loadReleases();
})();