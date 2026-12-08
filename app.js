/* ==========================================================================
   App Logic v1.0 — BÀI 02 MỚI: Tự học chắc quy trình & bài khó cùng NotebookLM
   Big Idea: Practice Testing with Explanatory Feedback (Butler, 2010; Dunlosky et al., 2013)
   Luồng 7 trang: Clip 1 & Công tắc -> 4 Câu hỏi Hiểu rõ NotebookLM (có hình) -> Clip 2 Studio -> Nguồn -> Thực hành -> 4F -> Đồ án
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LESSON_DATA || {};
  const STEPS = DATA.steps || [];
  const STORAGE_KEY = DATA.storageKeyAdult || "hung_bai02m_adult_v1";
  const DEFAULT_Q =
    DATA.defaultQuestionQ ||
    "Theo các tài liệu trong sổ, cách mình đang hiểu như trên đã đúng chưa, có điều kiện hay ngoại lệ nào mình dễ nhầm không, và bước đầu tiên mình cần làm là gì? Chỉ rõ kèm con số nhỏ dẫn đoạn gốc.";

  const BACKUP_SCHEMA = "hung-bai02m-backup-v1";
  const LEGACY_SCHEMAS = new Set(["hung-bai02-backup-v3", "hung-bai02-backup-v2", "hung-bai02-backup-v1"]);
  const MAX_BACKUP_BYTES = 1024 * 1024;
  const MAX_TEXT_LEN = 20000;
  const MAX_FINAL_LEN = 40002;

  function maxLenForKey(k) {
    return k === "finalExplanation" ? MAX_FINAL_LEN : MAX_TEXT_LEN;
  }

  function isDefaultQuestionText(val) {
    const trimmed = (val || "").trim();
    return !trimmed || trimmed === DEFAULT_Q.trim();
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
    "f4Future"
  ];
  const BOOL_KEYS = [
    "toggleModeB",
    "copiedTutorPrompt",
    "unlockedPart2",
    "showManualPromptBox",
    "showManualCapstoneBox"
  ];
  const VALID_QUIZ_IDS = new Set(["q1", "q2", "q3", "q4"]);
  const VALID_SOURCE_TABS = new Set(["web-search", "own-files", "sample-docs"]);

  function defaultState() {
    return {
      track: "",
      stepIndex: 0,
      toggleModeB: true,
      quizSubIndex: 0,
      quizAnswers: {},
      sourceTab: "own-files",
      scqS: "",
      scqC: "",
      scqQ: DEFAULT_Q,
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
      "f4Future"
    ]) {
      if (typeof st[k] === "string" && st[k].trim().length > 0) return true;
    }
    if (typeof st.scqQ === "string" && st.scqQ.trim() && !isDefaultQuestionText(st.scqQ)) {
      return true;
    }
    return st.quizAnswers && Object.keys(st.quizAnswers).length > 0;
  }

  function sanitizeLocalStorageState(raw) {
    const clean = defaultState();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clean;
    if (raw.track === "" || raw.track === "adult") clean.track = raw.track;
    const maxStep = Math.max(0, STEPS.length - 1);
    const maxQuiz = Math.max(0, (DATA.activities?.[0]?.questionsAdult || []).length - 1);
    if (Number.isInteger(raw.stepIndex) && raw.stepIndex >= 0 && raw.stepIndex <= maxStep) clean.stepIndex = raw.stepIndex;
    if (Number.isInteger(raw.quizSubIndex) && raw.quizSubIndex >= 0 && raw.quizSubIndex <= maxQuiz) clean.quizSubIndex = raw.quizSubIndex;
    for (const k of STRING_KEYS) {
      if (typeof raw[k] === "string" && raw[k].length <= maxLenForKey(k)) {
        clean[k] = raw[k];
      }
    }
    if (!clean.scqQ.trim()) clean.scqQ = DEFAULT_Q;
    if (!VALID_SOURCE_TABS.has(clean.sourceTab)) clean.sourceTab = "own-files";
    for (const k of BOOL_KEYS) {
      if (typeof raw[k] === "boolean") clean[k] = raw[k];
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
    const next = sanitizeLocalStorageState(raw);
    next.copiedTutorPrompt = false;
    return next;
  }

  let storageHealthy = probeStorageHealth();
  let warnedStorageFailure = false;
  let state = loadState();

  function probeStorageHealth() {
    try {
      const probeKey = STORAGE_KEY + "__probe";
      localStorage.setItem(probeKey, "1");
      localStorage.removeItem(probeKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return sanitizeLocalStorageState(JSON.parse(raw));
      }
    } catch (e) {
      storageHealthy = false;
    }
    return defaultState();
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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

  async function copyTextWithFallback(text, onFallbackNeeded) {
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
    if (typeof onFallbackNeeded === "function") onFallbackNeeded();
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
    const s = (sVal || "").trim() || "(Tình huống hoặc trường hợp khó bạn đang gặp trong bộ tài liệu)";
    const c = (cVal || "").trim() || "(Cách bạn đang tự hiểu / dự đoán câu trả lời trước khi hỏi máy)";
    const q = (qVal || "").trim() || DEFAULT_Q;
    return (
      "1. Tình huống mình đang gặp: " +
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
    const sText = state.scqS.trim() || "(Chưa điền tình huống / chủ đề đang tự học)";
    const priorText = state.scqC.trim() || "(Chưa điền cách hiểu ban đầu / chỗ dễ nhầm)";
    const hasVerified = Boolean(state.verifiedPoint.trim());
    const hasFinal = Boolean(state.finalExplanation.trim());
    const fullyVerified = hasVerified && hasFinal;
    const bodyText = hasFinal
      ? state.finalExplanation.trim()
      : "(Chưa điền Tờ Đúc Kết bằng lời của mình & Tình huống biến thể ở Phần 2 Trang 5)";
    const sectionHeading = fullyVerified
      ? "3. Quy tắc đúng viết lại bằng lời của mình & Cách xử lý ca biến thể:\n"
      : "3. Quy tắc viết lại bằng lời của mình (⚠️ CHƯA HOÀN TẤT KIỂM SỐ ĐOẠN GỐC & CHỐT PHẦN 2):\n";
    const point =
      state.verifiedPoint.trim() ||
      "(Chưa điền câu nguyên văn kiểm qua con số nhỏ ở cuối câu trên NotebookLM)";
    const tutee = state.realTuteeNote.trim();
    return (
      "=== TỜ ĐÚC KẾT ĐÃ KIỂM NGUỒN (MẢNH GHÉP ĐỒ ÁN 6–10 TRANG · BÀI 02) ===\n" +
      "1. Tình huống / Quy trình đang học:\n" +
      sText +
      "\n\n" +
      "2. Chỗ dễ nhầm nếu chỉ đọc lướt thấy xuôi tai:\n" +
      priorText +
      "\n\n" +
      sectionHeading +
      bodyText +
      "\n\n" +
      "4. Căn cứ gốc đã bấm con số nhỏ kiểm chứng:\n" +
      point +
      (tutee ? "\n\n5. Ghi chú áp dụng thực tế:\n" + tutee : "")
    );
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
      state.track = "";
      return;
    }
    const idx = STEPS.findIndex((s) => s.id === hash);
    if (idx >= 0) {
      if (!state.track) state.track = "adult";
      state.stepIndex = idx;
    }
  }

  function goWelcome() {
    state.track = "";
    saveState();
    location.hash = "#/chon-hanh-trinh";
    render();
  }

  function goStep(idx) {
    const bounded = Math.max(0, Math.min(STEPS.length - 1, idx));
    state.track = "adult";
    state.stepIndex = bounded;
    saveState();
    location.hash = "#/" + STEPS[bounded].id;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateChrome() {
    const progressWrap = document.getElementById("header-progress-wrap");
    const dock = document.getElementById("step-dock");
    const badge = document.getElementById("track-badge");
    const segWrap = document.getElementById("step-segments");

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
      badge.textContent = "Người lớn";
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
    const qs = DATA.activities?.[0]?.questionsAdult || [];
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
            onClick: () => goStep(0),
            onKeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                goStep(0);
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
            className: "b02-track-card disabled-track",
            "aria-disabled": "true",
            style: "display:flex;flex-direction:column;justify-content:space-between;min-height:250px;"
          },
          h(
            "div",
            { className: "b02-track-top" },
            h(
              "div",
              null,
              h(
                "span",
                {
                  className: "b02-eyebrow",
                  style: "background:var(--surface);color:var(--ink-muted);border-color:var(--border);"
                },
                studentCard.badge
              ),
              h(
                "h2",
                { style: "font-size:21px;font-weight:800;line-height:1.34;margin:8px 0 0;color:var(--ink-secondary);" },
                studentCard.title
              )
            )
          ),
          h(
            "div",
            { className: "b02-track-footer", style: "color:var(--ink-muted);" },
            h("span", null, studentCard.meta)
          )
        )
      )
    );
  }

  /* -------------------- TRANG 1 / 7: CLIP 1 + CÔNG TẮC TÍN HIỆU -------------------- */
  function renderSignalToggleCard() {
    const tg = DATA.signalToggle;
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
    const vidCfg = DATA.videoAdult || {};
    const chapters = vidCfg.chapters || [];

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
          "Đọc lướt quy định thấy xuôi tai — gặp hộp tai nghe bóc tem Mai kiểm lại trên NotebookLM ra sao?"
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
    const qs = DATA.activities?.[0]?.questionsAdult || [];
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
    const stVid = DATA.studioVideoAdult || {};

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

  /* -------------------- TRANG 4 / 7: CHUẨN BỊ NGUỒN (3 TAB GỌN + HỘP ĐỒ NGHỀ 30S) -------------------- */
  function renderStepSources() {
    const topics = DATA.suggestedTopicsAdult || [];
    const docs = DATA.backupDocs || [];
    const curTab = VALID_SOURCE_TABS.has(state.sourceTab) ? state.sourceTab : "own-files";

    const tabDefs = [
      { id: "own-files", label: "📎 Tệp / link riêng" },
      { id: "sample-docs", label: "📄 3 tài liệu mẫu sẵn" },
      { id: "web-search", label: "🔍 Tìm nguồn trên Web" }
    ];

    let tabBody = null;
    if (curTab === "web-search") {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.52;margin:0;" },
          "Bấm ",
          h("strong", null, "+ New notebook"),
          " trên NotebookLM, gõ chủ đề bạn đang cần học vào ô ",
          h("strong", null, "Search the web for new sources"),
          " → tích chọn 2–3 trang hướng dẫn rõ ràng để nạp vào sổ."
        ),
        h("span", { style: "font-size:12.5px;font-weight:700;color:var(--ink-muted);" }, "Gợi ý chủ đề bấm chọn nhanh:"),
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
                  saveState();
                  await copyTextWithFallback(tp);
                  showToast("Đã điền gợi ý vào Trang 5: “" + tp + "”");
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
            className: "btn-secondary",
            style: "margin-top:4px;text-decoration:none;justify-content:center;"
          },
          "Mở notebooklm.google.com ↗"
        )
      );
    } else if (curTab === "own-files") {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.52;margin:0 0 6px;" },
          "Bấm ",
          h("strong", null, "+ New notebook"),
          " rồi chọn đúng cửa nạp nguồn phù hợp với tài liệu công việc/học tập bạn đang có:"
        ),
        h(
          "ul",
          { style: "margin:0 0 8px 18px;padding:0;font-size:14px;color:var(--ink);line-height:1.52;display:grid;gap:4px;" },
          h("li", null, h("strong", null, "Có tệp PDF / Word / Drive: "), "chọn ", h("strong", null, "Upload files"), " hoặc ", h("strong", null, "Drive"), " để đưa tệp vào sổ."),
          h("li", null, h("strong", null, "Có link Web hoặc YouTube: "), "chọn ", h("strong", null, "Websites"), " rồi dán đường dẫn (video YouTube cần có phụ đề)."),
          h("li", null, h("strong", null, "Có văn bản quy định nội bộ: "), "chọn ", h("strong", null, "Copied text"), " rồi dán trực tiếp và bấm ", h("strong", null, "Insert"), ".")
        ),
        h(
          "a",
          {
            href: "https://notebooklm.google.com/",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn-secondary",
            style: "margin-top:4px;text-decoration:none;justify-content:center;"
          },
          "Mở notebooklm.google.com ↗"
        )
      );
    } else {
      tabBody = h(
        "div",
        { className: "b02-source-panel" },
        h(
          "p",
          { style: "font-size:14.5px;color:var(--ink);line-height:1.52;margin:0;" },
          "Chưa sẵn tệp riêng? Bạn tải bộ ",
          h("strong", null, "3 tài liệu quy định đổi trả Minh Phát Audio"),
          " giống của Mai để thả vào sổ NotebookLM thực hành ngay:"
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
                  state.scqS = "Khách mua tai nghe 10 ngày trước, đã mở hộp, báo lỗi sạc không vào và giục đổi hộp mới ngay tại quầy vì đang vội.";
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
            className: "btn-secondary",
            style: "margin-top:2px;text-decoration:none;justify-content:center;"
          },
          "Mở notebooklm.google.com ↗"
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
        h("span", { className: "b02-eyebrow" }, "Trang 4 / 7 · Hộp Đồ Nghề 30 Giây & Chuẩn Bị Nguồn"),
        h("h1", { style: "font-size:21px;font-weight:800;margin:4px 0 6px;" }, "Tạo cuốn sổ riêng trên NotebookLM với 2–3 tài liệu của bạn"),
        h(
          "p",
          { style: "font-size:13.5px;color:var(--ink-secondary);margin-bottom:8px;" },
          "🔑 Lần đầu mở notebooklm.google.com: giao diện hiện tên mới là Gemini Notebook → đăng nhập bằng Gmail có sẵn → bấm + New notebook → bấm bánh răng ⚙️ góc trên phải chọn Tiếng Việt (Choose your language override) để hộp Studio ra tiếng Việt."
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
          h("summary", null, "🌳 Xem ảnh Sơ đồ tư duy (Mind Map) tiếng Việt thật từ sổ 3 nguồn của Mai ▾"),
          h(
            "ul",
            null,
            h("li", null, h("strong", null, "Nguồn YouTube: "), "NotebookLM đọc phần phụ đề (transcript) của video, vì vậy hãy chọn video có bật phụ đề."),
            h(
              "li",
              null,
              h("strong", null, "Cây Mind Map 3 nhánh xuất từ sổ quy định đổi trả của Mai:"),
              h("img", {
                className: "b02-mindmap-preview-img",
                src: "assets/mindmap-doi-tra-that.png",
                alt: "Sơ đồ tư duy tiếng Việt thật xuất từ NotebookLM của Mai"
              })
            )
          )
        )
      )
    );
  }

  /* -------------------- TRANG 5 / 7: XƯỞNG THỰC HÀNH (GÕ CÁCH HIỂU TRƯỚC -> KIỂM SỐ NHỎ -> TỰ VIẾT LẠI) -------------------- */
  function renderStepLab() {
    const topics = DATA.suggestedTopicsAdult || [];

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
      placeholder: "VD: Khách mua tai nghe 10 ngày trước, đã mở hộp, báo lỗi sạc không vào và giục đổi hộp mới ngay tại quầy.",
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
      placeholder: "VD: Mình đang hiểu khách báo lỗi trong 15 ngày đầu và đang vội thì có thể linh động đổi hộp mới ngay tại quầy.",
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
          state.scqQ = DEFAULT_Q;
          inputQ.value = DEFAULT_Q;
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
          const ok = await copyTextWithFallback(promptText, () => {
            state.showManualPromptBox = true;
          });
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
      placeholder: "VD: Bấm số nhỏ [2] mở Bước 1 Quy trình trực quầy: “Tuyệt đối không hứa đổi mới hay hoàn tiền ngay tại quầy khi kỹ thuật chưa kiểm máy.”",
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
      placeholder:
        "- Quy tắc viết lại theo lời mình: Hộp đã bóc tem phải hỏi rõ đổi ý hay báo lỗi; báo lỗi trong 15 ngày thì lập phiếu BM-TN-01 hẹn kỹ thuật kiểm tối đa 24h làm việc, không đổi ngay tại quầy.\n- Thử thêm 1 ca biến thể bằng Quiz trong Studio: ...",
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
              src: "media/stickers/Sticker-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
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
            src: "media/stickers/Sticker-04-Ghi-Chep-Nghi-Truoc.png",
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

  /* -------------------- TRANG 6 / 7: SUY NGẪM 4F -------------------- */
  function renderStep4F() {
    const fields = [
      {
        key: "f4Facts",
        title: "1. Facts · Việc bạn vừa làm",
        placeholder: "Hôm nay bạn đã nạp mấy tài liệu về việc gì vào sổ NotebookLM và dùng những khung nào?"
      },
      {
        key: "f4Feelings",
        title: "2. Feelings · Cảm giác khi gõ cách hiểu của mình ra trước",
        placeholder: "So với đọc lướt thấy xuôi tai như trước, lúc thấy sổ chỉ ra điểm mình nhớ thiếu bạn cảm thấy thế nào?"
      },
      {
        key: "f4Findings",
        title: "3. Findings · Phát hiện khi bấm con số nhỏ & thử hộp Studio",
        placeholder: "Đoạn gốc nào hoặc câu hỏi Quiz nào làm bạn nhớ chắc điều kiện áp dụng nhất?"
      },
      {
        key: "f4Future",
        title: "4. Future · Áp dụng trong 7 ngày tới",
        placeholder: "Tuần này bạn sẽ mở một sổ NotebookLM riêng cho bộ tài liệu công việc hoặc chủ đề học tập nào?"
      }
    ];

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-card" },
        h("span", { className: "b02-eyebrow" }, "Trang 6 / 7 · Suy ngẫm 4F"),
        h("h1", { style: "font-size:21px;font-weight:800;margin:4px 0 8px;" }, "Nhìn lại bài học từ trường hợp của Mai trên chính việc của bạn"),
        h(
          "details",
          { className: "b02-science-details", style: "margin-bottom:16px;" },
          h("summary", null, "📌 Xem nhanh Tờ Đúc Kết Đã Kiểm Nguồn bạn vừa viết ▾"),
          h("div", { className: "b02-pre-block" }, buildCapstoneText())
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

  /* -------------------- TRANG 7 / 7: THẺ MẢNH GHÉP ĐỒ ÁN CUỐI KHÓA -------------------- */
  function renderStepCapstone() {
    const capstoneStr = buildCapstoneText();
    const unverifiedNotice = !state.verifiedPoint.trim() || !state.finalExplanation.trim();

    const manualTextarea = h("textarea", {
      className: "b02-textarea",
      rows: 6,
      readonly: true,
      value: capstoneStr,
      onClick: (e) => selectAllInTextarea(e.target)
    });

    const manualBox = h(
      "div",
      { style: state.showManualCapstoneBox ? "margin-top:10px;" : "display:none;margin-top:10px;" },
      h("p", { className: "b02-hint", style: "color:var(--ink);font-weight:600;" }, "Nhấn giữ chọn Sao chép (hoặc Ctrl+C / Cmd+C) toàn bộ văn bản dưới đây:"),
      manualTextarea
    );

    return h(
      "div",
      { className: "b02-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b02-capstone-card" },
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:14px;" },
          h(
            "div",
            null,
            h("span", { className: "b02-eyebrow" }, "Trang 7 / 7 · Mảnh ghép Đồ án cuối khóa (Bộ 6–10 trang)"),
            h("h1", { style: "font-size:22px;font-weight:800;margin:4px 0 6px;" }, "Thẻ “Tờ Đúc Kết Đã Kiểm Nguồn” của bạn"),
            h(
              "p",
              { style: "font-size:14px;color:var(--ink-secondary);line-height:1.5;" },
              "Chép thẻ này mang sang Bài 03 (luyện trình bày miệng & phản biện với Gemini Live), Bài 04 (vẽ tranh tình huống) và Bài 05 (đóng thành Cẩm nang trực quan 6–10 trang)."
            )
          ),
          h("img", {
            className: "b02-sticker-avatar",
            src: "media/stickers/Sticker-08-Hai-Tay-Gio-Like.png",
            alt: "Hoàn thành Bài 02 NotebookLM"
          })
        ),
        unverifiedNotice
          ? h(
              "div",
              { className: "b02-warn-banner", style: "margin-top:10px;margin-bottom:0;" },
              "💡 Bạn chưa điền đủ Phần 2 ở Trang 5 (kiểm con số nhỏ & tự viết lại quy tắc) — hãy hoàn tất để Tờ Đúc Kết thật chắc chắn trước khi sang Bài 03 nhé."
            )
          : null,
        h(
          "div",
          { className: "b02-flow-diagram", "aria-label": "Ba nhịp học từ trường hợp của Mai" },
          h(
            "div",
            { className: "b02-flow-node node-warn" },
            h("span", { className: "b02-flow-step-tag" }, "① Đọc xuôi tai ≠ Đã hiểu"),
            h("div", { className: "b02-flow-title" }, "Tự gõ cách hiểu trước"),
            h("div", { className: "b02-flow-desc" }, "Đừng chỉ đọc lướt; tự nêu câu trả lời dự đoán cho ca đang vướng để lộ ngay mắt xích nhớ thiếu.")
          ),
          h("div", { className: "b02-flow-arrow", "aria-hidden": "true" }, "→"),
          h(
            "div",
            { className: "b02-flow-node node-core" },
            h("span", { className: "b02-flow-step-tag" }, "② Hỏi chỗ vướng · Kiểm tận nguồn"),
            h("div", { className: "b02-flow-title" }, "Bấm con số nhỏ [n] & thử Quiz"),
            h("div", { className: "b02-flow-desc" }, "Bấm con số nhỏ cuối câu đối chiếu đoạn gốc và dùng hộp Studio tự khảo tình huống biến thể.")
          ),
          h("div", { className: "b02-flow-arrow", "aria-hidden": "true" }, "→"),
          h(
            "div",
            { className: "b02-flow-node node-lock" },
            h("span", { className: "b02-flow-step-tag" }, "③ Tự nói lại được = Của mình"),
            h("div", { className: "b02-flow-title" }, "Viết gọn theo lời riêng"),
            h("div", { className: "b02-flow-desc" }, "Tự viết lại quy tắc kèm điều kiện áp dụng bằng lời của mình để làm chủ kiến thức lâu dài.")
          )
        ),
        h("div", { className: "b02-pre-block" }, capstoneStr),
        h(
          "div",
          { style: "display:flex;flex-wrap:wrap;gap:10px;" },
          h(
            "button",
            {
              type: "button",
              className: "btn-tactile",
              onClick: async () => {
                const ok = await copyTextWithFallback(capstoneStr, () => {
                  state.showManualCapstoneBox = true;
                });
                if (!ok) {
                  manualBox.style.display = "block";
                  setTimeout(() => selectAllInTextarea(manualTextarea), 30);
                }
                showToast(ok ? "Đã sao chép Thẻ Tờ Đúc Kết Đã Kiểm Nguồn!" : "Hãy sao chép văn bản trong hộp vừa mở bên dưới.");
              }
            },
            "📋 Sao chép Tờ Đúc Kết mang sang Bài 03"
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
      )
    );
  }

  function exportJsonBackup() {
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
        if (hasAnyUserWork(state)) {
          const proceed = confirm("Bài đang làm hiện tại sẽ bị thay thế bằng bản sao lưu. Bạn có chắc muốn tiếp tục?");
          if (!proceed) return;
        }
        state = validatedNext;
        saveState();
        if (state.track) {
          location.hash = "#/" + STEPS[state.stepIndex].id;
        } else {
          location.hash = "#/chon-hanh-trinh";
        }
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
        if (confirm("Xóa toàn bộ nội dung đang lưu trên trình duyệt này để làm lại từ đầu?")) {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch (e) {}
          state = defaultState();
          location.hash = "#/chon-hanh-trinh";
          render();
          showToast("Đã xóa dữ liệu bài làm hiện tại.");
        }
      });
    }

    syncRouteFromHash();
    render();
  });
})();
