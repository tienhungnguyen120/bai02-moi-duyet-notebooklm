/* ==========================================================================
   App Logic v2.0 — BÀI 02 MỚI: Tự học chắc quy trình & bài khó cùng NotebookLM
   Kiến trúc: 6 Chặng gom gọn trên thanh bước (12 màn hình đơn nhiệm: 4 Clip chuyển tiếp × ~2 chức năng/clip xen 4 Trạm Câu Hỏi Hiểu Bài 4+2+2+2 + 4 màn Thực hành & Sản phẩm)
   Từ vựng Cách B: "+ New notebook" = tạo một cuốn sổ NotebookLM mới; nơi chứa nguồn = "cuốn sổ NotebookLM"; chủ thể AI trả lời = "NotebookLM".
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LESSON_DATA || {};
  const STEPS = DATA.steps || [];
  const STAGES = DATA.stages || [
    { id: "chang-1", title: "Làm quen & Kiểm nguồn", titleStudent: "Làm quen & Kiểm vở", firstStepIndex: 0 },
    { id: "chang-2", title: "Quiz & Flashcards", titleStudent: "Quiz & Flashcards", firstStepIndex: 2 },
    { id: "chang-3", title: "Mind Map & Bản nghe", titleStudent: "Mind Map & Bản nghe", firstStepIndex: 4 },
    { id: "chang-4", title: "Reports & Slide Deck", titleStudent: "Reports & Tờ bí kíp", firstStepIndex: 6 },
    { id: "chang-5", title: "Tự thực hành", titleStudent: "Tự thực hành", firstStepIndex: 8 },
    { id: "chang-6", title: "Đúc kết & Sản phẩm", titleStudent: "Đúc kết & Sản phẩm", firstStepIndex: 10 }
  ];
  const STORAGE_KEY_ADULT = DATA.storageKeyAdult || "hung_bai02m_adult_v1";
  const STORAGE_KEY_STUDENT = DATA.storageKeyStudent || "hung_bai02m_student_v1";
  const ACTIVE_TRACK_KEY = "hung_bai02m_active_track";
  const DEFAULT_Q_ADULT =
    DATA.defaultQuestionQ ||
    "Theo các tài liệu trong cuốn sổ NotebookLM này, cách mình đang hiểu như trên đã đúng chưa, có điều kiện hay ngoại lệ nào mình dễ nhầm không, và bước đầu tiên mình cần làm là gì? Nhờ NotebookLM chỉ rõ kèm con số nhỏ dẫn đoạn gốc.";
  const DEFAULT_Q_STUDENT =
    DATA.defaultQuestionStudentQ ||
    "Theo bài học và vở ghi trong cuốn sổ NotebookLM này, cách mình đang đoán như trên đã đúng bản chất chưa, mình đang nhầm ở mắt xích nào, và nhờ NotebookLM giải thích rõ kèm con số nhỏ dẫn đoạn gốc giúp mình.";

  /* Legacy v1 default strings so existing learners cleanly upgrade to Cách B default question */
  const LEGACY_DEFAULT_QS = new Set([
    "Theo các tài liệu trong sổ, cách mình đang hiểu như trên đã đúng chưa, có điều kiện hay ngoại lệ nào mình dễ nhầm không, và bước đầu tiên mình cần làm là gì? Chỉ rõ kèm con số nhỏ dẫn đoạn gốc.",
    "Theo bài học và vở ghi trong sổ, cách mình đang đoán như trên đã đúng bản chất chưa, mình đang nhầm ở mắt xích nào, và giải thích rõ kèm con số nhỏ dẫn đoạn gốc giúp mình."
  ]);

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

  const BACKUP_SCHEMA = "hung-bai02m-backup-v2";
  const LEGACY_SCHEMAS = new Set([
    "hung-bai02m-backup-v1",
    "hung-bai02-backup-v3",
    "hung-bai02-backup-v2",
    "hung-bai02-backup-v1"
  ]);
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
    return (
      !trimmed ||
      trimmed === DEFAULT_Q_ADULT.trim() ||
      trimmed === DEFAULT_Q_STUDENT.trim() ||
      LEGACY_DEFAULT_QS.has(trimmed)
    );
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
    "Mind Map sơ đồ tư duy (kèm tải ảnh)",
    "Audio Overview bản nghe 2 giọng",
    "Reports báo cáo / cẩm nang",
    "Slide Deck trang chiếu",
    "Note ghi chú riêng"
  ];
  const PRODUCT_TOOL_OPTIONS_STUDENT = [
    "Hỏi đáp & kiểm con số nhỏ",
    "Quiz trắc nghiệm",
    "Flashcards thẻ ghi nhớ",
    "Mind Map sơ đồ tư duy (kèm tải ảnh)",
    "Audio Overview bản nghe 2 giọng",
    "Reports đề cương tổng hợp",
    "Note tờ bí kíp 1 trang"
  ];
  const ALL_ALLOWED_TOOLS = new Set([
    ...PRODUCT_TOOL_OPTIONS_ADULT,
    ...PRODUCT_TOOL_OPTIONS_STUDENT,
    "Mind Map sơ đồ tư duy",
    "Note ghi chú riêng"
  ]);

  /* Collect all valid question IDs & activity IDs dynamically from LESSON_DATA */
  const VALID_QUIZ_IDS = new Set();
  const VALID_ACTIVITY_IDS = new Set();
  for (const act of DATA.activities || []) {
    if (act && act.kind === "quiz" && act.id) {
      VALID_ACTIVITY_IDS.add(act.id);
      for (const k of ["questions", "questionsAdult", "questionsStudent"]) {
        for (const q of act[k] || []) {
          if (q && q.id) VALID_QUIZ_IDS.add(q.id);
        }
      }
    }
  }
  const LEGACY_QID_MAP = { q1: "st1_q1", q2: "st1_q2", q3: "st1_q3", q4: "st1_q4" };
  const LEGACY_STEP_MAP = { 0: 0, 1: 1, 2: 2, 3: 8, 4: 9, 5: 10, 6: 11 };
  const LEGACY_HASH_MAP = {
    "buoc-1": "clip-1-nen-tang",
    "buoc-2": "tram-1-nen-tang",
    "buoc-3": "clip-2-quiz-flashcards",
    "buoc-4": "chon-nguon-thuc-hanh",
    "buoc-5": "hoi-cho-vuong-kiem-nguon",
    "buoc-6": "duc-ket-4f",
    "buoc-7": "dan-san-pham"
  };
  const VALID_SOURCE_TABS = new Set(["web-search", "own-files", "sample-docs"]);

  function findActivityById(actId) {
    return (DATA.activities || []).find((a) => a && a.id === actId) || null;
  }

  function questionsForActivity(act, tr) {
    if (!act) return [];
    const stu = typeof tr === "string" ? tr === "student" : isStudentTrack();
    return stu ? (act.questionsStudent || act.questionsAdult || act.questions || []) : (act.questionsAdult || act.questions || []);
  }

  function currentStepDef() {
    const idx = Math.max(0, Math.min(STEPS.length - 1, state ? state.stepIndex || 0 : 0));
    return STEPS[idx] || STEPS[0] || { id: "clip-1-nen-tang", stageIndex: 0, kind: "video1", shortTitle: "Clip 1" };
  }

  function stageIndexForStep(stepIdx) {
    const st = STEPS[stepIdx];
    if (st && Number.isInteger(st.stageIndex)) return Math.max(0, Math.min(STAGES.length - 1, st.stageIndex));
    return 0;
  }

  function defaultState(trackId) {
    const tr = trackId === "student" || trackId === "adult" ? trackId : "";
    return {
      schemaVersion: 2,
      track: tr,
      stepIndex: 0,
      toggleModeB: true,
      quizSubIndexByAct: {},
      quizAnswers: {},
      sourceTab: "sample-docs",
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
    const isV2 = raw.schemaVersion === 2;
    const maxStep = Math.max(0, STEPS.length - 1);

    if (Number.isInteger(raw.stepIndex)) {
      if (isV2 && raw.stepIndex >= 0 && raw.stepIndex <= maxStep) {
        clean.stepIndex = raw.stepIndex;
      } else if (!isV2 && Object.prototype.hasOwnProperty.call(LEGACY_STEP_MAP, raw.stepIndex)) {
        clean.stepIndex = Math.min(maxStep, LEGACY_STEP_MAP[raw.stepIndex]);
      }
    }

    if (raw.quizSubIndexByAct && typeof raw.quizSubIndexByAct === "object" && !Array.isArray(raw.quizSubIndexByAct)) {
      const qSub = {};
      for (const [actId, subIdx] of Object.entries(raw.quizSubIndexByAct)) {
        if (VALID_ACTIVITY_IDS.has(actId) && Number.isInteger(subIdx) && subIdx >= 0) {
          const qs = questionsForActivity(findActivityById(actId), clean.track);
          qSub[actId] = Math.min(Math.max(0, qs.length - 1), subIdx);
        }
      }
      clean.quizSubIndexByAct = qSub;
    } else if (Number.isInteger(raw.quizSubIndex) && raw.quizSubIndex >= 0) {
      clean.quizSubIndexByAct["quiz-station-1-core"] = Math.min(3, raw.quizSubIndex);
    }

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
      clean.sourceTab = "sample-docs";
    }
    if (Array.isArray(raw.productTools)) {
      clean.productTools = raw.productTools.filter((t) => typeof t === "string" && ALL_ALLOWED_TOOLS.has(t));
    }
    if (raw.quizAnswers && typeof raw.quizAnswers === "object" && !Array.isArray(raw.quizAnswers)) {
      const qa = {};
      for (const [rawQid, ans] of Object.entries(raw.quizAnswers)) {
        const qid = LEGACY_QID_MAP[rawQid] || rawQid;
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
      dockStatus.textContent = "✓ Tự lưu trên trình duyệt";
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

  /* Chuẩn Cách B: luôn gọi chủ thể AI đối chiếu là "NotebookLM" */
  function buildPracticePrompt(sVal, cVal, qVal) {
    const isStu = isStudentTrack();
    const s =
      (sVal || "").trim() ||
      (isStu
        ? "(Câu hỏi hoặc bài tập khó bạn đang phân vân trong bài học)"
        : "(Tình huống hoặc trường hợp khó bạn đang gặp trong bộ tài liệu)");
    const c =
      (cVal || "").trim() ||
      "(Cách bạn đang tự hiểu / dự đoán câu trả lời trước khi hỏi NotebookLM)";
    const q = (qVal || "").trim() || defaultQForTrack();
    return (
      (isStu ? "1. Câu hỏi / hiện tượng mình đang phân vân: " : "1. Tình huống mình đang gặp: ") +
      s +
      "\n\n" +
      "2. Cách mình đang hiểu hiện tại: " +
      c +
      "\n\n" +
      "3. Nhờ NotebookLM đối chiếu tài liệu: " +
      q
    );
  }

  function buildCapstoneText() {
    const lines = ["=== TỔNG HỢP SẢN PHẨM & ĐÚC KẾT THỰC HÀNH NOTEBOOKLM (BÀI 02) ==="];
    const topicOrLink = (state.productTopicOrLink || state.scqS || "").trim();
    lines.push("\n1. Chủ đề / Đường link cuốn sổ NotebookLM:");
    lines.push(topicOrLink || "(Chưa nhập chủ đề hoặc đường link cuốn sổ NotebookLM)");

    if (Array.isArray(state.productTools) && state.productTools.length > 0) {
      lines.push("\n2. Các chức năng NotebookLM đã trải nghiệm:");
      lines.push("• " + state.productTools.join(" · "));
    }

    lines.push("\n3. Sản phẩm đã làm được trên NotebookLM:");
    lines.push((state.productContent || "").trim() || "(Chưa dán nội dung sản phẩm vào ô trên)");

    if ((state.verifiedPoint || "").trim() || (state.finalExplanation || "").trim()) {
      lines.push("\n4. Ghi chú kiểm nguồn & đúc kết ở Chặng 5:");
      if (state.verifiedPoint.trim()) lines.push("• Đoạn gốc đã bấm con số nhỏ kiểm chứng: " + state.verifiedPoint.trim());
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
    if (LEGACY_HASH_MAP[routeStep]) {
      routeStep = LEGACY_HASH_MAP[routeStep];
    }
    const idx = STEPS.findIndex((s) => s.id === routeStep);
    if (idx >= 0) {
      const targetTr = routeTrack || state.track || "adult";
      if (state.track !== targetTr) {
        state = loadStateForTrack(targetTr);
      }
      state.track = targetTr;
      const maxUnlocked = getMaxUnlockedStepIndex(state);
      const clampedIdx = Math.min(idx, maxUnlocked);
      state.stepIndex = clampedIdx;
      if (clampedIdx !== idx) {
        const prefix = targetTr === "student" ? "hoc-sinh/" : "nguoi-lon/";
        const expectedHash = "#/" + prefix + STEPS[clampedIdx].id;
        if (location.hash !== expectedHash && history.replaceState) {
          history.replaceState(null, "", expectedHash);
        }
      }
    }
  }

  function closeTheaterIfOpen() {
    document.body.classList.remove("b02-theater-active");
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function goWelcome() {
    closeTheaterIfOpen();
    state = defaultState("");
    location.hash = "#/chon-hanh-trinh";
    render();
  }

  function enterTrack(trackId) {
    closeTheaterIfOpen();
    state = loadStateForTrack(trackId);
    state.track = trackId;
    const maxUnlocked = getMaxUnlockedStepIndex(state);
    const bounded = Math.max(0, Math.min(maxUnlocked, state.stepIndex || 0));
    state.stepIndex = bounded;
    saveState();
    const prefix = trackId === "student" ? "hoc-sinh/" : "nguoi-lon/";
    location.hash = "#/" + prefix + STEPS[bounded].id;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goStep(idx, trackOverride) {
    closeTheaterIfOpen();
    const tr = trackOverride || state.track || "adult";
    if (state.track !== tr) {
      state = loadStateForTrack(tr);
    }
    const bounded = Math.max(0, Math.min(STEPS.length - 1, idx));
    const maxUnlocked = getMaxUnlockedStepIndex(state);
    if (bounded > maxUnlocked) {
      showToast(getLockedStageMessage(stageIndexForStep(bounded), maxUnlocked));
      return;
    }
    state.track = tr;
    state.stepIndex = bounded;
    saveState();
    const prefix = tr === "student" ? "hoc-sinh/" : "nguoi-lon/";
    location.hash = "#/" + prefix + STEPS[bounded].id;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const SIDEBAR_COLLAPSE_KEY = "bai02m_sb_collapsed";
  let desktopSidebarCollapsed = false;
  try {
    desktopSidebarCollapsed = localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1";
  } catch (e) {}
  let mediumSidebarExpanded = false;
  let mobileDrawerOpen = false;
  let lastSidebarKey = "";

  function isMobileViewport() {
    return window.innerWidth < 860;
  }

  function isMediumViewport() {
    return window.innerWidth >= 860 && window.innerWidth < 1100;
  }

  function stageTitleFor(stg) {
    if (!stg) return "";
    if (isStudentTrack()) return stg.titleStudent || stg.title || stg.shortTitle || "";
    return stg.title || stg.shortTitle || "";
  }

  function stepDurationSuffix(stepDef) {
    if (!stepDef) return "";
    if (stepDef.kind === "video1") {
      const vidCfg = (isStudentTrack() ? DATA.videoStudent : DATA.videoAdult) || {};
      return vidCfg.durationLabel ? ` · ${vidCfg.durationLabel}` : "";
    }
    if (stepDef.kind === "studio-video" && stepDef.clipKey) {
      const clipMap = isStudentTrack() ? DATA.studioClipsStudent : DATA.studioClipsAdult;
      const stVid = (clipMap && clipMap[stepDef.clipKey]) || {};
      return stVid.durationLabel ? ` · ${stVid.durationLabel}` : "";
    }
    return "";
  }

  function isPracticeReady(st) {
    const target = st || state;
    if (!target) return false;
    return (
      target.scqS.trim().length > 0 &&
      target.scqC.trim().length > 0 &&
      target.scqQ.trim().length > 0 &&
      Boolean(target.unlockedPart2) &&
      target.verifiedPoint.trim().length > 0 &&
      target.finalExplanation.trim().length > 0
    );
  }

  function isStepGatePassed(stepIdx, st) {
    const target = st || state;
    const stepDef = STEPS[stepIdx];
    if (!stepDef || !target) return true;
    if (stepDef.kind === "quiz" && stepDef.activityId) {
      const qs = questionsForActivity(findActivityById(stepDef.activityId), target.track);
      return qs.length > 0 && qs.every((item) => target.quizAnswers[item.id] === item.answer);
    }
    if (stepDef.kind === "practice") {
      return isPracticeReady(target);
    }
    return true;
  }

  function getMaxUnlockedStepIndex(st) {
    const target = st || state;
    if (!target || !STEPS.length) return 0;
    for (let i = 0; i < STEPS.length; i++) {
      if (!isStepGatePassed(i, target)) {
        return i;
      }
    }
    return STEPS.length - 1;
  }

  function getLockedStageMessage(targetStageIdx, maxUnlockedStep) {
    const gateStageIdx = stageIndexForStep(maxUnlockedStep);
    const gateStep = STEPS[maxUnlockedStep];
    if (gateStep && gateStep.kind === "quiz") {
      return `🔒 Hãy trả lời đúng các câu hỏi ở Chặng ${gateStageIdx + 1} để mở Chặng ${targetStageIdx + 1} nhé!`;
    }
    if (gateStep && gateStep.kind === "practice") {
      return "🔒 Hãy hoàn thành phần Thực hành (Hỏi chỗ vướng & Kiểm nguồn) ở Chặng 5 để mở Chặng 6 nhé!";
    }
    return `🔒 Hãy hoàn thành Chặng ${gateStageIdx + 1} trước để mở Chặng ${targetStageIdx + 1} nhé!`;
  }

  function isStageCompleted(stageIdx, curStageIdx) {
    const stageSteps = STEPS.filter((s) => s.stageIndex === stageIdx);
    const quizSteps = stageSteps.filter((s) => s.kind === "quiz" && s.activityId);
    if (quizSteps.length > 0) {
      return quizSteps.every((qsStep) => {
        const qs = questionsForActivity(findActivityById(qsStep.activityId));
        return qs.length > 0 && qs.every((item) => state.quizAnswers[item.id] === item.answer);
      });
    }
    if (stageIdx === 4) {
      return isStepGatePassed(9);
    }
    if (stageIdx === 5) {
      const hasProduct =
        state.productContent.trim().length > 0 ||
        state.productImageData.trim().length > 0 ||
        state.productTopicOrLink.trim().length > 0;
      return hasProduct;
    }
    return curStageIdx > stageIdx;
  }

  function closeSidebarOverlays() {
    mobileDrawerOpen = false;
    mediumSidebarExpanded = false;
    syncSidebarBodyClasses();
    renderSidebar(false);
  }

  function toggleSidebarControl() {
    if (isMobileViewport()) {
      mobileDrawerOpen = !mobileDrawerOpen;
    } else if (isMediumViewport()) {
      mediumSidebarExpanded = !mediumSidebarExpanded;
    } else {
      desktopSidebarCollapsed = !desktopSidebarCollapsed;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, desktopSidebarCollapsed ? "1" : "0");
      } catch (e) {}
    }
    syncSidebarBodyClasses();
    renderSidebar(true);
  }

  function syncSidebarBodyClasses() {
    const sidebar = document.getElementById("lesson-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const stagePill = document.getElementById("header-stage-indicator");
    const hasTrack = Boolean(state && state.track);

    if (!hasTrack) {
      document.body.classList.remove("has-sidebar", "sidebar-collapsed", "sidebar-drawer-open", "sidebar-expanded-md");
      document.body.style.overflow = "";
      if (sidebar) sidebar.hidden = true;
      if (backdrop) backdrop.hidden = true;
      if (stagePill) stagePill.setAttribute("aria-expanded", "false");
      return;
    }

    document.body.classList.add("has-sidebar");
    document.body.classList.toggle("sidebar-collapsed", desktopSidebarCollapsed);
    document.body.classList.toggle("sidebar-drawer-open", mobileDrawerOpen);
    document.body.classList.toggle("sidebar-expanded-md", mediumSidebarExpanded);

    const overlayActive = (isMobileViewport() && mobileDrawerOpen) || (isMediumViewport() && mediumSidebarExpanded);
    document.body.style.overflow = isMobileViewport() && mobileDrawerOpen ? "hidden" : "";

    if (sidebar) sidebar.hidden = false;
    if (backdrop) backdrop.hidden = !overlayActive;
    if (stagePill) {
      const expanded = isMobileViewport()
        ? mobileDrawerOpen
        : isMediumViewport()
          ? mediumSidebarExpanded
          : !desktopSidebarCollapsed;
      stagePill.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
  }

  function renderSidebar(force) {
    const sidebar = document.getElementById("lesson-sidebar");
    if (!sidebar) return;
    if (!state || !state.track) {
      lastSidebarKey = "";
      return;
    }

    const curStageIdx = stageIndexForStep(state.stepIndex);
    const maxUnlockedStep = getMaxUnlockedStepIndex(state);
    const completedFlags = STAGES.map((_, sIdx) => isStageCompleted(sIdx, curStageIdx));
    const completedCount = completedFlags.filter(Boolean).length;
    const isCompactRail =
      (isMediumViewport() && !mediumSidebarExpanded) || (!isMobileViewport() && !isMediumViewport() && desktopSidebarCollapsed);
    const nextKey = [
      state.track,
      state.stepIndex,
      maxUnlockedStep,
      completedFlags.map((f) => (f ? "1" : "0")).join(""),
      isCompactRail ? "c" : "e",
      isMobileViewport() ? "m" : isMediumViewport() ? "md" : "d"
    ].join("|");

    if (!force && nextKey === lastSidebarKey) return;
    lastSidebarKey = nextKey;

    const toggleLabel = isMobileViewport() ? "✕" : isCompactRail ? "»" : "«";
    const toggleTitle = isMobileViewport()
      ? "Đóng mục lục"
      : isCompactRail
        ? "Mở rộng mục lục 6 chặng"
        : "Thu gọn mục lục";

    const listEl = h(
      "ol",
      { className: "sb-stage-list" },
      ...STAGES.map((stg, sIdx) => {
        const isCurrent = sIdx === curStageIdx;
        const isDone = completedFlags[sIdx];
        const isLocked = stg.firstStepIndex > maxUnlockedStep;
        const title = stageTitleFor(stg);
        const stageSteps = STEPS.map((st, idx) => ({ st, idx })).filter((item) => item.st.stageIndex === sIdx);
        const badgeText = isCompactRail && isLocked ? "🔒" : isDone && !isCurrent ? "✓" : String(sIdx + 1);

        return h(
          "li",
          {
            className:
              "sb-stage-item" +
              (isCurrent ? " is-current" : "") +
              (isDone ? " is-done" : "") +
              (isLocked ? " is-locked" : "")
          },
          h(
            "button",
            {
              type: "button",
              className: "sb-stage-btn",
              title: isLocked ? `🔒 Chặng ${sIdx + 1}: ${title} (Hoàn thành chặng trước để mở)` : `Chặng ${sIdx + 1}: ${title}`,
              "aria-current": isCurrent ? "step" : false,
              "aria-disabled": isLocked ? "true" : false,
              onClick: () => {
                if (isLocked) {
                  showToast(getLockedStageMessage(sIdx, maxUnlockedStep));
                  return;
                }
                closeSidebarOverlays();
                goStep(stg.firstStepIndex);
              }
            },
            h("span", { className: "sb-stage-badge", "aria-hidden": "true" }, badgeText),
            h("span", { className: "sb-stage-title" }, title),
            isLocked ? h("span", { className: "sb-lock-icon", "aria-hidden": "true" }, "🔒") : null
          ),
          isCurrent && stageSteps.length > 0
            ? h(
                "div",
                { className: "sb-substeps", role: "group", "aria-label": `Các bước trong chặng ${sIdx + 1}` },
                ...stageSteps.map(({ st, idx }) => {
                  const isStepActive = idx === state.stepIndex;
                  const isSubLocked = idx > maxUnlockedStep;
                  const subLabel = (st.navLabel || st.shortTitle || "") + stepDurationSuffix(st);
                  return h(
                    "button",
                    {
                      type: "button",
                      className: "sb-substep-btn" + (isStepActive ? " is-active" : "") + (isSubLocked ? " is-locked" : ""),
                      "aria-current": isStepActive ? "page" : false,
                      "aria-disabled": isSubLocked ? "true" : false,
                      onClick: () => {
                        if (isSubLocked) {
                          showToast(getLockedStageMessage(sIdx, maxUnlockedStep));
                          return;
                        }
                        closeSidebarOverlays();
                        goStep(idx);
                      }
                    },
                    h("span", { className: "sb-substep-dot", "aria-hidden": "true" }, isStepActive ? "▸" : "•"),
                    h("span", { className: "sb-substep-text" }, subLabel)
                  );
                })
              )
            : null
        );
      })
    );

    const pct = Math.round((completedCount / Math.max(1, STAGES.length)) * 100);

    sidebar.replaceChildren(
      h(
        "div",
        { className: "sb-head" },
        h("span", { className: "sb-head-title" }, "Mục lục bài học"),
        h(
          "button",
          {
            type: "button",
            className: "sb-toggle-btn",
            title: toggleTitle,
            "aria-label": toggleTitle,
            onClick: toggleSidebarControl
          },
          toggleLabel
        )
      ),
      h("nav", { className: "sb-nav", "aria-label": "6 chặng trong bài" }, listEl),
      h(
        "div",
        { className: "sb-footer" },
        h(
          "div",
          { className: "sb-footer-text" },
          h("span", null, "Hoàn thành"),
          h("strong", null, `${completedCount} / ${STAGES.length} chặng`)
        ),
        h(
          "div",
          { className: "sb-progress-track", "aria-hidden": "true" },
          h("div", { className: "sb-progress-fill", style: `width:${pct}%` })
        )
      )
    );
  }

  function updateChrome() {
    const stagePill = document.getElementById("header-stage-indicator");
    const stageNumEl = document.getElementById("header-stage-num");
    const stageNameEl = document.getElementById("header-stage-name");
    const dock = document.getElementById("step-dock");
    const badge = document.getElementById("track-badge");
    const exportBtn = document.getElementById("export-btn");
    const resetBtn = document.getElementById("reset-btn");
    if (exportBtn) exportBtn.hidden = !state.track;
    if (resetBtn) resetBtn.hidden = !state.track;

    if (!state.track) {
      if (stagePill) stagePill.hidden = true;
      if (dock) dock.hidden = true;
      if (badge) badge.hidden = true;
      syncSidebarBodyClasses();
      return;
    }

    if (stagePill) stagePill.hidden = false;
    if (dock) dock.hidden = false;
    if (badge) {
      badge.hidden = false;
      badge.textContent = isStudentTrack() ? "Học sinh" : "Người lớn";
    }

    const curStep = currentStepDef();
    const curStageIdx = stageIndexForStep(state.stepIndex);
    const curStageObj = STAGES[curStageIdx] || {};

    if (stageNumEl) stageNumEl.textContent = `Chặng ${curStageIdx + 1}/${STAGES.length}`;
    if (stageNameEl) stageNameEl.textContent = stageTitleFor(curStageObj);

    syncSidebarBodyClasses();
    renderSidebar(false);

    const prevBtn = document.getElementById("dock-prev-btn");
    const nextBtn = document.getElementById("dock-next-btn");

    const isQuizStep = curStep.kind === "quiz" && Boolean(curStep.activityId);
    const quizAct = isQuizStep ? findActivityById(curStep.activityId) : null;
    const qs = isQuizStep ? questionsForActivity(quizAct) : [];
    const rawSub = isQuizStep ? (state.quizSubIndexByAct[curStep.activityId] || 0) : 0;
    const qIdx = isQuizStep && qs.length > 0 ? Math.max(0, Math.min(qs.length - 1, rawSub)) : 0;

    if (prevBtn) {
      if (isQuizStep && qIdx > 0) {
        prevBtn.textContent = `← Câu ${qIdx}`;
        prevBtn.onclick = () => {
          clearQuizGuardAndToast();
          state.quizSubIndexByAct[curStep.activityId] = qIdx - 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else {
        prevBtn.textContent = state.stepIndex === 0 ? "← Màn chào" : "← Quay lại";
        prevBtn.onclick = () => {
          clearQuizGuardAndToast();
          if (state.stepIndex === 0) goWelcome();
          else goStep(state.stepIndex - 1);
        };
      }
    }

    updateDockStorageStatus();

    if (nextBtn) {
      const curQ = isQuizStep && qs.length > 0 ? qs[qIdx] : null;
      const curAnsVal = curQ ? state.quizAnswers[curQ.id] : undefined;
      const curPassed = curQ ? curAnsVal === curQ.answer : true;
      const allQuizPassed = isQuizStep ? qs.every((item) => state.quizAnswers[item.id] === item.answer) : true;
      const isPracticeStep = curStep.kind === "practice";
      const practiceReady = isPracticeStep ? isPracticeReady(state) : true;

      const canAdvance = isQuizStep
        ? qIdx < qs.length - 1
          ? curPassed
          : curPassed && allQuizPassed
        : isPracticeStep
          ? practiceReady
          : true;

      nextBtn.style.opacity = !canAdvance ? "0.52" : "1";
      nextBtn.setAttribute("aria-disabled", !canAdvance ? "true" : "false");

      const stepNextLabel = curStep.nextLabel || "Tiếp tục →";

      if (isQuizStep && !canAdvance) {
        nextBtn.textContent = qIdx < qs.length - 1 ? `Câu ${qIdx + 2}/${qs.length} →` : stepNextLabel;
        nextBtn.onclick = () => {
          if (!curPassed) {
            quizGuardMsg =
              typeof curAnsVal === "number"
                ? "👆 Phương án vừa chọn chưa đúng — hãy đọc gợi ý ngay bên dưới và chọn lại phương án đúng để mở câu tiếp theo."
                : "👆 Hãy chọn một phương án (A, B, C hoặc D) ở ngay bên dưới trước khi đi tiếp.";
          } else {
            const firstUnfinished = qs.findIndex((item) => state.quizAnswers[item.id] !== item.answer);
            if (firstUnfinished >= 0) state.quizSubIndexByAct[curStep.activityId] = firstUnfinished;
            quizGuardMsg = `👆 Hãy hoàn thành đủ ${qs.length} câu hỏi hiểu bài của trạm này trước khi sang bước tiếp theo.`;
          }
          saveState();
          render();
          document.querySelector(".b02-quiz-guard-banner")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        };
      } else if (isPracticeStep && !canAdvance) {
        nextBtn.textContent = "Tiếp tục →";
        nextBtn.onclick = () => {
          if (!state.scqS.trim()) {
            if (state.unlockedPart2 && !labEditingPhaseA) {
              labEditingPhaseA = true;
              render();
            }
            showToast("👆 Điền tình huống / câu hỏi ở ô 1 trước nhé.");
            setTimeout(() => {
              const el = document.getElementById("lab-scq-s");
              el?.focus();
              el?.scrollIntoView({ block: "center", behavior: "smooth" });
            }, 40);
          } else if (!state.scqC.trim()) {
            if (state.unlockedPart2 && !labEditingPhaseA) {
              labEditingPhaseA = true;
              render();
            }
            showToast("👆 Ghi cách bạn đang hiểu / đoán ở ô 2 nhé.");
            setTimeout(() => {
              const el = document.getElementById("lab-scq-c");
              el?.focus();
              el?.scrollIntoView({ block: "center", behavior: "smooth" });
            }, 40);
          } else if (!state.scqQ.trim()) {
            if (state.unlockedPart2 && !labEditingPhaseA) {
              labEditingPhaseA = true;
              render();
            }
            showToast("👆 Câu hỏi gửi đi đang trống — hãy điền hoặc khôi phục mẫu.");
            setTimeout(() => {
              const det = document.getElementById("lab-prompt-details");
              if (det) det.open = true;
              const qEl = document.getElementById("lab-scq-q");
              fitTextareaHeight(qEl);
              qEl?.focus();
              qEl?.scrollIntoView({ block: "center", behavior: "smooth" });
            }, 40);
          } else if (!state.unlockedPart2) {
            showToast("👆 Bấm Sao chép câu hỏi để gửi NotebookLM trước nhé.");
            const cBtn = document.getElementById("lab-copy");
            cBtn?.focus();
            cBtn?.scrollIntoView({ block: "center", behavior: "smooth" });
          } else if (!state.verifiedPoint.trim()) {
            showToast("👆 Bấm 1 số nhỏ rồi chép câu gốc bạn thấy vào ô 3 nhé.");
            const vEl = document.getElementById("lab-verified");
            vEl?.focus();
            vEl?.scrollIntoView({ block: "center", behavior: "smooth" });
          } else {
            showToast("👆 Tự nói lại 1–2 câu bằng lời bạn ở ô 4 nhé.");
            const fEl = document.getElementById("lab-final");
            fEl?.focus();
            fEl?.scrollIntoView({ block: "center", behavior: "smooth" });
          }
        };
      } else if (isQuizStep && qIdx < qs.length - 1) {
        nextBtn.textContent = `Câu ${qIdx + 2}/${qs.length} →`;
        nextBtn.onclick = () => {
          clearQuizGuardAndToast();
          state.quizSubIndexByAct[curStep.activityId] = qIdx + 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else if (state.stepIndex >= STEPS.length - 1) {
        nextBtn.textContent = "Hoàn thành ✓";
        nextBtn.onclick = () =>
          showToast("Chúc mừng bạn hoàn thành Bài 02! Hãy bấm Sao chép sản phẩm & bài làm Bài 02 để lưu hoặc nộp nhé.");
      } else {
        nextBtn.textContent = stepNextLabel;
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
      meta: "🎬 4 video · 6 chặng"
    };
    const studentCard = tracks[1] || {
      badge: "HỌC SINH",
      title: "Ôn chắc bài khó, gỡ chỗ nhầm",
      meta: "🎬 4 video · 6 chặng"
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

  /* -------------------- CHẶNG 1A: CLIP 1 + CÔNG TẮC ĐỐI CHIẾU -------------------- */
  function renderSignalToggleCard() {
    const tg = (isStudentTrack() && DATA.signalToggleStudent) ? DATA.signalToggleStudent : DATA.signalToggle;
    const isB = !!state.toggleModeB;

    return h(
      "div",
      { id: "b02-toggle-card", className: "b02-toggle-card" },
      h("h2", { style: "font-size:17px;font-weight:800;" }, "⚡ " + tg.title),
      h(
        "div",
        { className: "b02-mode-switch", role: "group", "aria-label": "Đối chiếu hai cách học tài liệu" },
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

  function renderVideoStageBlock(videoId, vidCfg, mobileHintText, ariaRailLabel) {
    const chapters = vidCfg.chapters || [];
    const videoEl = h(
      "video",
      {
        id: videoId,
        className: "b02-video-player",
        controls: true,
        playsinline: true,
        preload: "metadata",
        poster: vidCfg.poster || "media/poster-clip1-adult.jpg"
      },
      h("source", { src: vidCfg.src, type: "video/mp4" }),
      h("track", {
        kind: "subtitles",
        default: true,
        src: vidCfg.vtt,
        srclang: "vi",
        label: "Tiếng Việt"
      }),
      "Trình duyệt của bạn không hỗ trợ thẻ video HTML5."
    );

    const playOverlay = h(
      "button",
      {
        type: "button",
        className: "center-play-overlay",
        "aria-label": "Phát video bài học",
        onClick: () => {
          videoEl.play().catch(() => {});
        }
      },
      h("span", { className: "center-play-circle", "aria-hidden": "true" }, "▶")
    );

    videoEl.addEventListener("play", () => {
      playOverlay.classList.add("hidden-overlay");
    });
    videoEl.addEventListener("pause", () => {
      if (videoEl.currentTime === 0 || videoEl.ended) {
        playOverlay.classList.remove("hidden-overlay");
      }
    });
    videoEl.addEventListener("ended", () => {
      playOverlay.classList.remove("hidden-overlay");
    });

    return h(
      "div",
      { className: "b02-video-stage" },
      h(
        "div",
        { className: "b02-video-frame" },
        videoEl,
        playOverlay,
        h(
          "button",
          {
            type: "button",
            className: "b02-theater-close-btn",
            onClick: () => closeTheaterIfOpen()
          },
          "✕ Thu gọn màn hình"
        )
      ),
      h(
        "div",
        { className: "b02-mobile-zoom-bar" },
        h("span", null, mobileHintText),
        h(
          "button",
          {
            type: "button",
            className: "b02-fullscreen-btn",
            onClick: () => {
              const v = document.getElementById(videoId);
              document.body.classList.add("b02-theater-active");
              if (v && v.requestFullscreen) {
                v.requestFullscreen().catch(() => {});
              } else if (v && v.webkitEnterFullscreen) {
                try {
                  v.webkitEnterFullscreen();
                } catch (e) {}
              }
            }
          },
          "⛶ Phóng toàn màn hình ngang"
        )
      ),
      chapters.length
        ? h(
            "div",
            { className: "b02-scene-Rail", role: "group", "aria-label": ariaRailLabel },
            ...chapters.map((ch) =>
              h(
                "button",
                {
                  type: "button",
                  className: "b02-scene-dot",
                  onClick: () => {
                    const v = document.getElementById(videoId);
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
    );
  }

  function renderStep1() {
    const isStu = isStudentTrack();
    const vidCfg = (isStu ? DATA.videoStudent : DATA.videoAdult) || {};
    const step1Headline = isStu
      ? "Clip 1 · Đọc vở xuôi tai & Kiểm câu xe buýt phanh gấp trên NotebookLM"
      : "Clip 1 · Đọc quy định xuôi tai & Kiểm ca hộp tai nghe bóc tem trên NotebookLM";

    return h(
      "div",
      { className: "b02-container b02-studio-fit" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card b02-studio-card" },
        h(
          "div",
          { className: "b02-studio-headbar" },
          h("h1", null, step1Headline),
          h("span", { className: "b02-eyebrow", style: "margin:0;white-space:nowrap;" }, "Clip 1/4 · " + (vidCfg.durationLabel || "2:35"))
        ),
        renderVideoStageBlock(
          "b02-main-video",
          vidCfg,
          "📱 Xem trên điện thoại: Xoay ngang máy hoặc mở toàn màn hình để đọc rõ từng dòng chữ trên NotebookLM.",
          "Tua nhanh các nhịp trong Clip 1"
        ),
        h(
          "details",
          { className: "b02-science-details b02-compact-drawer" },
          h(
            "summary",
            null,
            "💡 Mở xem lưu ý từ vựng (+ New notebook = cuốn sổ NotebookLM mới), ví dụ đối chiếu & nguồn khoa học ▾"
          ),
          vidCfg.bridgeTip ? h("div", { className: "b02-bridge-banner", style: "margin:8px 0 10px;" }, vidCfg.bridgeTip) : null,
          renderSignalToggleCard(),
          h(
            "ul",
            { style: "margin-top:10px;" },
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

  /* -------------------- TRẠM CÂU HỎI HIỂU BÀI ĐỘNG (TRẠM 1, TRẠM 2, TRẠM 3, TRẠM 4) -------------------- */
  function renderStepQuizStation(stepDef) {
    const act = findActivityById(stepDef.activityId);
    const qs = questionsForActivity(act);
    if (!qs.length) {
      return h("div", { className: "b02-container" }, h("div", { className: "b02-card" }, "Đang tải câu hỏi..."));
    }
    const rawSub = state.quizSubIndexByAct[stepDef.activityId] || 0;
    const qIdx = Math.max(0, Math.min(qs.length - 1, rawSub));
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
          h("span", { className: "b02-eyebrow", style: "margin-bottom:0;" }, `Câu ${qIdx + 1} / ${qs.length}`),
          h(
            "div",
            { className: "b02-q-dots", "aria-label": `Tiến độ ${qs.length} câu hỏi hiểu bài` },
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

  /* -------------------- CLIP 2, CLIP 3, CLIP 4: KHÁM PHÁ HỘP STUDIO THEO TỪNG CẶP CHỨC NĂNG -------------------- */
  function renderStepStudioClip(stepDef) {
    const clipMap = isStudentTrack() ? DATA.studioClipsStudent : DATA.studioClipsAdult;
    const stVid = (clipMap && clipMap[stepDef.clipKey]) || {};
    const vidId = stVid.id || ("b02m-studio-" + (stepDef.clipKey || "clip2"));
    const clipBadge =
      (stepDef.clipKey === "clip2" ? "Clip 2/4" : stepDef.clipKey === "clip3" ? "Clip 3/4" : "Clip 4/4") +
      " · " +
      (stVid.durationLabel || "1:35");

    return h(
      "div",
      { className: "b02-container b02-studio-fit" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card b02-studio-card" },
        h(
          "div",
          { className: "b02-studio-headbar" },
          h("h1", null, stVid.title || stepDef.shortTitle),
          h("span", { className: "b02-eyebrow", style: "margin:0;white-space:nowrap;" }, clipBadge)
        ),
        renderVideoStageBlock(
          vidId,
          stVid,
          stVid.mobileHint || "📱 Bấm phóng ngang để đọc rõ từng thao tác trong hộp Studio của NotebookLM.",
          "Tua nhanh các thao tác trong clip này"
        ),
        stVid.bridgeNote
          ? h(
              "details",
              { className: "b02-science-details b02-compact-drawer" },
              h("summary", null, "🎯 Tóm tắt nhanh 2 công cụ & tình huống ứng dụng trong clip này ▾"),
              h("div", { className: "b02-bridge-banner", style: "margin:8px 0 2px;" }, stVid.bridgeNote)
            )
          : null
      )
    );
  }

  /* -------------------- CHẶNG 5A & 5B: M-29 STICKER BÓNG THOẠI + PHÂN PHA THU GỌN -------------------- */
  let labEditingPhaseA = false;
  let labJustUsedSample = false;
  let labShowPaneImg = false;
  let labLastCoachKey = "";

  function buildCoachRow(initialCoach) {
    const img = h("img", {
      className: "b02-coach-sticker",
      src: stickerPath(initialCoach.sticker),
      alt: ""
    });
    const bubble = h("div", {
      className: "b02-coach-bubble",
      "aria-live": "polite"
    });
    bubble.innerHTML = initialCoach.html;
    labLastCoachKey = initialCoach.key;
    return { row: h("div", { className: "b02-coach-row" }, img, bubble), img, bubble };
  }

  function getLabCoachState() {
    const hasS = Boolean(state.scqS.trim());
    const hasC = Boolean(state.scqC.trim());
    const hasV = Boolean(state.verifiedPoint.trim());
    const hasF = Boolean(state.finalExplanation.trim());

    if (isPracticeReady(state)) {
      return {
        key: "all-done",
        sticker: "Sticker-08-Hai-Tay-Gio-Like.png",
        html: "Chuẩn rồi! Bấm <strong>Tiếp tục</strong> sang Chặng 6 nhé."
      };
    }
    if (state.unlockedPart2) {
      if (!state.copiedTutorPrompt && labEditingPhaseA) {
        return {
          key: "dirty-after-copy",
          sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
          html: "Bạn vừa sửa, nhớ bấm chép lại bản mới nhé."
        };
      }
      if (!hasV) {
        return {
          key: "phase-b-verify",
          sticker: "Sticker-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
          html: "Bấm <strong>số nhỏ</strong> cuối câu để xem đoạn gốc nhé!"
        };
      }
      if (!hasF) {
        return {
          key: "phase-b-explain",
          sticker: "Sticker-01-Chi-Tay-Dan-Chuyen.png",
          html: "Giờ tự nói lại 1–2 câu bằng lời của bạn nào!"
        };
      }
    }
    if (state.showManualPromptBox && !state.unlockedPart2) {
      return {
        key: "manual-copy",
        sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Bôi đen câu hỏi bên dưới để chép tay nhé."
      };
    }
    if (hasS && hasC) {
      return {
        key: "ready-to-copy",
        sticker: "Sticker-08-Hai-Tay-Gio-Like.png",
        html: "Ổn rồi! Bấm <strong>Sao chép câu hỏi</strong> nhé."
      };
    }
    if (labJustUsedSample && hasS && !hasC) {
      return {
        key: "used-sample",
        sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Giờ bạn đoán thử: kết quả sẽ thế nào?"
      };
    }
    if (hasS && !hasC) {
      return {
        key: "has-s-no-c",
        sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Bạn cứ đoán trước, sai cũng không sao!"
      };
    }
    if (!hasS && hasC) {
      return {
        key: "has-c-no-s",
        sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Ghi thêm tình huống của bạn ở ô 1 nhé."
      };
    }
    return {
      key: isStudentTrack() ? "empty-stu" : "empty-adult",
      sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
      html: isStudentTrack()
        ? "Thử ngay 1 câu bạn đang phân vân nhé!"
        : "Thử ngay 1 tình huống bạn đang vướng nhé!"
    };
  }

  function updateLabCoachInPlace(coachRefs) {
    if (!coachRefs) return;
    const next = getLabCoachState();
    if (next.key === labLastCoachKey) return;
    labLastCoachKey = next.key;

    const nextSrc = stickerPath(next.sticker);
    if (coachRefs.img.getAttribute("src") !== nextSrc) {
      coachRefs.img.src = nextSrc;
      coachRefs.img.classList.remove("is-entering");
      void coachRefs.img.offsetWidth;
      coachRefs.img.classList.add("is-entering");
    }
    coachRefs.bubble.innerHTML = next.html;
    coachRefs.bubble.classList.remove("is-entering");
    void coachRefs.bubble.offsetWidth;
    coachRefs.bubble.classList.add("is-entering");
  }

  function renderLabMiniSteps() {
    const hasBothA = Boolean(state.scqS.trim() && state.scqC.trim());
    const step2Done = Boolean(state.unlockedPart2 && state.copiedTutorPrompt);
    const hasV = Boolean(state.verifiedPoint.trim());
    const hasF = Boolean(state.finalExplanation.trim());
    const items = [
      { label: "① Ghi", cls: state.unlockedPart2 || hasBothA ? "done" : "active" },
      { label: "② Chép & hỏi", cls: step2Done ? "done" : hasBothA || state.unlockedPart2 ? "active" : "pending" },
      { label: "③ Kiểm số nhỏ", cls: hasV ? "done" : state.unlockedPart2 ? "active" : "pending" },
      { label: "④ Tự nói lại", cls: hasF && hasV ? "done" : hasV ? "active" : "pending" }
    ];
    return h(
      "div",
      { className: "b02-mini-steps", role: "list", "aria-label": "4 nhịp thực hành" },
      ...items.map((it) => h("div", { className: "b02-mini-step " + it.cls, role: "listitem" }, it.label))
    );
  }

  function renderStepSources() {
    const isStu = isStudentTrack();
    const docs = (isStu ? DATA.backupDocsStudent : DATA.backupDocs) || [];
    const curTab = VALID_SOURCE_TABS.has(state.sourceTab) ? state.sourceTab : "sample-docs";

    const coach = buildCoachRow({
      key: "step1-sources",
      sticker: "Sticker-01-Chi-Tay-Dan-Chuyen.png",
      html: "Tạo 1 cuốn sổ, nạp nguồn — khoảng 2 phút là xong."
    });

    const tabDefs = [
      { id: "sample-docs", label: "📄 3 tài liệu mẫu", badge: "Dễ nhất" },
      { id: "web-search", label: "🔍 Tìm trên web" },
      { id: "own-files", label: isStu ? "📎 Bài / vở ghi của bạn" : "📎 Tài liệu của bạn" }
    ];

    let tabBody = null;
    if (curTab === "sample-docs") {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14px;color:var(--ink);line-height:1.48;margin:0;" },
          "Tải 3 tệp bên dưới → chọn ",
          h("strong", null, "Upload files"),
          " để đưa vào cuốn sổ."
        ),
        ...docs.map((d) =>
          h(
            "a",
            {
              href: d.file,
              download: "",
              className: "btn-secondary",
              style: "font-size:13.5px;padding:8px 12px;text-decoration:none;justify-content:flex-start;white-space:normal;text-align:left;",
              onClick: () => {
                if (!state.scqS.trim()) {
                  state.scqS = isStu
                    ? "Ngồi trên xe buýt đang chạy thẳng đều mà tung đồng xu thẳng đứng lên cao thì đồng xu sẽ rơi xuống đâu?"
                    : "Khách mua tai nghe 10 ngày trước, đã mở hộp, báo lỗi sạc không vào và giục đổi hộp mới ngay tại quầy vì đang vội.";
                  saveState();
                }
              }
            },
            "⬇ " + d.title
          )
        )
      );
    } else if (curTab === "web-search") {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.5;margin:0;" },
          "Gõ chủ đề vào ô ",
          h("strong", null, "Search the web for new sources"),
          " → tích chọn 2–3 trang."
        )
      );
    } else {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "ul",
          { style: "margin:0 0 0 18px;padding:0;font-size:14px;color:var(--ink);line-height:1.5;display:grid;gap:5px;" },
          h("li", null, "PDF / Word / Drive → ", h("strong", null, "Upload files"), " hoặc ", h("strong", null, "Drive")),
          h("li", null, "Link web / YouTube (có phụ đề) → ", h("strong", null, "Websites")),
          h("li", null, "Đoạn chữ → ", h("strong", null, "Copied text"), " → ", h("strong", null, "Insert"))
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
        h("span", { className: "b02-eyebrow" }, "Bước 1 / 2 · Chọn nguồn"),
        h("h1", { style: "font-size:21px;font-weight:800;margin:0;" }, "Tạo cuốn sổ & nạp nguồn"),
        coach.row,
        h(
          "ol",
          { className: "b02-quick-steps" },
          h("li", null, h("span", { className: "b02-step-num" }, "1"), h("span", null, "Mở ", h("strong", null, "notebooklm.google.com"), ", đăng nhập Gmail")),
          h("li", null, h("span", { className: "b02-step-num" }, "2"), h("span", null, "Bấm ", h("strong", null, "+ New notebook"))),
          h("li", null, h("span", { className: "b02-step-num" }, "3"), h("span", null, "Nạp nguồn theo 1 cách bên dưới"))
        ),
        h(
          "div",
          { className: "b02-lang-tip" },
          h("span", null, "Giao diện tiếng Anh? Bấm ⚙️ góc phải → Tiếng Việt"),
          h("span", { className: "b02-info-dot", title: "Giao diện có thể hiển thị tên Gemini Notebook" }, "i")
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
              tb.label,
              tb.badge ? h("span", { className: "b02-tab-easy-badge" }, tb.badge) : null
            )
          )
        ),
        tabBody,
        h(
          "a",
          {
            href: "https://notebooklm.google.com/",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn-tactile",
            style: "width:100%;margin-top:12px;text-decoration:none;justify-content:center;"
          },
          "Mở NotebookLM ↗"
        ),
        h(
          "details",
          { className: "b02-compact-details", style: "margin-bottom:0;margin-top:12px;" },
          h("summary", null, "Mẫu Mind Map tiếng Việt ▸"),
          h("img", {
            className: "b02-mindmap-preview-img",
            src: isStu ? "assets/mindmap-vat-ly-that.png" : "assets/mindmap-doi-tra-that.png",
            alt: "Sơ đồ tư duy tiếng Việt xuất từ NotebookLM"
          })
        )
      )
    );
  }

  /* -------------------- CHẶNG 5B: HỎI CHỖ VƯỚNG & KIỂM CON SỐ NHỎ (2 PHA + STICKER) -------------------- */
  function renderStepLab() {
    const isStu = isStudentTrack();
    const showPhaseAForm = !state.unlockedPart2 || labEditingPhaseA;
    let activeCoachRefs = null;
    const miniStepsWrap = h("div", null, renderLabMiniSteps());

    function refreshLiveIndicators() {
      miniStepsWrap.replaceChildren(renderLabMiniSteps());
      updateLabCoachInPlace(activeCoachRefs);
    }

    const blocks = [renderStorageWarningBanner(), miniStepsWrap];

    if (state.unlockedPart2 && !labEditingPhaseA) {
      const isDirty = !state.copiedTutorPrompt;
      blocks.push(
        h(
          "div",
          { className: "b02-phase-bar" + (isDirty ? " is-dirty" : "") },
          h(
            "span",
            { className: "b02-phase-status" },
            isDirty ? "✏️ Đã sửa nội dung · Cần chép lại" : "✓ Đã chép câu hỏi"
          ),
          h(
            "div",
            { className: "b02-phase-actions" },
            h(
              "button",
              {
                type: "button",
                className: "b02-mini-btn",
                onClick: async () => {
                  const txt = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
                  const practiceState = state;
                  const ok = await copyTextWithFallback(txt);
                  if (state !== practiceState) return;
                  if (ok) {
                    state.copiedTutorPrompt = true;
                    state.showManualPromptBox = false;
                    saveState();
                    render();
                    showToast("Đã chép lại câu hỏi! Dán vào khung giữa NotebookLM nhé.");
                  } else {
                    state.copiedTutorPrompt = false;
                    state.showManualPromptBox = true;
                    labEditingPhaseA = true;
                    saveState();
                    render();
                    showToast("Hãy bôi đen sao chép thủ công trong hộp bên dưới.");
                  }
                }
              },
              "📋 Chép lại"
            ),
            h(
              "button",
              {
                type: "button",
                className: "b02-mini-btn",
                onClick: () => {
                  labEditingPhaseA = true;
                  render();
                }
              },
              "Sửa ▾"
            )
          )
        )
      );
    }

    if (showPhaseAForm) {
      const promptPreviewEl = h(
        "div",
        { className: "b02-prompt-preview", style: "margin-top:10px;margin-bottom:0;" },
        buildPracticePrompt(state.scqS, state.scqC, state.scqQ)
      );

      let manualTa = null;
      let manualBox = null;
      function syncManualBoxContent() {
        if (manualTa) {
          manualTa.value = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
        }
      }

      if (state.showManualPromptBox) {
        manualTa = h("textarea", {
          id: "lab-manual-prompt",
          className: "b02-textarea",
          rows: 5,
          readonly: true,
          value: buildPracticePrompt(state.scqS, state.scqC, state.scqQ),
          onClick: (e) => selectAllInTextarea(e.target)
        });
        manualBox = h(
          "div",
          { className: "b02-manual-box" },
          h(
            "p",
            { className: "b02-hint", style: "color:var(--ink);font-weight:700;margin-bottom:6px;" },
            "Nhấn giữ chọn Sao chép (hoặc Ctrl+C / Cmd+C) câu hỏi dưới đây:"
          ),
          manualTa,
          !state.unlockedPart2
            ? h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary",
                  style: "width:100%;margin-top:10px;justify-content:center;",
                  onClick: () => {
                    state.unlockedPart2 = true;
                    state.showManualPromptBox = false;
                    labEditingPhaseA = false;
                    saveState();
                    render();
                    setTimeout(() => document.getElementById("lab-verified")?.focus(), 40);
                  }
                },
                "Đã chép tay xong → Mở bước Kiểm nguồn"
              )
            : null
        );
      }

      const copyPromptBtn = h(
        "button",
        {
          type: "button",
          id: "lab-copy",
          className: "btn-tactile",
          style: "width:100%;justify-content:center;font-size:15px;"
        },
        state.unlockedPart2 && !state.copiedTutorPrompt ? "📋 Chép lại câu hỏi" : "📋 Sao chép câu hỏi"
      );

      function updateCopyButtonState() {
        const ready = Boolean(state.scqS.trim() && state.scqC.trim());
        copyPromptBtn.style.opacity = ready ? "1" : "0.74";
      }

      const inputS = h("input", {
        id: "lab-scq-s",
        type: "text",
        className: "b02-input",
        maxlength: MAX_TEXT_LEN,
        placeholder: isStu
          ? "VD: Tung đồng xu trên xe buýt, rơi đâu?"
          : "VD: Khách đòi đổi tai nghe ngay tại quầy",
        value: state.scqS,
        onInput: (e) => {
          state.scqS = e.target.value;
          if (!state.scqS.trim()) labJustUsedSample = false;
          if (state.unlockedPart2) state.copiedTutorPrompt = false;
          promptPreviewEl.textContent = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
          syncManualBoxContent();
          updateCopyButtonState();
          if (state.unlockedPart2 && !state.copiedTutorPrompt) copyPromptBtn.textContent = "📋 Chép lại câu hỏi";
          saveState();
          refreshLiveIndicators();
        }
      });

      const inputC = h("textarea", {
        id: "lab-scq-c",
        className: "b02-textarea",
        rows: 2,
        maxlength: MAX_TEXT_LEN,
        placeholder: isStu ? "Mình đoán là..." : "Mình nghĩ có thể...",
        value: state.scqC,
        onInput: (e) => {
          state.scqC = e.target.value;
          if (state.scqC.trim()) labJustUsedSample = false;
          if (state.unlockedPart2) state.copiedTutorPrompt = false;
          promptPreviewEl.textContent = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
          syncManualBoxContent();
          updateCopyButtonState();
          if (state.unlockedPart2 && !state.copiedTutorPrompt) copyPromptBtn.textContent = "📋 Chép lại câu hỏi";
          saveState();
          refreshLiveIndicators();
        }
      });

      const editedBadge = h(
        "span",
        { className: "b02-inline-badge", hidden: isDefaultQuestionText(state.scqQ) },
        "đã sửa"
      );

      const resetQBtn = h(
        "button",
        {
          type: "button",
          className: "b02-link-btn",
          hidden: isDefaultQuestionText(state.scqQ),
          onClick: () => {
            const defQ = defaultQForTrack();
            state.scqQ = defQ;
            inputQ.value = defQ;
            resetQBtn.hidden = true;
            editedBadge.hidden = true;
            if (state.unlockedPart2) state.copiedTutorPrompt = false;
            fitTextareaHeight(inputQ);
            promptPreviewEl.textContent = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
            syncManualBoxContent();
            saveState();
            refreshLiveIndicators();
            inputQ.focus();
          }
        },
        "↺ Khôi phục câu mẫu"
      );

      const inputQ = h("textarea", {
        id: "lab-scq-q",
        className: "b02-textarea",
        rows: 3,
        maxlength: MAX_TEXT_LEN,
        value: state.scqQ,
        onInput: (e) => {
          state.scqQ = e.target.value;
          const isDef = isDefaultQuestionText(state.scqQ);
          resetQBtn.hidden = isDef;
          editedBadge.hidden = isDef;
          if (state.unlockedPart2) state.copiedTutorPrompt = false;
          promptPreviewEl.textContent = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
          syncManualBoxContent();
          saveState();
          refreshLiveIndicators();
        }
      });

      const promptDetails = h(
        "details",
        {
          id: "lab-prompt-details",
          className: "b02-compact-details",
          onToggle: () => {
            if (promptDetails.open) fitTextareaHeight(inputQ);
          }
        },
        h("summary", null, h("span", null, "▸ Xem / sửa câu hỏi gửi đi (đã kèm lệnh dẫn số nhỏ)", editedBadge)),
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;" },
          h("span", { style: "font-size:12.5px;font-weight:700;color:var(--ink-secondary);" }, "Lời dặn NotebookLM dẫn số nhỏ:"),
          resetQBtn
        ),
        inputQ,
        h("div", { style: "font-size:12px;font-weight:700;color:var(--ink-muted);margin-top:10px;" }, "Bản ghép hoàn chỉnh sẽ chép:"),
        promptPreviewEl
      );

      copyPromptBtn.addEventListener("click", async () => {
        if (!state.scqS.trim() || !state.scqC.trim()) {
          showToast("Điền đủ 2 ô trên trước nhé.");
          if (!state.scqS.trim()) inputS.focus();
          else inputC.focus();
          return;
        }
        const promptText = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
        const practiceState = state;
        const ok = await copyTextWithFallback(promptText);
        if (state !== practiceState) return;
        if (ok) {
          state.copiedTutorPrompt = true;
          state.showManualPromptBox = false;
          state.unlockedPart2 = true;
          labEditingPhaseA = false;
          saveState();
          render();
          showToast("Đã chép! Dán vào khung giữa NotebookLM → Gửi rồi làm bước Kiểm nguồn bên dưới.");
          setTimeout(() => {
            const vEl = document.getElementById("lab-verified");
            vEl?.scrollIntoView({ block: "center", behavior: "smooth" });
            vEl?.focus();
          }, 60);
        } else {
          state.copiedTutorPrompt = false;
          state.showManualPromptBox = true;
          saveState();
          render();
          showToast("Không tự chép được — hãy bôi đen sao chép thủ công bên dưới.");
          setTimeout(() => selectAllInTextarea(document.getElementById("lab-manual-prompt")), 50);
        }
      });

      updateCopyButtonState();

      let coachBlockA = null;
      if (!state.unlockedPart2) {
        activeCoachRefs = buildCoachRow(getLabCoachState());
        coachBlockA = activeCoachRefs.row;
      }

      blocks.push(
        h(
          "div",
          { className: "b02-card" },
          h(
            "div",
            { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;" },
            h("span", { className: "b02-eyebrow", style: "margin-bottom:4px;" }, "Bước 2 / 2 · Hỏi chỗ vướng"),
            state.unlockedPart2
              ? h(
                  "button",
                  {
                    type: "button",
                    className: "b02-mini-btn",
                    onClick: () => {
                      labEditingPhaseA = false;
                      render();
                    }
                  },
                  "Thu gọn ▴"
                )
              : null
          ),
          h("h1", { style: "font-size:21px;font-weight:800;margin:2px 0 4px;" }, isStu ? "Thử một câu bạn chưa chắc" : "Thử một tình huống thật"),
          coachBlockA,
          h(
            "div",
            { className: "b02-field-group" },
            h(
              "div",
              { className: "b02-label-row" },
              h("label", { className: "b02-label", for: "lab-scq-s" }, isStu ? "1. Câu hỏi bạn đang phân vân?" : "1. Tình huống bạn đang vướng?"),
              h(
                "button",
                {
                  type: "button",
                  className: "b02-sample-chip",
                  onClick: () => {
                    state.scqS = isStu
                      ? "Ngồi trên xe buýt đang chạy thẳng đều mà tung đồng xu thẳng đứng lên cao thì đồng xu sẽ rơi xuống đâu?"
                      : "Khách mua tai nghe 10 ngày trước, đã mở hộp, báo lỗi sạc không vào và giục đổi hộp mới ngay tại quầy vì đang vội.";
                    labJustUsedSample = true;
                    if (state.unlockedPart2) state.copiedTutorPrompt = false;
                    inputS.value = state.scqS;
                    promptPreviewEl.textContent = buildPracticePrompt(state.scqS, state.scqC, state.scqQ);
                    syncManualBoxContent();
                    updateCopyButtonState();
                    saveState();
                    refreshLiveIndicators();
                    inputC.focus();
                  }
                },
                "✨ Dùng ca mẫu (3 tài liệu mẫu)"
              )
            ),
            inputS
          ),
          h(
            "div",
            { className: "b02-field-group", style: "margin-bottom:10px;" },
            h("label", { className: "b02-label", for: "lab-scq-c" }, isStu ? "2. Bạn đang đoán thế nào? (sai không sao)" : "2. Bạn đang nghĩ sao? (sai không sao)"),
            inputC
          ),
          promptDetails,
          copyPromptBtn,
          manualBox
        )
      );

      if (manualTa) setTimeout(() => selectAllInTextarea(manualTa), 20);
    }

    if (state.unlockedPart2) {
      activeCoachRefs = buildCoachRow(getLabCoachState());

      const verifiedArea = h("textarea", {
        id: "lab-verified",
        className: "b02-textarea",
        rows: 2,
        maxlength: MAX_TEXT_LEN,
        placeholder: isStu
          ? "VD: “Đồng xu vẫn giữ vận tốc ngang cùng xe.”"
          : "VD: [2] “Không hứa đổi mới khi kỹ thuật chưa kiểm.”",
        value: state.verifiedPoint,
        onInput: (e) => {
          state.verifiedPoint = e.target.value;
          saveState();
          refreshLiveIndicators();
        }
      });

      const finalArea = h("textarea", {
        id: "lab-final",
        className: "b02-textarea",
        rows: 3,
        maxlength: MAX_FINAL_LEN,
        placeholder: "Khi... thì... vì...",
        value: state.finalExplanation,
        onInput: (e) => {
          state.finalExplanation = e.target.value;
          saveState();
          refreshLiveIndicators();
        }
      });

      const tuteeInput = h("input", {
        id: "lab-tutee",
        type: "text",
        className: "b02-input",
        maxlength: MAX_TEXT_LEN,
        placeholder: "VD: Quiz, Flashcards, tải ảnh Mind Map, Audio Overview...",
        value: state.realTuteeNote,
        onInput: (e) => {
          state.realTuteeNote = e.target.value;
          saveState();
        }
      });

      const panePreview = labShowPaneImg
        ? h(
            "div",
            { className: "b02-pane-preview" },
            h("img", {
              src: isStu ? "assets/q2-ba-khung-student.png" : "assets/q2-ba-khung-notebooklm.png",
              alt: "Vị trí ô hỏi ở khung giữa NotebookLM"
            })
          )
        : null;

      blocks.push(
        h(
          "div",
          { className: "b02-card", id: "phase-b-card" },
          h(
            "div",
            { className: "b02-paste-reminder" },
            h("span", null, "👉 Đã dán vào ô hỏi ở ", h("strong", null, "khung giữa"), " NotebookLM → Bấm Gửi chưa?"),
            h(
              "button",
              {
                type: "button",
                className: "b02-link-btn",
                onClick: () => {
                  labShowPaneImg = !labShowPaneImg;
                  render();
                }
              },
              labShowPaneImg ? "Ẩn ảnh minh họa ▴" : "Xem vị trí khung giữa ▾"
            )
          ),
          panePreview,
          h("span", { className: "b02-eyebrow" }, "Phần 2 / 2 · Kiểm & chốt"),
          h("h2", { style: "font-size:19px;font-weight:800;margin:0;" }, "Kiểm số nhỏ & tự nói lại"),
          activeCoachRefs.row,
          h(
            "div",
            { className: "b02-field-group" },
            h("label", { className: "b02-label", for: "lab-verified" }, isStu ? "3. Bấm 1 số nhỏ, sách/vở gốc viết gì?" : "3. Bấm 1 số nhỏ, chép câu gốc bạn thấy"),
            verifiedArea
          ),
          h(
            "div",
            { className: "b02-field-group" },
            h("label", { className: "b02-label", for: "lab-final" }, isStu ? "4. Giải thích lại cho bạn cùng lớp (1–2 câu)" : "4. Quy tắc chốt theo lời bạn (1–2 câu)"),
            finalArea
          ),
          h(
            "details",
            { className: "b02-compact-details", style: "margin-bottom:0;" },
            h("summary", null, "＋ Ghi thêm công cụ Studio bạn thích (tùy chọn)"),
            tuteeInput
          )
        )
      );
    }

    return h("div", { className: "b02-container" }, ...blocks);
  }

  /* -------------------- CHẶNG 6A: ĐÚC KẾT TỪ NOTEBOOKLM (4F) -------------------- */
  function renderStep4F() {
    const isStu = isStudentTrack();
    const fields = [
      {
        key: "f4Facts",
        title: "1. Facts · Những gì bạn vừa làm thử trên NotebookLM",
        placeholder: isStu
          ? "Hôm nay bạn đã tạo cuốn sổ NotebookLM về môn gì và bấm thử những chức năng nào (Chat kèm số nhỏ, Quiz, Flashcards, tải ảnh Mind Map, Audio Overview, Reports, + Note)?"
          : "Hôm nay bạn đã tạo cuốn sổ NotebookLM về chủ đề gì và bấm thử những chức năng nào (Chat kèm số nhỏ, Quiz, Flashcards, tải ảnh Mind Map, Audio Overview, Reports, Slide Deck)?"
      },
      {
        key: "f4Feelings",
        title: "2. Feelings · Cảm nhận của bạn khi trải nghiệm",
        placeholder: "Bạn thấy thế nào khi NotebookLM trả lời bám sát nguồn trong cuốn sổ NotebookLM, dẫn về đoạn gốc qua con số nhỏ và cho tải sơ đồ, bản nghe 2 giọng về máy?"
      },
      {
        key: "f4Findings",
        title: "3. Findings · Điều tâm đắc nhất bạn học được từ NotebookLM",
        placeholder: "Chức năng nào hoặc thói quen nào trên NotebookLM giúp bạn hiểu sâu và nhớ chắc tài liệu nhất?"
      },
      {
        key: "f4Future",
        title: "4. Future · Bạn sẽ dùng NotebookLM vào việc gì tiếp theo?",
        placeholder: "Trong 7 ngày tới, bạn định tạo cuốn sổ NotebookLM mới để học kỹ năng, ôn môn khó hay xử lý bộ tài liệu nào của riêng mình?"
      }
    ];

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h("span", { className: "b02-eyebrow" }, "Bước 1 / 2 · Đúc kết 4F"),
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

  /* -------------------- CHẶNG 6B: DÁN & LƯU SẢN PHẨM BẠN ĐÃ LÀM ĐƯỢC TRÊN NOTEBOOKLM -------------------- */
  function compressImageFileToDataUrl(file, onDone) {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      showToast("Hãy chọn tệp hình ảnh (.png, .jpg, .webp) tải về hoặc chụp kết quả từ NotebookLM nhé!");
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
      hasProduct ? "✓ Đã lưu sản phẩm của bạn trên trình duyệt" : "✏️ Hãy dán sản phẩm hoặc đính kèm ảnh Mind Map vừa tải về bên dưới"
    );

    function refreshSummaryLive() {
      const nowHas =
        Boolean((state.productContent || "").trim()) ||
        Boolean((state.productTopicOrLink || "").trim()) ||
        Boolean((state.productImageData || "").trim());
      statusPillEl.className = "b02-product-status-pill " + (nowHas ? "saved" : "empty");
      statusPillEl.textContent = nowHas
        ? "✓ Đã lưu sản phẩm của bạn trên trình duyệt"
        : "✏️ Hãy dán sản phẩm hoặc đính kèm ảnh Mind Map vừa tải về bên dưới";
      summaryPreviewEl.textContent = buildCapstoneText();
      if (state.showManualCapstoneBox) {
        manualTextarea.value = buildCapstoneText();
      }
    }

    const topicOrLinkInput = h("input", {
      type: "text",
      className: "b02-input",
      maxlength: MAX_TEXT_LEN,
      placeholder: "VD: Cuốn sổ NotebookLM tìm hiểu Kỹ năng quản lý thời gian — hoặc dán link chia sẻ cuốn sổ NotebookLM của bạn...",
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
        "Dán sản phẩm bạn vừa tạo được từ NotebookLM vào đây, ví dụ:\n• Bản tổng hợp vừa bấm Sao chép từ Reports, Tờ Bí Kíp 1 Trang (+ Note) hoặc câu trả lời kèm đoạn gốc\n• Bộ câu hỏi Quiz / thẻ Flashcards bạn tâm đắc nhất\n• Hoặc cảm nhận ngắn khi nghe và tải bản Audio Overview 2 giọng từ tài liệu của bạn...",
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
            showToast("Đã đính kèm ảnh sản phẩm NotebookLM của bạn!");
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
                  showToast("Đã dán ảnh sản phẩm vào bài!");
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
          h("span", { className: "b02-eyebrow" }, "Bước 2 / 2 · Sản phẩm cuối bài"),
          h("h1", { style: "font-size:22px;font-weight:800;margin:4px 0 6px;" }, "Dán sản phẩm bạn đã làm được trên NotebookLM vào đây"),
          h(
            "p",
            { style: "font-size:14px;color:var(--ink-secondary);line-height:1.52;margin:0 0 8px;" },
            isStu
              ? "Sau khi tạo cuốn sổ NotebookLM để ôn bài và thử các chức năng, bạn hãy dán thành quả (bản đề cương Reports, Tờ Bí Kíp 1 Trang hoặc tấm ảnh sơ đồ Mind Map `.png` vừa tải về máy) vào bên dưới để lưu bài làm và nộp hoặc chia sẻ nhé."
              : "Sau khi tạo cuốn sổ NotebookLM và thử các chức năng, bạn hãy dán thành quả (bản báo cáo Reports vừa sao chép, đường link cuốn sổ NotebookLM hoặc tấm ảnh sơ đồ Mind Map `.png` vừa tải về máy) vào bên dưới để lưu bài làm và nộp hoặc chia sẻ nhé."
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
        h("label", { className: "b02-label" }, "1. Chủ đề bạn đã chọn hoặc đường link cuốn sổ NotebookLM (nếu có):"),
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
        h(
          "label",
          { className: "b02-label" },
          "4. Đính kèm ảnh sơ đồ Mind Map (.png) vừa tải về hoặc ảnh chụp kết quả trên NotebookLM (có thể bấm Ctrl+V để dán ngay):"
        ),
        imgFileInput,
        h(
          "div",
          { className: "b02-product-dropzone" },
          h(
            "span",
            { style: "font-size:13.5px;color:var(--ink-secondary);line-height:1.45;" },
            state.productImageData
              ? "📸 Đã đính kèm 1 ảnh sản phẩm NotebookLM của bạn."
              : isStu
                ? "📸 Chọn tệp ảnh Mind Map `.png` bạn vừa tải về máy (hoặc chụp màn hình bộ Quiz / thẻ Flashcards / Tờ Bí Kíp 1 Trang) để đính kèm vào bài."
                : "📸 Chọn tệp ảnh Mind Map `.png` bạn vừa tải về máy (hoặc chụp màn hình bộ Quiz / Slide Deck / bản nghe) để đính kèm vào bài."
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
              state.productImageData ? "Đổi ảnh khác" : "📷 Chọn ảnh sản phẩm (.png / .jpg)"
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
              h("img", { src: state.productImageData, alt: "Ảnh sản phẩm thực hành NotebookLM của bạn" })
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
      showToast("Tệp vượt quá 3MB — không phải tệp sao lưu hợp lệ của Bài 02.");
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
        state.stepIndex = Math.min(state.stepIndex, getMaxUnlockedStepIndex(state));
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

    const curStep = currentStepDef();
    let viewNode = null;
    switch (curStep.kind) {
      case "video1":
        viewNode = renderStep1();
        break;
      case "quiz":
        viewNode = renderStepQuizStation(curStep);
        break;
      case "studio-video":
        viewNode = renderStepStudioClip(curStep);
        break;
      case "sources":
        viewNode = renderStepSources();
        break;
      case "practice":
        viewNode = renderStepLab();
        break;
      case "reflection":
        viewNode = renderStep4F();
        break;
      case "capstone":
        viewNode = renderStepCapstone();
        break;
      default:
        viewNode = renderStep1();
    }
    main.replaceChildren(viewNode);
    fitAllTextareas(main);
    requestAnimationFrame(() => fitAllTextareas(main));
  }

  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.matches && ev.target.matches("textarea.b02-textarea")) {
      fitTextareaHeight(ev.target);
    }
    if (state && currentStepDef().kind === "practice") {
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

    const stagePillBtn = document.getElementById("header-stage-indicator");
    if (stagePillBtn) stagePillBtn.addEventListener("click", toggleSidebarControl);

    const backdrop = document.getElementById("sidebar-backdrop");
    if (backdrop) backdrop.addEventListener("click", closeSidebarOverlays);

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && (mobileDrawerOpen || mediumSidebarExpanded)) {
        closeSidebarOverlays();
        stagePillBtn?.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (!state || !state.track) return;
      if (!isMobileViewport()) mobileDrawerOpen = false;
      if (!isMediumViewport()) mediumSidebarExpanded = false;
      syncSidebarBodyClasses();
      renderSidebar(false);
    });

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
