/* ==========================================================================
   Dữ liệu Bài 02 Mới — Tự học chắc quy trình & bài khó cùng NotebookLM
   depends_on: B02M-B0-v1.2, B02M-B1-v1.2, B02M-B2-ADULT-v1.6
   Factory: Hung-Course-Factory v1.8 (Practice Testing with Explanatory Feedback · Butler 2010)
   ========================================================================== */

window.LESSON_DATA = {
  lessonId: "bai-02-notebooklm-moi",
  lessonBadge: "BÀI 02 · NOTEBOOKLM",
  title: "Tự học chắc quy trình & bài khó cùng NotebookLM",
  storageKeyAdult: "hung_bai02m_adult_v1",
  storageKeyStudent: "hung_bai02m_student_v1",

  welcome: {
    badge: "BÀI 02",
    title: "Tự học chắc quy trình & bài khó cùng NotebookLM",
    tracks: [
      {
        id: "adult",
        badge: "NGƯỜI LỚN",
        title: "Hỏi chỗ vướng, kiểm tận nguồn",
        meta: "🎬 2 video · 7 bước",
        enabled: true
      },
      {
        id: "student",
        badge: "HỌC SINH",
        title: "Ôn chắc bài khó, gỡ chỗ nhầm",
        meta: "🎬 2 video · 7 bước",
        enabled: true
      }
    ]
  },

  videoStudent: {
    src: "media/Bai-02M-Student-Clip1-720p.mp4?v=22",
    poster: "media/poster-clip1-student.jpg?v=22",
    vtt: "media/Bai-02M-Student-Clip1.vtt?v=22",
    durationLabel: "2:40",
    headline: "Đọc vở thấy xuôi tai — gặp câu hỏi xe buýt phanh gấp An kiểm lại trên NotebookLM ra sao?",
    chapters: [
      { label: "0:00 · Đọc vở xuôi tai & Câu xe buýt", sec: 0 },
      { label: "0:31 · Mở Gemini Notebook & Các cửa nguồn", sec: 30.5 },
      { label: "0:55 · Dán 3 bài học & vở ghi Vật lý 10", sec: 55.0 },
      { label: "1:06 · Gõ cách mình đang đoán vào ô hỏi", sec: 66.3 },
      { label: "1:35 · Lời giải & Tranh 2 nhịp Chân – Thân", sec: 94.9 },
      { label: "2:00 · Bấm số nhỏ kiểm dòng vở ghi gốc", sec: 119.6 },
      { label: "2:16 · Tự viết lại quy tắc theo lời mình", sec: 136.1 }
    ]
  },

  studioVideoStudent: {
    id: "b02m-clip2-studio-student",
    durationLabel: "3:54",
    bridgeNote:
      "Dựa vào bộ bài ôn Vật lý 10 của An, chúng ta cùng khám phá 5 chức năng chuyển đổi bài học trong hộp Studio mở sẵn trên tài khoản học sinh.",
    title: "Clip 2 · Cùng khám phá 5 bộ đồ nghề tự ôn bài trong hộp Studio của NotebookLM",
    src: "media/Bai-02M-Student-Clip2-Studio-720p.mp4?v=22",
    poster: "media/poster-clip2-student.jpg?v=22",
    vtt: "media/Bai-02M-Student-Clip2-Studio.vtt?v=22",
    chapters: [
      { label: "0:00 · Hộp Studio tự ôn & Đặt Tiếng Việt ⚙️", sec: 0 },
      { label: "0:29 · 1. Quiz & Câu đố tung đồng xu", sec: 28.7 },
      { label: "1:12 · Bấm Explain & Kiểm con số nhỏ", sec: 72.0 },
      { label: "1:38 · 2. Flashcards thẻ ghi nhớ 2 mặt", sec: 98.0 },
      { label: "2:06 · 3. Mind Map cây sơ đồ tư duy", sec: 126.1 },
      { label: "2:29 · 4. Audio Overview & Nghe thử 2 giọng", sec: 148.8 },
      { label: "3:10 · 5. Reports tờ đề cương tổng hợp", sec: 189.6 },
      { label: "3:35 · Ba điều nhớ từ bài ôn của An", sec: 215.4 }
    ]
  },

  videoAdult: {
    src: "media/Bai-02M-Adult-Clip1-720p.mp4?v=18",
    poster: "media/poster-clip1-adult.jpg?v=18",
    vtt: "media/Bai-02M-Adult-Clip1.vtt?v=18",
    durationLabel: "2:18",
    chapters: [
      { label: "0:00 · Ca hộp tai nghe bóc tem", sec: 0 },
      { label: "0:23 · Mở Gemini Notebook & Các cửa nguồn", sec: 22.7 },
      { label: "0:47 · Dán đủ 3 quy định cửa hàng", sec: 47.0 },
      { label: "0:53 · Hỏi chi tiết trường hợp của khách", sec: 53.1 },
      { label: "1:17 · NotebookLM trả lời chi tiết 2 nhánh", sec: 76.7 },
      { label: "1:36 · Giải thích số [2] & Kiểm đoạn gốc", sec: 96.0 },
      { label: "1:53 · Tự viết ghi chú & Xử lý tại quầy", sec: 113.4 }
    ]
  },

  studioVideoAdult: {
    id: "b02m-clip2-studio",
    durationLabel: "3:47",
    bridgeNote:
      "Dựa vào bộ tài liệu trong trường hợp của Mai, chúng ta cùng khám phá từng công cụ chuyển đổi tài liệu trong hộp Studio ở khung bên phải của NotebookLM.",
    title: "Clip 2 · Cùng khám phá trọn bộ đồ nghề chuyển đổi tài liệu trong hộp Studio",
    src: "media/Bai-02M-Adult-Clip2-Studio-720p.mp4?v=20",
    poster: "media/poster-clip2-adult.jpg?v=20",
    vtt: "media/Bai-02M-Adult-Clip2-Studio.vtt?v=20",
    chapters: [
      { label: "0:00 · Hộp Studio là gì & Đặt Tiếng Việt ⚙️", sec: 0 },
      { label: "0:27 · 1. Quiz trắc nghiệm tự kiểm tra", sec: 26.6 },
      { label: "1:06 · Bấm Explain & Kiểm số [2]", sec: 66.5 },
      { label: "1:29 · 2. Flashcards thẻ ghi nhớ 2 mặt", sec: 89.3 },
      { label: "1:56 · 3. Mind Map cây sơ đồ tư duy", sec: 115.5 },
      { label: "2:17 · 4. Audio Overview & Nghe thử 2 giọng", sec: 136.5 },
      { label: "2:51 · 5. Reports báo cáo & cẩm nang", sec: 170.7 },
      { label: "3:06 · 6. Slide Deck bộ trang chiếu", sec: 186.1 },
      { label: "3:31 · Bài học từ trường hợp của Mai", sec: 211.2 }
    ]
  },

  steps: [
    { id: "buoc-1", shortTitle: "Clip 1 & Công tắc" },
    { id: "buoc-2", shortTitle: "Hiểu rõ NotebookLM" },
    { id: "buoc-3", shortTitle: "Clip 2 · Hộp Studio" },
    { id: "buoc-4", shortTitle: "Chọn nguồn & Thử chức năng" },
    { id: "buoc-5", shortTitle: "Hỏi chỗ vướng & Kiểm nguồn" },
    { id: "buoc-6", shortTitle: "Đúc kết từ NotebookLM" },
    { id: "buoc-7", shortTitle: "Dán sản phẩm hoàn thành" }
  ],

  signalToggle: {
    title: "Công tắc đối chiếu hai cách đọc quy định của Mai",
    modeALabel: "Chỉ đọc lướt thấy xuôi tai",
    modeBLabel: "Gõ cách hiểu trước + Bấm số [2] kiểm nguồn + Tự khảo Studio",
    caption:
      "Đối chiếu kết quả xử lý của Mai tại quầy Minh Phát Audio khi chỉ đọc lướt 3 văn bản so với khi dùng NotebookLM để tự thử và kiểm tận đoạn gốc.",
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
        modeBNote: "Mở ngay Điều 2.1 Chính sách và Bước 1 Quy trình trực quầy để đối chiếu nguyên văn."
      },
      {
        label: "3. Khi gặp ca khách mua 10 ngày báo lỗi sạc nhưng giục đổi ngay",
        modeAValue: "✕ Dễ mềm lòng hứa đổi mới ngay",
        modeANote: "Thấy khách đang vội nên dễ sập bẫy đổi hộp mới khi kỹ thuật chưa kiểm máy.",
        modeBValue: "✓ Vững vàng lập phiếu hẹn tối đa 24h",
        modeBNote: "Nhờ tự khảo trước bằng Quiz tùy chỉnh và đọc Explain nên nhớ chắc quy tắc không hứa đổi ngay."
      }
    ]
  },

  signalToggleStudent: {
    title: "Công tắc đối chiếu hai cách ôn bài Vật lý của An",
    modeALabel: "Chỉ đọc lướt vở thấy xuôi tai",
    modeBLabel: "Gõ điều đang đoán trước + Bấm số nhỏ kiểm vở + Tự khảo Studio",
    caption:
      "Đối chiếu kết quả ôn bài Định luật I & Quán tính của An khi chỉ đọc lướt vở ghi so với khi gõ câu dự đoán và tự khảo trên NotebookLM.",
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
        modeBNote: "Đối chiếu nguyên văn dòng ghi trên lớp: “Quán tính là tính chất giữ đà chuyển động cũ, không phải là một lực.”"
      },
      {
        label: "3. Khi gặp câu đố biến thể tung đồng xu trên xe chạy thẳng đều",
        modeAValue: "✕ Sập bẫy đoán rơi tụt ra sau tay",
        modeANote: "Tưởng xe chạy tới sẽ bỏ lại đồng xu phía sau khi đồng xu rời khỏi bàn tay.",
        modeBValue: "✓ Hiểu chắc rơi gọn lại lòng bàn tay",
        modeBNote: "Nhờ tự khảo bằng Quiz & Explain nên nắm vững đồng xu vẫn giữ nguyên vận tốc ngang cùng xe."
      }
    ]
  },

  activities: [
    {
      id: "hinge-quiz-bai-02-moi",
      kind: "quiz",
      /* Phân bố đáp án đúng đều 4 vị trí: [0, 1, 3, 2] (A, B, D, C) · Độ dài word ratio <= 1.15x */
      questionsAdult: [
        {
          id: "q1",
          prompt:
            "Bạn đã quen hỏi Gemini ở Bài 01. Điểm khác nhau cốt lõi nhất khi làm việc trong NotebookLM (Gemini Notebook) là gì?",
          image: "assets/q1-gemini-vs-notebooklm.png",
          imageAlt: "So sánh khung trò chuyện đa năng Gemini ở Bài 01 và sổ làm việc theo nguồn NotebookLM ở Bài 02",
          imageCaption: "Đối chiếu vai trò của Gemini (Bài 01) và cuốn sổ NotebookLM / Gemini Notebook (Bài 02).",
          options: [
            "Bám sát bộ tài liệu bạn nạp vào sổ, gắn số dẫn đoạn gốc và tạo bộ bài tự ôn.",
            "Biết nhiều tin tức thời sự mới hơn vì tự động tìm khắp mạng mỗi lần bạn hỏi.",
            "Chỉ là Gemini đổi tên và màu giao diện, còn cách trả lời thì giống hệt nhau.",
            "Tự động quét hết mọi tệp lưu trong máy tính của bạn mà không cần bấm nạp vô."
          ],
          answer: 0,
          explanations: [
            "NotebookLM đóng vai cuốn sổ làm việc xoay quanh chính bộ tài liệu bạn chọn đưa vào, luôn kèm con số nhỏ dẫn về đoạn gốc và bộ công cụ tự học từ nguồn đó.",
            "NotebookLM không phải công cụ lướt tin thời sự tự do; khi trả lời trong sổ, máy chỉ bám vào những nguồn tài liệu bạn đã nạp và tích chọn.",
            "Dù giao diện hiển thị tên mới Gemini Notebook, công cụ này được thiết kế riêng để quản lý sổ tài liệu cố định, tra dẫn đoạn gốc và tạo học liệu trong hộp Studio.",
            "Công cụ chỉ đọc đúng những tệp, đường link hoặc văn bản mà chính tay bạn chủ động chọn nạp vào từng cuốn sổ riêng."
          ]
        },
        {
          id: "q2",
          prompt:
            "Nhìn tấm hình giao diện 3 khung của NotebookLM bên dưới, ba khung [1] Trái – [2] Giữa – [3] Phải lần lượt có chức năng gì?",
          image: "assets/q2-ba-khung-notebooklm.png",
          imageAlt: "Giao diện NotebookLM đánh dấu 3 khu vực: 1 Khung Trái, 2 Khung Giữa, 3 Khung Phải",
          imageCaption: "Giao diện thật của NotebookLM luôn chia thành 3 khung rõ ràng từ trái sang phải.",
          options: [
            "1 Hỏi đáp trên nguồn · 2 Nạp tài liệu riêng · 3 Bộ đồ nghề chuyển đổi tài liệu.",
            "1 Nạp tài liệu riêng · 2 Hỏi đáp kèm số dẫn · 3 Bộ đồ nghề chuyển đổi tài liệu.",
            "1 Nạp tài liệu riêng · 2 Hỏi đáp kèm số dẫn · 3 Lưu giữ lịch sử các đoạn chat cũ.",
            "1 Lưu lịch sử chat cũ · 2 Hỏi đáp tự do ngoài mạng · 3 Nạp tài liệu riêng vào sổ."
          ],
          answer: 1,
          explanations: [
            "Bạn bị đảo vị trí hai khung đầu: Khung [1] bên trái là nơi chứa nguồn tài liệu (Sources), còn Khung [2] ở giữa mới là nơi đặt câu hỏi (Chat).",
            "Khung [1] Trái quản lý các nguồn tài liệu đã thêm vào, Khung [2] Giữa để hỏi đáp chi tiết kèm số dẫn gốc, còn Khung [3] Phải (Studio) là bộ đồ nghề chuyển đổi tài liệu sang Quiz, thẻ nhớ, sơ đồ, bản nghe, báo cáo và slide.",
            "Khung [3] bên phải không phải nơi lưu lịch sử chat, mà là bộ đồ nghề Studio giúp chuyển đổi tài liệu thành câu hỏi Quiz, thẻ Flashcards, sơ đồ Mind Map, bản nghe, báo cáo và trang chiếu.",
            "Khác với giao diện chat thông thường đặt lịch sử hội thoại ở cột trái, Khung [1] bên trái của NotebookLM là kho chứa các tài liệu nguồn của cuốn sổ."
          ]
        },
        {
          id: "q3",
          prompt:
            "Khi đọc câu trả lời ở khung giữa, con số nhỏ như [2] nằm ở cuối câu có chức năng gì?",
          image: "assets/q3-con-so-nho-cuoi-cau.png",
          imageAlt: "Ảnh chụp cận con số nhỏ [2] nằm ở cuối câu trả lời trong NotebookLM",
          imageCaption: "Con số nhỏ nằm trong vòng tròn xám ở cuối từng ý trả lời của NotebookLM.",
          options: [
            "Chấm điểm mức độ tin cậy của câu đó, số càng lớn thì câu trả lời càng đúng.",
            "Đánh số thứ tự gạch đầu dòng để bạn đếm xem câu trả lời có bao nhiêu ý nhỏ.",
            "Báo hiệu máy đã kiểm tra xong xuôi nên bạn cứ yên tâm dùng, khỏi cần đọc lại.",
            "Dẫn thẳng về đoạn gốc trong tài liệu đã nạp để bạn bấm vào kiểm tra đối chiếu."
          ],
          answer: 3,
          explanations: [
            "Con số nhỏ không phải điểm số tin cậy, mà là nút dẫn tới đoạn trích cụ thể trong bộ tài liệu nguồn của bạn.",
            "Đây không phải số thứ tự đếm ý trả lời; mỗi con số là một đường dẫn trỏ thẳng về đoạn văn gốc mà máy vừa dựa vào.",
            "Thấy con số nhỏ chưa có nghĩa là bạn nên tin ngay 100%; bạn vẫn cần tự bấm vào số đó để xem tài liệu gốc có nói đúng như vậy không.",
            "Bấm vào con số nhỏ sẽ mở ngay đoạn văn tương ứng trong tài liệu gốc bên cạnh, giúp bạn tự mắt kiểm chứng trước khi áp dụng."
          ]
        },
        {
          id: "q4",
          prompt:
            "Tổng hợp lại, từ bộ tài liệu bạn đưa vào sổ, tất cả các nhóm chức năng chính mà NotebookLM làm được cho bạn là gì?",
          image: "assets/q4-tat-ca-chuc-nang-notebooklm.png",
          imageAlt: "Toàn cảnh sổ NotebookLM kèm hình phóng to 6 công cụ chính trong hộp Studio bên phải",
          imageCaption: "Toàn cảnh sổ làm việc và 6 công cụ chuyển đổi tài liệu trong hộp Studio chúng ta sắp khám phá ở Clip 2.",
          options: [
            "Chỉ tóm tắt ngắn văn bản ở khung giữa, còn muốn tạo câu hỏi ôn thì qua app khác.",
            "Tự động sửa lại nội dung tệp gốc trong máy bạn và gửi tin nhắn trả lời khách hàng.",
            "Giữ nguồn riêng, hỏi đáp có số dẫn gốc, tạo Quiz, thẻ nhớ, sơ đồ, bản nghe, báo cáo, slide.",
            "Trả lời mọi câu hỏi ngoài mạng xã hội kể cả chuyện không hề có trong tài liệu nạp."
          ],
          answer: 2,
          explanations: [
            "Ngoài tóm tắt và hỏi đáp ở khung giữa, NotebookLM còn có nguyên hộp Studio bên phải để tạo câu hỏi tự khảo, thẻ nhớ, sơ đồ và bản nghe ngay trên cùng bộ nguồn.",
            "NotebookLM không tự ý chỉnh sửa tệp gốc trong máy bạn hay gửi tin nhắn thay bạn; công cụ giúp bạn hiểu chắc tài liệu và xuất bản nháp học tập.",
            "Bạn đã nắm trọn bản đồ công dụng của NotebookLM! Bấm Tiếp tục sang Trang 3 để chúng ta cùng khám phá từng công cụ trong hộp Studio (Quiz, Flashcards, Mind Map, Audio Overview, Reports, Slide Deck) ở Clip 2 nhé.",
            "NotebookLM được thiết kế để bám chặt vào bộ nguồn bạn nạp vào sổ, không dùng để hỏi chuyện phiếm hay tin tức nằm ngoài phạm vi tài liệu."
          ]
        }
      ],
      questionsStudent: [
        {
          id: "q1",
          prompt:
            "Bạn đã quen hỏi Gemini ở Bài 01. Điểm khác nhau cốt lõi nhất khi ôn bài trong NotebookLM (Gemini Notebook) là gì?",
          image: "assets/q1-gemini-vs-notebooklm.png",
          imageAlt: "So sánh khung trò chuyện Gemini ở Bài 01 và sổ ôn bài theo nguồn NotebookLM ở Bài 02",
          imageCaption: "Đối chiếu vai trò của Gemini (Bài 01) và cuốn sổ ôn tập NotebookLM / Gemini Notebook (Bài 02).",
          options: [
            "Chỉ bám sát bài học và vở ghi bạn nạp vào sổ, gắn số dẫn gốc để tự ôn.",
            "Biết nhiều tin tức thời sự mới hơn vì tự động tìm khắp mạng mỗi lần bạn đặt câu.",
            "Chỉ là Gemini đổi sang tên mới và màu nền khác, còn cách trả lời giống hệt nhau.",
            "Tự động quét hết mọi tệp lưu trong máy tính của bạn mà không cần bấm chọn nạp."
          ],
          answer: 0,
          explanations: [
            "NotebookLM đóng vai cuốn sổ ôn bài xoay quanh chính bài đọc và vở ghi bạn đưa vào, luôn kèm con số nhỏ dẫn về đoạn gốc và hộp đồ nghề tự ôn từ nguồn đó.",
            "NotebookLM không phải công cụ lướt tin thời sự tự do; khi giải thích bài trong sổ, máy chỉ bám vào những bài học và vở ghi bạn đã nạp vô.",
            "Dù giao diện hiện tên mới Gemini Notebook, công cụ này được thiết kế riêng để gom bài học cố định, tra dẫn dòng vở gốc và tạo bộ câu hỏi tự ôn trong hộp Studio.",
            "Công cụ chỉ đọc đúng những tệp bài học, đường link hoặc đoạn vở ghi mà chính tay bạn chủ động chọn nạp vào từng cuốn sổ riêng."
          ]
        },
        {
          id: "q2",
          prompt:
            "Nhìn tấm hình giao diện 3 khung của NotebookLM bên dưới, ba khung [1] Trái – [2] Giữa – [3] Phải lần lượt có chức năng gì?",
          image: "assets/q2-ba-khung-student.png",
          imageAlt: "Giao diện sổ ôn Vật lý 10 trên NotebookLM đánh dấu 1 Khung Trái, 2 Khung Giữa, 3 Khung Phải",
          imageCaption: "Giao diện thật của NotebookLM chia thành 3 khung rõ ràng từ trái sang phải.",
          options: [
            "1 Hỏi đáp trên nguồn · 2 Nạp bài học và vở ghi · 3 Bộ đồ nghề chuyển đổi.",
            "1 Nạp bài học và vở ghi · 2 Hỏi đáp kèm số dẫn · 3 Bộ đồ nghề chuyển đổi.",
            "1 Nạp bài học và vở ghi · 2 Hỏi đáp kèm số dẫn · 3 Lưu lịch sử chat cũ.",
            "1 Lưu lịch sử chat cũ · 2 Hỏi đáp tự do ngoài mạng · 3 Nạp vở ghi vào sổ."
          ],
          answer: 1,
          explanations: [
            "Bạn bị đảo vị trí hai khung đầu: Khung [1] bên trái là nơi chứa nguồn bài học (Sources), còn Khung [2] ở giữa mới là nơi gõ câu hỏi (Chat).",
            "Khung [1] Trái giữ bài học & vở ghi đã thêm vào, Khung [2] Giữa để hỏi chỗ đang phân vân kèm con số dẫn gốc, còn Khung [3] Phải (Studio) là bộ đồ nghề chuyển đổi tài liệu thành Quiz, thẻ nhớ, sơ đồ, bản nghe và đề cương.",
            "Khung [3] bên phải không phải nơi lưu lịch sử chat, mà là bộ đồ nghề Studio giúp chuyển đổi bài ghi thành câu hỏi Quiz, thẻ Flashcards, cây Mind Map, bản nghe 2 giọng và tờ đề cương Reports.",
            "Khác với các trang chat thông thường đặt lịch sử ở cột trái, Khung [1] bên trái của NotebookLM là ngăn chứa bộ bài đọc và vở ghi của cuốn sổ."
          ]
        },
        {
          id: "q3",
          prompt:
            "Khi đọc lời giải thích ở khung giữa, con số nhỏ nằm ở cuối câu có chức năng gì giúp bạn ôn bài?",
          image: "assets/q3-con-so-nho-student.png",
          imageAlt: "Ảnh chụp cận con số nhỏ ở cuối câu giải thích bài Vật lý 10 trên NotebookLM",
          imageCaption: "Con số nhỏ ở cuối câu dẫn thẳng về dòng gốc trong bài học hoặc vở ghi bạn đã nạp.",
          options: [
            "Chấm điểm mức độ tin cậy của câu đó, con số càng lớn thì lời giải càng đúng.",
            "Đánh số thứ tự gạch đầu dòng để bạn đếm xem lời giải có bao nhiêu ý nhỏ.",
            "Báo hiệu máy đã kiểm tra xong xuôi nên bạn cứ chép luôn, khỏi cần mở vở lại.",
            "Dẫn thẳng về đoạn gốc trong bài học hoặc vở ghi để bạn bấm vào đối chiếu lại."
          ],
          answer: 3,
          explanations: [
            "Con số nhỏ không phải điểm số tin cậy, mà là nút dẫn tới đúng đoạn trích trong bài đọc hoặc vở ghi của bạn.",
            "Đây không phải số thứ tự đếm ý; mỗi con số trỏ thẳng về đoạn văn gốc trong nguồn tài liệu mà máy vừa dựa vào.",
            "Thấy con số nhỏ chưa có nghĩa là chép luôn không cần nghĩ; bạn vẫn cần bấm vào số đó để xem sách và vở ghi trên lớp có dặn đúng như vậy không.",
            "Bấm vào con số nhỏ sẽ mở ngay đoạn tương ứng trong bài học hoặc vở ghi bên cạnh, giúp bạn tự mắt kiểm chứng định nghĩa trước ngày thi."
          ]
        },
        {
          id: "q4",
          prompt:
            "Trên tài khoản học sinh, từ bộ bài học nạp vào sổ, tất cả các nhóm chức năng chính mà NotebookLM làm được cho bạn là gì?",
          image: "assets/q4-5-chuc-nang-studio-student.png",
          imageAlt: "Toàn cảnh sổ ôn Vật lý 10 và 5 công cụ mở sẵn trong hộp Studio cho học sinh",
          imageCaption: "Toàn cảnh sổ ôn bài và 5 công cụ chuyển đổi bài học trong hộp Studio chúng ta sắp khám phá ở Clip 2.",
          options: [
            "Chỉ tóm tắt ngắn bài đọc ở khung giữa, còn muốn tạo câu hỏi ôn thì qua app khác.",
            "Tự động sửa lại nội dung tệp bài học trong máy bạn và nộp bài tập cho thầy cô.",
            "Giữ nguồn bài học riêng, hỏi đáp có số dẫn, tạo Quiz, thẻ nhớ, sơ đồ, bản nghe, đề cương.",
            "Trả lời mọi câu hỏi ngoài mạng xã hội kể cả chuyện không hề có trong bài bạn nạp."
          ],
          answer: 2,
          explanations: [
            "Ngoài hỏi đáp ở khung giữa, NotebookLM còn có nguyên hộp Studio bên phải để tạo câu hỏi Quiz, thẻ nhớ, sơ đồ, bản nghe và đề cương ngay trên bộ vở ghi của bạn.",
            "NotebookLM không tự ý sửa tệp bài học trong máy hay nộp bài thay bạn; công cụ giúp bạn hiểu thật bản chất và tự khảo trước khi kiểm tra.",
            "Chuẩn xác! Bấm Tiếp tục sang Trang 3 để chúng ta cùng khám phá từng công cụ trong hộp Studio dành cho học sinh (Quiz, Flashcards, Mind Map, Audio Overview và Reports) ở Clip 2 nhé.",
            "NotebookLM được thiết kế để bám chặt vào bộ bài học bạn nạp vào sổ, không dùng để hỏi chuyện ngoài lề không có trong tài liệu."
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
    "Theo bài học và vở ghi trong sổ, cách mình đang đoán như trên đã đúng bản chất chưa, mình đang nhầm ở mắt xích nào, và giải thích rõ kèm con số nhỏ dẫn đoạn gốc giúp mình.",

  backupDocsStudent: [
    {
      title: "Học liệu mẫu 01 · Tài liệu ôn tập Vật lý 10 — Định luật I & Quán tính (.txt)",
      file: "tai-lieu/HS-01-Tai-lieu-on-tap-Vat-ly-10.txt"
    },
    {
      title: "Học liệu mẫu 02 · Vở ghi trên lớp — Phân biệt nhầm lẫn về Quán tính (.txt)",
      file: "tai-lieu/HS-02-Vo-ghi-tren-lop-Quan-tinh.txt"
    },
    {
      title: "Học liệu mẫu 03 · Bản ghi bài giảng xe buýt & thí nghiệm đồng xu (.txt)",
      file: "tai-lieu/HS-03-Ban-ghi-bai-giang-xe-buyt.txt"
    }
  ],

  suggestedTopicsAdult: [
    "Tự học một kỹ năng mới (ngoại ngữ, Excel, giao tiếp, quản lý thời gian...)",
    "Tìm hiểu quy trình công việc, hợp đồng hoặc quy định mới cần nắm chắc",
    "Sổ tay chăm sóc sức khỏe, dinh dưỡng, nấu ăn hoặc kế hoạch chuyến đi",
    "Tóm tắt & tự ôn một cuốn sách hay hoặc chuỗi video bài giảng YouTube"
  ],

  defaultQuestionQ:
    "Theo các tài liệu trong sổ, cách mình đang hiểu như trên đã đúng chưa, có điều kiện hay ngoại lệ nào mình dễ nhầm không, và bước đầu tiên mình cần làm là gì? Chỉ rõ kèm con số nhỏ dẫn đoạn gốc.",

  backupDocs: [
    {
      title: "Tài liệu mẫu 01 · Chính sách đổi trả Minh Phát Audio (.pdf)",
      file: "tai-lieu/01-Chinh-sach-doi-tra-Minh-Phat-Audio.pdf"
    },
    {
      title: "Tài liệu mẫu 02 · Quy trình 4 bước tiếp nhận tại quầy (.pdf)",
      file: "tai-lieu/02-Quy-trinh-4-buoc-tiep-nhan-tai-quay.pdf"
    },
    {
      title: "Tài liệu mẫu 03 · Mẫu phiếu tiếp nhận kiểm tra BM-TN-01 (.txt)",
      file: "tai-lieu/03-Mau-phieu-tiep-nhan-kiem-tra-BM-TN-01.txt"
    }
  ]
};
