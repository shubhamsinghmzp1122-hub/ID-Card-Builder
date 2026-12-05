// Standalone testing ke liye false rakha hai; pura system lock karne ke liye true kar dena
const STRICT_AUTH = false;

const KEYS = {
  CURRENT_USER: "idcard_current_user",
  USERS: "idcard_users",
  SCHOOLS: "idcard_schools",
  STUDENTS_MAIN: "idcard_students"
};

const FIELD_LABELS = {
  schoolName: "School Name",
  studentName: "Student Name",
  classSection: "Class & Section",
  rollNo: "Roll Number",
  admissionNo: "Admission / SR No.",
  dob: "Date of Birth",
  gender: "Gender",
  house: "House",
  bloodGroup: "Blood Group",
  fatherName: "Father's Name",
  motherName: "Mother's Name",
  guardianName: "Guardian Name",
  mobile: "Mobile Number",
  emergencyPhone: "Emergency Contact",
  address: "Home Address",
  medicalInfo: "Medical / Allergy",
  transportMode: "Transport Mode",
  busRoute: "Bus / Route No.",
  pickupStop: "Pickup / Drop Stop",
  hostelDetails: "Hostel & Room No.",
  penId: "PEN / APAAR ID",
  aadhaarNo: "Aadhaar No.",
  validUpto: "Valid Upto"
};

const FALLBACK_SCHOOL = {
  id: "school_demo_1",
  name: "ST. XAVIER'S PUBLIC SCHOOL",
  session: "2026 - 2027",
  boardInfo: "Affiliated to CBSE | Affiliation No: 2130987",
  cardLayout: "both",
  address: "Civil Lines, Mirzapur, UP - 231001 | Ph: 05442-254321",
  classes: [
    "Nursery",
    "LKG",
    "UKG",
    "Class 1",
    "Class 2",
    "Class 3",
    "Class 4",
    "Class 5",
    "Class 6",
    "Class 7",
    "Class 8",
    "Class 9",
    "Class 10"
  ],
  schoolLogo: "",
  principalSign: "",
  validUpto: "VALID UPTO MARCH 2027",
  schoolTiming: "08:00 AM - 02:00 PM",
  returnNotice: "If found, please return to the school office.",
  generalRules: "Wearing the ID card daily is compulsory. Duplicate card fee applies on loss.",
  fields: {
    schoolName: true,
    schoolLogo: true,
    boardInfo: true,
    schoolAddress: true,
    session: true,
    photo: true,
    studentName: true,
    classSection: true,
    rollNo: true,
    admissionNo: true,
    dob: true,
    gender: false,
    house: false,
    fatherName: true,
    motherName: false,
    guardianName: false,
    mobile: true,
    emergencyPhone: false,
    address: true,
    bloodGroup: true,
    medicalInfo: false,
    transportMode: false,
    busRoute: false,
    pickupStop: false,
    hostelDetails: false,
    principalSign: true,
    validUpto: true,
    qrCode: true,
    penId: false,
    aadhaarNo: false,
    returnNotice: false,
    generalRules: false,
    schoolTiming: false
  },
  qrFields: ["schoolName", "studentName", "admissionNo", "classSection", "mobile"],
  status: "active"
};

let currentUser = null;
let mySchool = null;

let state = {
  layout: "horizontal",
  editingId: null,
  studentPhotoDataUrl: ""
};

/* =========================================================
   STORAGE & UTILITY HELPERS
   ========================================================= */
function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (err) {
    setFormStatus("Browser storage full ho gaya hai—kuch purane records ya heavy photos kam karein.", true);
    return false;
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setFormStatus(message, isError = false) {
  const el = document.getElementById("formStatus");
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? "#dc2626" : "#15803d";
}

function isFieldEnabled(key) {
  if (!mySchool || !mySchool.fields) return true;
  return Boolean(mySchool.fields[key]);
}

/* =========================================================
   AUTH & LOCKED SCHOOL CONFIG RESOLUTION
   ========================================================= */
function resolveSessionAndSchool() {
  let savedSession = null;
  try {
    savedSession = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || "null");
  } catch (err) {
    savedSession = null;
  }

  const users = readList(KEYS.USERS);
  const schools = readList(KEYS.SCHOOLS);

  if (savedSession && savedSession.role === "school") {
    const liveUser = users.find(
      (u) => u && (u.email || "").toLowerCase() === (savedSession.email || "").toLowerCase()
    );

    if (liveUser && liveUser.status === "blocked") {
      localStorage.removeItem(KEYS.CURRENT_USER);
      alert("Aapka school account block kar diya gaya hai. Kripya admin se contact karein.");
      window.location.href = "index.html";
      return false;
    }

    const matchedSchool = schools.find(
      (s) =>
        s &&
        (s.id === savedSession.schoolId ||
          (s.loginEmail || "").toLowerCase() === (savedSession.email || "").toLowerCase())
    );

    if (matchedSchool && matchedSchool.status === "blocked") {
      localStorage.removeItem(KEYS.CURRENT_USER);
      alert("Is school ka portal block hai. Kripya Super Admin ya Owner se contact karein.");
      window.location.href = "index.html";
      return false;
    }

    currentUser = savedSession;
    mySchool = matchedSchool || { ...FALLBACK_SCHOOL, id: savedSession.schoolId || FALLBACK_SCHOOL.id };
    return true;
  }

  if (STRICT_AUTH) {
    window.location.href = "index.html";
    return false;
  }

  // Standalone test mode: first active school load karein, warna demo fallback
  const firstSchool = schools.find((s) => s && (s.status || "active") === "active") || schools[0];
  mySchool = firstSchool || { ...FALLBACK_SCHOOL };
  currentUser = {
    id: "sch_local_1",
    name: mySchool.name,
    email: mySchool.loginEmail || "school@local.in",
    role: "school",
    schoolId: mySchool.id
  };
  return true;
}

/* =========================================================
   SCHOOL DATA HELPERS (ONLY THIS SCHOOL'S STUDENTS)
   ========================================================= */
function getMyStudents() {
  const all = readList(KEYS.STUDENTS_MAIN);
  return all
    .filter((st) => st && st.schoolId === mySchool.id)
    .map((st) => ({
      ...st,
      printStatus: st.printStatus === "printed" ? "printed" : "pending"
    }));
}

function renderStats() {
  const mine = getMyStudents();
  const printed = mine.filter((s) => s.printStatus === "printed").length;
  const pending = mine.length - printed;
  const activeFieldsCount = Object.values(mySchool.fields || {}).filter(Boolean).length;

  document.getElementById("statTotalStudents").textContent = String(mine.length);
  document.getElementById("statPendingPrint").textContent = String(pending);
  document.getElementById("statPrintedCount").textContent = String(printed);
  document.getElementById("statActiveFields").textContent = String(activeFieldsCount);
}

/* =========================================================
   APPLY LOCKED SUPER ADMIN CONFIG TO UI & FORM
   ========================================================= */
function applySchoolConfigToPage() {
  // Header
  document.getElementById("headerSchoolName").textContent = mySchool.name || "School Panel";
  document.getElementById("headerSchoolMeta").textContent =
    `Session: ${mySchool.session || "-"} • Login: ${currentUser.email || ""}`;

  const headerLogo = document.getElementById("headerLogoImg");
  if (mySchool.schoolLogo) {
    headerLogo.src = mySchool.schoolLogo;
    headerLogo.classList.remove("hidden");
  } else {
    headerLogo.classList.add("hidden");
  }

  // Locked Info Strip
  document.getElementById("cfgSummaryName").textContent = mySchool.name || "School Name";
  document.getElementById("cfgSummarySession").textContent = mySchool.session || "2026 - 2027";
  document.getElementById("cfgSummaryBoard").textContent = mySchool.boardInfo || "";
  document.getElementById("cfgSummaryAddress").textContent = mySchool.address || "";

  // Card Layout preference from Super Admin
  const layoutWrap = document.getElementById("layoutSwitchWrap");
  if (mySchool.cardLayout === "horizontal") {
    setLayout("horizontal");
    layoutWrap.classList.add("hidden");
  } else if (mySchool.cardLayout === "vertical") {
    setLayout("vertical");
    layoutWrap.classList.add("hidden");
  } else {
    layoutWrap.classList.remove("hidden");
    setLayout("horizontal");
  }

  // Allowed Classes dropdown
  const classSelect = document.getElementById("studentClass");
  const allowedClasses =
    Array.isArray(mySchool.classes) && mySchool.classes.length > 0
      ? mySchool.classes
      : FALLBACK_SCHOOL.classes;

  classSelect.innerHTML =
    `<option value="">Select Class</option>` +
    allowedClasses
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");

  // Show/hide form fields strictly according to Super Admin checkboxes
  document.querySelectorAll("[data-wrap]").forEach((wrap) => {
    const key = wrap.dataset.wrap;
    const enabled = isFieldEnabled(key);
    wrap.classList.toggle("hidden", !enabled);

    // Hidden required inputs ko disable karein taaki form submit block na ho
    wrap.querySelectorAll("input, select").forEach((ctrl) => {
      if (ctrl.id === "studentName" || ctrl.id === "studentClass") {
        ctrl.required = enabled;
      }
    });
  });

  // Back side button visibility (hide if all back items + QR are off)
  const hasBackContent =
    isFieldEnabled("returnNotice") ||
    isFieldEnabled("generalRules") ||
    isFieldEnabled("schoolTiming") ||
    isFieldEnabled("qrCode");

  const backBtn = document.getElementById("toggleBackPreviewBtn");
  if (backBtn) {
    backBtn.classList.toggle("hidden", !hasBackContent);
  }
}

/* =========================================================
   FORM DATA, PHOTO PREVIEW & QR PAYLOAD
   ========================================================= */
function buildClassSectionString(className, section) {
  const cls = (className || "").trim();
  const sec = (section || "").trim();
  if (cls && sec) return `${cls} - ${sec}`;
  return cls || sec || "";
}

function getFormDraftData() {
  const className = (document.getElementById("studentClass")?.value || "").trim();
  const section = (document.getElementById("studentSection")?.value || "").trim();

  return {
    schoolId: mySchool.id,
    schoolName: mySchool.name || "",
    session: mySchool.session || "",
    boardInfo: mySchool.boardInfo || "",
    schoolAddress: mySchool.address || "",
    schoolLogo: mySchool.schoolLogo || "",
    principalSign: mySchool.principalSign || "",
    validUpto: mySchool.validUpto || "",
    returnNotice: mySchool.returnNotice || "",
    generalRules: mySchool.generalRules || "",
    schoolTiming: mySchool.schoolTiming || "",
    studentName: (document.getElementById("studentName")?.value || "").trim(),
    className,
    section,
    classSection: buildClassSectionString(className, section),
    rollNo: (document.getElementById("rollNo")?.value || "").trim(),
    admissionNo: (document.getElementById("admissionNo")?.value || "").trim(),
    dob: (document.getElementById("dob")?.value || "").trim(),
    gender: (document.getElementById("gender")?.value || "").trim(),
    house: (document.getElementById("house")?.value || "").trim(),
    bloodGroup: (document.getElementById("bloodGroup")?.value || "").trim(),
    fatherName: (document.getElementById("fatherName")?.value || "").trim(),
    motherName: (document.getElementById("motherName")?.value || "").trim(),
    guardianName: (document.getElementById("guardianName")?.value || "").trim(),
    mobile: (document.getElementById("mobile")?.value || "").trim(),
    emergencyPhone: (document.getElementById("emergencyPhone")?.value || "").trim(),
    medicalInfo: (document.getElementById("medicalInfo")?.value || "").trim(),
    transportMode: (document.getElementById("transportMode")?.value || "").trim(),
    busRoute: (document.getElementById("busRoute")?.value || "").trim(),
    pickupStop: (document.getElementById("pickupStop")?.value || "").trim(),
    hostelDetails: (document.getElementById("hostelDetails")?.value || "").trim(),
    penId: (document.getElementById("penId")?.value || "").trim(),
    aadhaarNo: (document.getElementById("aadhaarNo")?.value || "").trim(),
    address: (document.getElementById("address")?.value || "").trim(),
    photo: state.studentPhotoDataUrl
  };
}

function updatePhotoPreviewBox(dataUrl) {
  const wrap = document.getElementById("photoPreviewWrap");
  const img = document.getElementById("studentPhotoPreview");
  if (!wrap || !img) return;

  if (dataUrl) {
    img.src = dataUrl;
    wrap.classList.remove("hidden");
  } else {
    img.src = "";
    wrap.classList.add("hidden");
  }
}

function buildQrPayload(data) {
  const qrKeys = Array.isArray(mySchool.qrFields) ? mySchool.qrFields : [];
  if (!isFieldEnabled("qrCode") || qrKeys.length === 0) {
    return "QR Code disabled / no fields selected";
  }

  const parts = [];
  qrKeys.forEach((key) => {
    const val = data[key];
    if (val) {
      const label = FIELD_LABELS[key] || key;
      parts.push(`${label}: ${val}`);
    }
  });

  return parts.length > 0 ? parts.join(" | ") : "Details bharte hi QR data generate hoga";
}

function compressImageFile(file, maxDimension, quality, callback) {
  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL("image/jpeg", quality));
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

/* =========================================================
   LIVE SVG CARD PREVIEW (HORIZONTAL & VERTICAL)
   ========================================================= */
function createSvgText(attrs, textContent) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "text");
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  el.textContent = textContent;
  return el;
}

function renderDynamicRows(containerId, rows, startY, stepY, labelX, colonX, valX, maxRows) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  rows.slice(0, maxRows).forEach((row, idx) => {
    const y = startY + idx * stepY;
    container.appendChild(
      createSvgText({ x: labelX, y, "font-size": "15", "font-weight": "600", fill: "#64748b" }, row.label)
    );
    container.appendChild(
      createSvgText({ x: colonX, y, "font-size": "15", "font-weight": "700", fill: "#64748b" }, ":")
    );
    container.appendChild(
      createSvgText({ x: valX, y, "font-size": "15", "font-weight": "700", fill: "#1e293b" }, row.value)
    );
  });
}

function updateLiveCardPreview(customData = null) {
  const data = customData || getFormDraftData();

  const schoolName = isFieldEnabled("schoolName") ? (mySchool.name || "SCHOOL NAME") : "";
  const boardInfo = isFieldEnabled("boardInfo") ? (mySchool.boardInfo || "") : "";
  const schoolAddr = isFieldEnabled("schoolAddress") ? (mySchool.address || "") : "";
  const session = isFieldEnabled("session") ? (mySchool.session || "2026-27") : "";
  const logoSrc = isFieldEnabled("schoolLogo") ? (mySchool.schoolLogo || "") : "";
  const signSrc = isFieldEnabled("principalSign") ? (mySchool.principalSign || "") : "";
  const validFooter = isFieldEnabled("validUpto")
    ? `STUDENT IDENTITY CARD • ${mySchool.validUpto || "VALID"}`
    : "STUDENT IDENTITY CARD";

  const stuName = isFieldEnabled("studentName") ? (data.studentName || "STUDENT NAME") : "";
  const bloodText = data.bloodGroup ? `Blood: ${data.bloodGroup}` : "Blood: --";

  const clsParts = [];
  if (isFieldEnabled("classSection") && data.classSection) clsParts.push(data.classSection);
  if (isFieldEnabled("rollNo") && data.rollNo) clsParts.push(`Roll: ${data.rollNo}`);
  const combinedClassRoll = clsParts.join(" | ") || "CLASS / ROLL";

  // Horizontal SVG
  document.getElementById("school-name").textContent = schoolName;
  document.getElementById("school-sub").textContent = boardInfo;
  document.getElementById("school-address").textContent = schoolAddr;
  document.getElementById("session-year").textContent = session;
  document.getElementById("h-session-badge").style.display = isFieldEnabled("session") ? "" : "none";

  document.getElementById("h-logo-group").style.display = isFieldEnabled("schoolLogo") ? "" : "none";
  document.getElementById("h-school-logo").setAttribute("href", logoSrc);
  document.getElementById("h-logo-fallback").style.display = logoSrc ? "none" : "";

  document.getElementById("h-photo-group").style.display = isFieldEnabled("photo") ? "" : "none";
  const photoSrc = isFieldEnabled("photo") && data.photo ? data.photo : "";
  document.getElementById("student-photo").setAttribute("href", photoSrc);
  document.getElementById("h-photo-fallback").style.display = photoSrc ? "none" : "";

  document.getElementById("h-blood-badge").style.display = isFieldEnabled("bloodGroup") ? "" : "none";
  document.getElementById("blood-group").textContent = bloodText;

  document.getElementById("student-name").textContent = stuName;

  const qrEnabled = isFieldEnabled("qrCode");
  document.getElementById("h-qr-group").style.display = qrEnabled ? "" : "none";
  document.getElementById("h-qr-summary").textContent = qrEnabled
    ? `${(mySchool.qrFields || []).length} FIELDS`
    : "";

  document.getElementById("h-sign-group").style.display = isFieldEnabled("principalSign") ? "" : "none";
  document.getElementById("h-sign-img").setAttribute("href", signSrc);
  document.getElementById("h-footer-text").textContent = validFooter;

  // Vertical SVG
  document.getElementById("v-school-name").textContent = schoolName;
  document.getElementById("v-school-sub").textContent = boardInfo;
  document.getElementById("v-school-addr").textContent = schoolAddr;
  document.getElementById("v-session").textContent = session;
  document.getElementById("v-session-badge").style.display = isFieldEnabled("session") ? "" : "none";

  document.getElementById("v-logo-group").style.display = isFieldEnabled("schoolLogo") ? "" : "none";
  document.getElementById("v-school-logo").setAttribute("href", logoSrc);
  document.getElementById("v-logo-fallback").style.display = logoSrc ? "none" : "";

  document.getElementById("v-photo-group").style.display = isFieldEnabled("photo") ? "" : "none";
  document.getElementById("v-student-photo").setAttribute("href", photoSrc);
  document.getElementById("v-photo-fallback").style.display = photoSrc ? "none" : "";

  document.getElementById("v-blood-badge").style.display = isFieldEnabled("bloodGroup") ? "" : "none";
  document.getElementById("v-blood").textContent = bloodText;

  document.getElementById("v-student-name").textContent = stuName;
  document.getElementById("v-class").textContent = combinedClassRoll;

  document.getElementById("v-qr-group").style.display = qrEnabled ? "" : "none";
  document.getElementById("v-sign-group").style.display = isFieldEnabled("principalSign") ? "" : "none";
  document.getElementById("v-sign-img").setAttribute("href", signSrc);
  document.getElementById("v-footer-text").textContent = validFooter;

  // Dynamic detail rows strictly from enabled fields
  const detailCandidates = [
    { key: "classSection", label: "Class & Sec", value: data.classSection },
    { key: "rollNo", label: "Roll No.", value: data.rollNo },
    { key: "admissionNo", label: "Adm. No.", value: data.admissionNo },
    { key: "dob", label: "DOB", value: data.dob },
    { key: "gender", label: "Gender", value: data.gender },
    { key: "house", label: "House", value: data.house },
    { key: "fatherName", label: "Father's Name", value: data.fatherName },
    { key: "motherName", label: "Mother's Name", value: data.motherName },
    { key: "guardianName", label: "Guardian", value: data.guardianName },
    { key: "mobile", label: "Mobile No.", value: data.mobile },
    { key: "emergencyPhone", label: "Emergency No.", value: data.emergencyPhone },
    { key: "medicalInfo", label: "Medical Info", value: data.medicalInfo },
    { key: "transportMode", label: "Transport", value: data.transportMode },
    { key: "busRoute", label: "Bus / Route", value: data.busRoute },
    { key: "pickupStop", label: "Bus Stop", value: data.pickupStop },
    { key: "hostelDetails", label: "Hostel", value: data.hostelDetails },
    { key: "penId", label: "PEN / APAAR", value: data.penId },
    { key: "aadhaarNo", label: "Aadhaar No.", value: data.aadhaarNo },
    { key: "address", label: "Address", value: data.address }
  ];

  const activeRows = detailCandidates.filter((item) => isFieldEnabled(item.key) && item.value);

  renderDynamicRows("h-dynamic-rows", activeRows, 246, 32, 268, 392, 408, 7);
  renderDynamicRows("v-dynamic-rows", activeRows, 502, 29, 52, 168, 182, 7);

  // Back side preview
  const returnEl = document.getElementById("backReturnNotice");
  const rulesEl = document.getElementById("backGeneralRules");
  const timingEl = document.getElementById("backSchoolTiming");
  const qrPayloadEl = document.getElementById("backQrPreview");

  returnEl.classList.toggle("hidden", !isFieldEnabled("returnNotice"));
  rulesEl.classList.toggle("hidden", !isFieldEnabled("generalRules"));
  timingEl.classList.toggle("hidden", !isFieldEnabled("schoolTiming"));
  qrPayloadEl.classList.toggle("hidden", !qrEnabled);

  returnEl.innerHTML = `<strong>Return Notice:</strong> ${escapeHtml(mySchool.returnNotice || "-")}`;
  rulesEl.innerHTML = `<strong>General Rules:</strong> ${escapeHtml(mySchool.generalRules || "-")}`;
  timingEl.innerHTML = `<strong>School Timing:</strong> ${escapeHtml(mySchool.schoolTiming || "-")}`;
  qrPayloadEl.innerHTML = `<strong>QR Payload Preview:</strong> <code>${escapeHtml(buildQrPayload(data))}</code>`;
}

function setLayout(mode) {
  state.layout = mode;
  const hSvg = document.getElementById("id-card-horizontal");
  const vSvg = document.getElementById("id-card-vertical");
  const btnH = document.getElementById("btnHorizontal");
  const btnV = document.getElementById("btnVertical");

  if (mode === "vertical") {
    hSvg.classList.remove("active-svg");
    vSvg.classList.add("active-svg");
    btnV.classList.add("active");
    btnH.classList.remove("active");
  } else {
    vSvg.classList.remove("active-svg");
    hSvg.classList.add("active-svg");
    btnH.classList.add("active");
    btnV.classList.remove("active");
  }
}

/* =========================================================
   FILTERS & SUBMITTED STUDENTS LIST
   ========================================================= */
function populateClassFilter() {
  const classSel = document.getElementById("filterClass");
  if (!classSel) return;

  const prev = classSel.value;
  const mine = getMyStudents();
  const classSet = new Set(Array.isArray(mySchool.classes) ? mySchool.classes : []);

  mine.forEach((st) => {
    if (st.className) classSet.add(st.className);
    else if (st.classSection) classSet.add(st.classSection);
  });

  classSel.innerHTML =
    `<option value="ALL">All Classes</option>` +
    [...classSet]
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");

  if ([...classSel.options].some((o) => o.value === prev)) {
    classSel.value = prev;
  }
}

function renderStudentNameList() {
  const listEl = document.getElementById("studentNameList");
  const countEl = document.getElementById("savedCount");
  const searchVal = (document.getElementById("searchStudentInput")?.value || "").trim().toLowerCase();
  const classFilter = document.getElementById("filterClass")?.value || "ALL";
  const statusFilter = document.getElementById("filterPrintStatus")?.value || "ALL";

  const mine = getMyStudents();
  const filtered = mine.filter((st) => {
    const clsMatch =
      classFilter === "ALL" ||
      st.className === classFilter ||
      st.classSection === classFilter ||
      (st.classSection || "").startsWith(classFilter + " ");

    const statusMatch = statusFilter === "ALL" || st.printStatus === statusFilter;

    const searchMatch =
      !searchVal ||
      (st.studentName || "").toLowerCase().includes(searchVal) ||
      (st.admissionNo || "").toLowerCase().includes(searchVal) ||
      (st.rollNo || "").toLowerCase().includes(searchVal) ||
      (st.fatherName || "").toLowerCase().includes(searchVal) ||
      (st.mobile || "").toLowerCase().includes(searchVal);

    return clsMatch && statusMatch && searchMatch;
  });

  if (countEl) countEl.textContent = String(filtered.length);
  if (!listEl) return;

  if (filtered.length === 0) {
    listEl.innerHTML = `<li class="empty-list-msg">Abhi koi student record nahi mila. Left side form se student add karein.</li>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (st) => `
      <li class="student-list-item">
        <div class="student-list-left">
          ${
            st.photo
              ? `<img src="${st.photo}" alt="Photo" class="student-mini-photo" />`
              : `<div class="student-mini-placeholder">NO<br>PHOTO</div>`
          }
          <button type="button" class="student-name-btn" onclick="openStudentPage('${st.id}')">
            <strong>${escapeHtml(st.studentName || "Unnamed Student")}</strong>
            <span>${escapeHtml(st.classSection || st.className || "No Class")}${st.rollNo ? ` • Roll: ${escapeHtml(st.rollNo)}` : ""}${st.admissionNo ? ` • Adm: ${escapeHtml(st.admissionNo)}` : ""}</span>
            <span class="status-pill ${st.printStatus === "printed" ? "status-printed" : "status-pending"}">${st.printStatus}</span>
          </button>
        </div>
        <div class="student-row-actions">
          <button type="button" class="btn-edit-sm" onclick="editStudentRecord('${st.id}')">Edit</button>
          <button type="button" class="btn-del" onclick="deleteStudentRecord('${st.id}')">Delete</button>
        </div>
      </li>
    `
    )
    .join("");
}

/* =========================================================
   SAVE / EDIT / DELETE / PROFILE MODAL
   ========================================================= */
function resetStudentForm(clearStatus = false) {
  state.editingId = null;
  state.studentPhotoDataUrl = "";

  const form = document.getElementById("studentEntryForm");
  if (form) form.reset();

  updatePhotoPreviewBox("");
  document.getElementById("formHeading").textContent = "Add New Student";
  document.getElementById("editStudentBadge").classList.add("hidden");
  document.getElementById("cancelEditBtn").classList.add("hidden");
  document.getElementById("saveStudentBtn").textContent = "Save Student & Send for Print";

  if (clearStatus) setFormStatus("");
  updateLiveCardPreview();
}

function handleStudentSubmit(e) {
  e.preventDefault();
  const draft = getFormDraftData();

  if (isFieldEnabled("studentName") && !draft.studentName) {
    setFormStatus("Student Name bharna zaruri hai.", true);
    return;
  }

  if (isFieldEnabled("classSection") && !draft.className) {
    setFormStatus("Class select karna zaruri hai.", true);
    return;
  }

  const allStudents = readList(KEYS.STUDENTS_MAIN);

  if (state.editingId) {
    const idx = allStudents.findIndex((st) => st && st.id === state.editingId);
    if (idx === -1) {
      setFormStatus("Student record nahi mila.", true);
      return;
    }

    const existing = allStudents[idx];
    allStudents[idx] = {
      ...existing,
      ...draft,
      id: existing.id,
      printStatus: existing.printStatus || "pending",
      updatedAt: new Date().toISOString()
    };

    if (!writeList(KEYS.STUDENTS_MAIN, allStudents)) return;

    const updatedName = draft.studentName || "Student";
    resetStudentForm(false);
    setFormStatus(`"${updatedName}" ka record update ho gaya.`);
  } else {
    const newRecord = {
      ...draft,
      id: "stu_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      printStatus: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    allStudents.unshift(newRecord);
    if (!writeList(KEYS.STUDENTS_MAIN, allStudents)) return;

    // Next fast entry ke liye selected class/section barkarar rakhein
    const keepClass = draft.className;
    const keepSection = draft.section;
    const savedName = draft.studentName || "Student";

    resetStudentForm(false);
    document.getElementById("studentClass").value = keepClass;
    document.getElementById("studentSection").value = keepSection;
    updateLiveCardPreview();
    setFormStatus(`"${savedName}" save ho gaya aur Owner Print Desk mein bhej diya gaya.`);
  }

  renderStats();
  populateClassFilter();
  renderStudentNameList();
}

window.openStudentPage = function (studentId) {
  const student = getMyStudents().find((s) => s.id === studentId);
  if (!student) return;

  updateLiveCardPreview(student);

  const modal = document.getElementById("studentModal");
  const titleEl = document.getElementById("modalStudentTitle");
  const bodyEl = document.getElementById("modalStudentBody");

  titleEl.textContent = student.studentName || "Student Profile";

  const rowsHtml = Object.entries(FIELD_LABELS)
    .filter(([key]) => key !== "schoolName" && student[key])
    .map(
      ([key, label]) =>
        `<div class="modal-kv"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(student[key])}</div>`
    )
    .join("");

  const qrPayload = buildQrPayload(student);

  bodyEl.innerHTML = `
    <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
      ${
        student.photo
          ? `<img src="${student.photo}" alt="Student Photo" style="width:84px; height:96px; object-fit:cover; border-radius:10px; border:1px solid #cbd5e1;" />`
          : ""
      }
      <div>
        <div style="font-size:14px; font-weight:800;">${escapeHtml(mySchool.name || "")}</div>
        <div style="font-size:12px; color:#64748b;">${escapeHtml(mySchool.boardInfo || "")}</div>
        <div style="font-size:12px; color:#64748b;">${escapeHtml(mySchool.address || "")}</div>
        <span class="status-pill ${student.printStatus === "printed" ? "status-printed" : "status-pending"}" style="margin-top:6px;">
          Print Status: ${student.printStatus}
        </span>
      </div>
    </div>

    <div class="modal-profile-grid">${rowsHtml}</div>

    ${
      isFieldEnabled("qrCode")
        ? `<div class="back-qr-payload" style="margin-top:12px;"><strong>QR Data:</strong> <code>${escapeHtml(qrPayload)}</code></div>`
        : ""
    }

    <div class="form-actions" style="margin-top:16px;">
      <button type="button" class="btn-primary" onclick="editStudentRecord('${student.id}')">Edit Student</button>
      <button type="button" class="btn-secondary" onclick="closeStudentPage()">Close</button>
    </div>
  `;

  modal.classList.remove("hidden");
};

window.closeStudentPage = function () {
  document.getElementById("studentModal").classList.add("hidden");
  updateLiveCardPreview();
};

window.editStudentRecord = function (studentId) {
  const st = getMyStudents().find((s) => s.id === studentId);
  if (!st) return;

  state.editingId = st.id;
  state.studentPhotoDataUrl = st.photo || "";

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val ?? "";
  };

  setVal("studentName", st.studentName);

  // Split class & section cleanly if older record only had classSection
  let clsVal = st.className || "";
  let secVal = st.section || "";
  if (!clsVal && st.classSection) {
    const parts = st.classSection.split(" - ");
    clsVal = parts[0] || "";
    secVal = parts[1] || "";
  }

  const classSelect = document.getElementById("studentClass");
  if (clsVal && ![...classSelect.options].some((o) => o.value === clsVal)) {
    const opt = document.createElement("option");
    opt.value = clsVal;
    opt.textContent = clsVal;
    classSelect.appendChild(opt);
  }
  setVal("studentClass", clsVal);
  setVal("studentSection", secVal);

  setVal("rollNo", st.rollNo);
  setVal("admissionNo", st.admissionNo);
  setVal("dob", st.dob);
  setVal("gender", st.gender);
  setVal("house", st.house);
  setVal("bloodGroup", st.bloodGroup);
  setVal("fatherName", st.fatherName);
  setVal("motherName", st.motherName);
  setVal("guardianName", st.guardianName);
  setVal("mobile", st.mobile);
  setVal("emergencyPhone", st.emergencyPhone);
  setVal("medicalInfo", st.medicalInfo);
  setVal("transportMode", st.transportMode);
  setVal("busRoute", st.busRoute);
  setVal("pickupStop", st.pickupStop);
  setVal("hostelDetails", st.hostelDetails);
  setVal("penId", st.penId);
  setVal("aadhaarNo", st.aadhaarNo);
  setVal("address", st.address);

  document.getElementById("studentPhoto").value = "";
  updatePhotoPreviewBox(state.studentPhotoDataUrl);

  document.getElementById("formHeading").textContent = `Edit Student: ${st.studentName || ""}`;
  document.getElementById("editStudentBadge").classList.remove("hidden");
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  document.getElementById("saveStudentBtn").textContent = "Update Student Record";

  closeStudentPage();
  setFormStatus(`Editing "${st.studentName}"...`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteStudentRecord = function (studentId) {
  const target = getMyStudents().find((s) => s.id === studentId);
  if (!target) return;

  const ok = window.confirm(`Kya aap "${target.studentName}" ka record delete karna chahte hain?`);
  if (!ok) return;

  const allStudents = readList(KEYS.STUDENTS_MAIN).filter((s) => s && s.id !== studentId);
  if (!writeList(KEYS.STUDENTS_MAIN, allStudents)) return;

  if (state.editingId === studentId) {
    resetStudentForm(false);
  }

  closeStudentPage();
  renderStats();
  populateClassFilter();
  renderStudentNameList();
  setFormStatus(`"${target.studentName}" delete ho gaya.`);
};

/* =========================================================
   EVENT BINDINGS
   ========================================================= */
function bindEvents() {
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(KEYS.CURRENT_USER);
    window.location.href = "index.html";
  });

  document.getElementById("btnHorizontal").addEventListener("click", () => setLayout("horizontal"));
  document.getElementById("btnVertical").addEventListener("click", () => setLayout("vertical"));

  document.getElementById("toggleBackPreviewBtn").addEventListener("click", function () {
    const backBox = document.getElementById("backSideWrapper");
    const isHidden = backBox.classList.toggle("hidden");
    this.textContent = isHidden ? "Show Back Side" : "Hide Back Side";
  });

  document.querySelectorAll("#studentEntryForm input, #studentEntryForm select").forEach((ctrl) => {
    if (ctrl.type !== "file") {
      ctrl.addEventListener("input", () => updateLiveCardPreview());
      ctrl.addEventListener("change", () => updateLiveCardPreview());
    }
  });

  document.getElementById("studentPhoto").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 420, 0.75, (dataUrl) => {
      state.studentPhotoDataUrl = dataUrl;
      updatePhotoPreviewBox(dataUrl);
      updateLiveCardPreview();
    });
  });

  document.getElementById("clearPhotoBtn").addEventListener("click", () => {
    state.studentPhotoDataUrl = "";
    document.getElementById("studentPhoto").value = "";
    updatePhotoPreviewBox("");
    updateLiveCardPreview();
  });

  document.getElementById("studentEntryForm").addEventListener("submit", handleStudentSubmit);

  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    resetStudentForm(false);
    setFormStatus("Edit cancel ho gaya.");
  });

  document.getElementById("resetFormBtn").addEventListener("click", () => {
    resetStudentForm(true);
  });

  document.getElementById("searchStudentInput").addEventListener("input", renderStudentNameList);
  document.getElementById("filterClass").addEventListener("change", renderStudentNameList);
  document.getElementById("filterPrintStatus").addEventListener("change", renderStudentNameList);

  document.getElementById("closeModalBtn").addEventListener("click", closeStudentPage);
  document.getElementById("studentModal").addEventListener("click", (e) => {
    if (e.target.id === "studentModal") closeStudentPage();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeStudentPage();
  });
}

if (resolveSessionAndSchool()) {
  applySchoolConfigToPage();
  bindEvents();
  renderStats();
  populateClassFilter();
  renderStudentNameList();
  updateLiveCardPreview();
}
