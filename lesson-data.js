/* ==========================================================================
   Dữ liệu Bài 02 Mới (v2.0 — 4 Clip Chuyển Tiếp × ~2 Chức Năng/Clip Xen 4 Trạm Câu Hỏi · 6 Chặng)
   depends_on: B02M-B0-v1.2, B02M-B1-v2.0, B02M-B2-ADULT-v2.0, B02M-B2-STUDENT-v2.0
   Từ vựng Cách B: "+ New notebook" = tạo một cuốn sổ NotebookLM mới; nơi chứa nguồn = "cuốn sổ NotebookLM"; AI trả lời = "NotebookLM".
   Factory: Hung-Course-Factory v1.8 (Practice Testing with Explanatory Feedback · Butler 2010)
   ========================================================================== */

window.LESSON_DATA = {
  lessonId: "bai-02-notebooklm-moi",
  lessonBadge: "BÀI 02 · NOTEBOOKLM",
  title: "Tự học chắc quy trình & bài khó cùng NotebookLM",
  storageKeyAdult: "hung_bai02m_adult_v1",
  storageKeyStudent: "hung_bai02m_student_v1",

  /* Màn chào Tầng 1 <= 55 âm tiết (Luật W-01) */
  welcome: {
    badge: "BÀI 02",
    title: "Tự học chắc quy trình & bài khó cùng NotebookLM",
    tracks: [
      {
        id: "adult",
        badge: "NGƯỜI LỚN",
        title: "Hỏi chỗ vướng, kiểm tận nguồn",
        meta: "🎬 4 video · 6 chặng",
        enabled: true
      },
      {
        id: "student",
        badge: "HỌC SINH",
        title: "Ôn chắc bài khó, gỡ chỗ nhầm",
        meta: "🎬 4 video · 6 chặng",
        enabled: true
      }
    ]
  },

  /* Thanh tiến trình trên cùng gom gọn 6 Chặng rõ ràng (0 rối mắt trên điện thoại 375px) */
  stages: [
    { id: "chang-1", shortTitle: "1 · Hiểu nền tảng", firstStepIndex: 0 },
    { id: "chang-2", shortTitle: "2 · Quiz & Thẻ nhớ", firstStepIndex: 2 },
    { id: "chang-3", shortTitle: "3 · Sơ đồ & Bản nghe", firstStepIndex: 4 },
    { id: "chang-4", shortTitle: "4 · Báo cáo & Đóng gói", firstStepIndex: 6 },
    { id: "chang-5", shortTitle: "5 · Tự thực hành", firstStepIndex: 8 },
    { id: "chang-6", shortTitle: "6 · Đúc kết & Sản phẩm", firstStepIndex: 10 }
  ],

  /* 12 màn hình đơn nhiệm (4 cặp Clip -> Câu hỏi hiểu bài + 4 màn Thực hành & Sản phẩm) */
  steps: [
    { id: "clip-1-nen-tang", stageIndex: 0, kind: "video1", shortTitle: "Clip 1 · Tình huống & Kiểm nguồn", nextLabel: "Câu hỏi (4 câu) →" },
    { id: "tram-1-nen-tang", stageIndex: 0, kind: "quiz", activityId: "quiz-station-1-core", shortTitle: "Câu hỏi hiểu nền tảng NotebookLM", nextLabel: "Sang Clip 2 →" },
    { id: "clip-2-quiz-flashcards", stageIndex: 1, kind: "studio-video", clipKey: "clip2", shortTitle: "Clip 2 · Đặt Tiếng Việt, Quiz & Flashcards", nextLabel: "Câu hỏi (2 câu) →" },
    { id: "tram-2-quiz-flashcards", stageIndex: 1, kind: "quiz", activityId: "quiz-station-2-quiz-fc", shortTitle: "Câu hỏi hiểu bài · Quiz & Flashcards", nextLabel: "Sang Clip 3 →" },
    { id: "clip-3-mindmap-audio", stageIndex: 2, kind: "studio-video", clipKey: "clip3", shortTitle: "Clip 3 · Mind Map & Audio Overview", nextLabel: "Câu hỏi (2 câu) →" },
    { id: "tram-3-mindmap-audio", stageIndex: 2, kind: "quiz", activityId: "quiz-station-3-mm-ao", shortTitle: "Câu hỏi hiểu bài · Mind Map & Bản nghe", nextLabel: "Sang Clip 4 →" },
    { id: "clip-4-reports-dong-goi", stageIndex: 3, kind: "studio-video", clipKey: "clip4", shortTitle: "Clip 4 · Báo cáo, Đóng gói & Đúc kết", nextLabel: "Câu hỏi (2 câu) →" },
    { id: "tram-4-reports-dong-goi", stageIndex: 3, kind: "quiz", activityId: "quiz-station-4-rep-sd", shortTitle: "Câu hỏi hiểu bài · Báo cáo & Đóng gói", nextLabel: "Thực hành →" },
    { id: "chon-nguon-thuc-hanh", stageIndex: 4, kind: "sources", shortTitle: "Tự chọn nguồn & Thử chức năng", nextLabel: "Tiếp tục →" },
    { id: "hoi-cho-vuong-kiem-nguon", stageIndex: 4, kind: "practice", shortTitle: "Hỏi chỗ vướng & Kiểm con số nhỏ", nextLabel: "Tiếp tục →" },
    { id: "duc-ket-4f", stageIndex: 5, kind: "reflection", shortTitle: "Đúc kết trải nghiệm từ NotebookLM", nextLabel: "Tiếp tục →" },
    { id: "dan-san-pham", stageIndex: 5, kind: "capstone", shortTitle: "Dán sản phẩm hoàn thành", nextLabel: "Hoàn thành ✓" }
  ],

  /* ==================== VIDEO CLIP 1 (NGƯỜI LỚN & HỌC SINH) ==================== */
  videoAdult: {
    src: "media/Bai-02M-Adult-Clip1-720p.mp4?v=29",
    poster: "media/poster-clip1-adult.jpg?v=29",
    vtt: "media/Bai-02M-Adult-Clip1.vtt?v=29",
    durationLabel: "2:34",
    eyebrow: "Chặng 1 / 6 · Clip 1/4: Tình huống thực chiến & Kiểm tận nguồn (2:34)",
    headline: "Đọc lướt quy định thấy xuôi tai — gặp hộp tai nghe bóc tem Mai kiểm lại trên NotebookLM ra sao?",
    bridgeTip:
      "💡 Lưu ý từ vựng cho người mới: Trên giao diện tiếng Anh của Google, nút + New notebook nghĩa là tạo một cuốn sổ NotebookLM mới để chứa riêng tài liệu của một chủ đề.",
    chapters: [
      { label: "0:00 · Ca hộp tai nghe bóc tem", sec: 0 },
      { label: "0:23 · Mở Gemini Notebook & + New notebook", sec: 22.7 },
      { label: "0:54 · Dán 3 quy định vào cuốn sổ NotebookLM", sec: 53.6 },
      { label: "1:11 · Gõ câu hỏi nhờ NotebookLM đối chiếu", sec: 70.9 },
      { label: "1:33 · NotebookLM trả lời chi tiết 2 nhánh", sec: 92.8 },
      { label: "1:52 · Bấm con số nhỏ [2] kiểm đoạn gốc", sec: 112.3 },
      { label: "2:10 · Mở ghi chú bên phải & Xử lý tại quầy", sec: 129.7 }
    ]
  },

  videoStudent: {
    src: "media/Bai-02M-Student-Clip1-720p.mp4?v=29",
    poster: "media/poster-clip1-student.jpg?v=29",
    vtt: "media/Bai-02M-Student-Clip1.vtt?v=29",
    durationLabel: "2:49",
    eyebrow: "Chặng 1 / 6 · Clip 1/4: Tình huống ôn bài & Kiểm tận vở ghi (2:49)",
    headline: "Đọc vở thấy xuôi tai — gặp câu hỏi xe buýt phanh gấp An kiểm lại trên NotebookLM ra sao?",
    bridgeTip:
      "💡 Lưu ý từ vựng cho người mới: Trên giao diện tiếng Anh của Google, nút + New notebook nghĩa là tạo một cuốn sổ NotebookLM mới để gom riêng bài học và vở ghi của một môn.",
    chapters: [
      { label: "0:00 · Đọc vở xuôi tai & Câu xe buýt", sec: 0 },
      { label: "0:30 · Mở Gemini Notebook & + New notebook", sec: 30.5 },
      { label: "1:04 · Dán 3 bài học vào cuốn sổ NotebookLM", sec: 64.2 },
      { label: "1:20 · Gõ cách đang đoán nhờ NotebookLM giải thích", sec: 79.6 },
      { label: "1:43 · Lời giải & Tranh 2 nhịp Chân – Thân", sec: 103.3 },
      { label: "2:08 · Bấm con số nhỏ kiểm dòng vở ghi gốc", sec: 128.2 },
      { label: "2:25 · Mở ghi chú bên phải viết lại quy tắc", sec: 145.0 }
    ]
  },

  /* ==================== 3 CLIP STUDIO CHUYỂN TIẾP (NGƯỜI LỚN · 6 CÔNG CỤ = 2 + 2 + 2) ==================== */
  studioClipsAdult: {
    clip2: {
      id: "b02m-adult-clip2-quizfc",
      eyebrow: "Chặng 2 / 6 · Clip 2/4: Hộp Studio Phần 1 — Tự khảo & Thuộc bài (2:35)",
      durationLabel: "2:35",
      title: "Clip 2 · Đặt Tiếng Việt ⚙️ + Khám phá 1. Quiz & 2. Flashcards",
      bridgeNote:
        "Dựa vào cuốn sổ NotebookLM trong trường hợp của Mai, chúng ta đi chậm từng bước với 2 công cụ đầu tiên: dùng Quiz để tự ra đề thử sức trước ca làm, và dùng Flashcards (thẻ lật 2 mặt) để nhớ chắc bảng giá, quy tắc hay câu hỏi phỏng vấn trong vài phút nghỉ trưa.",
      mobileHint: "📱 Bấm phóng ngang để đọc rõ từng câu hỏi Quiz, nút Explain và mặt thẻ Flashcards tiếng Việt.",
      src: "media/Bai-02M-Adult-Clip2-QuizFC-720p.mp4?v=29",
      poster: "media/poster-clip2-quizfc-adult.jpg?v=29",
      vtt: "media/Bai-02M-Adult-Clip2-QuizFC.vtt?v=29",
      chapters: [
        { label: "0:00 · Giới thiệu ô Quiz & ô Flashcards", sec: 0 },
        { label: "0:13 · Bấm bánh răng ⚙️ đặt Tiếng Việt", sec: 12.7 },
        { label: "0:24 · 1. Ô Quiz · Khi nào nên dùng?", sec: 24.0 },
        { label: "0:47 · Bấm cây bút nhỏ tùy chỉnh đề Quiz", sec: 46.8 },
        { label: "1:11 · Chọn thử câu bẫy & Bấm Explain", sec: 71.4 },
        { label: "1:32 · Bấm con số nhỏ kiểm đoạn gốc", sec: 91.6 },
        { label: "1:44 · 2. Ô Flashcards · Thẻ lật 2 mặt", sec: 104.0 },
        { label: "2:14 · Bấm See answer & Chuyển thẻ tiếp", sec: 133.8 }
      ]
    },
    clip3: {
      id: "b02m-adult-clip3-mmaudio",
      eyebrow: "Chặng 3 / 6 · Clip 3/4: Hộp Studio Phần 2 — Nhìn toàn cảnh & Nghe mọi lúc (1:42)",
      durationLabel: "1:42",
      title: "Clip 3 · Khám phá 3. Mind Map (Tải ảnh sơ đồ) & 4. Audio Overview (Nghe 2 giọng & Tải file)",
      bridgeNote:
        "Gặp hợp đồng hay quy trình chục trang đọc hoa mắt? Chúng ta dùng Mind Map gom thành 1 bức tranh sơ đồ và bấm nút mũi tên tải ảnh PNG về máy gửi nhóm Zalo; lúc bận nấu cơm hay mỏi mắt thì bật Audio Overview nghe 2 giọng trao đổi và tải file âm thanh về điện thoại.",
      mobileHint: "📱 Bấm phóng ngang để thấy rõ nút mũi tên Tải ảnh Mind Map (⬇) và menu Download của thanh phát âm thanh.",
      src: "media/Bai-02M-Adult-Clip3-MindMapAudio-720p.mp4?v=29",
      poster: "media/poster-clip3-mmaudio-adult.jpg?v=29",
      vtt: "media/Bai-02M-Adult-Clip3-MindMapAudio.vtt?v=29",
      chapters: [
        { label: "0:00 · Giới thiệu ô Mind Map & Audio Overview", sec: 0 },
        { label: "0:13 · 3. Ô Mind Map · Cây sơ đồ tư duy", sec: 12.9 },
        { label: "0:40 · Bấm mũi tên ⬇ tải ảnh sơ đồ PNG", sec: 39.9 },
        { label: "0:51 · 4. Ô Audio Overview · Bản nghe 2 giọng", sec: 51.2 },
        { label: "1:07 · Bấm nút Play nghe thử 2 giọng AI", sec: 66.6 },
        { label: "1:34 · Bấm menu ⋮ chọn Download tải file", sec: 94.1 }
      ]
    },
    clip4: {
      id: "b02m-adult-clip4-repoutro",
      eyebrow: "Chặng 4 / 6 · Clip 4/4: Hộp Studio Phần 3 — Đóng gói tài liệu & Đúc kết (1:44)",
      durationLabel: "1:44",
      title: "Clip 4 · Khám phá 5. Reports (Sao chép cẩm nang), 6. Slide Deck (Trang chiếu) & Đúc kết",
      bridgeNote:
        "Khi cần gửi bản tóm tắt quy trình 1 trang trong 10 phút hoặc trình bày cho cả nhóm vào sáng mai, chúng ta dùng Reports (kèm nút Sao chép văn bản để dán sang Google Docs) và Slide Deck (kèm menu Download), luôn nhớ dò lại các con số quan trọng với nguồn gốc trong cuốn sổ NotebookLM.",
      mobileHint: "📱 Bấm phóng ngang để nhìn rõ nút Sao chép trên Reports, sơ đồ Trục Thời Gian trên Slide Deck và menu Download.",
      src: "media/Bai-02M-Adult-Clip4-ReportsOutro-720p.mp4?v=29",
      poster: "media/poster-clip4-repoutro-adult.jpg?v=29",
      vtt: "media/Bai-02M-Adult-Clip4-ReportsOutro.vtt?v=29",
      chapters: [
        { label: "0:00 · Giới thiệu ô Reports & ô Slide Deck", sec: 0 },
        { label: "0:11 · 5. Ô Reports · Gom tệp rời thành cẩm nang", sec: 11.0 },
        { label: "0:33 · Bấm hình 2 tờ giấy sao chép văn bản", sec: 33.1 },
        { label: "0:41 · 6. Ô Slide Deck · Tạo bộ trang chiếu", sec: 40.9 },
        { label: "1:04 · Nút Phát ▶, Tải PDF & Dò nguồn gốc", sec: 64.2 },
        { label: "1:24 · Đúc kết 3 bài học cốt lõi", sec: 84.4 }
      ]
    }
  },

  /* ==================== 3 CLIP STUDIO CHUYỂN TIẾP (HỌC SINH < 18 · 5 CÔNG CỤ + MẸO + NOTE · 0 SLIDE DECK) ==================== */
  studioClipsStudent: {
    clip2: {
      id: "b02m-student-clip2-quizfc",
      eyebrow: "Chặng 2 / 6 · Clip 2/4: Hộp Studio Phần 1 — Tự đố trước giờ thi & Lật thẻ (2:22)",
      durationLabel: "2:22",
      title: "Clip 2 · Đặt Tiếng Việt ⚙️ + Khám phá 1. Quiz & 2. Flashcards",
      bridgeNote:
        "Dựa vào cuốn sổ NotebookLM môn Vật lý 10 của An, chúng ta đi chậm từng bước với 2 công cụ đầu tiên: để NotebookLM ra đề Quiz đố thử trước khi thầy cô đố trên lớp, và dùng Flashcards tạo xấp thẻ công thức / từ vựng lật ôn nhanh trong giờ ra chơi.",
      mobileHint: "📱 Bấm phóng ngang để đọc rõ câu đố đồng xu trong Quiz, nút Explain và mặt thẻ Flashcards Vật lý 10.",
      src: "media/Bai-02M-Student-Clip2-QuizFC-720p.mp4?v=29",
      poster: "media/poster-clip2-quizfc-student.jpg?v=29",
      vtt: "media/Bai-02M-Student-Clip2-QuizFC.vtt?v=29",
      chapters: [
        { label: "0:00 · Giới thiệu ô Quiz & ô Flashcards", sec: 0 },
        { label: "0:14 · Bấm bánh răng ⚙️ đặt Tiếng Việt", sec: 13.5 },
        { label: "0:25 · 1. Ô Quiz · Tự đố trước giờ kiểm tra", sec: 25.3 },
        { label: "0:47 · Bấm cây bút nhỏ gõ câu đố đồng xu", sec: 46.8 },
        { label: "1:10 · Chọn thử câu bẫy & Bấm Explain", sec: 69.5 },
        { label: "1:24 · Bấm con số nhỏ kiểm bài giảng gốc", sec: 84.0 },
        { label: "1:35 · 2. Ô Flashcards · Xấp thẻ lật 2 mặt", sec: 95.2 },
        { label: "2:05 · Bấm See answer & Chuyển thẻ tiếp", sec: 124.8 }
      ]
    },
    clip3: {
      id: "b02m-student-clip3-mmaudio",
      eyebrow: "Chặng 3 / 6 · Clip 3/4: Hộp Studio Phần 2 — Sơ đồ toàn bài & Bản nghe 2 giọng (1:49)",
      durationLabel: "1:49",
      title: "Clip 3 · Khám phá 3. Mind Map (Tải ảnh dán góc học tập) & 4. Audio Overview (Nghe 2 giọng & Tải về)",
      bridgeNote:
        "Ôn cả chương dài sợ rối chữ? Chúng ta bấm Mind Map gom toàn bộ định luật thành 1 cây sơ đồ rồi bấm nút mũi tên tải ảnh PNG về in dán góc bàn học; tối mỏi mắt hay lúc ngồi xe buýt tới trường thì mở Audio Overview nghe 2 giọng trao đổi và tải file về điện thoại.",
      mobileHint: "📱 Bấm phóng ngang để thấy rõ nút mũi tên Tải ảnh Mind Map (⬇) và menu Download của thanh phát âm thanh.",
      src: "media/Bai-02M-Student-Clip3-MindMapAudio-720p.mp4?v=29",
      poster: "media/poster-clip3-mmaudio-student.jpg?v=29",
      vtt: "media/Bai-02M-Student-Clip3-MindMapAudio.vtt?v=29",
      chapters: [
        { label: "0:00 · Giới thiệu ô Mind Map & Audio Overview", sec: 0 },
        { label: "0:13 · 3. Ô Mind Map · Cây sơ đồ toàn bài", sec: 13.4 },
        { label: "0:40 · Bấm mũi tên ⬇ tải ảnh sơ đồ PNG", sec: 40.1 },
        { label: "0:52 · 4. Ô Audio Overview · Bản nghe 2 giọng", sec: 51.6 },
        { label: "1:08 · Bấm nút Play nghe 2 giọng giải thích", sec: 67.7 },
        { label: "1:41 · Bấm menu ⋮ chọn Download tải file", sec: 101.1 }
      ]
    },
    clip4: {
      id: "b02m-student-clip4-repoutro",
      eyebrow: "Chặng 4 / 6 · Clip 4/4: Hộp Studio Phần 3 — Đề cương & Tờ bí kíp 1 trang (1:44)",
      durationLabel: "1:44",
      title: "Clip 4 · Khám phá 5. Reports (Sao chép đề cương) + Mẹo Tờ Bí Kíp 1 Trang (+ Note) & Đúc kết",
      bridgeNote:
        "Công cụ thứ 5 trong hộp Studio của học sinh là Reports giúp gom bài đọc và vở ghi thành tờ đề cương chia sẵn đề mục (kèm nút Sao chép văn bản để dán sang Google Docs). Sau đó, bạn kết hợp mẹo bấm + Note tự viết lại 3 gạch đầu dòng thành Tờ Bí Kíp 1 Trang xem nhanh trước giờ kiểm tra!",
      mobileHint: "📱 Bấm phóng ngang để nhìn rõ nút Sao chép đề cương Reports và Tờ Bí Kíp 1 Trang trong mục + Note.",
      src: "media/Bai-02M-Student-Clip4-ReportsOutro-720p.mp4?v=29",
      poster: "media/poster-clip4-repoutro-student.jpg?v=29",
      vtt: "media/Bai-02M-Student-Clip4-ReportsOutro.vtt?v=29",
      chapters: [
        { label: "0:00 · Giới thiệu ô Reports & Mẹo + Note", sec: 0 },
        { label: "0:14 · 5. Ô Reports · Tạo tờ đề cương ôn tập", sec: 13.9 },
        { label: "0:34 · Bấm hình 2 tờ giấy sao chép đề cương", sec: 34.0 },
        { label: "0:55 · Bấm + Note tự gõ 3 gạch Bí Kíp 1 Trang", sec: 55.0 },
        { label: "1:25 · Ba điều nhớ từ bài ôn của An", sec: 85.3 }
      ]
    }
  },

  /* ==================== CÔNG TẮC ĐỐI CHIẾU DƯỚI CLIP 1 (CHUẨN CÁCH B) ==================== */
  signalToggle: {
    title: "Công tắc đối chiếu hai cách đọc quy định của Mai",
    modeALabel: "Chỉ đọc lướt thấy xuôi tai",
    modeBLabel: "Gõ cách hiểu trước + Bấm số [2] kiểm nguồn + Tự khảo Studio",
    caption:
      "Đối chiếu kết quả xử lý của Mai tại quầy Minh Phát Audio khi chỉ đọc lướt 3 văn bản so với khi nạp vào cuốn sổ NotebookLM để nhờ NotebookLM đối chiếu và kiểm tận đoạn gốc.",
    metrics: [
      {
        label: "1. Gặp hộp tai nghe mua hôm qua nhưng đã bóc tem đòi trả tiền",
        modeAValue: "✕ Suýt nhận hoàn tiền sai",
        modeANote: "Chỉ nhớ mang máng mốc “chưa quá 7 ngày” mà quên điều kiện hộp còn nguyên tem.",
        modeBValue: "✓ Hỏi rõ lý do theo Bước 1",
        modeBNote: "Tách rõ khách chỉ đổi ý hay báo lỗi kỹ thuật; phát hiện tai trái bị rè nên lập phiếu kiểm tra 24h."
      },
      {
        label: "2. Khả năng chỉ ra căn cứ gốc khi cần giải thích",
        modeAValue: "✕ Nhớ mơ hồ, không trỏ được nguồn",
        modeANote: "Không biết điều kiện nằm ở tệp Chính sách hay Quy trình nên dễ lúng túng trước khách.",
        modeBValue: "✓ Bấm số [2] mở đúng dòng gốc",
        modeBNote: "Mở ngay Điều 2.1 Chính sách và Bước 1 Quy trình trực quầy trong cuốn sổ NotebookLM để đối chiếu."
      },
      {
        label: "3. Cách ghi nhớ quy tắc sau khi kiểm xong để áp dụng vững tại quầy",
        modeAValue: "✕ Đóng tài liệu lại là quên dần",
        modeANote: "Không ghi chép lại bằng lời riêng nên gặp khách hỏi dồn rất dễ nhớ lộn điều kiện.",
        modeBValue: "✓ Bấm + Note tự tóm gọn 2 dòng",
        modeBNote: "Tự viết lại quy tắc hỏi lý do và lập phiếu hẹn tối đa 24h bằng chính lời của mình."
      }
    ]
  },

  signalToggleStudent: {
    title: "Công tắc đối chiếu hai cách ôn bài Vật lý của An",
    modeALabel: "Chỉ đọc lướt vở thấy xuôi tai",
    modeBLabel: "Gõ điều đang đoán trước + Bấm số nhỏ kiểm vở + Tự khảo Studio",
    caption:
      "Đối chiếu kết quả ôn bài Định luật I & Quán tính của An khi chỉ đọc lướt vở ghi so với khi gom bài vào cuốn sổ NotebookLM, gõ câu dự đoán và nhờ NotebookLM đối chiếu dòng vở gốc.",
    metrics: [
      {
        label: "1. Khi gặp câu hỏi xe buýt phanh gấp làm người chúi về trước",
        modeAValue: "✕ Đoán có lực đẩy sau lưng",
        modeANote: "Đoán theo cảm tính lúc phanh có lực đẩy người lao tới dù phía sau lưng trống không.",
        modeBValue: "✓ Giải thích rõ Chân chậm – Thân giữ đà",
        modeBNote: "Hiểu rõ sàn xe giữ bàn chân chậm theo xe, còn thân trên giữ đà tiến cũ nên chúi tới."
      },
      {
        label: "2. Căn cứ trong vở ghi trên lớp chỉ ra được",
        modeAValue: "✕ Nhớ mang máng, nhầm quán tính là lực",
        modeANote: "Đọc lướt thấy quen chữ nhưng vẫn gán quán tính thành một lực đẩy vô hình.",
        modeBValue: "✓ Bấm số nhỏ mở đúng dòng vở ghi",
        modeBNote: "Đối chiếu nguyên văn dòng vở ghi trong cuốn sổ NotebookLM: “Quán tính là tính chất giữ đà chuyển động cũ, không phải là một lực.”"
      },
      {
        label: "3. Cách chốt lại kiến thức sau khi kiểm xong dòng vở ghi gốc",
        modeAValue: "✕ Đọc lời giải xong rồi gấp máy",
        modeANote: "Thấy lời giải hợp lý nhưng không tự diễn đạt lại nên hôm sau dễ nhầm như cũ.",
        modeBValue: "✓ Bấm + Note tự viết lại quy tắc",
        modeBNote: "Tự gõ gọn nhịp Chân chậm theo sàn – Thân giữ đà tiến cũ bằng lời của riêng mình."
      }
    ]
  },

  /* ==================== 4 TRẠM CÂU HỎI XEN GIỮA 4 CLIP (4 + 2 + 2 + 2 = 10 CÂU · WORD RATIO <= 1.25x · CÂN BẰNG A/B/C/D) ==================== */
  /* Phân bố đáp án đúng toàn bài (10 câu): [0, 1, 3, 2,  1, 0,  3, 2,  1, 3] -> A:2, B:3, C:2, D:3 */
  activities: [
    /* ---------- TRẠM 1 (SAU CLIP 1): 4 CÂU HIỂU NỀN TẢNG CUỐN SỔ NOTEBOOKLM ---------- */
    {
      id: "quiz-station-1-core",
      kind: "quiz",
      stationTitle: "Chặng 1 / 6 · Kiểm tra hiểu bài sau Clip 1",
      nextBridgeText: "Sang Clip 2 (Quiz & Flashcards) →",
      questionsAdult: [
        {
          id: "st1_q1",
          prompt:
            "Bạn đã quen hỏi Gemini ở Bài 01. Khi bấm + New notebook tạo một cuốn sổ NotebookLM mới ở Bài 02, điểm khác biệt cốt lõi nhất là gì?",
          image: "assets/q1-gemini-vs-notebooklm.png",
          imageAlt: "So sánh khung trò chuyện Gemini ở Bài 01 và cuốn sổ NotebookLM ở Bài 02",
          imageCaption: "Đối chiếu vai trò của Gemini (Bài 01) và cuốn sổ NotebookLM / Gemini Notebook (Bài 02).",
          options: [
            "NotebookLM chỉ bám sát nguồn trong cuốn sổ NotebookLM đó, gắn số dẫn gốc và tạo bài tự ôn.",
            "NotebookLM biết nhiều tin thời sự mới hơn vì tự động lướt khắp mạng mỗi lần bạn đặt câu hỏi.",
            "NotebookLM chỉ là trang Gemini đổi tên và màu nền giao diện, còn cách trả lời thì giống hệt.",
            "NotebookLM tự động quét hết mọi tệp lưu trong máy tính của bạn mà không cần chọn nạp nguồn."
          ],
          answer: 0,
          explanations: [
            "Nút + New notebook tạo ra một cuốn sổ NotebookLM riêng cho chủ đề của bạn; khi hỏi đáp, NotebookLM chỉ bám sát các tài liệu trong cuốn sổ này kèm con số nhỏ dẫn về đoạn gốc.",
            "NotebookLM không phải công cụ lướt tin thời sự tự do; khi trả lời, NotebookLM chỉ dựa vào đúng những nguồn tài liệu bạn đã thêm và tích chọn trong cuốn sổ NotebookLM.",
            "Dù giao diện hiện tên mới Gemini Notebook, công cụ này được thiết kế riêng để gom nguồn vào từng cuốn sổ NotebookLM cố định, tra dẫn đoạn gốc và chuyển đổi tài liệu ở hộp Studio.",
            "NotebookLM chỉ đọc đúng những tệp, đường link hoặc văn bản mà chính tay bạn chủ động thêm vào từng cuốn sổ NotebookLM riêng."
          ]
        },
        {
          id: "st1_q2",
          prompt:
            "Nhìn giao diện 3 khung của cuốn sổ NotebookLM bên dưới, ba khung [1] Trái – [2] Giữa – [3] Phải lần lượt đảm nhiệm việc gì?",
          image: "assets/q2-ba-khung-notebooklm.png",
          imageAlt: "Giao diện cuốn sổ NotebookLM đánh dấu 3 khu vực: 1 Khung Trái, 2 Khung Giữa, 3 Khung Phải",
          imageCaption: "Giao diện mỗi cuốn sổ NotebookLM luôn chia thành 3 khung rõ ràng từ trái sang phải.",
          options: [
            "1 Hỏi đáp với NotebookLM · 2 Giữ tài liệu nguồn · 3 Bộ đồ nghề chuyển đổi tài liệu.",
            "1 Giữ tài liệu nguồn · 2 Hỏi đáp kèm số dẫn · 3 Bộ đồ nghề chuyển đổi tài liệu.",
            "1 Giữ tài liệu nguồn · 2 Hỏi đáp kèm số dẫn · 3 Lưu danh sách các đoạn chat cũ.",
            "1 Lưu các đoạn chat cũ · 2 Hỏi đáp tự do ngoài mạng · 3 Giữ tài liệu nguồn đã nạp."
          ],
          answer: 1,
          explanations: [
            "Bạn bị đảo hai khung đầu: Khung [1] bên trái là nơi giữ tài liệu nguồn (Sources) của cuốn sổ NotebookLM, còn Khung [2] ở giữa mới là nơi đặt câu hỏi cho NotebookLM.",
            "Khung [1] Trái giữ các nguồn tài liệu của cuốn sổ NotebookLM, Khung [2] Giữa để hỏi NotebookLM kèm số dẫn gốc, còn Khung [3] Phải (Studio) là bộ đồ nghề chuyển đổi tài liệu chúng ta sắp học ở Clip 2, 3 và 4.",
            "Khung [3] bên phải không phải nơi lưu lịch sử chat, mà là hộp đồ nghề Studio giúp chuyển đổi tài liệu thành Quiz, Flashcards, Mind Map, Audio Overview, Reports và Slide Deck.",
            "Khác với trang chat thông thường đặt lịch sử ở cột trái, Khung [1] bên trái là kho chứa các tài liệu nguồn mà bạn đã nạp vào cuốn sổ NotebookLM."
          ]
        },
        {
          id: "st1_q3",
          prompt:
            "Khi đọc câu trả lời của NotebookLM ở khung giữa, con số nhỏ như [2] nằm ở cuối câu giúp bạn làm được việc gì?",
          image: "assets/q3-con-so-nho-cuoi-cau.png",
          imageAlt: "Ảnh chụp cận con số nhỏ [2] nằm ở cuối câu trả lời của NotebookLM",
          imageCaption: "Con số nhỏ nằm trong vòng tròn xám ở cuối từng ý trả lời của NotebookLM.",
          options: [
            "Chấm điểm mức độ tin cậy của câu đó, con số càng lớn thì câu trả lời càng đúng.",
            "Đánh số thứ tự gạch đầu dòng để bạn đếm xem câu trả lời có bao nhiêu ý nhỏ.",
            "Báo hiệu NotebookLM đã tự kiểm xong nên bạn cứ yên tâm làm theo, khỏi đọc lại nguồn.",
            "Dẫn thẳng về đoạn văn gốc trong tài liệu đã nạp để bạn bấm vào tự mắt đối chiếu."
          ],
          answer: 3,
          explanations: [
            "Con số nhỏ không phải điểm số tin cậy, mà là nút dẫn tới đúng đoạn trích trong tài liệu nguồn của cuốn sổ NotebookLM.",
            "Đây không phải số thứ tự đếm ý; mỗi con số là một đường dẫn trỏ thẳng về đoạn văn gốc mà NotebookLM vừa dựa vào.",
            "Thấy con số nhỏ chưa có nghĩa là nên làm theo ngay không cần kiểm; bạn vẫn cần bấm vào số đó để xem tài liệu gốc có quy định đúng như vậy không.",
            "Bấm vào con số nhỏ sẽ mở ngay đoạn văn tương ứng trong tài liệu gốc bên cạnh, giúp bạn tự mắt kiểm chứng điều kiện áp dụng trước khi làm thật."
          ]
        },
        {
          id: "st1_q4",
          prompt:
            "Ở 3 clip ngắn tiếp theo, hộp đồ nghề Studio bên phải của cuốn sổ NotebookLM sẽ giúp bạn chuyển đổi bộ tài liệu đã nạp thành những gì?",
          image: "assets/q4-tat-ca-chuc-nang-notebooklm.png",
          imageAlt: "Toàn cảnh cuốn sổ NotebookLM kèm hình phóng to 6 công cụ chính trong hộp Studio bên phải",
          imageCaption: "Sáu công cụ chuyển đổi trong hộp Studio được chia gọn thành 3 clip ngắn tiếp theo (mỗi clip 2 công cụ).",
          options: [
            "Chỉ tóm tắt vài dòng chữ ở khung giữa, còn muốn tạo câu hỏi ôn thì phải sang app khác.",
            "Tự động sửa lại nội dung tệp gốc trong máy tính của bạn và gửi tin nhắn cho khách hàng.",
            "Chuyển thành đề Quiz, thẻ Flashcards, sơ đồ Mind Map, bản nghe 2 giọng, báo cáo và slide.",
            "Trả lời mọi câu hỏi giải trí ngoài mạng xã hội dù không liên quan gì tới tài liệu đã nạp."
          ],
          answer: 2,
          explanations: [
            "Ngoài hỏi đáp ở khung giữa, NotebookLM có nguyên hộp Studio bên phải để chuyển đổi tài liệu sang đủ dạng học và làm việc ngay trong cùng cuốn sổ NotebookLM.",
            "NotebookLM không tự ý sửa tệp gốc trong máy bạn hay nhắn tin thay bạn; công cụ giúp bạn hiểu chắc nguồn và xuất các sản phẩm học tập, báo cáo.",
            "Chuẩn xác! Chúng ta sẽ đi thật chậm qua từng cặp 2 công cụ: Clip 2 học Quiz & Flashcards, Clip 3 học Mind Map & Audio Overview, và Clip 4 học Reports & Slide Deck.",
            "NotebookLM luôn bám chặt vào bộ nguồn trong cuốn sổ NotebookLM của bạn, không dùng để hỏi chuyện phiếm nằm ngoài tài liệu."
          ]
        }
      ],
      questionsStudent: [
        {
          id: "st1_q1",
          prompt:
            "Bạn đã quen hỏi Gemini ở Bài 01. Khi bấm + New notebook tạo một cuốn sổ NotebookLM mới để ôn bài ở Bài 02, điểm khác biệt cốt lõi nhất là gì?",
          image: "assets/q1-gemini-vs-notebooklm.png",
          imageAlt: "So sánh khung trò chuyện Gemini ở Bài 01 và cuốn sổ NotebookLM ở Bài 02",
          imageCaption: "Đối chiếu vai trò của Gemini (Bài 01) và cuốn sổ NotebookLM / Gemini Notebook (Bài 02).",
          options: [
            "NotebookLM chỉ bám sát bài học trong cuốn sổ NotebookLM đó, gắn số dẫn gốc để tự ôn.",
            "NotebookLM biết nhiều tin thời sự mới hơn vì tự động tìm khắp mạng mỗi lần bạn đặt câu.",
            "NotebookLM chỉ là trang Gemini đổi sang tên mới và màu nền khác, cách trả lời giống hệt.",
            "NotebookLM tự động quét hết mọi tệp bài học lưu trong máy bạn mà không cần bấm chọn nạp."
          ],
          answer: 0,
          explanations: [
            "Nút + New notebook tạo một cuốn sổ NotebookLM riêng cho môn học của bạn; khi giải thích bài, NotebookLM chỉ bám sát bài đọc và vở ghi trong cuốn sổ này kèm số nhỏ dẫn về đoạn gốc.",
            "NotebookLM không phải công cụ lướt tin tự do; khi giải bài, NotebookLM chỉ dựa vào đúng bài học và vở ghi bạn đã thêm vào cuốn sổ NotebookLM.",
            "Dù giao diện hiện tên mới Gemini Notebook, công cụ này được thiết kế riêng để gom vở ghi vào từng cuốn sổ NotebookLM cố định, dò dòng gốc và tạo đồ nghề tự ôn.",
            "NotebookLM chỉ đọc đúng những tệp bài học, đường link hoặc đoạn vở ghi mà chính tay bạn chủ động nạp vào từng cuốn sổ NotebookLM riêng."
          ]
        },
        {
          id: "st1_q2",
          prompt:
            "Nhìn giao diện 3 khung của cuốn sổ NotebookLM bên dưới, ba khung [1] Trái – [2] Giữa – [3] Phải lần lượt đảm nhiệm việc gì?",
          image: "assets/q2-ba-khung-student.png",
          imageAlt: "Giao diện cuốn sổ NotebookLM môn Vật lý 10 đánh dấu 1 Khung Trái, 2 Khung Giữa, 3 Khung Phải",
          imageCaption: "Giao diện mỗi cuốn sổ NotebookLM luôn chia thành 3 khung rõ ràng từ trái sang phải.",
          options: [
            "1 Hỏi đáp với NotebookLM · 2 Giữ bài học và vở ghi · 3 Bộ đồ nghề chuyển đổi bài học.",
            "1 Giữ bài học và vở ghi · 2 Hỏi đáp kèm số dẫn · 3 Bộ đồ nghề chuyển đổi bài học.",
            "1 Giữ bài học và vở ghi · 2 Hỏi đáp kèm số dẫn · 3 Lưu danh sách các đoạn chat cũ.",
            "1 Lưu các đoạn chat cũ · 2 Hỏi đáp tự do ngoài mạng · 3 Giữ bài học và vở ghi đã nạp."
          ],
          answer: 1,
          explanations: [
            "Bạn bị đảo hai khung đầu: Khung [1] bên trái là nơi giữ nguồn bài học (Sources) của cuốn sổ NotebookLM, còn Khung [2] ở giữa mới là nơi đặt câu hỏi cho NotebookLM.",
            "Khung [1] Trái giữ bài học & vở ghi của cuốn sổ NotebookLM, Khung [2] Giữa để hỏi NotebookLM kèm số dẫn gốc, còn Khung [3] Phải (Studio) là bộ đồ nghề tự ôn chúng ta sắp học ở Clip 2, 3 và 4.",
            "Khung [3] bên phải không phải nơi lưu lịch sử chat, mà là hộp đồ nghề Studio chuyển bài ghi thành đề Quiz, thẻ Flashcards, cây Mind Map, bản nghe 2 giọng và đề cương Reports.",
            "Khác với trang chat thông thường đặt lịch sử ở cột trái, Khung [1] bên trái là ngăn chứa bộ bài đọc và vở ghi của cuốn sổ NotebookLM."
          ]
        },
        {
          id: "st1_q3",
          prompt:
            "Khi đọc lời giải thích của NotebookLM ở khung giữa, con số nhỏ nằm ở cuối câu giúp bạn làm việc gì khi ôn bài?",
          image: "assets/q3-con-so-nho-student.png",
          imageAlt: "Ảnh chụp cận con số nhỏ ở cuối câu giải thích bài Vật lý 10 của NotebookLM",
          imageCaption: "Con số nhỏ nằm trong vòng tròn xám ở cuối từng ý giải thích của NotebookLM.",
          options: [
            "Chấm điểm mức độ tin cậy của câu đó, con số càng lớn thì lời giải càng chính xác.",
            "Đánh số thứ tự gạch đầu dòng để bạn đếm xem lời giải có tất cả bao nhiêu ý nhỏ.",
            "Báo hiệu NotebookLM đã kiểm xong xuôi nên bạn cứ chép luôn, khỏi mở lại vở ghi.",
            "Dẫn thẳng về đoạn gốc trong bài học hoặc vở ghi để bạn bấm vào tự mắt đối chiếu."
          ],
          answer: 3,
          explanations: [
            "Con số nhỏ không phải điểm số tin cậy, mà là nút dẫn tới đúng đoạn trích trong bài đọc hoặc vở ghi của cuốn sổ NotebookLM.",
            "Đây không phải số thứ tự đếm ý; mỗi con số trỏ thẳng về đoạn văn gốc trong nguồn bài học mà NotebookLM vừa dựa vào.",
            "Thấy con số nhỏ chưa có nghĩa là chép luôn không cần nghĩ; bạn vẫn cần bấm vào số đó để xem sách và vở ghi trên lớp có dặn đúng như vậy không.",
            "Bấm vào con số nhỏ sẽ mở ngay đoạn tương ứng trong bài học hoặc vở ghi bên cạnh, giúp bạn kiểm chứng chắc chắn định nghĩa trước ngày thi."
          ]
        },
        {
          id: "st1_q4",
          prompt:
            "Trên tài khoản học sinh, qua 3 clip ngắn tiếp theo, hộp Studio bên phải của cuốn sổ NotebookLM sẽ chuyển bộ bài ghi của bạn thành những gì?",
          image: "assets/q4-5-chuc-nang-studio-student.png",
          imageAlt: "Toàn cảnh cuốn sổ NotebookLM môn Vật lý 10 và 5 công cụ mở sẵn trong hộp Studio cho học sinh",
          imageCaption: "Năm công cụ tự ôn trong hộp Studio của học sinh cùng mẹo đóng gói bí kíp sẽ được chia gọn vào 3 clip tiếp theo.",
          options: [
            "Chỉ tóm tắt vài dòng chữ ở khung giữa, còn muốn tạo câu hỏi ôn thì phải sang app khác.",
            "Tự động sửa lại nội dung tệp bài học trong máy bạn và nộp bài tập về nhà cho thầy cô.",
            "Chuyển thành đề Quiz, thẻ Flashcards, cây Mind Map, bản nghe 2 giọng và đề cương Reports.",
            "Trả lời mọi câu hỏi trò chơi ngoài mạng xã hội dù không hề có trong bài học bạn đã nạp."
          ],
          answer: 2,
          explanations: [
            "Ngoài hỏi đáp ở khung giữa, NotebookLM còn có nguyên hộp Studio bên phải để tạo đề trắc nghiệm, thẻ lật, sơ đồ và bản nghe ngay trên bộ vở ghi của bạn.",
            "NotebookLM không tự sửa tệp trong máy hay nộp bài thay bạn; công cụ giúp bạn hiểu thật bản chất và tự khảo bài trước khi kiểm tra.",
            "Chuẩn xác! Chúng ta sẽ đi thật chậm qua từng cặp: Clip 2 học Quiz & Flashcards, Clip 3 học Mind Map & Audio Overview, và Clip 4 học Reports kèm mẹo tạo Tờ Bí Kíp 1 Trang.",
            "NotebookLM luôn bám chặt vào bộ bài học trong cuốn sổ NotebookLM của bạn, không dùng để hỏi chuyện ngoài lề không có trong tài liệu."
          ]
        }
      ]
    },

    /* ---------- TRẠM 2 (SAU CLIP 2): 2 CÂU HIỂU BÀI CỤM 1 (QUIZ & FLASHCARDS) ---------- */
    {
      id: "quiz-station-2-quiz-fc",
      kind: "quiz",
      stationTitle: "Chặng 2 / 6 · Kiểm tra hiểu bài sau Clip 2 (Quiz & Flashcards)",
      nextBridgeText: "Sang Clip 3 (Mind Map & Bản nghe) →",
      questionsAdult: [
        {
          id: "st2_q1",
          prompt:
            "Khi tự thử sức bằng bộ câu hỏi Quiz trên NotebookLM mà lỡ chọn nhầm một phương án bẫy (báo màu đỏ), bạn bấm chuỗi nút nào để hiểu rõ lý do và kiểm tận nguồn gốc?",
          image: "assets/q_st2_quiz_explain.png",
          imageAlt: "Thẻ câu hỏi Quiz báo đỏ phương án sai kèm nút Explain khoanh nổi bật",
          imageCaption: "Ngay bên dưới phương án chọn sai trong Quiz luôn xuất hiện nút Explain.",
          options: [
            " Xóa luôn bộ câu hỏi Quiz đó đi rồi tạo lại một cuốn sổ NotebookLM khác từ đầu.",
            "Bấm nút Explain dưới câu đó để đọc lời giải ở khung giữa, rồi bấm con số nhỏ kiểm đoạn gốc.",
            "Bấm nút bánh răng cài đặt góc trên phải để đổi ngôn ngữ giao diện sang tiếng Anh.",
            "Chép nguyên câu hỏi đó sang tab tìm kiếm ngoài mạng để xem người lạ bình luận đúng sai."
          ],
          answer: 1,
          explanations: [
            "Chọn sai lúc tự ôn chính là cơ hội vàng để phát hiện lỗ hổng kiến thức, bạn không cần xóa bộ Quiz hay tạo lại cuốn sổ NotebookLM mới.",
            "Bấm Explain sẽ đưa câu hỏi sang khung giữa để NotebookLM giải thích cặn kẽ vì sao sai và gắn kèm con số nhỏ dẫn thẳng về điều khoản gốc.",
            "Bánh răng cài đặt chỉ dùng để chọn ngôn ngữ đầu ra Tiếng Việt lúc ban đầu, không phải nút giải thích đáp án trắc nghiệm.",
            "Quy định nội bộ hay tài liệu riêng chỉ nằm trong cuốn sổ NotebookLM của bạn; dùng nút Explain mới đối chiếu đúng nguồn tài liệu gốc bạn đã nạp."
          ]
        },
        {
          id: "st2_q2",
          prompt:
            "Tình huống đời thường nào dưới đây phát huy đúng nhất tác dụng của bộ thẻ lật hai mặt Flashcards trong hộp Studio?",
          image: "assets/q_st2_flashcards.png",
          imageAlt: "Thẻ Flashcards mặt trước hiện câu hỏi kèm nút See answer ở giữa thẻ",
          imageCaption: "Mặt trước thẻ Flashcards giúp bạn tự nhẩm đáp án trước khi bấm See answer lật mặt sau.",
          options: [
            "Tranh thủ vài phút rảnh tự nhẩm mặt trước rồi bấm See answer lật mặt sau để thuộc bảng giá, từ vựng hay câu phỏng vấn.",
            "Dùng để chỉnh sửa màu sắc hình chụp sản phẩm và cắt ghép nhạc nền cho video quảng cáo đăng lên mạng xã hội.",
            "Dùng để tự động gửi email báo cáo tiến độ công việc hàng tuần cho toàn bộ danh sách khách hàng của công ty.",
            "Dùng để thay thế hoàn toàn bước kiểm tra điều khoản gốc trước khi ký các hợp đồng giá trị lớn tại văn phòng."
          ],
          answer: 0,
          explanations: [
            "Cơ chế tự nhẩm câu trả lời ở mặt trước rồi mới bấm See answer lật mặt sau giúp não ghi nhớ cực nhạy các mốc số liệu, bảng giá, câu hỏi phỏng vấn hoặc từ vựng trong vài phút nghỉ ngơi.",
            "Flashcards trong cuốn sổ NotebookLM là bộ thẻ hỏi – đáp bằng chữ trích từ tài liệu nguồn, không phải phần mềm chỉnh ảnh hay dựng video.",
            "NotebookLM là không gian tự học và xử lý tài liệu từ nguồn riêng, không có chức năng tự động gửi email hàng loạt cho khách hàng.",
            "Flashcards giúp bạn thuộc nhanh các quy tắc cốt lõi, còn trước khi ký hợp đồng thật bạn vẫn luôn cần đối chiếu văn bản gốc qua con số nhỏ."
          ]
        }
      ],
      questionsStudent: [
        {
          id: "st2_q1",
          prompt:
            "Khi làm thử đề Quiz trên NotebookLM trước ngày kiểm tra mà chọn nhầm câu bẫy (báo màu đỏ), bạn bấm chuỗi nút nào để hiểu rõ bản chất và dò tận dòng vở ghi gốc?",
          image: "assets/q_st2_quiz_explain_student.png",
          imageAlt: "Thẻ câu hỏi Quiz báo đỏ phương án sai kèm nút Explain",
          imageCaption: "Ngay bên dưới phương án chọn sai trong đề Quiz luôn có nút Explain.",
          options: [
            "Đóng luôn đề Quiz đó lại rồi xóa cuốn sổ NotebookLM đi để khỏi nhìn thấy câu làm sai.",
            "Bấm nút Explain dưới câu đó để xem lời giải ở khung giữa, rồi bấm con số nhỏ dò bài ghi gốc.",
            "Bấm hình bánh răng cài đặt góc trên phải để chuyển toàn bộ câu hỏi sang tiếng nước ngoài.",
            "Chỉ học vẹt chữ cái A, B, C của đáp án màu xanh mà không cần đọc xem vì sao mình nhầm."
          ],
          answer: 1,
          explanations: [
            "Phát hiện câu nhầm lúc tự ôn ở nhà giúp bạn không mất điểm khi thi thật, hoàn toàn không cần xóa đề Quiz hay xóa cuốn sổ NotebookLM.",
            "Bấm Explain giúp NotebookLM giải thích cặn kẽ ở khung giữa vì sao phương án kia sai, kèm con số nhỏ để bạn bấm mở đúng dòng bài giảng hoặc vở ghi gốc.",
            "Bánh răng cài đặt góc trên dùng để khóa ngôn ngữ đầu ra Tiếng Việt, không phải nút giải thích câu hỏi trắc nghiệm.",
            "Nếu chỉ nhìn đáp án xanh để học vẹt chữ cái, khi thầy cô đổi số liệu hoặc đổi cách hỏi trên lớp bạn sẽ rất dễ sập bẫy lại."
          ]
        },
        {
          id: "st2_q2",
          prompt:
            "Khi nào bạn nên bấm mở bộ thẻ lật hai mặt Flashcards từ cuốn sổ NotebookLM của mình?",
          image: "assets/q_st2_flashcards_student.png",
          imageAlt: "Mặt trước thẻ Flashcards kèm nút See answer để lật xem đáp án",
          imageCaption: "Tự nhẩm câu trả lời ở mặt trước rồi bấm See answer lật mặt sau giúp thuộc bài cực nhanh.",
          options: [
            "Tranh thủ giờ ra chơi tự nhẩm mặt trước rồi bấm See answer lật mặt sau để thuộc nhanh công thức, mốc Sử hay từ vựng.",
            "Khi muốn nhờ máy tự vẽ tranh màu nước minh họa bìa báo tường hoặc ghép nhạc cho video kỷ yếu của cả lớp.",
            "Khi muốn máy tự động đăng nhập cổng trường học và làm thay toàn bộ bài tập về nhà mà bạn không cần đọc.",
            "Khi muốn tìm tin tức bóng đá hoặc lịch chiếu phim cuối tuần không hề có trong bộ vở ghi của cuốn sổ NotebookLM."
          ],
          answer: 0,
          explanations: [
            "Thói quen tự nhẩm đáp án ở mặt trước rồi bấm See answer lật mặt sau kiểm tra giúp bạn thuộc làu công thức Lý Hóa, mốc năm Lịch sử hay 20 từ mới Tiếng Anh chỉ trong vài phút giải lao.",
            "Flashcards trong hộp Studio tạo xấp thẻ hỏi – đáp kiến thức từ vở ghi của bạn, không phải công cụ vẽ tranh hay dựng clip nhạc.",
            "Mục tiêu của Flashcards là rèn trí nhớ chủ động để kiến thức vào đầu bạn thật sự, không phải làm hộ bài tập để học đối phó.",
            "Flashcards chỉ trích xuất câu hỏi và đáp án từ chính những bài học bạn đã nạp vào cuốn sổ NotebookLM, không lướt tin giải trí bên ngoài."
          ]
        }
      ]
    },

    /* ---------- TRẠM 3 (SAU CLIP 3): 2 CÂU HIỂU BÀI CỤM 2 (MIND MAP TẢI ẢNH & AUDIO OVERVIEW TẢI FILE) ---------- */
    {
      id: "quiz-station-3-mm-ao",
      kind: "quiz",
      stationTitle: "Chặng 3 / 6 · Kiểm tra hiểu bài sau Clip 3 (Mind Map & Audio Overview)",
      nextBridgeText: "Sang Clip 4 (Báo cáo & Đóng gói) →",
      questionsAdult: [
        {
          id: "st3_q1",
          prompt:
            "Sau khi NotebookLM gom bộ tài liệu dài thành cây sơ đồ tư duy Mind Map, làm thế nào để bạn lưu bức ảnh sơ đồ đó về máy gửi vào nhóm công việc hoặc in ra?",
          image: "assets/q_st3_mindmap_download.png",
          imageAlt: "Cửa sổ Mind Map với nút tròn hình mũi tên tải xuống nằm ngay bên dưới nút dấu trừ thu nhỏ",
          imageCaption: "Dãy nút điều khiển hình tròn nằm ở cạnh trái khung sơ đồ Mind Map.",
          options: [
            "Phải ngồi vẽ lại từng nhánh sơ đồ ra giấy trắng vì Mind Map trên web khóa không cho lưu tệp.",
            "Bấm vào nút + Sources ở cột bên trái để xóa bớt các tài liệu nguồn trong cuốn sổ NotebookLM.",
            "Bấm vào ô nhập câu hỏi ở đáy cột giữa rồi gõ lệnh bắt trình duyệt tự in sơ đồ ra máy in.",
            "Bấm nút tròn có hình mũi tên tải xuống (⬇) nằm ngay dưới dấu trừ ở bên trái khung sơ đồ."
          ],
          answer: 3,
          explanations: [
            "Bạn không cần vẽ lại thủ công; Mind Map của NotebookLM hỗ trợ xuất thẳng bức ảnh sơ đồ `.png` rõ nét về máy chỉ với một cú bấm.",
            "Nút + Sources ở cột trái dùng để thêm tài liệu nguồn mới vào cuốn sổ NotebookLM, không phải nút tải ảnh sơ đồ tư duy.",
            "Ô chat ở cột giữa dùng để hỏi đáp văn bản với NotebookLM, không điều khiển máy in hay tải tệp ảnh sơ đồ.",
            "Ngay dưới nút phóng to (+) và thu nhỏ (−) bên trái khung Mind Map có nút mũi tên tải xuống (⬇) giúp lưu ngay tệp ảnh PNG sắc nét về máy tính hoặc điện thoại."
          ]
        },
        {
          id: "st3_q2",
          prompt:
            "Lúc bận nấu cơm, dọn nhà hay mỏi mắt không tiện nhìn màn hình, bạn dùng công cụ nào để nghe tài liệu như đài trò chuyện và tải file âm thanh về điện thoại ở đâu?",
          image: "assets/q_st3_audio_download.png",
          imageAlt: "Thanh phát Audio Overview ở góc dưới phải khoanh rõ nút menu dấu ba chấm",
          imageCaption: "Thanh phát Audio Overview ở góc dưới bên phải có nút menu dấu ba chấm (⋮).",
          options: [
            "Mở Flashcards rồi để màn hình tự động đọc to từng mặt thẻ bằng hai giọng Nam và Nữ đối đáp.",
            "Mở Mind Map rồi bấm nút dấu cộng phóng to để máy tự phát nhạc nền và giọng đọc tóm tắt.",
            "Mở Audio Overview để nghe 2 giọng trao đổi, rồi bấm dấu ba chấm (⋮) trên thanh phát chọn Download.",
            "Mở bánh răng cài đặt góc trên phải của trang web để tải toàn bộ lịch sử trò chuyện thành tệp nhạc."
          ],
          answer: 2,
          explanations: [
            "Flashcards là bộ thẻ chữ để mắt đọc và tay bấm lật hai mặt, không tạo ra cuộc trò chuyện âm thanh hai giọng đọc.",
            "Mind Map là cây sơ đồ hình ảnh trực quan để nhìn nhanh cấu trúc tổng thể của tài liệu, không có chức năng phát âm thanh.",
            "Audio Overview biến bộ tài liệu trong cuốn sổ NotebookLM thành cuộc trò chuyện hai giọng Nam – Nữ tự nhiên; bấm dấu ba chấm (⋮) trên thanh phát và chọn Download là lưu được file nghe về máy.",
            "Bánh răng cài đặt góc trên phải chỉ dùng để chọn ngôn ngữ đầu ra (như Tiếng Việt), không có chức năng xuất tệp âm thanh."
          ]
        }
      ],
      questionsStudent: [
        {
          id: "st3_q1",
          prompt:
            "Sau khi NotebookLM gom cả chương bài học thành cây sơ đồ tư duy Mind Map, bạn bấm vào đâu để tải tấm ảnh sơ đồ rõ nét về máy in dán góc học tập?",
          image: "assets/q_st3_mindmap_download_student.png",
          imageAlt: "Cửa sổ Mind Map môn Vật lý 10 khoanh rõ nút mũi tên tải xuống dưới nút dấu trừ bên trái",
          imageCaption: "Dãy nút điều khiển hình tròn nằm ở cạnh bên trái khung sơ đồ Mind Map.",
          options: [
            "Phải chép tay lại toàn bộ sơ đồ vì NotebookLM không cho phép học sinh lưu ảnh sơ đồ về máy.",
            "Bấm vào nút + Sources ở khung bên trái để nạp thêm tệp bài đọc mới vào cuốn sổ NotebookLM.",
            "Gõ chữ tải ảnh vào ô hỏi đáp ở đáy khung giữa để trình duyệt tự lưu màn hình vào điện thoại.",
            "Bấm nút tròn có hình mũi tên tải xuống (⬇) nằm ngay dưới dấu trừ ở bên trái khung sơ đồ."
          ],
          answer: 3,
          explanations: [
            "Bạn không cần vẽ lại cực nhọc; Mind Map có sẵn nút tải ảnh PNG nền trắng sắc nét về máy tính hoặc điện thoại trong 1 giây.",
            "Nút + Sources ở khung trái dùng để nạp thêm bài học hoặc vở ghi vào cuốn sổ NotebookLM, không phải nút lưu ảnh sơ đồ.",
            "Ô hỏi đáp ở khung giữa dùng để trao đổi kiến thức bài học với NotebookLM, không phải nơi bấm tải tệp hình ảnh.",
            "Chỉ cần bấm nút tròn hình mũi tên tải xuống (⬇) bên dưới dấu trừ thu nhỏ, tấm ảnh sơ đồ toàn bài sẽ lưu ngay về máy để bạn gửi nhóm bạn hoặc in dán bàn học."
          ]
        },
        {
          id: "st3_q2",
          prompt:
            "Buổi tối ôn bài mỏi mắt hoặc lúc ngồi trên xe buýt tới trường, bạn chọn công cụ nào để nghe bài học như podcast 2 giọng và tải file nghe về điện thoại bằng cách nào?",
          image: "assets/q_st3_audio_download_student.png",
          imageAlt: "Thanh phát Audio Overview môn Vật lý 10 khoanh rõ nút menu dấu ba chấm",
          imageCaption: "Thanh phát Audio Overview ở góc dưới bên phải có nút menu dấu ba chấm (⋮).",
          options: [
            "Chọn Flashcards rồi bấm nút See answer để máy tự phát bài thảo luận hai giọng Nam và Nữ.",
            "Chọn Mind Map rồi bấm vào nhánh chính giữa để nghe hai người dẫn chương trình giảng bài.",
            "Chọn Audio Overview để nghe 2 giọng trao đổi, rồi bấm dấu ba chấm (⋮) trên thanh phát chọn Download.",
            "Chọn hình bánh răng cài đặt góc trên phải để đổi toàn bộ trang vở ghi thành tệp nhạc MP3."
          ],
          answer: 2,
          explanations: [
            "Flashcards là xấp thẻ chữ hai mặt để tự nhẩm công thức và từ vựng, không phải công cụ tạo bài trò chuyện âm thanh.",
            "Mind Map hiển thị cây sơ đồ chia nhánh bằng hình ảnh để nhìn tổng thể chương học, không phát âm thanh hội thoại.",
            "Audio Overview chuyển bộ bài ghi trong cuốn sổ NotebookLM thành cuộc trao đổi hai giọng đọc rất cuốn hút, và mục Download trong dấu ba chấm (⋮) giúp bạn tải file về điện thoại nghe mọi lúc.",
            "Bánh răng cài đặt góc trên phải chỉ dùng để đặt ngôn ngữ đầu ra Tiếng Việt cho hộp Studio, không xuất tệp âm thanh."
          ]
        }
      ]
    },

    /* ---------- TRẠM 4 (SAU CLIP 4): 2 CÂU HIỂU BÀI CỤM 3 (REPORTS & ĐÓNG GÓI + KIỂM NGUỒN CUỐI) ---------- */
    {
      id: "quiz-station-4-rep-sd",
      kind: "quiz",
      stationTitle: "Chặng 4 / 6 · Kiểm tra hiểu bài sau Clip 4 (Đóng gói sản phẩm & Kiểm nguồn)",
      nextBridgeText: "Bắt đầu Tự chọn nguồn thực hành →",
      questionsAdult: [
        {
          id: "st4_q1",
          prompt:
            "Khi cần gửi gấp bản tóm tắt quy trình rõ ràng cho đồng nghiệp, sau khi mở bản tổng hợp trong Reports, bạn bấm nút nào để lấy toàn bộ văn bản sang Google Docs hoặc Word nhanh nhất?",
          image: "assets/q_st4_reports_copy.png",
          imageAlt: "Khung xem Reports khoanh rõ biểu tượng hai tờ giấy Sao chép ở góc trên bên phải",
          imageCaption: "Thanh công cụ góc trên bên phải của bản báo cáo Reports trong hộp Studio.",
          options: [
            "Gõ tay lại từng dòng từ màn hình Reports sang trang Word mới để khỏi bị lỗi phông chữ.",
            "Bấm biểu tượng hai tờ giấy Sao chép ở góc trên phải bản báo cáo rồi dán sang Docs hoặc Word.",
            "Bấm nút + New notebook ở trang chủ để hệ thống tự động đính kèm báo cáo vào email công ty.",
            "Bấm nút thu nhỏ cột Sources bên trái để khóa cứng bản báo cáo không cho phép ai chỉnh sửa."
          ],
          answer: 1,
          explanations: [
            "Gõ tay lại vừa tốn thời gian vừa dễ gõ nhầm số liệu, trong khi Reports đã có sẵn nút chép toàn bộ định dạng đề mục chỉ với 1 chạm.",
            "Biểu tượng hai tờ giấy ở góc trên phải của Reports giúp sao chép trọn vẹn tiêu đề và các mục tóm tắt vào bộ nhớ tạm để bạn dán thẳng sang Google Docs, Word hoặc tin nhắn nhóm.",
            "Nút + New notebook dùng để tạo một cuốn sổ NotebookLM mới cho chủ đề khác, không tự gửi email báo cáo.",
            "Nút đóng mở cột Sources chỉ giúp mở rộng không gian đọc trên màn hình, không xuất nội dung báo cáo ra ngoài."
          ]
        },
        {
          id: "st4_q2",
          prompt:
            "Dù bộ trang chiếu Slide Deck và bản báo cáo Reports do NotebookLM dàn trang trông rất chuyên nghiệp, nguyên tắc vàng nào bạn luôn phải làm trước khi mang đi trình bày thật?",
          image: "assets/q_st4_slide_verify.png",
          imageAlt: "Trang chiếu Slide Deck có sơ đồ trục thời gian và menu tải PDF ở góc trên phải",
          imageCaption: "Bộ trang chiếu Slide Deck có thể chiếu ngay hoặc tải PDF về máy từ menu dấu ba chấm (⋮).",
          options: [
            "Xóa hết các tệp tài liệu nguồn ở cột trái cho cuốn sổ NotebookLM nhẹ bớt trước buổi họp.",
            "Đổi ngôn ngữ đầu ra sang tiếng Anh để các con số trên biểu đồ tự động nhân đôi độ chính xác.",
            "Cứ tải PDF mang đi trình chiếu ngay lập tức vì biểu đồ đẹp nghĩa là số liệu chắc chắn đúng hết.",
            "Luôn đối chiếu lại các con số và điều kiện quan trọng trên slide với tài liệu gốc trong cuốn sổ NotebookLM."
          ],
          answer: 3,
          explanations: [
            "Nếu xóa mất nguồn ở cột trái, bạn sẽ không còn căn cứ gốc trong cuốn sổ NotebookLM để tra cứu và đối chiếu khi đồng nghiệp hỏi kỹ.",
            "Đổi ngôn ngữ hiển thị không thay đổi hay kiểm chứng hộ bạn độ chính xác của các mốc ngày giờ và điều kiện nghiệp vụ.",
            "Trình bày đẹp chưa đồng nghĩa với chuẩn xác 100%; khi tóm tắt ngắn lên slide, máy vẫn có thể lược bớt điều kiện ngoại lệ quan trọng.",
            "Chuẩn nguyên tắc Kiểm cuối! Chỉ mất 1 phút dò lại các mốc ngày, hạn giờ và ngoại lệ trên slide với đoạn gốc trong cuốn sổ NotebookLM là bạn hoàn toàn tự tin bước vào buổi họp. Giờ hãy sang Chặng 5 tự chọn nguồn của bạn nhé!"
          ]
        }
      ],
      questionsStudent: [
        {
          id: "st4_q1",
          prompt:
            "Sau khi bấm Reports để NotebookLM gom bài đọc và vở ghi thành tờ đề cương chia sẵn đề mục, bạn bấm nút nào để đưa toàn bộ đề cương sang Google Docs hoặc Word in ra ôn tập?",
          image: "assets/q_st4_reports_copy_student.png",
          imageAlt: "Khung xem đề cương Reports khoanh rõ biểu tượng hai tờ giấy Sao chép ở góc trên phải",
          imageCaption: "Thanh biểu tượng thao tác nhanh ở góc trên bên phải khung xem đề cương Reports.",
          options: [
            "Ngồi chép tay lại toàn bộ chữ trên màn hình sang trang Word mới vì máy khóa không cho chép.",
            "Bấm biểu tượng hai tờ giấy Sao chép ở góc trên phải tờ đề cương rồi dán sang Docs hoặc Word.",
            "Bấm nút + New notebook ở ngoài trang chủ để máy tự động gửi tệp đề cương ra tiệm in tài liệu.",
            "Bấm nút thu gọn cột Sources bên trái để xóa hết vở ghi cũ khỏi cuốn sổ NotebookLM của bạn."
          ],
          answer: 1,
          explanations: [
            "Bạn không cần gõ lại từ đầu; Reports hỗ trợ sao chép nguyên cấu trúc đề mục và câu hỏi ôn tập chỉ bằng một cú bấm.",
            "Bấm biểu tượng hai tờ giấy ở góc trên phải của tờ đề cương sẽ chép sạch toàn bộ nội dung để bạn dán sang Google Docs hoặc Word, gạch chân phần trọng tâm và in ra học.",
            "Nút + New notebook chỉ dùng để tạo một cuốn sổ NotebookLM mới cho môn học khác, không kết nối với máy in.",
            "Nút thu gọn cột bên trái chỉ mở rộng khung đọc trên màn hình và bạn cũng không nên xóa nguồn vở ghi cần đối chiếu."
          ]
        },
        {
          id: "st4_q2",
          prompt:
            "Sau khi có tờ đề cương từ Reports, mẹo học tập nào ngay trong cuốn sổ NotebookLM giúp kiến thức thật sự biến thành của riêng bạn trước giờ vào phòng thi?",
          image: "assets/q_st4_student_cheatsheet.png",
          imageAlt: "Tờ ghi chú riêng Bí kíp 1 trang trước giờ thi Vật lý 10 được tạo bằng nút + Note",
          imageCaption: "Kết hợp đề cương Reports với một tờ ghi chú + Note tự gõ lại bằng lời của chính bạn.",
          options: [
            "Chỉ đọc lướt tờ đề cương một lượt thấy câu nào cũng xuôi tai quen mắt rồi đóng máy đi ngủ luôn.",
            "Xóa hết vở ghi trên lớp ở cột trái để trong cuốn sổ NotebookLM chỉ còn lại mỗi bản tóm tắt của máy.",
            "Nhờ bạn khác chép hộ tờ đề cương mà không cần tự bấm con số nhỏ kiểm lại công thức trong sách gốc.",
            "Dò kỹ sách vở gốc rồi bấm + Note tự gõ 3 gạch: bẫy dễ nhầm, quy tắc chuẩn và ví dụ thực tế."
          ],
          answer: 3,
          explanations: [
            "Chỉ đọc lướt thấy xuôi tai chính là ảo giác đã thuộc bài mà An từng gặp ở đầu Clip 1 — vào phòng thi gặp câu đổi tình huống sẽ rất dễ lúng túng.",
            "Bạn luôn cần giữ bộ bài học và vở ghi gốc trong cuốn sổ NotebookLM để đối chiếu định nghĩa và công thức chuẩn xác.",
            "Không tự kiểm nguồn gốc và không tự diễn đạt lại bằng lời của mình thì kiến thức vẫn nằm trên giấy chứ chưa vào trí nhớ dài hạn.",
            "Tuyệt vời! Dò kỹ sách vở gốc rồi bấm + Note tự gõ gọn 3 mục (bẫy hay nhầm · bản chất đúng · ví dụ thực tế) thành Tờ Bí Kíp 1 Trang giúp bạn nhớ sâu gấp nhiều lần. Giờ hãy sang Chặng 5 tự chọn môn học bạn thích để thử ngay nhé!"
          ]
        }
      ]
    }
  ],

  suggestedTopicsStudent: [
    "Ôn tập chương khó môn Vật lý, Hóa học hoặc Sinh học hay có câu hỏi bẫy khái niệm",
    "Hệ thống mốc sự kiện Lịch sử, Địa lý hoặc kiến thức Công dân trước kỳ kiểm tra",
    "Tổng hợp ngữ pháp, từ vựng Tiếng Anh hoặc dàn ý đọc hiểu Ngữ văn trên lớp",
    "Tự tìm hiểu một chủ đề khoa học, lập trình hoặc kỹ năng mới từ bài viết và YouTube"
  ],

  defaultQuestionStudentQ:
    "Theo bài học và vở ghi trong cuốn sổ NotebookLM này, cách mình đang đoán như trên đã đúng bản chất chưa, mình đang nhầm ở mắt xích nào, và nhờ NotebookLM giải thích rõ kèm con số nhỏ dẫn đoạn gốc giúp mình.",

  backupDocsStudent: [
    {
      title: "Học liệu bài học 01 · Tài liệu ôn tập Vật lý 10 — Định luật I & Quán tính (.txt)",
      file: "tai-lieu/HS-01-Tai-lieu-on-tap-Vat-ly-10.txt"
    },
    {
      title: "Học liệu bài học 02 · Vở ghi trên lớp — Phân biệt nhầm lẫn về Quán tính (.txt)",
      file: "tai-lieu/HS-02-Vo-ghi-tren-lop-Quan-tinh.txt"
    },
    {
      title: "Học liệu bài học 03 · Bản ghi bài giảng xe buýt & thí nghiệm đồng xu (.txt)",
      file: "tai-lieu/HS-03-Ban-ghi-bai-giang-xe-buyt.txt"
    }
  ],

  suggestedTopicsAdult: [
    "Tự học một kỹ năng mới (ngoại ngữ, Excel, giao tiếp, quản lý thời gian...)",
    "Tìm hiểu quy trình công việc, hợp đồng hoặc quy định mới cần nắm chắc",
    "Cẩm nang chăm sóc sức khỏe, dinh dưỡng, nấu ăn hoặc kế hoạch chuyến đi",
    "Tóm tắt & tự ôn một cuốn sách hay hoặc chuỗi video bài giảng YouTube"
  ],

  defaultQuestionQ:
    "Theo các tài liệu trong cuốn sổ NotebookLM này, cách mình đang hiểu như trên đã đúng chưa, có điều kiện hay ngoại lệ nào mình dễ nhầm không, và bước đầu tiên mình cần làm là gì? Nhờ NotebookLM chỉ rõ kèm con số nhỏ dẫn đoạn gốc.",

  backupDocs: [
    {
      title: "Tài liệu bài học 01 · Chính sách đổi trả Minh Phát Audio (.pdf)",
      file: "tai-lieu/01-Chinh-sach-doi-tra-Minh-Phat-Audio.pdf"
    },
    {
      title: "Tài liệu bài học 02 · Quy trình 4 bước tiếp nhận tại quầy (.pdf)",
      file: "tai-lieu/02-Quy-trinh-4-buoc-tiep-nhan-tai-quay.pdf"
    },
    {
      title: "Tài liệu bài học 03 · Mẫu phiếu tiếp nhận kiểm tra BM-TN-01 (.txt)",
      file: "tai-lieu/03-Mau-phieu-tiep-nhan-kiem-tra-BM-TN-01.txt"
    }
  ]
};
