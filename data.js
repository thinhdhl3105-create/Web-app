/* =========================================================
   Dữ liệu mẫu — Trợ Lý Giảng Viên
   Hồ sơ: Đỗ Huỳnh Lâm Thịnh — Program Director TT Đa phương tiện
   ========================================================= */

const DATA = {
  user: { name: "Đỗ Huỳnh Lâm Thịnh", role: "Program Director · TT Đa phương tiện", initials: "LT" },
  term: "Học kỳ 2 · Năm học 2025–2026",

  // ---------- MÔN HỌC ----------
  subjects: [
    {
      id: "imc", code: "MK301", name: "Truyền thông Marketing Tích hợp (IMC)",
      type: "course", school: "ĐH Hoa Sen",
      color: "#6366F1", color2: "#8B5CF6", credits: 3, students: 84, groups: 2,
      progress: 64, weeks: "Tuần 8 / 15",
      desc: "Tích hợp quảng cáo, PR, khuyến mãi và digital thành một thông điệp thương hiệu nhất quán.",
      books: [
        { t: "Advertising & Promotion: An IMC Perspective", m: "Giáo trình chính · Belch & Belch" },
        { t: "Bài giảng IMC 2025", m: "Slide nội bộ · 12 chương · PDF" },
        { t: "Tuyển tập case study chiến dịch Việt Nam", m: "Tài liệu tham khảo · PDF" },
      ],
      midterm: "Mô hình truyền thông, định vị thương hiệu, xây dựng creative brief & thông điệp chủ đạo. Tiểu luận nhóm + thi viết 60 phút.",
      final: "Lập kế hoạch IMC hoàn chỉnh: insight, big idea, media plan & đo lường. Bảo vệ đồ án chiến dịch nhóm (40%).",
    },
    {
      id: "brand", code: "MK310", name: "Quản trị Thương hiệu",
      type: "course", school: "UEF",
      color: "#0EA5A4", color2: "#14B8A6", credits: 3, students: 72, groups: 2,
      progress: 58, weeks: "Tuần 8 / 15",
      desc: "Xây dựng và quản trị tài sản thương hiệu: định vị, kiến trúc thương hiệu, trải nghiệm và đo lường brand equity.",
      books: [
        { t: "Strategic Brand Management", m: "Giáo trình chính · Kevin Keller" },
        { t: "Bài giảng Quản trị Thương hiệu", m: "Slide nội bộ · 10 chương · PDF" },
      ],
      midterm: "Định vị thương hiệu, mô hình CBBE (Keller), kiến trúc thương hiệu. Thi viết 60 phút.",
      final: "Brand audit & kế hoạch phát triển thương hiệu cho một doanh nghiệp thực tế. Đồ án nhóm + thuyết trình.",
    },
    {
      id: "digital", code: "MK320", name: "Digital Marketing",
      type: "course", school: "ĐH Hoa Sen",
      color: "#F59E0B", color2: "#F97316", credits: 3, students: 96, groups: 2,
      progress: 70, weeks: "Tuần 10 / 15",
      desc: "Hệ sinh thái tiếp thị số: SEO/SEM, social media, content, performance marketing và phân tích dữ liệu.",
      books: [
        { t: "Digital Marketing", m: "Giáo trình chính · Chaffey & Ellis-Chadwick" },
        { t: "Bài giảng Digital Marketing 2025", m: "Slide nội bộ · 11 chương · PDF" },
      ],
      midterm: "Phễu marketing số, SEO/SEM, content & social media. Bài thực hành lập kế hoạch kênh.",
      final: "Xây dựng & tối ưu một chiến dịch digital end-to-end, đo lường ROI/ROAS. Đồ án nhóm.",
    },
    {
      id: "media", code: "MK330", name: "Chiến lược & Chiến thuật Truyền thông",
      type: "course", school: "Học viện Hàng không VN",
      color: "#EC4899", color2: "#F43F5E", credits: 3, students: 48, groups: 1,
      progress: 46, weeks: "Tuần 6 / 15",
      desc: "Hoạch định truyền thông: chọn kênh, phân bổ ngân sách, reach & frequency và lịch phát sóng.",
      books: [
        { t: "Advertising Media Planning", m: "Giáo trình chính · Sissors & Baron" },
        { t: "Bài giảng Media Strategy & Tactics", m: "Slide nội bộ · 9 chương · PDF" },
      ],
      midterm: "Mục tiêu truyền thông, reach / frequency / GRP, lựa chọn kênh. Thi viết 60 phút.",
      final: "Lập media plan hoàn chỉnh kèm flowchart & ngân sách cho một thương hiệu. Đồ án nhóm.",
    },
    {
      id: "thesis", code: "MK499", name: "Đồ án tốt nghiệp TT Đa phương tiện",
      type: "project", school: "ĐH Hoa Sen", role: "Program Director · điều phối",
      color: "#7C3AED", color2: "#A855F7", credits: 6, students: 32, groups: 11,
      weeks: "HK2 · 2025–2026",
      desc: "Điều phối học phần Đồ án tốt nghiệp toàn chương trình: phân công hướng dẫn & phản biện, quản lý Turnitin, lập hội đồng và lịch bảo vệ.",
      books: [
        { t: "Mẫu đề cương đồ án tốt nghiệp", m: "Biểu mẫu · DOCX" },
        { t: "Phiếu chấm GVHD & phản biện", m: "Biểu mẫu chấm điểm · PDF" },
        { t: "Quy định hình thức trình bày & bảo vệ", m: "Văn bản chương trình · PDF" },
      ],
      coord: [
        { t: "Lập danh sách đề tài & duyệt", done: true, due: "2026-05-20" },
        { t: "Phân công giảng viên hướng dẫn", done: true, due: "2026-05-28" },
        { t: "Phổ biến kế hoạch & mốc thời gian cho SV", done: true, due: "2026-06-02" },
        { t: "Thu & kiểm tra đề cương", done: false, due: "2026-06-12" },
        { t: "Phân công giảng viên phản biện", done: false, due: "2026-06-18" },
        { t: "Tạo tài khoản & lớp Turnitin cho SV", done: false, due: "2026-06-15" },
        { t: "Tổ chức báo cáo tiến độ giữa kỳ", done: false, due: "2026-06-30" },
        { t: "Lập hội đồng & lịch bảo vệ", done: false, due: "2026-07-20" },
        { t: "Tổng hợp điểm & lưu hồ sơ", done: false, due: "2026-08-05" },
      ],
      note: "32 SV · 11 GVHD. Ưu tiên chốt phản biện & mở Turnitin trước tuần 8.",
      topics: [
        { student: "Lê Phúc Thạnh", code: "21MK0112", title: "Độ tin cậy influencer & ý định mua của Gen Z", advisor: "TS. Nguyễn Thanh Tùng", status: "Đang thực hiện" },
        { student: "Trần Gia Hân", code: "21MK0078", title: "Chiến lược thương hiệu cho startup F&B nội địa", advisor: "ThS. Phạm Thị Lan Anh", status: "Đang thực hiện" },
        { student: "Võ Minh Quân", code: "21MK0203", title: "Tác động của UGC đến quyết định mua mỹ phẩm", advisor: "TS. Đỗ Huỳnh Lâm Thịnh", status: "Chờ đề cương" },
        { student: "Đặng Thuỳ Trang", code: "21MK0156", title: "Marketing xanh & lòng trung thành thương hiệu", advisor: "ThS. Lê Quốc Bảo", status: "Đang thực hiện" },
      ],
    },
    {
      id: "capmkt", code: "MK450", name: "Đồ án chuyên ngành Marketing",
      type: "project", school: "UEF", role: "Giảng viên điều phối",
      color: "#0EA5A4", color2: "#22D3EE", credits: 3, students: 45, groups: 15,
      weeks: "HK2 · 2025–2026",
      desc: "Điều phối đồ án chuyên ngành theo nhóm: duyệt đề tài, phân công hướng dẫn, kiểm tra trùng lặp và tổ chức nghiệm thu.",
      books: [
        { t: "Mẫu đăng ký đề tài nhóm", m: "Biểu mẫu · DOCX" },
        { t: "Rubric đánh giá đồ án", m: "Biểu mẫu chấm điểm · PDF" },
      ],
      coord: [
        { t: "Lập danh sách đề tài & duyệt", done: true, due: "2026-05-22" },
        { t: "Phân công giảng viên hướng dẫn", done: false, due: "2026-06-10" },
        { t: "Phổ biến kế hoạch & mốc thời gian cho SV", done: false, due: "2026-06-13" },
        { t: "Thu & kiểm tra đề cương", done: false, due: "2026-06-20" },
        { t: "Tạo tài khoản & lớp Turnitin cho SV", done: false, due: "2026-06-18" },
        { t: "Tổ chức nghiệm thu & chấm điểm", done: false, due: "2026-07-15" },
        { t: "Tổng hợp điểm & lưu hồ sơ", done: false, due: "2026-07-25" },
      ],
      note: "",
      topics: [
        { student: "Nhóm: Minh Quân · Thuỳ Trang", code: "SV2026-03", title: "Hiệu quả truyền thông MXH của thương hiệu thời trang nội địa", advisor: "ThS. Võ Thành Trung", status: "Đang thực hiện" },
        { student: "Nhóm: Khánh Vy · Gia Bảo", code: "SV2026-07", title: "Personalization trong email marketing ngành bán lẻ", advisor: "ThS. Nguyễn Thị Mai", status: "Chờ đề cương" },
        { student: "Nhóm: Hoàng Long · Anh Thư", code: "SV2026-11", title: "KOC và niềm tin thương hiệu trong ngành F&B", advisor: "TS. Đỗ Huỳnh Lâm Thịnh", status: "Đang thực hiện" },
      ],
    },
  ],
  // mẫu các đầu mục công việc điều phối — áp dụng khi tạo môn đồ án/đề án mới
  subjectCoordStages: [
    "Lập danh sách đề tài & duyệt",
    "Phân công giảng viên hướng dẫn",
    "Phân công giảng viên phản biện",
    "Tạo tài khoản & lớp Turnitin cho SV",
    "Phổ biến kế hoạch & mốc thời gian cho SV",
    "Thu & kiểm tra đề cương",
    "Tổ chức báo cáo tiến độ giữa kỳ",
    "Lập hội đồng & lịch bảo vệ",
    "Tổng hợp điểm & lưu hồ sơ",
  ],

  // ---------- LỊCH DẠY (theo khung giờ) ----------
  schedule: {
    days: [
      { key: "T2", label: "Thứ 2", date: "01/06" },
      { key: "T3", label: "Thứ 3", date: "02/06" },
      { key: "T4", label: "Thứ 4", date: "03/06", today: true },
      { key: "T5", label: "Thứ 5", date: "04/06" },
      { key: "T6", label: "Thứ 6", date: "05/06" },
      { key: "T7", label: "Thứ 7", date: "06/06" },
    ],
    hours: { start: 7, end: 18, rowMin: 15 }, // lưới 7:00 → 18:00, mỗi dòng 15 phút
    // các trường đang giảng dạy / thỉnh giảng (để tránh trùng lịch giữa các trường)
    schools: [
      { name: "ĐH Hoa Sen", color: "#6366F1" },
      { name: "UEF", color: "#0EA5A4" },
      { name: "Học viện Hàng không VN", color: "#F59E0B" },
      { name: "VATEL", color: "#EC4899" },
      { name: "HUTECH", color: "#2563EB" },
    ],
    // day: 0=T2 ... 5=T7 · status: 'confirmed' (đã xác nhận dạy) | 'reserved' (giữ chỗ)
    classes: [
      { id: "c1", s: "imc", day: 0, start: "07:00", end: "09:30", room: "NK-A.305", grp: "MK21A", mode: "off", school: "ĐH Hoa Sen", status: "confirmed", note: "Buổi 8 — Creative brief" },
      { id: "c2", s: "digital", day: 0, start: "13:00", end: "15:30", room: "NK-B.210", grp: "MK22B", mode: "off", school: "ĐH Hoa Sen", status: "confirmed", note: "SEO & Social media" },
      { id: "c3", s: "brand", day: 1, start: "09:45", end: "11:30", room: "UEF-A.701", grp: "K18 MKT", mode: "off", school: "UEF", status: "confirmed", note: "Mô hình CBBE" },
      { id: "c4", s: "media", day: 1, start: "15:45", end: "17:30", room: "HK-301", grp: "Lớp HK24", mode: "off", school: "Học viện Hàng không VN", status: "confirmed", note: "" },
      { id: "c5", s: "imc", day: 2, start: "07:00", end: "09:30", room: "NK-A.305", grp: "MK21B", mode: "off", school: "ĐH Hoa Sen", status: "confirmed", note: "Buổi 8 — Creative brief" },
      { id: "c6", s: "digital", day: 2, start: "13:00", end: "15:30", room: "Google Meet", grp: "MK22A", mode: "on", school: "ĐH Hoa Sen", status: "confirmed", note: "Performance marketing" },
      { id: "c7", s: "brand", day: 3, start: "09:45", end: "11:30", room: "UEF-A.701", grp: "K18 MKT", mode: "off", school: "UEF", status: "confirmed", note: "" },
      { id: "c8", s: "media", day: 3, start: "13:00", end: "15:30", room: "HK-301", grp: "Lớp HK24", mode: "off", school: "Học viện Hàng không VN", status: "confirmed", note: "Workshop media plan" },
      { id: "c9", s: "imc", day: 4, start: "09:45", end: "11:30", room: "MS Teams", grp: "MK21A", mode: "on", school: "ĐH Hoa Sen", status: "confirmed", note: "Chữa đồ án nhóm" },
      { id: "c10", s: "digital", day: 4, start: "15:45", end: "17:30", room: "NK-B.210", grp: "MK22B", mode: "off", school: "ĐH Hoa Sen", status: "confirmed", note: "" },
      { id: "c11", s: "brand", day: 5, start: "09:45", end: "11:30", room: "UEF-A.705", grp: "K19 MKT", mode: "off", school: "UEF", status: "confirmed", note: "" },
      { id: "c12", s: "media", day: 2, start: "15:45", end: "17:30", room: "VATEL Campus", grp: "Hospitality", mode: "off", school: "VATEL", status: "reserved", dateFrom: "2026-09-08", dateTo: "2026-12-26", note: "Thỉnh giảng Hospitality Marketing — chờ xác nhận" },
      { id: "c13", s: "brand", day: 4, start: "07:00", end: "09:30", room: "Đang cập nhật", grp: "K2024", mode: "off", school: "HUTECH", status: "reserved", dateFrom: "2026-09-07", dateTo: "2027-01-15", note: "Giữ chỗ thỉnh giảng học kỳ tới" },
    ],
  },

  // ---------- NGHIÊN CỨU KHOA HỌC ----------
  projects: [
    {
      id: "p1", title: "Phá vỡ thói quen sử dụng xăng: Rào cản áp dụng xe máy điện tại Việt Nam dưới tác động điều tiết của chính sách hỗ trợ từ Chính phủ",
      level: "SV NCKH · Euréka", code: "Euréka 2025", status: "Đã nghiệm thu",
      role: "Giảng viên hướng dẫn (Faculty Advisor)", fund: "—", progress: 100,
      start: "01/2025", end: "11/2025",
      members: ["Nguyễn Thị Kiều Diễm", "Lê Phúc Thạnh", "Nguyễn Thị Thuỳ Trang", "Tysah Binti Yahya Binysa"],
      milestone: "Đạt Giải Khuyến khích — Giải thưởng Sinh viên NCKH Euréka 2025",
    },
    {
      id: "p2", title: "Vai trò của vốn nhân lực trong hoạt động xuất khẩu của doanh nghiệp: Bằng chứng từ khu vực ASEAN",
      level: "Cấp Trường", code: "HSU-2024", status: "Đã hoàn thành",
      role: "Đồng tác giả (tác giả thứ 2)", fund: "—", progress: 100,
      start: "2023", end: "2024",
      members: ["Nhóm nghiên cứu Khoa Kinh tế & Quản trị", "Đỗ Huỳnh Lâm Thịnh"],
      milestone: "Đã công bố trên Tạp chí Phát triển & Hội nhập (2024)",
    },
  ],
  // các giai đoạn chuẩn của một bài báo gửi tạp chí / hội nghị (pipeline)
  // current = chỉ số giai đoạn HIỆN TẠI của bài (-1 = bản thảo, chưa nộp)
  paperStages: [
    { label: "Nộp bản thảo",       short: "Nộp bài",   ic: "arrowUp" },      // 0
    { label: "Biên tập tiếp nhận", short: "Biên tập",  ic: "doc2" },         // 1
    { label: "Đang phản biện",     short: "Phản biện", ic: "users" },        // 2
    { label: "Yêu cầu chỉnh sửa",  short: "Chỉnh sửa", ic: "edit" },         // 3
    { label: "Nộp bản chỉnh sửa",  short: "Nộp lại",   ic: "arrowUp" },      // 4
    { label: "Chấp nhận đăng",     short: "Chấp nhận", ic: "checkCircle" },  // 5
    { label: "Đã xuất bản",        short: "Xuất bản",  ic: "award" },        // 6
  ],
  paperTypes: ["Tạp chí quốc tế (Q1/Q2)", "Tạp chí quốc tế (Scopus/ESCI)", "Tạp chí trong nước", "Hội thảo quốc tế", "Hội thảo trong nước"],
  // outcome của mỗi lần nộp 1 tạp chí
  submissionOutcomes: {
    "current":   { label: "Đang xử lý",   tint: "tint-on" },
    "published": { label: "Đã xuất bản",  tint: "tint-income" },
    "accepted":  { label: "Đã chấp nhận", tint: "tint-income" },
    "rejected":  { label: "Bị từ chối",   tint: "tint-expense" },
    "desk":      { label: "Desk-reject",  tint: "tint-expense" },
    "withdrawn": { label: "Đã rút bài",   tint: "tint-grey" },
  },
  papers: [
    {
      id: "pp1", title: "Leveraging ICT for Product Innovation: Insights from Southeast Asian Countries",
      venue: "Intellectual Economics", year: "2025", type: "Tạp chí quốc tế (Scopus/ESCI)",
      authors: "D.H.L. Thinh & cộng sự",
      role: "Đồng tác giả",
      coauthors: ["Đỗ Huỳnh Lâm Thịnh", "Nguyễn Thanh Tùng", "Trần Minh Hoàng"],
      doi: "10.13165/IE-25-19-1-04", link: "",
      track: {
        current: 6, next: null,
        submissions: [{ venue: "Intellectual Economics", type: "Scopus/ESCI", from: "2024", outcome: "published" }],
        events: [
          { date: "10/06/2024", stage: 0, title: "Nộp bản thảo", note: "Intellectual Economics" },
          { date: "20/09/2024", stage: 3, title: "Major revision", note: "Bổ sung dữ liệu Đông Nam Á" },
          { date: "15/01/2025", stage: 5, title: "Chấp nhận đăng", note: "Accepted" },
          { date: "20/03/2025", stage: 6, title: "Xuất bản", note: "2025 issue" },
        ],
      },
    },
    {
      id: "pp2", title: "Internationally Recognized Quality Certification, Human Capital and Process Innovation: The Moderating Role of Informal Competition",
      venue: "International Journal of Innovation Science", year: "2025", type: "Tạp chí quốc tế (Q1/Q2)",
      authors: "D.H.L. Thinh & cộng sự",
      role: "Đồng tác giả",
      coauthors: ["Đỗ Huỳnh Lâm Thịnh", "Phạm Thị Lan Anh", "Lê Quốc Bảo"],
      doi: "10.1108/IJIS-03-2024-0061", link: "",
      track: {
        current: 6, next: null,
        submissions: [{ venue: "International Journal of Innovation Science (Emerald)", type: "Q1/Q2", from: "2024", outcome: "published" }],
        events: [
          { date: "05/05/2024", stage: 0, title: "Nộp bản thảo", note: "Emerald — IJIS" },
          { date: "12/08/2024", stage: 3, title: "Minor revision", note: "Làm rõ biến điều tiết" },
          { date: "30/11/2024", stage: 5, title: "Chấp nhận đăng", note: "Accepted" },
          { date: "10/02/2025", stage: 6, title: "Xuất bản online", note: "Ahead-of-print" },
        ],
      },
    },
    {
      id: "pp3", title: "Tác động của quản trị xanh đến đổi mới quy trình doanh nghiệp: Vai trò điều tiết của lãnh đạo nữ và kinh nghiệm quản lý",
      venue: "Tạp chí Kinh tế và Dự báo", year: "2025", type: "Tạp chí trong nước",
      authors: "Đỗ Huỳnh Lâm Thịnh & cộng sự",
      role: "Tác giả chính",
      coauthors: ["Đỗ Huỳnh Lâm Thịnh", "Nguyễn Thị Mai", "Võ Thành Trung"],
      doi: "", link: "",
      track: {
        current: 6, next: null,
        submissions: [{ venue: "Tạp chí Kinh tế và Dự báo", type: "Trong nước", from: "2025", outcome: "published" }],
        events: [
          { date: "15/02/2025", stage: 0, title: "Nộp bản thảo", note: "Tạp chí Kinh tế và Dự báo" },
          { date: "10/04/2025", stage: 3, title: "Yêu cầu chỉnh sửa", note: "Theo góp ý phản biện" },
          { date: "28/05/2025", stage: 6, title: "Xuất bản", note: "Số 2025" },
        ],
      },
    },
    {
      id: "pp4", title: "Enhancing Employee's Job Satisfaction in Vietnam: Exploring the Impact of Organizational Commitment, Supervisor Emotional Support and Training",
      venue: "Journal of Social Economics Research", year: "2024", type: "Tạp chí quốc tế (Scopus/ESCI)",
      authors: "D.H.L. Thinh & cộng sự",
      role: "Đồng tác giả",
      coauthors: ["Đỗ Huỳnh Lâm Thịnh", "Đặng Thuỳ Linh", "Trần Gia Bảo"],
      doi: "10.18488/journal.35.2024", link: "",
      track: {
        current: 6, next: null,
        submissions: [{ venue: "Journal of Social Economics Research", type: "Scopus/ESCI", from: "2023", outcome: "published" }],
        events: [
          { date: "20/09/2023", stage: 0, title: "Nộp bản thảo", note: "JSER" },
          { date: "15/01/2024", stage: 4, title: "Nộp bản chỉnh sửa", note: "Sau 2 vòng phản biện" },
          { date: "18/04/2024", stage: 6, title: "Xuất bản", note: "2024 issue" },
        ],
      },
    },
    {
      id: "pp5", title: "Vai trò của vốn nhân lực trong hoạt động xuất khẩu của doanh nghiệp: Bằng chứng từ khu vực ASEAN",
      venue: "Tạp chí Phát triển và Hội nhập", year: "2024", type: "Tạp chí trong nước",
      authors: "Đỗ Huỳnh Lâm Thịnh (tác giả thứ 2)",
      role: "Tác giả thứ 2",
      coauthors: ["Nhóm NC Khoa Kinh tế & Quản trị (chủ trì)", "Đỗ Huỳnh Lâm Thịnh"],
      doi: "", link: "",
      track: {
        current: 6, next: null,
        submissions: [{ venue: "Tạp chí Phát triển và Hội nhập", type: "Trong nước", from: "2024", outcome: "published" }],
        events: [
          { date: "10/03/2024", stage: 0, title: "Nộp bản thảo", note: "Tạp chí Phát triển và Hội nhập" },
          { date: "20/06/2024", stage: 6, title: "Xuất bản", note: "Số 2024 · từ đề tài cấp Trường" },
        ],
      },
    },
    {
      id: "pp6", title: "Evaluate the Impact of Brand Equity on Customer Loyalty in the Alcoholic Beverage Market in Vietnam",
      venue: "Int. Journal of Research in Education Humanities and Commerce", year: "2023", type: "Tạp chí quốc tế (Scopus/ESCI)",
      authors: "D.H.L. Thinh & cộng sự",
      role: "Đồng tác giả",
      coauthors: ["Đỗ Huỳnh Lâm Thịnh", "Nguyễn Hữu Phúc"],
      doi: "10.55677/ijrehc/2023", link: "",
      track: {
        current: 6, next: null,
        submissions: [{ venue: "IJREHC", type: "Quốc tế", from: "2023", outcome: "published" }],
        events: [
          { date: "12/05/2023", stage: 0, title: "Nộp bản thảo", note: "IJREHC" },
          { date: "25/08/2023", stage: 6, title: "Xuất bản", note: "2023 issue" },
        ],
      },
    },
    {
      id: "pp7", title: "Influencer Credibility and Gen Z Purchase Intention in Vietnam: The Mediating Role of Brand Trust",
      venue: "Journal of Marketing Communications", year: "2026", type: "Tạp chí quốc tế (Q1/Q2)",
      authors: "Đỗ Huỳnh Lâm Thịnh & cộng sự",
      role: "Tác giả liên hệ",
      coauthors: ["Đỗ Huỳnh Lâm Thịnh", "Lê Phúc Thạnh (SV NCKH)"],
      doi: "", link: "",
      track: {
        current: 2, next: { label: "Chờ kết quả phản biện vòng 1", due: "30/06/2026" },
        submissions: [
          { venue: "International Journal of Advertising", type: "Q1", from: "10/2025", outcome: "desk", note: "Desk-reject sau 3 tuần — lệch phạm vi (out of scope)" },
          { venue: "Journal of Marketing Communications", type: "Q2 (Scopus)", from: "01/2026", outcome: "current" },
        ],
        events: [
          { date: "02/10/2025", stage: 0, title: "Nộp lần đầu — Int. J. of Advertising", note: "Bị desk-reject (lệch phạm vi)" },
          { date: "15/01/2026", stage: 0, title: "Nộp sang Journal of Marketing Communications", note: "Tạp chí thứ 2 — phù hợp scope hơn" },
          { date: "28/01/2026", stage: 1, title: "Ban biên tập tiếp nhận", note: "Phân công phản biện" },
          { date: "20/02/2026", stage: 2, title: "Đang phản biện", note: "Trạng thái 'Under Review'" },
        ],
      },
    },
  ],
  conferences: [
    { name: "AUN-QA — Kiểm định chất lượng chương trình Marketing", place: "TP. Hồ Chí Minh", date: "2025", role: "Thành viên hội đồng", status: "Đã tham gia" },
    { name: "Euréka 2025 — Giải thưởng Sinh viên NCKH", place: "TP. Hồ Chí Minh", date: "11/2025", role: "Giảng viên hướng dẫn (đạt giải KK)", status: "Đã tham gia" },
    { name: "Hội thảo Khoa học Marketing & Truyền thông 2026", place: "ĐH Hoa Sen", date: "Quý 4 · 2026", role: "Báo cáo viên", status: "Sắp tới" },
  ],

  // ---------- SỰ KIỆN TỔ CHỨC ----------
  eventTypes: {
    "Cuộc thi":            "#6366F1",
    "Showcase":            "#EC4899",
    "Talkshow":            "#0EA5A4",
    "Workshop":            "#F59E0B",
    "Hợp tác thương hiệu": "#7C3AED",
  },
  // mẫu các đầu việc khi tổ chức một sự kiện mới
  eventStages: [
    "Lên concept & kế hoạch tổng thể",
    "Chốt ngân sách & nhà tài trợ",
    "Phân công ban tổ chức (SV)",
    "Truyền thông & mời khách",
    "Chuẩn bị sản xuất / hậu cần",
    "Tổng duyệt chương trình",
    "Tổ chức sự kiện",
    "Tổng kết & báo cáo",
  ],
  events: [
    {
      id: "ev1", title: "TVCreate 2026 — Cuộc thi phim quảng cáo", type: "Cuộc thi",
      role: "Cố vấn chuyên môn (Faculty Advisor)", place: "ĐH Hoa Sen", date: "Quý 2 · 2026",
      when: "2026-05", status: "upcoming",
      tasks: [
        { t: "Lên concept & kế hoạch tổng thể", done: true, due: "2026-03-01" },
        { t: "Chốt ngân sách & nhà tài trợ (Panasonic)", done: true, due: "2026-03-20" },
        { t: "Phân công ban tổ chức (SV)", done: true, due: "2026-04-01" },
        { t: "Truyền thông & mời khách", done: false, due: "2026-05-05" },
        { t: "Chuẩn bị sản xuất / hậu cần", done: false, due: "2026-05-20" },
        { t: "Tổng duyệt chương trình", done: false, due: "2026-06-10" },
        { t: "Tổ chức Gala Final", done: false, due: "2026-06-15" },
        { t: "Tổng kết & báo cáo", done: false, due: "2026-06-25" },
      ],
      note: "Mùa 5 · tài trợ chính Panasonic. Cần chốt MC & hội đồng giám khảo trước truyền thông.",
    },
    {
      id: "ev2", title: "Talkshow Film \"Trùm Sò\"", type: "Talkshow",
      role: "Mentor & MC", place: "ĐH Hoa Sen", date: "2026",
      when: "2026-04", status: "upcoming",
      tasks: [
        { t: "Lên concept & kế hoạch tổng thể", done: true, due: "2026-02-20" },
        { t: "Mời khách mời & đoàn phim", done: true, due: "2026-03-10" },
        { t: "Truyền thông & mở đăng ký", done: false, due: "2026-03-25" },
        { t: "Chuẩn bị kịch bản & hậu cần", done: false, due: "2026-04-05" },
        { t: "Tổ chức talkshow", done: false, due: "2026-04-12" },
        { t: "Tổng kết & báo cáo", done: false, due: "2026-04-18" },
      ],
      note: "Talkshow điện ảnh — vai trò Mentor & MC.",
    },
    {
      id: "ev3", title: "EOS 2025 — End-of-Semester Showcase", type: "Showcase",
      role: "Giám đốc Chương trình", place: "ĐH Hoa Sen · TT Đa phương tiện", date: "2025",
      when: "2025-12", status: "done", tasks: [], note: "Buổi trình chiếu phim cuối kỳ của chương trình Truyền thông Đa phương tiện.",
    },
    {
      id: "ev4", title: "TVCreate 2025 — Grand Final", type: "Cuộc thi",
      role: "Cố vấn chuyên môn (Faculty Advisor)", place: "ĐH Hoa Sen", date: "2025",
      when: "2025-06", status: "done", tasks: [], note: "Chung kết cuộc thi phim quảng cáo thường niên.",
    },
    {
      id: "ev5", title: "Blood Moon Banquet — Filmmaker Talk", type: "Talkshow",
      role: "Tổ chức · Talk Show", place: "ĐH Hoa Sen · 35 năm Hoa Sen", date: "2025",
      when: "2025-05", status: "done", tasks: [], note: "Khách mời: đạo diễn Charlie Nguyễn.",
    },
    {
      id: "ev6", title: "Creative Storytellers — Workshop", type: "Workshop",
      role: "Tổ chức", place: "ĐH Hoa Sen · BO Pictures", date: "2025",
      when: "2025-04", status: "done", tasks: [], note: "Workshop kể chuyện sáng tạo cùng BO Pictures.",
    },
    {
      id: "ev7", title: "Talkshow Film \"Mưa Đỏ\"", type: "Talkshow",
      role: "Mentor & MC", place: "ĐH Hoa Sen", date: "2025",
      when: "2025-03", status: "done", tasks: [], note: "Talkshow điện ảnh — vai trò Mentor & MC.",
    },
    {
      id: "ev8", title: "Hoa Sen × ABC Bakery — Mid-Autumn Festival", type: "Hợp tác thương hiệu",
      role: "Tổ chức · Brand Partnership", place: "Saigon Centre", date: "2022",
      when: "2022-09", status: "done", tasks: [], note: "Activation hợp tác thương hiệu dịp Trung thu.",
    },
    {
      id: "ev9", title: "TVCreate 2022 — Mùa đầu tiên", type: "Cuộc thi",
      role: "Cố vấn chuyên môn (Faculty Advisor)", place: "ĐH Hoa Sen", date: "2022",
      when: "2022-06", status: "done", tasks: [], note: "Mùa đầu tiên của cuộc thi phim quảng cáo TVCreate.",
    },
  ],

  // ---------- CÔNG VIỆC HÀNH CHÍNH ----------
  // today (mốc tính hạn) = 03/06/2026
  adminTypes: {
    "Đề cương":   "#7C3AED",
    "CTĐT":       "#2563EB",
    "Báo cáo":    "#0EA5A4",
    "Nhập điểm":  "#EC4899",
    "Đề thi":     "#F59E0B",
    "Họp":        "#10B981",
    "Hồ sơ":      "#64748B",
    "Khác":       "#94A3B8",
  },
  admin: [
    { id: "a1", title: "Cập nhật đề cương chi tiết môn IMC (MK301) theo CTĐT mới", type: "Đề cương", status: "doing", priority: "Cao", due: "2026-06-10", progress: 60, note: "Cập nhật chuẩn đầu ra & ma trận đánh giá" },
    { id: "a2", title: "Hoàn thiện hồ sơ tự đánh giá AUN-QA chương trình Marketing", type: "CTĐT", status: "review", priority: "Cao", due: "2026-06-08", progress: 85, note: "Chờ hội đồng chương trình phê duyệt bản cuối" },
    { id: "a3", title: "Nhập điểm cuối kỳ môn Digital Marketing (MK320)", type: "Nhập điểm", status: "todo", priority: "Cao", due: "2026-06-05", progress: 0, note: "2 nhóm lớp · hạn cổng nhập điểm" },
    { id: "a4", title: "Biên soạn đề cương Quản trị Thương hiệu (UEF)", type: "Đề cương", status: "doing", priority: "Trung bình", due: "2026-06-12", progress: 40, note: "Bổ sung case study CBBE" },
    { id: "a5", title: "Báo cáo khối lượng giảng dạy HK2 các trường", type: "Báo cáo", status: "todo", priority: "Trung bình", due: "2026-06-15", progress: 0, note: "Hoa Sen · UEF · HVHK" },
    { id: "a6", title: "Ra đề thi cuối kỳ Media Strategy & Tactics (HVHK)", type: "Đề thi", status: "doing", priority: "Trung bình", due: "2026-06-20", progress: 55, note: "Đối chiếu chuẩn đầu ra CLO1–CLO5" },
    { id: "a7", title: "Họp điều phối ban giảng viên TT Đa phương tiện", type: "Họp", status: "todo", priority: "Thấp", due: "2026-06-18", progress: 0, note: "Phòng họp HSU · 14:00" },
    { id: "a8", title: "Lên kế hoạch tổng thể TVCreate 2026 (tài trợ Panasonic)", type: "Khác", status: "todo", priority: "Cao", due: "2026-06-22", progress: 20, note: "Chốt thể lệ, giám khảo, timeline sản xuất" },
    { id: "a9", title: "Kê khai giờ giảng & hồ sơ thi đua năm học 2025–2026", type: "Hồ sơ", status: "done", priority: "Trung bình", due: "2026-05-28", progress: 100, note: "Đã nộp văn phòng chương trình" },
    { id: "a10", title: "Góp ý chuẩn đầu ra (CĐR) chương trình TT Đa phương tiện", type: "CTĐT", status: "done", priority: "Thấp", due: "2026-05-25", progress: 100, note: "Đã gửi biên bản góp ý" },
  ],

  // ---------- ĐỒ ÁN & ĐỀ ÁN (theo dõi công việc lặp lại) ----------
  capstoneTypes: {
    "Đồ án tốt nghiệp": "#6366F1",
    "Khóa luận":         "#EC4899",
    "NCKH sinh viên":    "#F59E0B",
    "Đề án thạc sĩ":     "#0EA5A4",
  },
  // mẫu các mốc công việc lặp lại — áp dụng cho mỗi đồ án mới
  capstoneStages: [
    "Duyệt & chốt tên đề tài",
    "Phê duyệt đề cương chi tiết",
    "Báo cáo tiến độ lần 1",
    "Báo cáo tiến độ lần 2",
    "Kiểm tra bản thảo & góp ý chỉnh sửa",
    "Kiểm tra trùng lặp (Turnitin)",
    "Duyệt báo cáo cuối & ký xác nhận",
    "Chuẩn bị phản biện / bảo vệ",
  ],
  capstone: [
    {
      id: "cap1", student: "Nguyễn Thị Kiều Diễm", code: "21MK0045", type: "NCKH sinh viên",
      title: "Rào cản áp dụng xe máy điện tại Việt Nam dưới tác động chính sách hỗ trợ", term: "Euréka 2025",
      tasks: [
        { t: "Duyệt & chốt tên đề tài", done: true },
        { t: "Phê duyệt đề cương chi tiết", done: true },
        { t: "Báo cáo tiến độ lần 1", done: true },
        { t: "Báo cáo tiến độ lần 2", done: true },
        { t: "Kiểm tra bản thảo & góp ý chỉnh sửa", done: true },
        { t: "Kiểm tra trùng lặp (Turnitin)", done: true },
        { t: "Duyệt báo cáo cuối & ký xác nhận", done: true },
        { t: "Chuẩn bị phản biện / bảo vệ", done: true },
      ],
      note: "Đạt Giải Khuyến khích Euréka 2025. Hồ sơ đã hoàn tất & lưu trữ.",
    },
    {
      id: "cap2", student: "Lê Phúc Thạnh", code: "21MK0112", type: "Đồ án tốt nghiệp",
      title: "Tác động của độ tin cậy influencer tới ý định mua của Gen Z", term: "HK2 · 2025–2026",
      tasks: [
        { t: "Duyệt & chốt tên đề tài", done: true },
        { t: "Phê duyệt đề cương chi tiết", done: true },
        { t: "Báo cáo tiến độ lần 1", done: true },
        { t: "Báo cáo tiến độ lần 2", done: false },
        { t: "Kiểm tra bản thảo & góp ý chỉnh sửa", done: false },
        { t: "Kiểm tra trùng lặp (Turnitin)", done: false },
        { t: "Duyệt báo cáo cuối & ký xác nhận", done: false },
        { t: "Chuẩn bị phản biện / bảo vệ", done: false },
      ],
      note: "Đã thu 220 mẫu khảo sát Gen Z. Cần nhắc SV chạy mô hình SEM trước báo cáo tiến độ 2 (hạn 12/06).",
    },
    {
      id: "cap3", student: "Trần Gia Hân", code: "21MK0078", type: "Khóa luận",
      title: "Xây dựng chiến lược thương hiệu cho startup F&B nội địa", term: "HK2 · 2025–2026",
      tasks: [
        { t: "Duyệt & chốt tên đề tài", done: true },
        { t: "Phê duyệt đề cương chi tiết", done: true },
        { t: "Báo cáo tiến độ lần 1", done: true },
        { t: "Báo cáo tiến độ lần 2", done: true },
        { t: "Kiểm tra bản thảo & góp ý chỉnh sửa", done: true },
        { t: "Kiểm tra trùng lặp (Turnitin)", done: false },
        { t: "Duyệt báo cáo cuối & ký xác nhận", done: false },
        { t: "Chuẩn bị phản biện / bảo vệ", done: false },
      ],
      note: "Bản thảo tốt, định vị thương hiệu rõ. Nhắc nộp Turnitin trước 20/06 và chuẩn bị slide bảo vệ.",
    },
    {
      id: "cap4", student: "Nhóm: Minh Quân · Thuỳ Trang", code: "SV2026-03", type: "NCKH sinh viên",
      title: "Hiệu quả truyền thông mạng xã hội của thương hiệu thời trang nội địa", term: "HK2 · 2025–2026",
      tasks: [
        { t: "Duyệt & chốt tên đề tài", done: true },
        { t: "Phê duyệt đề cương chi tiết", done: false },
        { t: "Báo cáo tiến độ lần 1", done: false },
        { t: "Báo cáo tiến độ lần 2", done: false },
        { t: "Kiểm tra bản thảo & góp ý chỉnh sửa", done: false },
        { t: "Kiểm tra trùng lặp (Turnitin)", done: false },
        { t: "Duyệt báo cáo cuối & ký xác nhận", done: false },
        { t: "Chuẩn bị phản biện / bảo vệ", done: false },
      ],
      note: "Đề tài tiềm năng dự thi Euréka 2026. Cần hẹn buổi đầu tuần sau để chốt phạm vi thương hiệu khảo sát.",
    },
  ],

  // ---------- CHI TIÊU ----------
  finance: {
    balance: 48750000,
    monthIncome: 32500000,
    monthExpense: 18420000,
    prevExpense: 16900000,
    // Tín dụng
    creditDebt: 5500000,      // dư nợ hiện tại (số tiền đang nợ thẻ)
    creditLimit: 50000000,    // hạn mức thẻ tín dụng
    // Tiết kiệm — danh sách sổ tiết kiệm
    savingAccounts: [
      { id: "sv1", name: "Tiết kiệm Techcombank", type: "Ngân hàng", balance: 908000000, note: "Kỳ hạn 6 tháng · lãi 5.8%/năm" },
      { id: "sv2", name: "Tiết kiệm Vietcombank", type: "Ngân hàng", balance: 350000000, note: "Không kỳ hạn" },
      { id: "sv3", name: "Tiền mặt tại nhà", type: "Tiền mặt", balance: 150000000, note: "Két sắt" },
      { id: "sv4", name: "Vàng SJC", type: "Vàng", balance: 120000000, note: "2 chỉ vàng" },
      { id: "sv5", name: "Tiết kiệm MB Bank", type: "Ngân hàng", balance: 43000000, note: "Tích lũy hàng tháng" },
    ],
    // Khoản thu dự đoán — thu nhập dự kiến sẽ nhận trong tương lai
    expected: [
      { id: "e1", t: "Lương tháng 7 — ĐH Hoa Sen", cat: "Lương", amount: 18000000, date: "05/07/2026", confidence: "Chắc chắn", note: "Định kỳ hằng tháng" },
      { id: "e2", t: "Thù lao thỉnh giảng UEF", cat: "Thu nhập khác", amount: 6500000, date: "30/06/2026", confidence: "Khả năng cao", note: "Brand Management · 2 lớp" },
      { id: "e3", t: "Thù lao thỉnh giảng HVHK", cat: "Thu nhập khác", amount: 4800000, date: "10/07/2026", confidence: "Khả năng cao", note: "Media Strategy & Tactics" },
      { id: "e4", t: "Nhuận bút bài báo Q2", cat: "Thu nhập khác", amount: 3500000, date: "15/07/2026", confidence: "Dự kiến", note: "Đang phản biện · J. Marketing Comm." },
    ],
    catColors: {
      "Ăn uống": "#F43F5E", "Di chuyển": "#F59E0B", "Hóa đơn & tiện ích": "#6366F1",
      "Mua sắm": "#EC4899", "Sức khỏe": "#10B981", "Giải trí": "#8B5CF6", "Giáo dục": "#0EA5A4", "Khác": "#94A3B8",
    },
    categories: [
      { name: "Ăn uống", amount: 5200000 },
      { name: "Hóa đơn & tiện ích", amount: 3850000 },
      { name: "Di chuyển", amount: 2600000 },
      { name: "Mua sắm", amount: 2980000 },
      { name: "Giải trí", amount: 1450000 },
      { name: "Sức khỏe", amount: 1200000 },
      { name: "Giáo dục", amount: 1140000 },
    ],
    // weekly: 7 days (T2..CN) — income / expense
    weekly: {
      labels: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
      expense: [320000, 180000, 540000, 260000, 890000, 1250000, 410000],
      income:  [0, 0, 12000000, 0, 0, 1500000, 0],
    },
    // monthly: 6 months
    monthly: {
      labels: ["T1", "T2", "T3", "T4", "T5", "T6"],
      income:  [28000000, 30500000, 29000000, 34000000, 31000000, 32500000],
      expense: [15200000, 17800000, 14600000, 19200000, 16900000, 18420000],
    },
    transactions: [
      { t: "Lương giảng dạy tháng 6", cat: "Lương", note: "ĐH Hoa Sen", date: "Hôm nay", amount: 18000000, type: "in" },
      { t: "Siêu thị Co.opmart", cat: "Ăn uống", note: "Thực phẩm tuần", date: "Hôm nay", amount: 680000, type: "out" },
      { t: "Thù lao thỉnh giảng UEF", cat: "Thu nhập khác", note: "Brand Management · đợt 2", date: "Hôm qua", amount: 6000000, type: "in" },
      { t: "Tiền điện tháng 5", cat: "Hóa đơn & tiện ích", note: "EVN HCMC", date: "Hôm qua", amount: 720000, type: "out" },
      { t: "Grab tới các trường", cat: "Di chuyển", note: "5 chuyến", date: "28/05", amount: 245000, type: "out" },
      { t: "Sách chuyên ngành", cat: "Giáo dục", note: "Tiki · Strategic Brand Management", date: "27/05", amount: 540000, type: "out" },
      { t: "Cà phê & họp nhóm SV", cat: "Ăn uống", note: "The Coffee House", date: "27/05", amount: 210000, type: "out" },
      { t: "Nhuận bút bài báo", cat: "Thu nhập khác", note: "Tạp chí Kinh tế & Dự báo", date: "26/05", amount: 3500000, type: "in" },
      { t: "Gói Internet & 4G", cat: "Hóa đơn & tiện ích", note: "Viettel", date: "25/05", amount: 350000, type: "out" },
      { t: "Khám sức khỏe định kỳ", cat: "Sức khỏe", note: "BV Đại học Y Dược", date: "24/05", amount: 1200000, type: "out" },
    ],
  },
};

window.DATA = DATA;
