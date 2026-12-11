/* ==========================================================================
   App Logic v1.0 — BÀI 02 MỚI: Tự học chắc quy trình & bài khó cùng NotebookLM
   Big Idea: Practice Testing with Explanatory Feedback (Butler, 2010; Dunlosky et al., 2013)
   Luồng 7 trang: Clip 1 & Công tắc -> 4 Câu hỏi Hiểu rõ NotebookLM (có hình) -> Clip 2 Studio -> Nguồn -> Thực hành -> 4F -> Đồ án
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LESSON_DATA || {};
  const STEPS = DATA.steps || [];
  const STORAGE_KEY_ADULT = DATA.storageKeyAdult || "hung_bai02m_adult_v1";
  const STORAGE_KEY_STUDENT = DATA.storageKeyStudent || "hung_bai02m_student_v1";
  const ACTIVE_TRACK_KEY = "hung_bai02m_active_track";
  const DEFAULT_Q_ADULT =
    DATA.defaultQuestionQ ||
    "Theo các tài liệu trong sổ, cách mình đang hiểu như trên đã đúng chưa, có điều kiện hay ngoại lệ nào mình dễ nhầm không, và bước đầu tiên mình cần làm là gì? Chỉ rõ kèm con số nhỏ dẫn đoạn gốc.";
  const DEFAULT_Q_STUDENT =
    DATA.defaultQuestionStudentQ ||
    "Theo bài học và vở ghi trong sổ, cách mình đang đoán như trên đã đúng bản chất chưa, mình đang nhầm ở mắt xích nào, và giải thích rõ kèm con số nhỏ dẫn đoạn gốc giúp mình.";

  let state = null;

  function isStudentTrack(tr) {
    if (typeof tr === "string") return tr === "student";
    return Boolean(state && state.track === "student");
  }
  function defaultQForTrack(tr) {
    return isStudentTrack(tr) ? DEFAULT_Q_STUDENT : DEFAULT_Q_ADULT;
  }
  function storageKeyForTrack(tr) {
    return isStudentTrack(tr) ? STORAGE_KEY_STUDENT : STORAGE_KEY_ADULT;
  }
  function stickerPath(adultName) {
    if (isStudentTrack()) {
      return "media/stickers-student/" + adultName.replace(/^Sticker-/, "Transparent-");
    }
    return "media/stickers/" + adultName;
  }

  const BACKUP_SCHEMA = "hung-bai02m-backup-v1";
  const LEGACY_SCHEMAS = new Set(["hung-bai02-backup-v3", "hung-bai02-backup-v2", "hung-bai02-backup-v1"]);
  const MAX_BACKUP_BYTES = 3 * 1024 * 1024;
  const MAX_TEXT_LEN = 20000;
  const MAX_FINAL_LEN = 40002;
  const MAX_IMG_DATA_LEN = 750000;

  function maxLenForKey(k) {
    if (k === "productImageData") return MAX_IMG_DATA_LEN;
    if (k === "finalExplanation" || k === "productContent") return MAX_FINAL_LEN;
    return MAX_TEXT_LEN;
  }

  function isDefaultQuestionText(val) {
    const trimmed = (val || "").trim();
    return !trimmed || trimmed === DEFAULT_Q_ADULT.trim() || trimmed === DEFAULT_Q_STUDENT.trim();
  }

  const STRING_KEYS = [
    "sourceTab",
    "scqS",
    "scqC",
    "scqQ",
    "verifiedPoint",
    "finalExplanation",
    "realTuteeNote",
    "f4Facts",
    "f4Feelings",
    "f4Findings",
    "f4Future",
    "productTopicOrLink",
    "productContent",
    "productImageData"
  ];
  const BOOL_KEYS = [
    "toggleModeB",
    "sourceTabUserPicked",
    "copiedTutorPrompt",
    "unlockedPart2",
    "showManualPromptBox",
    "showManualCapstoneBox"
  ];
  const PRODUCT_TOOL_OPTIONS_ADULT = [
    "Hỏi đáp & kiểm con số nhỏ",
    "Quiz trắc nghiệm",
    "Flashcards thẻ ghi nhớ",
    "Mind Map sơ đồ tư duy",
    "Audio Overview bản nghe 2 giọng",
    "Reports báo cáo / cẩm nang",
    "Slide Deck trang chiếu",
    "Note ghi chú riêng"
  ];
  const PRODUCT_TOOL_OPTIONS_STUDENT = [
    "Hỏi đáp & kiểm con số nhỏ",
    "Quiz trắc nghiệm",
    "Flashcards thẻ ghi nhớ",
    "Mind Map sơ đồ tư duy",
    "Audio Overview bản nghe 2 giọng",
    "Reports đề cương tổng hợp",
    "Note ghi chú riêng"
  ];
  const ALL_ALLOWED_TOOLS = new Set([...PRODUCT_TOOL_OPTIONS_ADULT, ...PRODUCT_TOOL_OPTIONS_STUDENT]);
  const VALID_QUIZ_IDS = new Set(["q1", "q2", "q3", "q4"]);
  const VALID_SOURCE_TABS = new Set(["web-search", "own-files", "sample-docs"]);

  function defaultState(trackId) {
    const tr = trackId === "student" || trackId === "adult" ? trackId : "";
    return {
      track: tr,
      stepIndex: 0,
      toggleModeB: true,
      quizSubIndex: 0,
      quizAnswers: {},
      sourceTab: "web-search",
      sourceTabUserPicked: false,
      scqS: "",
      scqC: "",
      scqQ: defaultQForTrack(tr),
      copiedTutorPrompt: false,
      unlockedPart2: false,
      showManualPromptBox: false,
      verifiedPoint: "",
      finalExplanation: "",
      realTuteeNote: "",
      f4Facts: "",
      f4Feelings: "",
      f4Findings: "",
      f4Future: "",
      productTopicOrLink: "",
      productTools: [],
      productContent: "",
      productImageData: "",
      showManualCapstoneBox: false
    };
  }

  function hasAnyUserWork(st) {
    if (!st) return false;
    for (const k of [
      "scqS",
      "scqC",
      "verifiedPoint",
      "finalExplanation",
      "realTuteeNote",
      "f4Facts",
      "f4Feelings",
      "f4Findings",
      "f4Future",
      "productTopicOrLink",
      "productContent",
      "productImageData"
    ]) {
      if (typeof st[k] === "string" && st[k].trim().length > 0) return true;
    }
    if (Array.isArray(st.productTools) && st.productTools.length > 0) return true;
    if (typeof st.scqQ === "string" && st.scqQ.trim() && !isDefaultQuestionText(st.scqQ)) {
      return true;
    }
    return st.quizAnswers && Object.keys(st.quizAnswers).length > 0;
  }

  function sanitizeLocalStorageState(raw, trackId) {
    const clean = defaultState(trackId);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clean;
    const maxStep = Math.max(0, STEPS.length - 1);
    const qArr = clean.track === "student" ? (DATA.activities?.[0]?.questionsStudent || []) : (DATA.activities?.[0]?.questionsAdult || []);
    const maxQuiz = Math.max(0, qArr.length - 1);
    if (Number.isInteger(raw.stepIndex) && raw.stepIndex >= 0 && raw.stepIndex <= maxStep) clean.stepIndex = raw.stepIndex;
    if (Number.isInteger(raw.quizSubIndex) && raw.quizSubIndex >= 0 && raw.quizSubIndex <= maxQuiz) clean.quizSubIndex = raw.quizSubIndex;
    for (const k of STRING_KEYS) {
      if (typeof raw[k] === "string" && raw[k].length <= maxLenForKey(k)) {
        clean[k] = raw[k];
      }
    }
    if (!clean.scqQ.trim() || isDefaultQuestionText(clean.scqQ)) clean.scqQ = defaultQForTrack(clean.track);
    for (const k of BOOL_KEYS) {
      if (typeof raw[k] === "boolean") clean[k] = raw[k];
    }
    if (!clean.sourceTabUserPicked || !VALID_SOURCE_TABS.has(clean.sourceTab)) {
      clean.sourceTab = "web-search";
    }
    if (Array.isArray(raw.productTools)) {
      clean.productTools = raw.productTools.filter((t) => typeof t === "string" && ALL_ALLOWED_TOOLS.has(t));
    }
    if (raw.quizAnswers && typeof raw.quizAnswers === "object" && !Array.isArray(raw.quizAnswers)) {
      const qa = {};
      for (const [qid, ans] of Object.entries(raw.quizAnswers)) {
        if (VALID_QUIZ_IDS.has(qid) && Number.isInteger(ans) && ans >= 0 && ans <= 3) {
          qa[qid] = ans;
        }
      }
      clean.quizAnswers = qa;
    }
    if (clean.verifiedPoint.trim() || clean.finalExplanation.trim()) {
      clean.unlockedPart2 = true;
    }
    return clean;
  }

  function validateStrictBackupPayload(envelope) {
    if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) {
      throw new Error("Cấu trúc tệp không phải đối tượng JSON.");
    }
    if (envelope.schema !== BACKUP_SCHEMA && !LEGACY_SCHEMAS.has(envelope.schema)) {
      throw new Error("Tệp không đúng định dạng sao lưu của Bài 02.");
    }
    const raw = envelope.state;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error("Thiếu dữ liệu state trong tệp sao lưu.");
    }
    if (raw.track != null && !["", "adult", "student"].includes(raw.track)) {
      throw new Error("Nhánh học trong tệp sao lưu không hợp lệ.");
    }
    // Backups from the single-track version did not identify the adult track.
    const next = sanitizeLocalStorageState(raw, raw.track === "student" ? "student" : "adult");
    next.copiedTutorPrompt = false;
    return next;
  }

  let storageHealthy = probeStorageHealth();
  let warnedStorageFailure = false;
  state = loadState();

  function probeStorageHealth() {
    try {
      const probeKey = STORAGE_KEY_ADULT + "__probe";
      localStorage.setItem(probeKey, "1");
      localStorage.removeItem(probeKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadStateForTrack(trackId) {
    try {
      const raw = localStorage.getItem(storageKeyForTrack(trackId));
      if (raw) return sanitizeLocalStorageState(JSON.parse(raw), trackId);
    } catch (e) {
      storageHealthy = false;
    }
    return defaultState(trackId);
  }

  function loadState() {
    try {
      const lastTr = localStorage.getItem(ACTIVE_TRACK_KEY);
      const tr = lastTr === "student" ? "student" : "adult";
      const raw = localStorage.getItem(storageKeyForTrack(tr));
      if (raw) {
        return sanitizeLocalStorageState(JSON.parse(raw), tr);
      }
    } catch (e) {
      storageHealthy = false;
    }
    return defaultState("");
  }

  function updateDockStorageStatus() {
    const dockStatus = document.getElementById("dock-status");
    if (!dockStatus) return;
    if (storageHealthy) {
      dockStatus.style.color = "";
      dockStatus.textContent = `Trang ${state.stepIndex + 1}/${STEPS.length} · Tự lưu trên trình duyệt này`;
    } else {
      dockStatus.style.color = "var(--warn)";
      dockStatus.textContent = "⚠️ Chặn tự lưu — hãy bấm Sao lưu (.json)";
    }
  }

  function saveState() {
    if (state.track !== "adult" && state.track !== "student") return false;
    try {
      localStorage.setItem(ACTIVE_TRACK_KEY, state.track);
      localStorage.setItem(storageKeyForTrack(state.track), JSON.stringify(state));
      storageHealthy = true;
      updateDockStorageStatus();
      return true;
    } catch (e) {
      storageHealthy = false;
      updateDockStorageStatus();
      const banner = document.getElementById("b02-storage-error-banner");
      if (banner) banner.hidden = false;
      if (!warnedStorageFailure) {
        warnedStorageFailure = true;
        showToast("Không thể tự lưu trên trình duyệt này — hãy dùng nút Sao lưu (.json) ở góc trên!");
      }
      return false;
    }
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === false || v == null) continue;
        if (k === "className") {
          el.className = v;
        } else if (k === "value" && (tag === "textarea" || tag === "input")) {
          el.value = String(v);
        } else if (k.startsWith("on") && typeof v === "function") {
          el.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          el.setAttribute(k, "");
        } else {
          el.setAttribute(k, String(v));
        }
      }
    }
    const flat = children.flat(Infinity).filter((c) => c !== false && c != null);
    for (const child of flat) {
      if (child instanceof Node) {
        el.appendChild(child);
      } else {
        el.appendChild(document.createTextNode(String(child)));
      }
    }
    return el;
  }

  let quizGuardMsg = "";

  function clearQuizGuardAndToast() {
    quizGuardMsg = "";
    const t = document.getElementById("toast");
    if (t) t.hidden = true;
    clearTimeout(showToast._tid);
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => {
      t.hidden = true;
    }, 3000);
  }

  async function copyTextWithFallback(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) return true;
    } catch (e) {}
    return false;
  }

  function selectAllInTextarea(ta) {
    if (!ta) return;
    ta.focus();
    ta.select();
    try {
      ta.setSelectionRange(0, ta.value.length);
    } catch (e) {}
  }

  function buildPracticePrompt(sVal, cVal, qVal) {
    const isStu = isStudentTrack();
    const s = (sVal || "").trim() || (isStu ? "(Câu hỏi hoặc bài tập khó bạn đang phân vân trong bài học)" : "(Tình huống hoặc trường hợp khó bạn đang gặp trong bộ tài liệu)");
    const c = (cVal || "").trim() || (isStu ? "(Cách bạn đang tự hiểu / dự đoán câu trả lời trước khi hỏi máy)" : "(Cách bạn đang tự hiểu / dự đoán câu trả lời trước khi hỏi máy)");
    const q = (qVal || "").trim() || defaultQForTrack();
    return (
      (isStu ? "1. Câu hỏi / hiện tượng mình đang phân vân: " : "1. Tình huống mình đang gặp: ") +
      s +
      "\n\n" +
      "2. Cách mình đang hiểu hiện tại: " +
      c +
      "\n\n" +
      "3. Nhờ sổ đối chiếu tài liệu: " +
      q
    );
  }

  function buildCapstoneText() {
    const lines = ["=== TỔNG HỢP SẢN PHẨM & ĐÚC KẾT THỰC HÀNH NOTEBOOKLM (BÀI 02) ==="];
    const topicOrLink = (state.productTopicOrLink || state.scqS || "").trim();
    lines.push("\n1. Chủ đề / Link sổ NotebookLM:");
    lines.push(topicOrLink || "(Chưa nhập chủ đề hoặc link sổ)");

    if (Array.isArray(state.productTools) && state.productTools.length > 0) {
      lines.push("\n2. Các chức năng NotebookLM đã trải nghiệm:");
      lines.push("• " + state.productTools.join(" · "));
    }

    lines.push("\n3. Sản phẩm đã làm được trên NotebookLM:");
    lines.push((state.productContent || "").trim() || "(Chưa dán nội dung sản phẩm vào ô trên)");

    if ((state.verifiedPoint || "").trim() || (state.finalExplanation || "").trim()) {
      lines.push("\n4. Ghi chú kiểm nguồn & đúc kết ở Trang 5:");
      if (state.verifiedPoint.trim()) lines.push("• Đoạn gốc đã kiểm số nhỏ: " + state.verifiedPoint.trim());
      if (state.finalExplanation.trim()) lines.push("• Quy tắc tự viết lại: " + state.finalExplanation.trim());
    }

    const has4F = [state.f4Facts, state.f4Feelings, state.f4Findings, state.f4Future].some((x) => (x || "").trim());
    if (has4F) {
      lines.push("\n5. Đúc kết bài học từ NotebookLM (4F):");
      if (state.f4Facts.trim()) lines.push("• Việc đã làm: " + state.f4Facts.trim());
      if (state.f4Feelings.trim()) lines.push("• Cảm nhận: " + state.f4Feelings.trim());
      if (state.f4Findings.trim()) lines.push("• Điều học được: " + state.f4Findings.trim());
      if (state.f4Future.trim()) lines.push("• Ứng dụng tiếp theo: " + state.f4Future.trim());
    }
    return lines.join("\n");
  }

  function renderStorageWarningBanner() {
    return h(
      "div",
      {
        id: "b02-storage-error-banner",
        className: "b02-warn-banner",
        hidden: storageHealthy
      },
      "⚠️ ",
      h("strong", null, "Trình duyệt đang tắt lưu tự động: "),
      "Hãy dùng nút ",
      h("strong", null, "Sao lưu (.json)"),
      " trên thanh đầu trang để không mất bài làm khi tải lại."
    );
  }

  function syncRouteFromHash() {
    const hash = (location.hash || "").replace(/^#\/?/, "");
    if (!hash || hash === "chon-hanh-trinh") {
      if (state.track) state = defaultState("");
      return;
    }
    let routeStep = hash;
    let routeTrack = "";
    if (hash.startsWith("hoc-sinh/")) {
      routeTrack = "student";
      routeStep = hash.slice("hoc-sinh/".length);
    } else if (hash.startsWith("nguoi-lon/")) {
      routeTrack = "adult";
      routeStep = hash.slice("nguoi-lon/".length);
    }
    const idx = STEPS.findIndex((s) => s.id === routeStep);
    if (idx >= 0) {
      const targetTr = routeTrack || state.track || "adult";
      if (state.track !== targetTr) {
        state = loadStateForTrack(targetTr);
      }
      state.track = targetTr;
      state.stepIndex = idx;
    }
  }

  function goWelcome() {
    state = defaultState("");
    location.hash = "#/chon-hanh-trinh";
    render();
  }

  function enterTrack(trackId) {
    state = loadStateForTrack(trackId);
    state.track = trackId;
    const bounded = Math.max(0, Math.min(STEPS.length - 1, state.stepIndex || 0));
    state.stepIndex = bounded;
    saveState();
    const prefix = trackId === "student" ? "hoc-sinh/" : "nguoi-lon/";
    location.hash = "#/" + prefix + STEPS[bounded].id;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goStep(idx, trackOverride) {
    const tr = trackOverride || state.track || "adult";
    if (state.track !== tr) {
      state = loadStateForTrack(tr);
    }
    const bounded = Math.max(0, Math.min(STEPS.length - 1, idx));
    state.track = tr;
    state.stepIndex = bounded;
    saveState();
    const prefix = tr === "student" ? "hoc-sinh/" : "nguoi-lon/";
    location.hash = "#/" + prefix + STEPS[bounded].id;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateChrome() {
    const progressWrap = document.getElementById("header-progress-wrap");
    const dock = document.getElementById("step-dock");
    const badge = document.getElementById("track-badge");
    const segWrap = document.getElementById("step-segments");
    const exportBtn = document.getElementById("export-btn");
    const resetBtn = document.getElementById("reset-btn");
    if (exportBtn) exportBtn.hidden = !state.track;
    if (resetBtn) resetBtn.hidden = !state.track;

    if (!state.track) {
      if (progressWrap) progressWrap.hidden = true;
      if (dock) dock.hidden = true;
      if (badge) badge.hidden = true;
      return;
    }

    if (progressWrap) progressWrap.hidden = false;
    if (dock) dock.hidden = false;
    if (badge) {
      badge.hidden = false;
      badge.textContent = isStudentTrack() ? "Học sinh" : "Người lớn";
    }

    if (segWrap) {
      segWrap.replaceChildren(
        ...STEPS.map((st, i) =>
          h("button", {
            type: "button",
            className:
              "step-seg-btn" +
              (i === state.stepIndex ? " current" : i < state.stepIndex ? " done" : ""),
            title: `Trang ${i + 1}: ${st.shortTitle}`,
            "aria-label": `Chuyển tới Trang ${i + 1}: ${st.shortTitle}`,
            "aria-current": i === state.stepIndex ? "step" : false,
            onClick: () => goStep(i)
          })
        )
      );
    }

    const capLeft = document.getElementById("step-caption-left");
    const capRight = document.getElementById("step-caption-right");
    if (capLeft) capLeft.textContent = `Trang ${state.stepIndex + 1} / ${STEPS.length}`;
    if (capRight) capRight.textContent = STEPS[state.stepIndex]?.shortTitle || "";

    const prevBtn = document.getElementById("dock-prev-btn");
    const nextBtn = document.getElementById("dock-next-btn");
    const qs = isStudentTrack()
      ? (DATA.activities?.[0]?.questionsStudent || DATA.activities?.[0]?.questionsAdult || [])
      : (DATA.activities?.[0]?.questionsAdult || []);
    /* Trang 2 / 7 (stepIndex === 1) là Trạm 4 Câu hỏi Bản lề hiểu rõ NotebookLM (nằm giữa Clip 1 và Clip 2!) */
    const isQuizStep = state.stepIndex === 1 && qs.length > 0;
    const qIdx = isQuizStep ? Math.max(0, Math.min(qs.length - 1, state.quizSubIndex || 0)) : 0;

    if (prevBtn) {
      if (isQuizStep && qIdx > 0) {
        prevBtn.textContent = `← Câu ${qIdx}`;
        prevBtn.onclick = () => {
          state.quizSubIndex = qIdx - 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else {
        prevBtn.textContent = state.stepIndex === 0 ? "← Màn chào" : "← Quay lại";
        prevBtn.onclick = () => {
          if (state.stepIndex === 0) goWelcome();
          else goStep(state.stepIndex - 1);
        };
      }
    }

    updateDockStorageStatus();

    if (nextBtn) {
      const curQ = isQuizStep ? qs[qIdx] : null;
      const curAnsVal = curQ ? state.quizAnswers[curQ.id] : undefined;
      const curPassed = curQ ? curAnsVal === curQ.answer : true;
      const allQuizPassed = isQuizStep ? qs.every((item) => state.quizAnswers[item.id] === item.answer) : true;
      const isPracticeStep = state.stepIndex === 4;
      const practiceReady = isPracticeStep
        ? state.scqS.trim().length > 0 &&
          state.scqC.trim().length > 0 &&
          state.scqQ.trim().length > 0 &&
          state.unlockedPart2 &&
          state.verifiedPoint.trim().length > 0 &&
          state.finalExplanation.trim().length > 0
        : true;
      const canAdvance = isQuizStep
        ? qIdx < qs.length - 1
          ? curPassed
          : curPassed && allQuizPassed
        : isPracticeStep
          ? practiceReady
          : true;
      nextBtn.style.opacity = !canAdvance ? "0.52" : "1";
      nextBtn.setAttribute("aria-disabled", !canAdvance ? "true" : "false");

      if (isQuizStep && !canAdvance) {
        nextBtn.textContent = qIdx < qs.length - 1 ? `Câu ${qIdx + 2}/${qs.length} →` : "Sang Clip 2 →";
        nextBtn.onclick = () => {
          if (!curPassed) {
            quizGuardMsg =
              typeof curAnsVal === "number"
                ? "👆 Phương án vừa chọn chưa đúng — hãy chọn lại phương án đúng ở ngay bên dưới để mở khóa câu tiếp theo."
                : "👆 Hãy chọn một phương án (A, B, C hoặc D) ở ngay bên dưới trước khi sang bước tiếp theo.";
          } else {
            const firstUnfinished = qs.findIndex((item) => state.quizAnswers[item.id] !== item.answer);
            if (firstUnfinished >= 0) state.quizSubIndex = firstUnfinished;
            quizGuardMsg = "👆 Hãy hoàn thành đủ 4 câu tìm hiểu NotebookLM trước khi mở Clip 2.";
          }
          saveState();
          render();
          document.querySelector(".b02-quiz-guard-banner")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        };
      } else if (isPracticeStep && !canAdvance) {
        nextBtn.textContent = "Tiếp tục →";
        nextBtn.onclick = () => {
          const tas = document.querySelectorAll("textarea.b02-textarea");
          const inp = document.querySelector("input.b02-input");
          if (!state.scqS.trim()) {
            showToast("👆 Hãy điền Tình huống / trường hợp đang vướng trước khi đi tiếp.");
            inp?.focus();
            inp?.scrollIntoView({ block: "center", behavior: "smooth" });
          } else if (!state.scqC.trim()) {
            showToast("👆 Hãy ghi ngắn gọn Cách bạn đang hiểu trước khi hỏi máy.");
            tas[0]?.focus();
            tas[0]?.scrollIntoView({ block: "center", behavior: "smooth" });
          } else if (!state.unlockedPart2) {
            showToast("👆 Hãy bấm Sao chép câu lệnh để hỏi trong NotebookLM và mở Phần 2 kiểm nguồn.");
            document.querySelector(".btn-tactile")?.scrollIntoView({ block: "center", behavior: "smooth" });
          } else if (!state.verifiedPoint.trim()) {
            showToast("👆 Hãy ghi 1 câu nguyên văn bạn vừa bấm con số nhỏ kiểm chứng ở Ô Kiểm Nguồn.");
            tas[2]?.focus();
            tas[2]?.scrollIntoView({ block: "center", behavior: "smooth" });
          } else {
            showToast("👆 Hãy tự viết lại quy tắc bằng lời của bạn ở Ô Đúc Kết trước khi sang Trang 6.");
            tas[3]?.focus();
            tas[3]?.scrollIntoView({ block: "center", behavior: "smooth" });
          }
        };
      } else if (isQuizStep && qIdx < qs.length - 1) {
        nextBtn.textContent = `Câu ${qIdx + 2}/${qs.length} →`;
        nextBtn.onclick = () => {
          clearQuizGuardAndToast();
          state.quizSubIndex = qIdx + 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else if (state.stepIndex >= STEPS.length - 1) {
        nextBtn.textContent = "Hoàn thành Bài 02 ✓";
        nextBtn.onclick = () =>
          showToast("Chúc mừng bạn hoàn thành Bài 02! Hãy chép Tờ Đúc Kết Đã Kiểm Nguồn mang sang Bài 03 nhé.");
      } else {
        nextBtn.textContent = isQuizStep ? "Sang Clip 2 →" : "Tiếp tục →";
        nextBtn.onclick = () => {
          clearQuizGuardAndToast();
          goStep(state.stepIndex + 1);
        };
      }
    }
  }

  /* -------------------- MÀN CHÀO TỐI GIẢN (LUẬT W-01 <= 55 ÂM TIẾT) -------------------- */
  function renderWelcome() {
    const w = DATA.welcome || {};
    const tracks = w.tracks || [];
    const adultCard = tracks[0] || {
      badge: "NGƯỜI LỚN",
      title: "Hỏi chỗ vướng, kiểm tận nguồn",
      meta: "🎬 2 video · 7 bước"
    };
    const studentCard = tracks[1] || {
      badge: "HỌC SINH",
      title: "Lớp 7–11",
      meta: "Sắp mở"
    };

    return h(
      "section",
      { className: "b02-hero-welcome" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-welcome-header" },
        h("span", { className: "b02-eyebrow" }, w.badge || DATA.lessonBadge || "BÀI 02"),
        h("h1", { className: "b02-welcome-title" }, w.title || DATA.title)
      ),
      h(
        "div",
        { className: "b02-track-grid" },
        h(
          "article",
          {
            className: "b02-track-card active-track clickable-track",
            role: "button",
            tabindex: "0",
            "aria-label": adultCard.badge + " — " + adultCard.title,
            onClick: () => enterTrack("adult"),
            onKeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                enterTrack("adult");
              }
            }
          },
          h(
            "div",
            { className: "b02-track-top" },
            h(
              "div",
              null,
              h("span", { className: "b02-eyebrow" }, adultCard.badge),
              h("h2", { style: "font-size:21px;font-weight:800;line-height:1.34;margin:8px 0 0;" }, adultCard.title)
            ),
            h("img", {
              className: "b02-sticker-avatar",
              src: "media/stickers/Sticker-07-Vay-Chao-Than-Thien.png",
              alt: "Nhân vật đồng hành nhánh Người lớn"
            })
          ),
          h(
            "div",
            { className: "b02-track-footer" },
            h("span", null, adultCard.meta),
            h("span", { className: "b02-arrow-circle", "aria-hidden": "true" }, "→")
          )
        ),
        h(
          "article",
          {
            className: "b02-track-card active-track clickable-track",
            role: "button",
            tabindex: "0",
            "aria-label": studentCard.badge + " — " + studentCard.title,
            onClick: () => enterTrack("student"),
            onKeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                enterTrack("student");
              }
            }
          },
          h(
            "div",
            { className: "b02-track-top" },
            h(
              "div",
              null,
              h("span", { className: "b02-eyebrow" }, studentCard.badge),
              h("h2", { style: "font-size:21px;font-weight:800;line-height:1.34;margin:8px 0 0;" }, studentCard.title)
            ),
            h("img", {
              className: "b02-sticker-avatar",
              src: "media/stickers-student/Transparent-07-Vay-Chao-Than-Thien.png",
              alt: "Nhân vật đồng hành nhánh Học sinh"
            })
          ),
          h(
            "div",
            { className: "b02-track-footer" },
            h("span", null, studentCard.meta),
            h("span", { className: "b02-arrow-circle", "aria-hidden": "true" }, "→")
          )
        )
      )
    );
  }

  /* -------------------- TRANG 1 / 7: CLIP 1 + CÔNG TẮC TÍN HIỆU -------------------- */
  function renderSignalToggleCard() {
    const tg = (isStudentTrack() && DATA.signalToggleStudent) ? DATA.signalToggleStudent : DATA.signalToggle;
    const isB = !!state.toggleModeB;

    return h(
      "div",
      { id: "b02-toggle-card", className: "b02-toggle-card" },
      h("h2", { style: "font-size:17px;font-weight:800;" }, "⚡ " + tg.title),
      h(
        "div",
        { className: "b02-mode-switch", role: "group", "aria-label": "Chuyển cách học quy định của Mai" },
        h(
          "button",
          {
            type: "button",
            id: "b02-mode-btn-a",
            className: "b02-mode-btn" + (!isB ? " active-mode-a" : ""),
            "aria-pressed": String(!isB),
            onClick: () => {
              state.toggleModeB = false;
              saveState();
              const cur = document.getElementById("b02-toggle-card");
              if (cur) {
                cur.replaceWith(renderSignalToggleCard());
                document.getElementById("b02-mode-btn-a")?.focus();
              }
            }
          },
          tg.modeALabel
        ),
        h(
          "button",
          {
            type: "button",
            id: "b02-mode-btn-b",
            className: "b02-mode-btn" + (isB ? " active-mode-b" : ""),
            "aria-pressed": String(isB),
            onClick: () => {
              state.toggleModeB = true;
              saveState();
              const cur = document.getElementById("b02-toggle-card");
              if (cur) {
                cur.replaceWith(renderSignalToggleCard());
                document.getElementById("b02-mode-btn-b")?.focus();
              }
            }
          },
          tg.modeBLabel
        )
      ),
      h(
        "div",
        { className: "b02-metrics-grid" },
        ...tg.metrics.map((m) =>
          h(
            "div",
            { className: "b02-metric-box " + (isB ? "is-good" : "is-weak") },
            h("div", { className: "b02-metric-label" }, m.label),
            h("div", { className: "b02-metric-value" }, isB ? m.modeBValue : m.modeAValue),
            h("div", { className: "b02-metric-note" }, isB ? m.modeBNote : m.modeANote)
          )
        )
      ),
      h("p", { style: "font-size:12.5px;color:var(--ink-muted);margin-top:10px;" }, tg.caption)
    );
  }

  function renderStep1() {
    const isStu = isStudentTrack();
    const vidCfg = (isStu ? DATA.videoStudent : DATA.videoAdult) || {};
    const chapters = vidCfg.chapters || [];
    const step1Headline = vidCfg.headline || "Đọc lướt quy định thấy xuôi tai — gặp hộp tai nghe bóc tem Mai kiểm lại trên NotebookLM ra sao?";

    const videoEl = h(
      "video",
      {
        id: "b02-main-video",
        className: "b02-video-player",
        controls: true,
        playsinline: true,
        preload: "metadata",
        poster: vidCfg.poster || "media/poster-clip1-adult.jpg"
      },
      h("source", {
        src: vidCfg.src || "media/Bai-02M-Adult-Clip1-720p.mp4",
        type: "video/mp4"
      }),
      h("track", {
        kind: "subtitles",
        default: true,
        src: vidCfg.vtt || "media/Bai-02M-Adult-Clip1.vtt",
        srclang: "vi",
        label: "Tiếng Việt"
      }),
      "Trình duyệt của bạn không hỗ trợ thẻ video HTML5."
    );

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h("span", { className: "b02-eyebrow" }, "Trang 1 / 7 · Clip 1: Tình huống thực chiến (" + (vidCfg.durationLabel || "2:10") + ")"),
        h(
          "h1",
          { style: "font-size:21px;font-weight:800;margin:4px 0 8px;" },
          step1Headline
        ),
        h(
          "div",
          { className: "b02-video-stage" },
          h(
            "div",
            { className: "b02-video-frame" },
            videoEl,
            h(
              "button",
              {
                type: "button",
                id: "b02-theater-close-btn",
                className: "b02-theater-close-btn",
                onClick: () => {
                  document.body.classList.remove("b02-theater-active");
                  if (document.fullscreenElement && document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                  }
                }
              },
              "✕ Thu gọn màn hình"
            )
          ),
          h(
            "div",
            { className: "b02-mobile-zoom-bar" },
            h("span", null, "📱 Xem trên điện thoại: Xoay ngang máy hoặc mở toàn màn hình để đọc rõ từng dòng chữ trên NotebookLM."),
            h(
              "button",
              {
                type: "button",
                id: "b02-fullscreen-btn",
                className: "b02-fullscreen-btn",
                onClick: () => {
                  const v = document.getElementById("b02-main-video");
                  document.body.classList.add("b02-theater-active");
                  if (v && v.requestFullscreen) {
                    v.requestFullscreen().catch(() => {});
                  } else if (v && v.webkitEnterFullscreen) {
                    try { v.webkitEnterFullscreen(); } catch (e) {}
                  }
                }
              },
              "⛶ Phóng toàn màn hình ngang"
            )
          ),
          chapters.length
            ? h(
                "div",
                { className: "b02-scene-Rail", role: "group", "aria-label": "Tua nhanh các nhịp trong Clip 1" },
                ...chapters.map((ch) =>
                  h(
                    "button",
                    {
                      type: "button",
                      className: "b02-scene-dot",
                      onClick: () => {
                        const v = document.getElementById("b02-main-video");
                        if (v) {
                          v.currentTime = ch.sec;
                          v.play().catch(() => {});
                        }
                      }
                    },
                    ch.label
                  )
                )
              )
            : null
        ),
        renderSignalToggleCard(),
        h(
          "details",
          { className: "b02-science-details" },
          h("summary", null, "🔬 Vì sao “Tự thử câu trả lời trước & đối chiếu nguồn” giúp nhớ chắc hơn đọc lại nhiều lần? (Nguồn khoa học gốc ▾)"),
          h(
            "ul",
            null,
            h(
              "li",
              null,
              h("strong", null, "Butler (2010 — Journal of Experimental Psychology: Learning, Memory, and Cognition): "),
              "Thực nghiệm đối chứng cho thấy việc tự kiểm tra kèm phản hồi giúp người học vận dụng chính xác sang các tình huống biến thể mới vượt trội hơn hẳn so với đọc đi đọc lại văn bản nhiều lần."
            ),
            h(
              "li",
              null,
              h("strong", null, "Butler, Godbole & Marsh (2013) & Dunlosky và cộng sự (2013): "),
              "Phản hồi giải thích rõ nguyên lý (như đối chiếu điều kiện trong đoạn nguồn gốc) giúp chuyển giao sang ca mới tốt hơn chỉ báo đúng/sai. Dunlosky và cộng sự xếp Luyện tự kiểm tra (Practice Testing) vào nhóm hiệu quả cao (High Utility)."
            )
          )
        )
      )
    );
  }

  /* -------------------- TRANG 2 / 7: 4 CÂU HỎI HIỂU RÕ NOTEBOOKLM DÙNG LÀM GÌ (CÓ HÌNH MINH HỌA) -------------------- */
  function renderStepQuiz() {
    const qs = isStudentTrack()
      ? (DATA.activities?.[0]?.questionsStudent || DATA.activities?.[0]?.questionsAdult || [])
      : (DATA.activities?.[0]?.questionsAdult || []);
    const qIdx = Math.max(0, Math.min(qs.length - 1, state.quizSubIndex || 0));
    const q = qs[qIdx];
    const picked = state.quizAnswers[q.id];
    const isAnswered = typeof picked === "number";
    const isCorrect = isAnswered && picked === q.answer;
    const letters = ["A", "B", "C", "D"];

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h(
          "div",
          { className: "b02-quiz-progress" },
          h("span", { className: "b02-eyebrow", style: "margin-bottom:0;" }, `Trang 2 / 7 · Hiểu rõ NotebookLM · Câu ${qIdx + 1} / ${qs.length}`),
          h(
            "div",
            { className: "b02-q-dots", "aria-label": "Tiến độ 4 câu tìm hiểu NotebookLM" },
            ...qs.map((item, idx) => {
              const ans = state.quizAnswers[item.id];
              const ok = ans === item.answer;
              return h(
                "span",
                {
                  "aria-hidden": "true",
                  style:
                    "display:inline-block;width:" +
                    (idx === qIdx ? "22px" : "9px") +
                    ";height:9px;border-radius:999px;background:" +
                    (ok ? "var(--success)" : idx === qIdx ? "var(--accent-solid)" : "var(--border)") +
                    ";cursor:default;pointer-events:none;transition:width 0.18s ease;"
                },
                ""
              );
            })
          )
        ),
        h("h1", { style: "font-size:19px;font-weight:800;line-height:1.42;margin-top:8px;" }, q.prompt),
        q.image
          ? h(
              "figure",
              { className: "b02-quiz-figure" },
              h("img", { src: q.image, alt: q.imageAlt || q.prompt }),
              q.imageCaption ? h("figcaption", { className: "b02-quiz-figcaption" }, "🖼️ " + q.imageCaption) : null
            )
          : null,
        quizGuardMsg
          ? h(
              "div",
              {
                className: "b02-quiz-guard-banner",
                role: "alert",
                style:
                  "background:#FEF3C7;border:1.5px solid #F59E0B;color:#92400E;border-radius:10px;padding:9px 13px;font-size:13.5px;font-weight:700;margin:10px 0 4px;line-height:1.4;"
              },
              quizGuardMsg
            )
          : null,
        h(
          "div",
          { className: "b02-opt-list" },
          ...q.options.flatMap((optText, oIdx) => {
            let cls = "b02-opt-btn";
            const isThisPicked = isAnswered && picked === oIdx;
            if (isThisPicked) {
              cls += oIdx === q.answer ? " picked-right" : " picked-wrong";
            }
            const btnNode = h(
              "button",
              {
                type: "button",
                className: cls,
                onClick: () => {
                  clearQuizGuardAndToast();
                  state.quizAnswers[q.id] = oIdx;
                  saveState();
                  render();
                  requestAnimationFrame(() => {
                    document.querySelector(".b02-feedback-box")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                  });
                }
              },
              h("span", { className: "b02-opt-letter" }, letters[oIdx]),
              h("span", null, optText)
            );
            if (!isThisPicked) return [btnNode];
            return [
              btnNode,
              h(
                "div",
                {
                  className: "b02-feedback-box " + (isCorrect ? "ok" : "retry"),
                  role: "status",
                  style: "margin:2px 0 6px;"
                },
                h("strong", null, isCorrect ? "✓ Chuẩn xác: " : "💡 Chưa trúng ý cốt lõi — hãy thử chọn lại: "),
                q.explanations[picked]
              )
            ];
          })
        )
      )
    );
  }

  /* -------------------- TRANG 3 / 7: CLIP 2 · KHÁM PHÁ TRỌN HỘP STUDIO -------------------- */
  function renderStepStudio() {
    const stVid = (isStudentTrack() ? DATA.studioVideoStudent : DATA.studioVideoAdult) || {};

    const videoEl = h(
      "video",
      {
        id: stVid.id || "b02m-clip2-studio",
        className: "b02-video-player",
        controls: true,
        playsinline: true,
        preload: "metadata",
        poster: stVid.poster || "media/poster-clip2-adult.jpg"
      },
      h("source", { src: stVid.src || "media/Bai-02M-Adult-Clip2-Studio-720p.mp4", type: "video/mp4" }),
      h("track", {
        kind: "subtitles",
        default: true,
        src: stVid.vtt || "media/Bai-02M-Adult-Clip2-Studio.vtt",
        srclang: "vi",
        label: "Tiếng Việt"
      }),
      "Trình duyệt của bạn không hỗ trợ thẻ video HTML5."
    );

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h("span", { className: "b02-eyebrow" }, "Trang 3 / 7 · Clip 2: Hộp Studio (" + (stVid.durationLabel || "2:03") + ")"),
        h("h1", { style: "font-size:21px;font-weight:800;margin:4px 0 6px;" }, stVid.title || "Khám phá trọn hộp Studio của NotebookLM"),
        stVid.bridgeNote
          ? h("div", { className: "b02-bridge-banner" }, "🎯 " + stVid.bridgeNote)
          : null,
        h(
          "div",
          { className: "b02-video-stage" },
          h(
            "div",
            { className: "b02-video-frame" },
            videoEl,
            h(
              "button",
              {
                type: "button",
                className: "b02-theater-close-btn",
                onClick: () => {
                  document.body.classList.remove("b02-theater-active");
                  if (document.fullscreenElement && document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                  }
                }
              },
              "✕ Thu gọn màn hình"
            )
          ),
          h(
            "div",
            { className: "b02-mobile-zoom-bar" },
            h("span", null, "📱 Bấm phóng ngang để xem rõ từng thẻ Flashcards, nhánh Mind Map và câu hỏi Quiz tiếng Việt."),
            h(
              "button",
              {
                type: "button",
                className: "b02-fullscreen-btn",
                onClick: () => {
                  const v = document.getElementById(stVid.id || "b02m-clip2-studio");
                  document.body.classList.add("b02-theater-active");
                  if (v && v.requestFullscreen) {
                    v.requestFullscreen().catch(() => {});
                  } else if (v && v.webkitEnterFullscreen) {
                    try { v.webkitEnterFullscreen(); } catch (e) {}
                  }
                }
              },
              "⛶ Phóng toàn màn hình ngang"
            )
          ),
          (stVid.chapters || []).length
            ? h(
                "div",
                {
                  className: "b02-scene-Rail",
                  role: "group",
                  "aria-label": "Tua nhanh các công cụ trong hộp Studio"
                },
                ...stVid.chapters.map((ch) =>
                  h(
                    "button",
                    {
                      type: "button",
                      className: "b02-scene-dot",
                      onClick: () => {
                        const v = document.getElementById(stVid.id || "b02m-clip2-studio");
                        if (v) {
                          v.currentTime = ch.sec;
                          v.play().catch(() => {});
                        }
                      }
                    },
                    ch.label
                  )
                )
              )
            : null
        )
      )
    );
  }

  /* -------------------- TRANG 4 / 7: CHỌN NGUỒN BẤT KỲ & THỬ CÁC CHỨC NĂNG -------------------- */
  function renderStepSources() {
    const isStu = isStudentTrack();
    const topics = (isStu ? DATA.suggestedTopicsStudent : DATA.suggestedTopicsAdult) || [];
    const docs = (isStu ? DATA.backupDocsStudent : DATA.backupDocs) || [];
    const curTab = VALID_SOURCE_TABS.has(state.sourceTab) ? state.sourceTab : "web-search";

    const tabDefs = [
      { id: "web-search", label: isStu ? "🔍 Tìm môn học / chủ đề bất kỳ" : "🔍 Tìm chủ đề bất kỳ" },
      { id: "own-files", label: isStu ? "📎 Bài học / vở ghi riêng" : "📎 Tệp / link riêng" },
      { id: "sample-docs", label: isStu ? "📄 3 bài ôn Vật lý 10 mẫu" : "📄 3 tài liệu mẫu sẵn" }
    ];

    let tabBody = null;
    if (curTab === "web-search") {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.56;margin:0 0 8px;" },
          "Bạn có thể tìm ",
          h("strong", null, "bất cứ nội dung hay chủ đề nào bạn đang học hoặc tò mò"),
          isStu
            ? " (Vật lý, Hóa, Sinh, Sử, Địa, Tiếng Anh, lập trình, kỹ năng mới...) để đưa vào làm nguồn cho NotebookLM và tự tay bấm thử hết các chức năng: hỏi đáp kèm số nhỏ, "
            : " (công việc, kỹ năng mới, sách hay, sức khỏe, du lịch...) để đưa vào làm nguồn cho NotebookLM và tự tay bấm thử hết các chức năng: hỏi đáp kèm số nhỏ, ",
          h("strong", null, "Quiz"),
          ", ",
          h("strong", null, "Flashcards"),
          ", ",
          h("strong", null, "Mind Map"),
          ", ",
          h("strong", null, "Audio Overview"),
          isStu ? " và " : ", ",
          h("strong", null, "Reports"),
          isStu ? "." : " và ",
          isStu ? null : h("strong", null, "Slide Deck"),
          isStu ? null : "."
        ),
        h(
          "p",
          { style: "font-size:14px;color:var(--ink-secondary);line-height:1.5;margin:0 0 8px;" },
          "👉 Cách làm nhanh: Mở NotebookLM → bấm ",
          h("strong", null, "+ New notebook"),
          " → gõ chủ đề bất kỳ vào ô ",
          h("strong", null, "Search the web for new sources"),
          " → tích chọn 2–3 trang ưng ý để nạp vào sổ rồi bấm thử các chức năng."
        ),
        h("span", { style: "font-size:12.5px;font-weight:700;color:var(--ink-muted);" }, "Gợi ý hướng chủ đề để bạn bấm chọn hoặc tự nghĩ chủ đề riêng:"),
        h(
          "div",
          { className: "b02-chip-row" },
          ...topics.map((tp) =>
            h(
              "button",
              {
                type: "button",
                className: "b02-topic-chip",
                onClick: async () => {
                  state.scqS = tp;
                  if (!state.productTopicOrLink) state.productTopicOrLink = tp;
                  saveState();
                  await copyTextWithFallback(tp);
                  showToast("Đã chép gợi ý chủ đề: “" + tp + "”");
                }
              },
              "+ " + tp
            )
          )
        ),
        h(
          "a",
          {
            href: "https://notebooklm.google.com/",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn-tactile",
            style: "margin-top:6px;text-decoration:none;justify-content:center;"
          },
          "🚀 Mở notebooklm.google.com để tìm nguồn & thử ngay ↗"
        )
      );
    } else if (curTab === "own-files") {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.52;margin:0 0 6px;" },
          "Nếu bạn đã có sẵn tài liệu, link web hoặc video YouTube yêu thích, hãy bấm ",
          h("strong", null, "+ New notebook"),
          " rồi nạp vào để thử các chức năng chuyển đổi tài liệu:"
        ),
        h(
          "ul",
          { style: "margin:0 0 8px 18px;padding:0;font-size:14px;color:var(--ink);line-height:1.52;display:grid;gap:4px;" },
          h("li", null, h("strong", null, "Có tệp PDF / Word / Drive: "), "chọn ", h("strong", null, "Upload files"), " hoặc ", h("strong", null, "Drive"), " để đưa tệp vào sổ."),
          h("li", null, h("strong", null, "Có link bài viết hoặc YouTube: "), "chọn ", h("strong", null, "Websites"), " rồi dán đường dẫn (video YouTube cần có phụ đề)."),
          h("li", null, h("strong", null, "Có đoạn chữ có sẵn: "), "chọn ", h("strong", null, "Copied text"), " rồi dán trực tiếp và bấm ", h("strong", null, "Insert"), ".")
        ),
        h(
          "a",
          {
            href: "https://notebooklm.google.com/",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn-tactile",
            style: "margin-top:4px;text-decoration:none;justify-content:center;"
          },
          "🚀 Mở notebooklm.google.com để nạp nguồn & thử ngay ↗"
        )
      );
    } else {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.52;margin:0;" },
          "Nếu muốn có sẵn tệp để bấm thử ngay lập tức, bạn tải bộ ",
          h("strong", null, "3 tài liệu mẫu"),
          " dưới đây rồi thả vào sổ NotebookLM để trải nghiệm:"
        ),
        ...docs.map((d) =>
          h(
            "a",
            {
              href: d.file,
              download: "",
              className: "btn-secondary",
              style: "font-size:13.5px;padding:9px 12px;text-decoration:none;justify-content:center;",
              onClick: () => {
                if (!state.scqS) {
                  state.scqS = isStu
                    ? "Ngồi trên xe buýt đang chạy thẳng đều mà tung đồng xu thẳng đứng lên cao thì đồng xu sẽ rơi xuống đâu?"
                    : "Khách mua tai nghe 10 ngày trước, đã mở hộp, báo lỗi sạc không vào và giục đổi hộp mới ngay tại quầy vì đang vội.";
                  saveState();
                }
              }
            },
            "⬇ " + d.title
          )
        ),
        h(
          "a",
          {
            href: "https://notebooklm.google.com/",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn-tactile",
            style: "margin-top:4px;text-decoration:none;justify-content:center;"
          },
          "🚀 Mở notebooklm.google.com ↗"
        )
      );
    }

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h("span", { className: "b02-eyebrow" }, "Trang 4 / 7 · Tự Chọn Nguồn & Khám Phá NotebookLM"),
        h("h1", { style: "font-size:21px;font-weight:800;margin:4px 0 6px;" }, "Tìm bất cứ nội dung gì làm nguồn cho NotebookLM & thử các chức năng"),
        h(
          "p",
          { style: "font-size:13.5px;color:var(--ink-secondary);margin-bottom:8px;" },
          "🔑 Lần đầu mở notebooklm.google.com: giao diện hiện tên mới là Gemini Notebook → đăng nhập bằng Gmail → bấm + New notebook → bấm bánh răng ⚙️ góc trên phải chọn Tiếng Việt để các công cụ trong Studio đều ra tiếng Việt."
        ),
        h(
          "div",
          { className: "b02-source-tabs", role: "tablist", "aria-label": "Ba cách chuẩn bị nguồn" },
          ...tabDefs.map((tb) =>
            h(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": String(curTab === tb.id),
                className: "b02-source-tab" + (curTab === tb.id ? " active" : ""),
                onClick: () => {
                  state.sourceTab = tb.id;
                  state.sourceTabUserPicked = true;
                  saveState();
                  render();
                }
              },
              tb.label
            )
          )
        ),
        tabBody,
        h(
          "details",
          { className: "b02-science-details" },
          h("summary", null, "🌳 Xem mẫu cây Sơ đồ tư duy (Mind Map) tiếng Việt xuất từ NotebookLM ▾"),
          h(
            "ul",
            null,
            h("li", null, h("strong", null, "Nguồn YouTube: "), "NotebookLM đọc phần phụ đề (transcript) của video, vì vậy hãy chọn video có bật phụ đề."),
            h(
              "li",
              null,
              h("strong", null, "Ví dụ cây Mind Map 3 nhánh do NotebookLM tự tổng hợp từ tài liệu:"),
              h("img", {
                className: "b02-mindmap-preview-img",
                src: isStu ? "assets/mindmap-vat-ly-that.png" : "assets/mindmap-doi-tra-that.png",
                alt: "Sơ đồ tư duy tiếng Việt thật xuất từ NotebookLM"
              })
            )
          )
        )
      )
    );
  }

  /* -------------------- TRANG 5 / 7: XƯỞNG THỰC HÀNH (GÕ CÁCH HIỂU TRƯỚC -> KIỂM SỐ NHỎ -> TỰ VIẾT LẠI) -------------------- */
  function renderStepLab() {
    const isStu = isStudentTrack();
    const topics = (isStu ? DATA.suggestedTopicsStudent : DATA.suggestedTopicsAdult) || [];

    const promptPreviewEl = h(
      "div",
      { className: "b02-prompt-preview" },
      buildPracticePrompt(state.scqS, state.scqC, state.scqQ)
    );

    const copyGuideLine = h(
      "p",
      {
        id: "b02-copy-guide",
        style:
          "font-size:13.5px;font-weight:700;margin-top:8px;line-height:1.45;color:" +
          (state.copiedTutorPrompt ? "var(--success)" : "var(--ink-secondary)") +
          ";"
      },
      state.copiedTutorPrompt
        ? "Đã chép ✓ → Mở lại tab sổ NotebookLM vừa nạp nguồn → Dán vào ô hỏi ở khung giữa → Bấm Gửi."
        : "Bấm nút trên → Mở lại tab sổ NotebookLM vừa nạp nguồn → Dán vào ô hỏi ở khung giữa → Bấm Gửi."
    );

    const manualPromptWrap = h("div", {
      id: "b02-manual-prompt-wrap",
      style: state.showManualPromptBox ? "margin-top:10px;" : "display:none;margin-top:10px;"
    });

    function refreshManualPromptBox(autoSelect) {
      const ta = h("textarea", {
        className: "b02-textarea",
        rows: 5,
        readonly: true,
        value: buildPracticePrompt(state.scqS, state.scqC, state.scqQ),
        onClick: (e) => selectAllInTextarea(e.target)
      });
      manualPromptWrap.replaceChildren(
        h("p", { className: "b02-hint", style: "color:var(--ink);font-weight:600;" }, "Nhấn giữ chọn Sao chép (hoặc Ctrl+C / Cmd+C) câu hỏi dưới đây:"),
        ta
      );
      if (autoSelect) setTimeout(() => selectAllInTextarea(ta), 30);
    }

    function syncPreviewAndDirty() {
      promptPreviewEl.textContent = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
      if (state.copiedTutorPrompt) {
        state.copiedTutorPrompt = false;
        copyGuideLine.style.color = "var(--warn)";
        copyGuideLine.textContent = "✏️ Bạn vừa sửa nội dung — hãy bấm Sao chép lại để lấy bản mới nhất.";
      }
      if (state.showManualPromptBox) refreshManualPromptBox(false);
    }

    const inputS = h("input", {
      type: "text",
      className: "b02-input",
      maxlength: MAX_TEXT_LEN,
      placeholder: isStu
        ? "VD: Ngồi trên xe buýt đang chạy thẳng đều mà tung đồng xu thẳng đứng lên cao thì đồng xu rơi xuống đâu?"
        : "VD: Khách mua tai nghe 10 ngày trước, đã mở hộp, báo lỗi sạc không vào và giục đổi hộp mới ngay tại quầy.",
      value: state.scqS,
      onInput: (e) => {
        state.scqS = e.target.value;
        syncPreviewAndDirty();
        saveState();
        updateCopyButtonState();
      }
    });

    const inputC = h("textarea", {
      className: "b02-textarea",
      rows: 2,
      maxlength: MAX_TEXT_LEN,
      placeholder: isStu
        ? "VD: Mình đang đoán lúc đồng xu bay trên không trung thì xe buýt chạy tiếp về trước nên đồng xu sẽ rơi tụt ra phía sau tay."
        : "VD: Mình đang hiểu khách báo lỗi trong 15 ngày đầu và đang vội thì có thể linh động đổi hộp mới ngay tại quầy.",
      value: state.scqC,
      onInput: (e) => {
        state.scqC = e.target.value;
        syncPreviewAndDirty();
        saveState();
        updateCopyButtonState();
      }
    });

    const resetQBtn = h(
      "button",
      {
        type: "button",
        hidden: isDefaultQuestionText(state.scqQ),
        style: "background:none;border:none;color:var(--accent-text);font-size:12.5px;text-decoration:underline;cursor:pointer;",
        onClick: () => {
          const defQ = defaultQForTrack();
          state.scqQ = defQ;
          inputQ.value = defQ;
          resetQBtn.hidden = true;
          syncPreviewAndDirty();
          saveState();
          inputQ.focus();
        }
      },
      "↺ Khôi phục câu hỏi mẫu"
    );

    const inputQ = h("textarea", {
      className: "b02-textarea",
      rows: 3,
      maxlength: MAX_TEXT_LEN,
      value: state.scqQ,
      onInput: (e) => {
        state.scqQ = e.target.value;
        resetQBtn.hidden = isDefaultQuestionText(state.scqQ);
        syncPreviewAndDirty();
        saveState();
      }
    });

    function unlockPart2IfNeeded() {
      const wasLocked = !state.unlockedPart2;
      state.unlockedPart2 = true;
      saveState();
      if (wasLocked) render();
    }

    const copyPromptBtn = h(
      "button",
      {
        type: "button",
        className: "btn-tactile",
        style: "width:100%;justify-content:center;font-size:15px;",
        onClick: async () => {
          if (!state.scqS.trim() || !state.scqC.trim()) {
            showToast("Hãy điền Tình huống đang gặp và Cách bạn đang hiểu trước khi chép câu hỏi nhé!");
            if (!state.scqS.trim()) inputS.focus();
            else inputC.focus();
            return;
          }
          const promptText = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
          const practiceState = state;
          const ok = await copyTextWithFallback(promptText);
          if (state !== practiceState) return;
          state.copiedTutorPrompt = Boolean(ok);
          if (!ok) state.showManualPromptBox = true;
          state.unlockedPart2 = true;
          saveState();
          render();
          showToast(ok ? "Đã chép câu hỏi! Hãy dán vào khung Chat NotebookLM rồi xuống Phần 2 kiểm số nhỏ nhé." : "Hãy sao chép thủ công câu hỏi trong hộp vừa hiện ra.");
        }
      },
      "📋 Sao chép câu hỏi tự thử cách hiểu (dán vào khung giữa NotebookLM)"
    );

    function updateCopyButtonState() {
      const ready = state.scqS.trim().length >= 5 && state.scqC.trim().length >= 5;
      copyPromptBtn.style.opacity = ready ? "1" : "0.74";
    }
    updateCopyButtonState();

    const verifiedArea = h("textarea", {
      className: "b02-textarea",
      rows: 2,
      maxlength: MAX_TEXT_LEN,
      placeholder: isStu
        ? "VD: Bấm con số nhỏ mở Bản ghi bài giảng xe buýt: “Suốt lúc bay lên rồi rơi xuống, đồng xu vẫn giữ nguyên vận tốc ngang cùng chiếc xe.”"
        : "VD: Bấm số nhỏ [2] mở Bước 1 Quy trình trực quầy: “Tuyệt đối không hứa đổi mới hay hoàn tiền ngay tại quầy khi kỹ thuật chưa kiểm máy.”",
      value: state.verifiedPoint,
      onInput: (e) => {
        state.verifiedPoint = e.target.value;
        saveState();
      }
    });

    const finalArea = h("textarea", {
      className: "b02-textarea",
      rows: 4,
      maxlength: MAX_FINAL_LEN,
      placeholder: isStu
        ? "- Quy tắc viết lại bằng lời mình: Khi xe chạy thẳng đều, đồng xu rời tay vẫn giữ nguyên vận tốc ngang bằng vận tốc xe theo quán tính nên rơi gọn lại vào tay.\n- Thử thêm 1 câu Quiz / Flashcards trong hộp Studio: ..."
        : "- Quy tắc viết lại theo lời mình: Hộp đã bóc tem phải hỏi rõ đổi ý hay báo lỗi; báo lỗi trong 15 ngày thì lập phiếu BM-TN-01 hẹn kỹ thuật kiểm tối đa 24h làm việc, không đổi ngay tại quầy.\n- Thử thêm 1 ca biến thể bằng Quiz trong Studio: ...",
      value: state.finalExplanation,
      onInput: (e) => {
        state.finalExplanation = e.target.value;
        saveState();
      }
    });

    const tuteeInput = h("input", {
      type: "text",
      className: "b02-input",
      maxlength: MAX_TEXT_LEN,
      placeholder: "Tùy chọn: Ghi nhận thêm 1 câu hỏi hay bạn vừa tự khảo trong ô Quiz / Flashcards của hộp Studio",
      value: state.realTuteeNote,
      onInput: (e) => {
        state.realTuteeNote = e.target.value;
        saveState();
      }
    });

    const part2Block = state.unlockedPart2
      ? h(
          "div",
          { className: "b02-card" },
          h(
            "div",
            { style: "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;" },
            h(
              "div",
              null,
              h("span", { className: "b02-eyebrow" }, "Phần 2 · Kiểm tận nguồn & Tự nói lại bằng lời mình"),
              h("h2", { style: "font-size:19px;font-weight:800;" }, "Bấm con số nhỏ kiểm đoạn gốc & Tự viết Tờ Đúc Kết")
            ),
            h("img", {
              className: "b02-sticker-inline",
              src: stickerPath("Sticker-06-Cam-Kinh-Lup-Kiem-Cuoi.png"),
              alt: "Tự bấm con số nhỏ kiểm nguồn"
            })
          ),
          h(
            "div",
            { className: "b02-warn-banner" },
            "⚠️ ",
            h("strong", null, "Kiểm tận nguồn: "),
            "Hãy bấm vào con số nhỏ ở cuối câu trả lời để kiểm tra xem tài liệu gốc có nói đúng như vậy không, rồi mở thêm ô Quiz trong hộp Studio tự khảo 1 câu trước khi chốt."
          ),
          h(
            "div",
            { className: "b02-field-group" },
            h("label", { className: "b02-label" }, "Ô Kiểm Nguồn · Câu nguyên văn hoặc điều kiện quan trọng bạn vừa bấm con số nhỏ kiểm chứng:"),
            verifiedArea
          ),
          h(
            "div",
            { className: "b02-field-group" },
            h("label", { className: "b02-label" }, "Ô Tự Nói Lại · Quy tắc đúng viết gọn bằng lời của bạn (xuất thẳng sang Thẻ Đồ Án Trang 7):"),
            finalArea
          ),
          h(
            "div",
            { className: "b02-field-group", style: "margin-bottom:0;" },
            h("label", { className: "b02-label" }, "Ghi chú thêm khi thử hộp Studio (không bắt buộc):"),
            tuteeInput
          )
        )
      : h(
          "div",
          { className: "b02-card", style: "padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;" },
          h("span", { style: "font-size:14px;color:var(--ink-secondary);" }, "🔒 Phần 2 (Kiểm con số nhỏ & Tự viết lại quy tắc) sẽ tự mở ngay khi bạn bấm Sao chép câu hỏi ở trên."),
          h(
            "button",
            {
              type: "button",
              className: "btn-secondary",
              style: "font-size:13px;padding:7px 12px;",
              onClick: () => unlockPart2IfNeeded()
            },
            "Mở Phần 2 ngay ▾"
          )
        );

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;" },
          h(
            "div",
            null,
            h("span", { className: "b02-eyebrow" }, "Trang 5 / 7 · Phần 1: Hỏi chỗ vướng (Gõ cách hiểu trước khi hỏi)"),
            h("h1", { style: "font-size:21px;font-weight:800;" }, "Ghi cách bạn đang hiểu trước để nhờ sổ chỉ đúng chỗ dễ nhầm")
          ),
          h("img", {
            className: "b02-sticker-inline",
            src: stickerPath("Sticker-04-Ghi-Chep-Nghi-Truoc.png"),
            alt: "Ghi cách mình đang hiểu trước khi hỏi AI"
          })
        ),
        h(
          "p",
          { style: "font-size:13.5px;color:var(--ink-secondary);margin-bottom:12px;" },
          "💡 Đừng chỉ gõ “Tóm tắt cho tôi” — hãy nêu 1 ca bạn đang phân vân kèm cách bạn đang tự hiểu, sổ sẽ đối chiếu nguồn và chỉ ngay mắt xích bạn nhớ thiếu."
        ),
        h(
          "div",
          { className: "b02-field-group" },
          h("label", { className: "b02-label" }, "1. Tình huống / câu hỏi khó bạn đang gặp trong bộ tài liệu:"),
          inputS,
          h(
            "div",
            { className: "b02-chip-row" },
            ...topics.map((tp) =>
              h(
                "button",
                {
                  type: "button",
                  className: "b02-topic-chip",
                  onClick: () => {
                    state.scqS = tp;
                    inputS.value = tp;
                    syncPreviewAndDirty();
                    saveState();
                    updateCopyButtonState();
                  }
                },
                tp
              )
            )
          )
        ),
        h(
          "div",
          { className: "b02-field-group" },
          h("label", { className: "b02-label" }, "2. Cách bạn đang tự hiểu / dự đoán câu trả lời hiện tại (cứ viết thật dù chưa chắc đúng):"),
          inputC
        ),
        h(
          "div",
          { className: "b02-field-group", style: "margin-bottom:10px;" },
          h(
            "div",
            { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;" },
            h("label", { className: "b02-label", style: "margin-bottom:4px;" }, "3. Yêu cầu đối chiếu tài liệu kèm số nhỏ dẫn đoạn gốc (điền sẵn, sửa tự do):"),
            resetQBtn
          ),
          inputQ
        ),
        h(
          "div",
          { className: "b02-tutor-cta-box" },
          h("div", { style: "font-size:12.5px;font-weight:700;color:var(--accent-text);margin-bottom:6px;" }, "Câu hỏi hoàn chỉnh sẽ được chép để dán vào khung giữa NotebookLM:"),
          promptPreviewEl,
          copyPromptBtn,
          copyGuideLine,
          manualPromptWrap
        )
      ),
      part2Block
    );
  }

  /* -------------------- TRANG 6 / 7: ĐÚC KẾT TỪ NOTEBOOKLM (4F — KHÔNG NHẮC TÊN MAI) -------------------- */
  function renderStep4F() {
    const isStu = isStudentTrack();
    const fields = [
      {
        key: "f4Facts",
        title: "1. Facts · Những gì bạn vừa làm thử trên NotebookLM",
        placeholder: isStu
          ? "Hôm nay bạn đã tìm hoặc nạp bài học môn gì vào NotebookLM và bấm thử những chức năng nào (Chat kèm số nhỏ, Quiz, Flashcards, Mind Map, Audio Overview, Reports)?"
          : "Hôm nay bạn đã tìm hoặc nạp nội dung gì vào NotebookLM và bấm thử những chức năng nào (Chat kèm số nhỏ, Quiz, Flashcards, Mind Map, Audio Overview, Reports, Slide Deck)?"
      },
      {
        key: "f4Feelings",
        title: "2. Feelings · Cảm nhận của bạn khi trải nghiệm",
        placeholder: "Bạn thấy thế nào khi NotebookLM trả lời bám sát nguồn đã nạp, dẫn về đoạn gốc qua con số nhỏ và chuyển đổi tài liệu thành sơ đồ, câu hỏi hay bản nghe 2 giọng?"
      },
      {
        key: "f4Findings",
        title: "3. Findings · Điều tâm đắc nhất bạn học được từ NotebookLM",
        placeholder: "Chức năng nào hoặc cách dùng nào trên NotebookLM giúp bạn hiểu sâu và nhớ chắc tài liệu nhất?"
      },
      {
        key: "f4Future",
        title: "4. Future · Bạn sẽ dùng NotebookLM vào việc gì tiếp theo?",
        placeholder: "Trong 7 ngày tới, bạn định dùng NotebookLM để học kỹ năng, xử lý tài liệu công việc hay khám phá chủ đề nào của riêng mình?"
      }
    ];

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h("span", { className: "b02-eyebrow" }, "Trang 6 / 7 · Đúc Kết Trải Nghiệm (4F)"),
        h("h1", { style: "font-size:21px;font-weight:800;margin:4px 0 6px;" }, "Đúc kết những gì bạn học được từ NotebookLM"),
        h(
          "p",
          { style: "font-size:13.5px;color:var(--ink-secondary);margin-bottom:14px;" },
          "Ghi nhanh lại những gì chính bạn vừa khám phá và rút ra được sau khi trải nghiệm NotebookLM."
        ),
        ...fields.map((f) =>
          h(
            "div",
            { className: "b02-field-group" },
            h("label", { className: "b02-label" }, f.title),
            h("textarea", {
              className: "b02-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: f.placeholder,
              value: state[f.key] || "",
              onInput: (e) => {
                state[f.key] = e.target.value;
                saveState();
              }
            })
          )
        )
      )
    );
  }

  /* -------------------- TRANG 7 / 7: DÁN & LƯU SẢN PHẨM BẠN ĐÃ LÀM ĐƯỢC TRÊN NOTEBOOKLM -------------------- */
  function compressImageFileToDataUrl(file, onDone) {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      showToast("Hãy chọn tệp hình ảnh (.png, .jpg, .webp) chụp kết quả từ NotebookLM nhé!");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1150;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const hPx = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = hPx;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, hPx);
        ctx.drawImage(img, 0, 0, w, hPx);
        let q = 0.82;
        let dataUrl = canvas.toDataURL("image/jpeg", q);
        while (dataUrl.length > MAX_IMG_DATA_LEN && q > 0.45) {
          q -= 0.12;
          dataUrl = canvas.toDataURL("image/jpeg", q);
        }
        onDone(dataUrl);
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  function renderStepCapstone() {
    const isStu = isStudentTrack();
    const toolOptions = isStu ? PRODUCT_TOOL_OPTIONS_STUDENT : PRODUCT_TOOL_OPTIONS_ADULT;
    const hasProduct =
      Boolean((state.productContent || "").trim()) ||
      Boolean((state.productTopicOrLink || "").trim()) ||
      Boolean((state.productImageData || "").trim());

    const summaryPreviewEl = h("div", { className: "b02-pre-block" }, buildCapstoneText());
    const statusPillEl = h(
      "span",
      { className: "b02-product-status-pill " + (hasProduct ? "saved" : "empty") },
      hasProduct ? "✓ Đã lưu sản phẩm của bạn trên trình duyệt" : "✏️ Hãy dán sản phẩm hoặc ảnh chụp kết quả bên dưới"
    );

    function refreshSummaryLive() {
      const nowHas =
        Boolean((state.productContent || "").trim()) ||
        Boolean((state.productTopicOrLink || "").trim()) ||
        Boolean((state.productImageData || "").trim());
      statusPillEl.className = "b02-product-status-pill " + (nowHas ? "saved" : "empty");
      statusPillEl.textContent = nowHas
        ? "✓ Đã lưu sản phẩm của bạn trên trình duyệt"
        : "✏️ Hãy dán sản phẩm hoặc ảnh chụp kết quả bên dưới";
      summaryPreviewEl.textContent = buildCapstoneText();
      if (state.showManualCapstoneBox) {
        manualTextarea.value = buildCapstoneText();
      }
    }

    const topicOrLinkInput = h("input", {
      type: "text",
      className: "b02-input",
      maxlength: MAX_TEXT_LEN,
      placeholder: "VD: Sổ tìm hiểu Kỹ năng quản lý thời gian — hoặc dán đường link chia sẻ cuốn sổ NotebookLM của bạn...",
      value: state.productTopicOrLink || state.scqS || "",
      onInput: (e) => {
        state.productTopicOrLink = e.target.value;
        saveState();
        refreshSummaryLive();
      }
    });

    const productTextarea = h("textarea", {
      className: "b02-textarea",
      rows: 6,
      maxlength: MAX_FINAL_LEN,
      placeholder:
        "Dán sản phẩm bạn vừa tạo được từ NotebookLM vào đây, ví dụ:\n• Bản báo cáo (Reports), ghi chú (Note) hoặc câu trả lời kèm đoạn gốc bạn tâm đắc nhất\n• Bộ câu hỏi Quiz / thẻ Flashcards / các nhánh Mind Map máy vừa chuyển đổi cho bạn\n• Hoặc cảm nhận ngắn khi nghe bản Audio Overview 2 giọng từ tài liệu của bạn...",
      value: state.productContent || "",
      onInput: (e) => {
        state.productContent = e.target.value;
        saveState();
        refreshSummaryLive();
      }
    });

    const imgFileInput = h("input", {
      type: "file",
      accept: "image/*",
      hidden: true,
      onChange: (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) {
          const productState = state;
          compressImageFileToDataUrl(f, (dataUrl) => {
            if (state !== productState) return;
            state.productImageData = dataUrl;
            saveState();
            render();
            showToast("Đã đính kèm ảnh chụp sản phẩm NotebookLM của bạn!");
          });
        }
        e.target.value = "";
      }
    });

    const manualTextarea = h("textarea", {
      className: "b02-textarea",
      rows: 6,
      readonly: true,
      value: buildCapstoneText(),
      onClick: (e) => selectAllInTextarea(e.target)
    });

    const manualBox = h(
      "div",
      { style: state.showManualCapstoneBox ? "margin-top:10px;" : "display:none;margin-top:10px;" },
      h("p", { className: "b02-hint", style: "color:var(--ink);font-weight:600;" }, "Nhấn giữ chọn Sao chép (hoặc Ctrl+C / Cmd+C) toàn bộ văn bản dưới đây:"),
      manualTextarea
    );

    const cardRoot = h(
      "div",
      {
        className: "b02-capstone-card",
        onPaste: (e) => {
          const items = e.clipboardData && e.clipboardData.items;
          if (!items) return;
          for (let i = 0; i < items.length; i++) {
            if (items[i].type && items[i].type.startsWith("image/")) {
              const blob = items[i].getAsFile();
              if (blob) {
                e.preventDefault();
                compressImageFileToDataUrl(blob, (dataUrl) => {
                  state.productImageData = dataUrl;
                  saveState();
                  render();
                  showToast("Đã dán ảnh chụp màn hình sản phẩm vào bài!");
                });
                break;
              }
            }
          }
        }
      },
      h(
        "div",
        { style: "display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;" },
        h(
          "div",
          { style: "flex:1;min-width:240px;" },
          h("span", { className: "b02-eyebrow" }, "Trang 7 / 7 · Sản Phẩm Thực Hành Của Bạn"),
          h("h1", { style: "font-size:22px;font-weight:800;margin:4px 0 6px;" }, "Dán sản phẩm bạn đã làm được trên NotebookLM vào đây"),
          h(
            "p",
            { style: "font-size:14px;color:var(--ink-secondary);line-height:1.52;margin:0 0 8px;" },
            isStu
              ? "Sau khi tạo sổ ôn bài và bấm thử các chức năng của NotebookLM, bạn hãy dán thành quả (nội dung, đường link sổ hoặc ảnh chụp màn hình Mind Map / Quiz / Flashcards / Đề cương) vào bên dưới để lưu lại bài làm và nộp hoặc chia sẻ nhé."
              : "Sau khi tạo sổ và bấm thử các chức năng của NotebookLM, bạn hãy dán thành quả (nội dung, đường link sổ hoặc ảnh chụp màn hình Mind Map / Quiz / Slide / Báo cáo) vào bên dưới để lưu lại bài làm và nộp hoặc chia sẻ nhé."
          ),
          statusPillEl
        ),
        h("img", {
          className: "b02-sticker-avatar",
          src: stickerPath("Sticker-08-Hai-Tay-Gio-Like.png"),
          alt: "Hoàn thành sản phẩm NotebookLM"
        })
      ),

      h(
        "div",
        { className: "b02-field-group", style: "margin-top:14px;" },
        h("label", { className: "b02-label" }, "1. Chủ đề bạn đã chọn hoặc link chia sẻ sổ NotebookLM (nếu có):"),
        topicOrLinkInput
      ),

      h(
        "div",
        { className: "b02-field-group" },
        h("label", { className: "b02-label" }, "2. Những chức năng bạn đã bấm thử để tạo sản phẩm:"),
        h(
          "div",
          { className: "b02-tool-pills", role: "group", "aria-label": "Chọn các chức năng đã thử" },
          ...toolOptions.map((toolName) => {
            const isSel = Array.isArray(state.productTools) && state.productTools.includes(toolName);
            return h(
              "button",
              {
                type: "button",
                className: "b02-tool-pill" + (isSel ? " selected" : ""),
                "aria-pressed": String(isSel),
                onClick: () => {
                  const cur = Array.isArray(state.productTools) ? [...state.productTools] : [];
                  const idx = cur.indexOf(toolName);
                  if (idx >= 0) cur.splice(idx, 1);
                  else cur.push(toolName);
                  state.productTools = cur;
                  saveState();
                  render();
                }
              },
              (isSel ? "✓ " : "+ ") + toolName
            );
          })
        )
      ),

      h(
        "div",
        { className: "b02-field-group" },
        h("label", { className: "b02-label" }, "3. Dán nội dung sản phẩm bạn đã làm được trên NotebookLM:"),
        productTextarea
      ),

      h(
        "div",
        { className: "b02-field-group" },
        h("label", { className: "b02-label" }, "4. Đính kèm ảnh chụp màn hình kết quả trên NotebookLM (tùy chọn — có thể bấm Ctrl+V để dán ảnh ngay trên trang này):"),
        imgFileInput,
        h(
          "div",
          { className: "b02-product-dropzone" },
          h(
            "span",
            { style: "font-size:13.5px;color:var(--ink-secondary);line-height:1.45;" },
            state.productImageData
              ? "📸 Đã đính kèm 1 ảnh chụp màn hình sản phẩm NotebookLM của bạn."
              : isStu
                ? "📸 Chụp màn hình cây Mind Map, bộ Quiz, thẻ Flashcards hoặc tờ Đề cương trên NotebookLM rồi dán (Ctrl+V) hoặc bấm nút chọn ảnh."
                : "📸 Chụp màn hình cây Mind Map, bộ Quiz, Slide Deck hoặc bản nghe trên NotebookLM rồi dán (Ctrl+V) hoặc bấm nút chọn ảnh."
          ),
          h(
            "div",
            { style: "display:flex;gap:8px;flex-wrap:wrap;" },
            h(
              "button",
              {
                type: "button",
                className: "btn-secondary",
                style: "font-size:13px;padding:7px 14px;",
                onClick: () => imgFileInput.click()
              },
              state.productImageData ? "Đổi ảnh khác" : "📷 Chọn ảnh chụp sản phẩm"
            ),
            state.productImageData
              ? h(
                  "button",
                  {
                    type: "button",
                    className: "btn-secondary",
                    style: "font-size:13px;padding:7px 12px;color:#B91C1C;",
                    onClick: () => {
                      state.productImageData = "";
                      saveState();
                      render();
                      showToast("Đã gỡ ảnh đính kèm.");
                    }
                  },
                  "✕ Gỡ ảnh"
                )
              : null
          )
        ),
        state.productImageData
          ? h(
              "div",
              { className: "b02-product-img-wrap" },
              h("img", { src: state.productImageData, alt: "Ảnh chụp sản phẩm thực hành NotebookLM của bạn" })
            )
          : null
      ),

      h(
        "details",
        { className: "b02-science-details", style: "margin:10px 0 14px;" },
        h("summary", null, "📄 Xem bản tổng hợp văn bản sẽ được sao chép khi nộp / chia sẻ ▾"),
        summaryPreviewEl
      ),

      h(
        "div",
        { style: "display:flex;flex-wrap:wrap;gap:10px;" },
        h(
          "button",
          {
            type: "button",
            className: "btn-tactile",
            onClick: async () => {
              const latestText = buildCapstoneText();
              manualTextarea.value = latestText;
              const productState = state;
              const ok = await copyTextWithFallback(latestText);
              if (state !== productState) return;
              if (!ok) {
                state.showManualCapstoneBox = true;
                manualBox.style.display = "block";
                setTimeout(() => selectAllInTextarea(manualTextarea), 30);
              }
              showToast(ok ? "Đã sao chép sản phẩm & đúc kết Bài 02 của bạn!" : "Hãy sao chép văn bản trong hộp vừa mở bên dưới.");
            }
          },
          "📋 Sao chép sản phẩm & bài làm Bài 02"
        ),
        h(
          "button",
          {
            type: "button",
            className: "btn-secondary",
            onClick: () => exportJsonBackup()
          },
          "⬇ Tải tệp lưu bài làm (.json)"
        )
      ),
      manualBox
    );

    return h("div", { className: "b02-container" }, renderStorageWarningBanner(), cardRoot);
  }

  function exportJsonBackup() {
    if (!state.track) return;
    const payload = {
      schema: BACKUP_SCHEMA,
      exportedAt: new Date().toISOString(),
      state: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bai-02-notebooklm-moi-bai-lam.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Đã tải tệp sao lưu bài làm (.json)");
  }

  function importJsonBackup(file) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showToast("Tệp vượt quá 1MB — không phải tệp sao lưu hợp lệ của Bài 02.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const validatedNext = validateStrictBackupPayload(parsed);
        const trackName = validatedNext.track === "student" ? "Học sinh" : "Người lớn";
        const targetState = state.track === validatedNext.track ? state : loadStateForTrack(validatedNext.track);
        if (hasAnyUserWork(targetState)) {
          const proceed = confirm(`Bài làm của nhánh ${trackName} sẽ bị thay thế bằng bản sao lưu. Bạn có chắc muốn tiếp tục?`);
          if (!proceed) return;
        }
        const previousState = state;
        state = validatedNext;
        if (!saveState()) {
          state = previousState;
          updateDockStorageStatus();
          showToast("Không thể lưu bản khôi phục trên trình duyệt này.");
          return;
        }
        const prefix = state.track === "student" ? "hoc-sinh/" : "nguoi-lon/";
        location.hash = "#/" + prefix + STEPS[state.stepIndex].id;
        render();
        showToast("Đã khôi phục bài làm từ tệp sao lưu Bài 02!");
      } catch (err) {
        showToast("Tệp .json không đúng chuẩn sao lưu của Bài 02 — bài hiện tại được giữ nguyên.");
      }
    };
    reader.onerror = () => {
      showToast("Không đọc được tệp đã chọn — bài hiện tại được giữ nguyên.");
    };
    reader.readAsText(file, "utf-8");
  }

  function fitTextareaHeight(el) {
    if (!el || el.tagName !== "TEXTAREA") return;
    el.style.overflowY = "hidden";
    el.style.height = "auto";
    el.style.height = Math.max(88, el.scrollHeight + 4) + "px";
  }

  function fitAllTextareas(root) {
    (root || document).querySelectorAll("textarea.b02-textarea").forEach(fitTextareaHeight);
  }

  function render() {
    const main = document.getElementById("stage-main");
    if (!main) return;
    updateChrome();

    if (!state.track) {
      main.replaceChildren(renderWelcome());
      return;
    }

    const views = [
      renderStep1,
      renderStepQuiz,
      renderStepStudio,
      renderStepSources,
      renderStepLab,
      renderStep4F,
      renderStepCapstone
    ];
    const fn = views[state.stepIndex] || renderStep1;
    main.replaceChildren(fn());
    fitAllTextareas(main);
    requestAnimationFrame(() => fitAllTextareas(main));
  }

  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.matches && ev.target.matches("textarea.b02-textarea")) {
      fitTextareaHeight(ev.target);
    }
    if (state.stepIndex === 4) {
      updateChrome();
    }
  });

  window.addEventListener("hashchange", () => {
    syncRouteFromHash();
    render();
  });

  document.addEventListener("DOMContentLoaded", () => {
    const homeBtn = document.getElementById("home-chip-btn");
    if (homeBtn) homeBtn.addEventListener("click", goWelcome);

    const expBtn = document.getElementById("export-btn");
    if (expBtn) expBtn.addEventListener("click", exportJsonBackup);

    const impBtn = document.getElementById("import-btn");
    const impInput = document.getElementById("import-file-input");
    if (impBtn && impInput) {
      impBtn.addEventListener("click", () => impInput.click());
      impInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        importJsonBackup(file);
        impInput.value = "";
      });
    }

    const rstBtn = document.getElementById("reset-btn");
    if (rstBtn) {
      rstBtn.addEventListener("click", () => {
        if (!state.track) return;
        if (confirm("Xóa toàn bộ nội dung nhánh hiện tại đang lưu trên trình duyệt này để làm lại từ đầu?")) {
          try {
            localStorage.removeItem(storageKeyForTrack(state.track));
          } catch (e) {
            showToast("Không thể xóa bài làm đang lưu trên trình duyệt này.");
            return;
          }
          state = defaultState("");
          location.hash = "#/chon-hanh-trinh";
          render();
          showToast("Đã xóa dữ liệu bài làm của nhánh hiện tại.");
        }
      });
    }

    syncRouteFromHash();
    render();
  });
})();
