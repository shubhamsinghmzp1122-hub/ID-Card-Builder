/* =========================================================
   ID CARD STUDIO - DIRECT MOBILE BUILDER (REAL QR + BACK PNG)
   ========================================================= */

const STORAGE_KEYS = {
  SCHOOL: "idstudio_school_v2",
  STUDENTS: "idstudio_students_v2",
  LAYOUT: "idstudio_layout_v2"
};

const FIELD_LABELS = {
  schoolName: "School Name",
  schoolLogo: "School Logo",
  boardInfo: "Board / Tagline",
  schoolAddress: "School Address",
  session: "Session Year",
  photo: "Student Photo",
  studentName: "Student Name",
  classSection: "Class & Section",
  rollNo: "Roll Number",
  admissionNo: "Admission / SR No.",
  dob: "Date of Birth",
  bloodGroup: "Blood Group",
  gender: "Gender",
  house: "House",
  fatherName: "Father's Name",
  motherName: "Mother's Name",
  guardianName: "Guardian Name",
  mobile: "Mobile Number",
  emergencyPhone: "Emergency Contact",
  address: "Home Address",
  transportMode: "Transport Mode",
  busRoute: "Bus / Route No.",
  pickupStop: "Pickup / Drop Stop",
  hostelDetails: "Hostel & Room No.",
  medicalInfo: "Medical / Allergy",
  penId: "PEN / APAAR ID",
  aadhaarNo: "Govt ID Ref",
  principalSign: "Principal Signature",
  validUpto: "Valid Upto Footer",
  qrCode: "Scannable QR Code",
  returnNotice: "Back: Return Notice",
  generalRules: "Back: General Rules",
  schoolTiming: "Back: School Timing"
};

const DEFAULT_SCHOOL = {
  name: "ST. XAVIER'S PUBLIC SCHOOL",
  session: "2026 - 2027",
  boardInfo: "Affiliated to CBSE | Affiliation No: 2130987",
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
    "Class 10",
    "Class 11",
    "Class 12"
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
    bloodGroup: true,
    gender: false,
    house: false,
    fatherName: true,
    motherName: false,
    guardianName: false,
    mobile: true,
    emergencyPhone: false,
    address: true,
    transportMode: false,
    busRoute: false,
    pickupStop: false,
    hostelDetails: false,
    medicalInfo: false,
    penId: false,
    aadhaarNo: false,
    principalSign: true,
    validUpto: true,
    qrCode: true,
    returnNotice: true,
    generalRules: true,
    schoolTiming: true
  }
};

let schoolConfig = loadSchoolConfig();
let studentsList = loadStudents();
let toastTimer = null;

const state = {
  activeTab: "create",
  layout: localStorage.getItem(STORAGE_KEYS.LAYOUT) === "vertical" ? "vertical" : "horizontal",
  side: "front",
  editingId: null,
  studentPhotoDataUrl: "",
  previewHidden: false
};

/* =========================================================
   STORAGE & HELPERS
   ========================================================= */
function structuredCloneCompat(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadSchoolConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHOOL);
    if (!raw) return structuredCloneCompat(DEFAULT_SCHOOL);
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SCHOOL,
      ...parsed,
      fields: {
        ...DEFAULT_SCHOOL.fields,
        ...(parsed.fields || {})
      },
      classes:
        Array.isArray(parsed.classes) && parsed.classes.length > 0
          ? parsed.classes
          : [...DEFAULT_SCHOOL.classes]
    };
  } catch (err) {
    return structuredCloneCompat(DEFAULT_SCHOOL);
  }
}

function saveSchoolConfig() {
  try {
    localStorage.setItem(STORAGE_KEYS.SCHOOL, JSON.stringify(schoolConfig));
    return true;
  } catch (err) {
    showToast("Storage full ho gaya hai. Purane records ya bade photos kam karein.", "error");
    return false;
  }
}

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(studentsList));
    return true;
  } catch (err) {
    showToast("Storage full ho gaya hai. Kuch purane records delete karein.", "error");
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

function isFieldEnabled(key) {
  return Boolean(schoolConfig.fields && schoolConfig.fields[key]);
}

function showToast(message, type = "default") {
  const el = document.getElementById("toastMsg");
  if (!el) return;

  el.textContent = message;
  el.classList.remove("hidden", "toast-error", "toast-success");

  if (type === "error") el.classList.add("toast-error");
  if (type === "success") el.classList.add("toast-success");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, 2600);
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "ID";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function truncateText(text, maxChars) {
  const str = String(text || "").trim();
  if (str.length <= maxChars) return str;
  return str.slice(0, maxChars - 1).trimEnd() + "…";
}

function wrapTextLines(text, maxChars, maxLines) {
  const words = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];

  const lines = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (test.length <= maxChars) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(" ");
        lines.push(truncateText(rest, maxChars));
        return lines;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(truncateText(current, maxChars));
  }
  return lines;
}

function compressImageFile(file, maxDimension, quality, outputType, callback) {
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
      callback(canvas.toDataURL(outputType, quality));
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

/* =========================================================
   REAL SCANNABLE VECTOR QR CODE RENDERER (PURE SVG PATH)
   ========================================================= */
function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function renderSvgQrCode(containerId, payload, x, y, size, darkColor = "#0f172a") {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  if (typeof window.qrcode !== "function") {
    const fallback = createSvgEl("text", {
      x: x + size / 2,
      y: y + size / 2 + 4,
      "text-anchor": "middle",
      "font-size": "11",
      "font-weight": "700",
      fill: "#94a3b8"
    });
    fallback.textContent = "QR OFFLINE";
    container.appendChild(fallback);
    return;
  }

  try {
    const qr = window.qrcode(0, "M");
    qr.addData(payload || "ID CARD");
    qr.make();

    const count = qr.getModuleCount();
    const cell = size / count;
    const parts = [];

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          const rx = (x + col * cell).toFixed(2);
          const ry = (y + row * cell).toFixed(2);
          const cs = (cell + 0.08).toFixed(2); // Slight overlap prevents hairline gaps in PNG
          parts.push(`M${rx} ${ry}h${cs}v${cs}h-${cs}z`);
        }
      }
    }

    container.appendChild(
      createSvgEl("path", {
        d: parts.join(""),
        fill: darkColor,
        "shape-rendering": "crispEdges"
      })
    );
  } catch (err) {
    const errTxt = createSvgEl("text", {
      x: x + size / 2,
      y: y + size / 2 + 4,
      "text-anchor": "middle",
      "font-size": "10",
      "font-weight": "700",
      fill: "#dc2626"
    });
    errTxt.textContent = "QR LIMIT";
    container.appendChild(errTxt);
  }
}

function renderWrappedSvgLines({ containerId, text, x, startY, lineHeight, maxChars, maxLines, fontSize, fill, fontWeight = "500" }) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  const lines = wrapTextLines(text, maxChars, maxLines);
  lines.forEach((line, idx) => {
    const el = createSvgEl("text", {
      x,
      y: startY + idx * lineHeight,
      "font-size": fontSize,
      "font-weight": fontWeight,
      fill
    });
    el.textContent = line;
    container.appendChild(el);
  });
}

/* =========================================================
   TAB NAVIGATION
   ========================================================= */
function switchTab(tabName) {
  state.activeTab = tabName;

  document.querySelectorAll(".tab-view").forEach((view) => {
    const isMatch = view.id === `view-${tabName}`;
    view.classList.toggle("hidden", !isMatch);
    view.classList.toggle("active", isMatch);
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  if (tabName === "students") {
    populateClassFilter();
    renderStudentsList();
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

/* =========================================================
   APPLY SCHOOL CONFIG TO HEADER, FORM & SETTINGS
   ========================================================= */
function applySchoolConfigToUI() {
  document.getElementById("headerSchoolName").textContent = schoolConfig.name || "ID Card Studio";
  document.getElementById("headerSession").textContent = schoolConfig.session || "Session";

  const headerLogo = document.getElementById("headerLogoImg");
  const headerFallback = document.getElementById("headerLogoFallback");
  if (schoolConfig.schoolLogo) {
    headerLogo.src = schoolConfig.schoolLogo;
    headerLogo.classList.remove("hidden");
    headerFallback.classList.add("hidden");
  } else {
    headerLogo.src = "";
    headerLogo.classList.add("hidden");
    headerFallback.textContent = getInitials(schoolConfig.name);
    headerFallback.classList.remove("hidden");
  }

  const classSelect = document.getElementById("studentClass");
  const prevClass = classSelect.value;
  classSelect.innerHTML =
    `<option value="">Select Class</option>` +
    schoolConfig.classes
      .map((cls) => `<option value="${escapeHtml(cls)}">${escapeHtml(cls)}</option>`)
      .join("");
  if ([...classSelect.options].some((opt) => opt.value === prevClass)) {
    classSelect.value = prevClass;
  }

  document.querySelectorAll("#studentEntryForm [data-wrap]").forEach((wrap) => {
    const key = wrap.dataset.wrap;
    const enabled = isFieldEnabled(key);
    wrap.classList.toggle("hidden", !enabled);

    wrap.querySelectorAll("input, select").forEach((ctrl) => {
      if (ctrl.id === "studentName" || ctrl.id === "studentClass") {
        ctrl.required = enabled;
      }
    });
  });

  ["secBasic", "secContact", "secExtra"].forEach((sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const visibleFields = section.querySelectorAll("[data-wrap]:not(.hidden)").length;
    section.classList.toggle("hidden", visibleFields === 0);
  });

  document.getElementById("cfgSchoolName").value = schoolConfig.name || "";
  document.getElementById("cfgSession").value = schoolConfig.session || "";
  document.getElementById("cfgValidUpto").value = schoolConfig.validUpto || "";
  document.getElementById("cfgBoardInfo").value = schoolConfig.boardInfo || "";
  document.getElementById("cfgAddress").value = schoolConfig.address || "";
  document.getElementById("cfgClasses").value = schoolConfig.classes.join(", ");
  document.getElementById("cfgSchoolTiming").value = schoolConfig.schoolTiming || "";
  document.getElementById("cfgReturnNotice").value = schoolConfig.returnNotice || "";
  document.getElementById("cfgGeneralRules").value = schoolConfig.generalRules || "";

  updateSchoolAssetPreviews();
  renderFieldToggles();
  populateClassFilter();
  updateLiveCardPreview();
}

function updateSchoolAssetPreviews() {
  const logoImg = document.getElementById("cfgLogoPreview");
  const logoPh = document.getElementById("cfgLogoPlaceholder");
  const clearLogoBtn = document.getElementById("clearSchoolLogoBtn");

  if (schoolConfig.schoolLogo) {
    logoImg.src = schoolConfig.schoolLogo;
    logoImg.classList.remove("hidden");
    logoPh.classList.add("hidden");
    clearLogoBtn.classList.remove("hidden");
  } else {
    logoImg.src = "";
    logoImg.classList.add("hidden");
    logoPh.classList.remove("hidden");
    clearLogoBtn.classList.add("hidden");
  }

  const signImg = document.getElementById("cfgSignPreview");
  const signPh = document.getElementById("cfgSignPlaceholder");
  const clearSignBtn = document.getElementById("clearSignBtn");

  if (schoolConfig.principalSign) {
    signImg.src = schoolConfig.principalSign;
    signImg.classList.remove("hidden");
    signPh.classList.add("hidden");
    clearSignBtn.classList.remove("hidden");
  } else {
    signImg.src = "";
    signImg.classList.add("hidden");
    signPh.classList.remove("hidden");
    clearSignBtn.classList.add("hidden");
  }
}

function renderFieldToggles() {
  const container = document.getElementById("fieldTogglesContainer");
  if (!container) return;

  container.innerHTML = Object.entries(FIELD_LABELS)
    .map(([key, label]) => {
      const checked = isFieldEnabled(key) ? "checked" : "";
      return `
        <label class="toggle-row">
          <span class="toggle-label">${escapeHtml(label)}</span>
          <span class="switch">
            <input type="checkbox" data-field-key="${escapeHtml(key)}" ${checked} />
            <span class="slider"></span>
          </span>
        </label>
      `;
    })
    .join("");
}

/* =========================================================
   FORM DATA, PHOTO PREVIEW & SCANNABLE QR PAYLOAD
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
    studentName: (document.getElementById("studentName")?.value || "").trim(),
    className,
    section,
    classSection: buildClassSectionString(className, section),
    rollNo: (document.getElementById("rollNo")?.value || "").trim(),
    admissionNo: (document.getElementById("admissionNo")?.value || "").trim(),
    dob: (document.getElementById("dob")?.value || "").trim(),
    bloodGroup: (document.getElementById("bloodGroup")?.value || "").trim(),
    gender: (document.getElementById("gender")?.value || "").trim(),
    house: (document.getElementById("house")?.value || "").trim(),
    fatherName: (document.getElementById("fatherName")?.value || "").trim(),
    motherName: (document.getElementById("motherName")?.value || "").trim(),
    guardianName: (document.getElementById("guardianName")?.value || "").trim(),
    mobile: (document.getElementById("mobile")?.value || "").trim(),
    emergencyPhone: (document.getElementById("emergencyPhone")?.value || "").trim(),
    address: (document.getElementById("address")?.value || "").trim(),
    transportMode: (document.getElementById("transportMode")?.value || "").trim(),
    busRoute: (document.getElementById("busRoute")?.value || "").trim(),
    pickupStop: (document.getElementById("pickupStop")?.value || "").trim(),
    hostelDetails: (document.getElementById("hostelDetails")?.value || "").trim(),
    medicalInfo: (document.getElementById("medicalInfo")?.value || "").trim(),
    penId: (document.getElementById("penId")?.value || "").trim(),
    aadhaarNo: (document.getElementById("aadhaarNo")?.value || "").trim(),
    photo: state.studentPhotoDataUrl
  };
}

function updateStudentPhotoUI(dataUrl) {
  const img = document.getElementById("studentPhotoPreview");
  const icon = document.getElementById("photoPlaceholderIcon");
  const title = document.getElementById("photoUploadTitle");
  const removeBtn = document.getElementById("clearPhotoBtn");

  if (dataUrl) {
    img.src = dataUrl;
    img.classList.remove("hidden");
    icon.classList.add("hidden");
    title.textContent = "Photo selected (tap to change)";
    removeBtn.classList.remove("hidden");
  } else {
    img.src = "";
    img.classList.add("hidden");
    icon.classList.remove("hidden");
    title.textContent = "Tap to upload student photo";
    removeBtn.classList.add("hidden");
  }
}

function buildQrPayload(data) {
  const lines = [];
  if (schoolConfig.name) lines.push(`School: ${schoolConfig.name}`);
  if (data.studentName) lines.push(`Name: ${data.studentName}`);
  if (data.classSection) lines.push(`Class: ${data.classSection}`);
  if (data.rollNo) lines.push(`Roll: ${data.rollNo}`);
  if (data.admissionNo) lines.push(`Adm No: ${data.admissionNo}`);
  if (data.fatherName) lines.push(`Father: ${data.fatherName}`);
  if (data.mobile) lines.push(`Mob: ${data.mobile}`);
  if (data.bloodGroup) lines.push(`Blood: ${data.bloodGroup}`);
  if (schoolConfig.session) lines.push(`Session: ${schoolConfig.session}`);
  return lines.join("\n") || "Student ID Card";
}

/* =========================================================
   LIVE FRONT + BACK SVG CARD RENDERING
   ========================================================= */
function renderDynamicRows({
  containerId,
  rows,
  startY,
  availableHeight,
  labelX,
  colonX,
  valX,
  maxValChars
}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  const safeRows = rows.slice(0, 12);
  if (safeRows.length === 0) return;

  let stepY = Math.min(31, Math.floor(availableHeight / safeRows.length));
  if (stepY < 19) stepY = 19;

  let fontSize = 15;
  if (safeRows.length >= 10) fontSize = 12.2;
  else if (safeRows.length >= 8) fontSize = 13.4;

  safeRows.forEach((row, idx) => {
    const y = startY + idx * stepY;

    const lEl = createSvgEl("text", { x: labelX, y, "font-size": fontSize, "font-weight": "600", fill: "#64748b" });
    lEl.textContent = row.label;
    container.appendChild(lEl);

    const cEl = createSvgEl("text", { x: colonX, y, "font-size": fontSize, "font-weight": "700", fill: "#94a3b8" });
    cEl.textContent = ":";
    container.appendChild(cEl);

    const vEl = createSvgEl("text", { x: valX, y, "font-size": fontSize, "font-weight": "700", fill: "#0f172a" });
    vEl.textContent = truncateText(row.value, maxValChars);
    container.appendChild(vEl);
  });
}

function updateLiveCardPreview(customData = null) {
  const data = customData || getFormDraftData();

  const schoolName = isFieldEnabled("schoolName") ? schoolConfig.name || "SCHOOL NAME" : "";
  const boardInfo = isFieldEnabled("boardInfo") ? schoolConfig.boardInfo || "" : "";
  const schoolAddr = isFieldEnabled("schoolAddress") ? schoolConfig.address || "" : "";
  const session = isFieldEnabled("session") ? schoolConfig.session || "2026-27" : "";
  const logoSrc = isFieldEnabled("schoolLogo") ? schoolConfig.schoolLogo || "" : "";
  const signSrc = isFieldEnabled("principalSign") ? schoolConfig.principalSign || "" : "";
  const validFooter =
    isFieldEnabled("validUpto") && schoolConfig.validUpto
      ? `STUDENT IDENTITY CARD • ${schoolConfig.validUpto}`
      : "STUDENT IDENTITY CARD";

  const stuName = isFieldEnabled("studentName") ? data.studentName || "STUDENT NAME" : "";
  const bloodText = data.bloodGroup ? `Blood: ${data.bloodGroup}` : "Blood: --";

  const clsParts = [];
  if (isFieldEnabled("classSection") && data.classSection) clsParts.push(data.classSection);
  if (isFieldEnabled("rollNo") && data.rollNo) clsParts.push(`Roll: ${data.rollNo}`);
  const combinedClassRoll = clsParts.join(" | ") || "CLASS / ROLL";

  const photoSrc = isFieldEnabled("photo") && data.photo ? data.photo : "";
  const qrEnabled = isFieldEnabled("qrCode");
  const qrPayload = buildQrPayload(data);

  // ---------------- FRONT HORIZONTAL ----------------
  document.getElementById("school-name").textContent = truncateText(schoolName, 34);
  document.getElementById("school-sub").textContent = truncateText(boardInfo, 52);
  document.getElementById("school-address").textContent = truncateText(schoolAddr, 58);
  document.getElementById("session-year").textContent = session;
  document.getElementById("h-session-badge").style.display = isFieldEnabled("session") ? "" : "none";

  document.getElementById("h-logo-group").style.display = isFieldEnabled("schoolLogo") ? "" : "none";
  document.getElementById("h-school-logo").setAttribute("href", logoSrc);
  document.getElementById("h-logo-fallback").style.display = logoSrc ? "none" : "";

  document.getElementById("h-photo-group").style.display = isFieldEnabled("photo") ? "" : "none";
  document.getElementById("student-photo").setAttribute("href", photoSrc);
  document.getElementById("h-photo-fallback").style.display = photoSrc ? "none" : "";

  document.getElementById("h-blood-badge").style.display = isFieldEnabled("bloodGroup") ? "" : "none";
  document.getElementById("blood-group").textContent = bloodText;

  document.getElementById("student-name").textContent = truncateText(stuName, 28);

  document.getElementById("h-qr-group").style.display = qrEnabled ? "" : "none";
  document.getElementById("h-qr-summary").textContent = data.admissionNo
    ? truncateText(data.admissionNo, 14)
    : "SCAN QR";

  document.getElementById("h-sign-group").style.display = isFieldEnabled("principalSign") ? "" : "none";
  document.getElementById("h-sign-img").setAttribute("href", signSrc);
  document.getElementById("h-footer-text").textContent = truncateText(validFooter, 64);

  // ---------------- FRONT VERTICAL ----------------
  document.getElementById("v-school-name").textContent = truncateText(schoolName, 28);
  document.getElementById("v-school-sub").textContent = truncateText(boardInfo, 44);
  document.getElementById("v-school-addr").textContent = truncateText(schoolAddr, 48);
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

  document.getElementById("v-student-name").textContent = truncateText(stuName, 24);
  document.getElementById("v-class").textContent = truncateText(combinedClassRoll, 26);

  document.getElementById("v-qr-group").style.display = qrEnabled ? "" : "none";
  document.getElementById("v-sign-group").style.display = isFieldEnabled("principalSign") ? "" : "none";
  document.getElementById("v-sign-img").setAttribute("href", signSrc);
  document.getElementById("v-footer-text").textContent = truncateText(validFooter, 50);

  // Dynamic Detail Rows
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
    { key: "emergencyPhone", label: "Emergency", value: data.emergencyPhone },
    { key: "transportMode", label: "Transport", value: data.transportMode },
    { key: "busRoute", label: "Bus / Route", value: data.busRoute },
    { key: "pickupStop", label: "Bus Stop", value: data.pickupStop },
    { key: "hostelDetails", label: "Hostel", value: data.hostelDetails },
    { key: "medicalInfo", label: "Medical", value: data.medicalInfo },
    { key: "penId", label: "PEN / APAAR", value: data.penId },
    { key: "aadhaarNo", label: "Govt ID", value: data.aadhaarNo },
    { key: "address", label: "Address", value: data.address }
  ];

  const horizRows = detailCandidates.filter((item) => isFieldEnabled(item.key) && item.value);
  const vertRows = horizRows.filter((item) => item.key !== "classSection" && item.key !== "rollNo");

  renderDynamicRows({
    containerId: "h-dynamic-rows",
    rows: horizRows,
    startY: 242,
    availableHeight: 238,
    labelX: 262,
    colonX: 376,
    valX: 390,
    maxValChars: qrEnabled ? 29 : 44
  });

  renderDynamicRows({
    containerId: "v-dynamic-rows",
    rows: vertRows,
    startY: 492,
    availableHeight: 212,
    labelX: 50,
    colonX: 162,
    valX: 176,
    maxValChars: 31
  });

  // ---------------- BACK SIDE (HORIZONTAL & VERTICAL) ----------------
  const emergencyPhone = data.emergencyPhone || data.mobile || "";
  const emergencyLine = emergencyPhone ? `Emergency Contact: ${emergencyPhone}` : "";
  const qrCaption = data.studentName
    ? truncateText(data.studentName, 22)
    : "SCAN STUDENT QR";

  // Horizontal Back
  document.getElementById("bh-school-name").textContent = truncateText(schoolName, 36);
  document.getElementById("bh-school-sub").textContent = truncateText(boardInfo || session, 58);

  document.getElementById("bh-rules-group").style.display = isFieldEnabled("generalRules") ? "" : "none";
  renderWrappedSvgLines({
    containerId: "bh-rules-lines",
    text: schoolConfig.generalRules || "Wearing the ID card daily is compulsory.",
    x: 42,
    startY: 162,
    lineHeight: 21,
    maxChars: 64,
    maxLines: 3,
    fontSize: 13.5,
    fill: "#334155"
  });

  document.getElementById("bh-timing-group").style.display = isFieldEnabled("schoolTiming") ? "" : "none";
  document.getElementById("bh-timing-text").textContent = `School Timing: ${schoolConfig.schoolTiming || "08:00 AM - 02:00 PM"}`;

  document.getElementById("bh-return-group").style.display = isFieldEnabled("returnNotice") ? "" : "none";
  renderWrappedSvgLines({
    containerId: "bh-return-lines",
    text: schoolConfig.returnNotice || "If found, please return to the school office.",
    x: 58,
    startY: 339,
    lineHeight: 19,
    maxChars: 62,
    maxLines: 2,
    fontSize: 13,
    fill: "#1e293b",
    fontWeight: "600"
  });

  document.getElementById("bh-emergency-text").textContent = emergencyLine;
  renderWrappedSvgLines({
    containerId: "bh-address-lines",
    text: schoolConfig.address || "School Office Address",
    x: 42,
    startY: 449,
    lineHeight: 19,
    maxChars: 68,
    maxLines: 2,
    fontSize: 13,
    fill: "#334155",
    fontWeight: "600"
  });

  document.getElementById("bh-qr-group").style.display = qrEnabled ? "" : "none";
  document.getElementById("bh-qr-caption").textContent = qrCaption;
  document.getElementById("bh-footer-text").textContent = truncateText(validFooter, 64);

  // Vertical Back
  document.getElementById("bv-school-name").textContent = truncateText(schoolName, 28);
  document.getElementById("bv-school-sub").textContent = truncateText(boardInfo || session, 44);

  document.getElementById("bv-qr-group").style.display = qrEnabled ? "" : "none";
  document.getElementById("bv-qr-caption").textContent = qrCaption;

  document.getElementById("bv-rules-group").style.display = isFieldEnabled("generalRules") ? "" : "none";
  renderWrappedSvgLines({
    containerId: "bv-rules-lines",
    text: schoolConfig.generalRules || "Wearing the ID card daily is compulsory.",
    x: 54,
    startY: 446,
    lineHeight: 20,
    maxChars: 48,
    maxLines: 3,
    fontSize: 13,
    fill: "#334155"
  });

  document.getElementById("bv-timing-group").style.display = isFieldEnabled("schoolTiming") ? "" : "none";
  document.getElementById("bv-timing-text").textContent = `School Timing: ${schoolConfig.schoolTiming || "08:00 AM - 02:00 PM"}`;

  document.getElementById("bv-return-group").style.display = isFieldEnabled("returnNotice") ? "" : "none";
  renderWrappedSvgLines({
    containerId: "bv-return-lines",
    text: schoolConfig.returnNotice || "If found, please return to the school office.",
    x: 68,
    startY: 616,
    lineHeight: 19,
    maxChars: 48,
    maxLines: 2,
    fontSize: 12.5,
    fill: "#1e293b",
    fontWeight: "600"
  });

  document.getElementById("bv-emergency-text").textContent = emergencyLine;
  renderWrappedSvgLines({
    containerId: "bv-address-lines",
    text: schoolConfig.address || "School Office Address",
    x: 54,
    startY: 734,
    lineHeight: 19,
    maxChars: 48,
    maxLines: 2,
    fontSize: 12.5,
    fill: "#334155",
    fontWeight: "600"
  });
  document.getElementById("bv-footer-text").textContent = truncateText(validFooter, 50);

  // ---------------- RENDER REAL VECTOR QR IN ALL 4 SVGs ----------------
  if (qrEnabled) {
    renderSvgQrCode("h-qr-code", qrPayload, 714, 224, 98, "#0f172a");
    renderSvgQrCode("v-qr-code", qrPayload, 44, 728, 68, "#0f172a");
    renderSvgQrCode("bh-qr-code", qrPayload, 650, 160, 140, "#0f172a");
    renderSvgQrCode("bv-qr-code", qrPayload, 194, 166, 152, "#0f172a");
  }

  // QR Info Strip under Preview
  const qrStrip = document.getElementById("qrPayloadPreview");
  if (qrStrip) {
    qrStrip.classList.toggle("hidden", !qrEnabled);
    qrStrip.innerHTML = `<strong>QR Scan Data:</strong> ${escapeHtml(qrPayload.replace(/\n/g, " • "))}`;
  }
}

function setLayout(mode) {
  state.layout = mode === "vertical" ? "vertical" : "horizontal";
  localStorage.setItem(STORAGE_KEYS.LAYOUT, state.layout);

  const isVert = state.layout === "vertical";

  document.getElementById("id-card-horizontal").classList.toggle("active-svg", !isVert);
  document.getElementById("id-card-vertical").classList.toggle("active-svg", isVert);
  document.getElementById("id-card-back-horizontal").classList.toggle("active-svg", !isVert);
  document.getElementById("id-card-back-vertical").classList.toggle("active-svg", isVert);

  document.getElementById("btnHorizontal").classList.toggle("active", !isVert);
  document.getElementById("btnVertical").classList.toggle("active", isVert);
}

function setCardSide(side) {
  state.side = side === "back" ? "back" : "front";
  const isBack = state.side === "back";

  document.getElementById("frontSvgWrapper").classList.toggle("hidden", isBack);
  document.getElementById("backSvgWrapper").classList.toggle("hidden", !isBack);
  document.getElementById("btnSideFront").classList.toggle("active", !isBack);
  document.getElementById("btnSideBack").classList.toggle("active", isBack);

  const btnTxt = document.getElementById("downloadBtnText");
  if (btnTxt) {
    btnTxt.textContent = isBack ? "Back PNG" : "Front PNG";
  }
}

/* =========================================================
   HIGH-RES PNG DOWNLOAD (FRONT, BACK, OR BOTH)
   ========================================================= */
function getSvgIdFor(side, layout) {
  if (side === "back") {
    return layout === "vertical" ? "id-card-back-vertical" : "id-card-back-horizontal";
  }
  return layout === "vertical" ? "id-card-vertical" : "id-card-horizontal";
}

function downloadCardSidePng(side = state.side, silent = false) {
  const svgId = getSvgIdFor(side, state.layout);
  const svgEl = document.getElementById(svgId);
  if (!svgEl) return;

  const width = state.layout === "vertical" ? 540 : 856;
  const height = state.layout === "vertical" ? 856 : 540;
  const scale = 2; // 1712x1080 crisp CR80 print quality

  const cloned = svgEl.cloneNode(true);
  cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cloned.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  cloned.setAttribute("width", String(width * scale));
  cloned.setAttribute("height", String(height * scale));
  cloned.style.display = "block";

  const svgString = new XMLSerializer().serializeToString(cloned);
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    const draftName = (document.getElementById("studentName")?.value || "student")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.download = `${draftName || "student"}-id-${side}-${state.layout}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (!silent) {
      showToast(`${side === "back" ? "Back" : "Front"} ID Card PNG download ho gaya!`, "success");
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast("PNG export me dikkat aayi, dobara try karein.", "error");
  };
  img.src = url;
}

function downloadBothSidesPng() {
  downloadCardSidePng("front", true);
  setTimeout(() => {
    downloadCardSidePng("back", true);
    showToast("Front & Back dono PNG download ho gaye!", "success");
  }, 450);
}

/* =========================================================
   STUDENTS LIST, SEARCH & BADGE
   ========================================================= */
function updateNavBadge() {
  const badge = document.getElementById("navStudentBadge");
  const totalEl = document.getElementById("statTotalStudents");
  const count = studentsList.length;

  if (totalEl) totalEl.textContent = String(count);
  if (badge) {
    badge.textContent = count > 99 ? "99+" : String(count);
    badge.classList.toggle("hidden", count === 0);
  }
}

function populateClassFilter() {
  const classSel = document.getElementById("filterClass");
  if (!classSel) return;

  const prev = classSel.value;
  const classSet = new Set(schoolConfig.classes);
  studentsList.forEach((st) => {
    if (st.className) classSet.add(st.className);
  });

  classSel.innerHTML =
    `<option value="ALL">All Classes</option>` +
    [...classSet]
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");

  if ([...classSel.options].some((opt) => opt.value === prev)) {
    classSel.value = prev;
  }
}

function renderStudentsList() {
  updateNavBadge();
  const listEl = document.getElementById("studentNameList");
  const showingEl = document.getElementById("statShowingStudents");
  const query = (document.getElementById("searchStudentInput")?.value || "").trim().toLowerCase();
  const clsFilter = document.getElementById("filterClass")?.value || "ALL";

  const filtered = studentsList.filter((st) => {
    const classOk =
      clsFilter === "ALL" ||
      st.className === clsFilter ||
      st.classSection === clsFilter ||
      (st.classSection || "").startsWith(clsFilter + " ");

    const searchOk =
      !query ||
      (st.studentName || "").toLowerCase().includes(query) ||
      (st.rollNo || "").toLowerCase().includes(query) ||
      (st.admissionNo || "").toLowerCase().includes(query) ||
      (st.fatherName || "").toLowerCase().includes(query) ||
      (st.mobile || "").toLowerCase().includes(query);

    return classOk && searchOk;
  });

  if (showingEl) showingEl.textContent = String(filtered.length);
  if (!listEl) return;

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <li class="empty-state">
        <strong>Koi student record nahi mila</strong>
        <span>${studentsList.length === 0 ? "Create tab se pehla ID card banayein." : "Search ya class filter badal kar dekhein."}</span>
      </li>
    `;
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
              : `<div class="student-mini-placeholder">${escapeHtml(getInitials(st.studentName))}</div>`
          }
          <button type="button" class="student-info-btn" data-action="view" data-id="${escapeHtml(st.id)}">
            <strong>${escapeHtml(st.studentName || "Unnamed Student")}</strong>
            <span>${escapeHtml(st.classSection || st.className || "No Class")}${st.rollNo ? ` • Roll ${escapeHtml(st.rollNo)}` : ""}${st.admissionNo ? ` • ${escapeHtml(st.admissionNo)}` : ""}</span>
          </button>
        </div>
        <div class="student-row-actions">
          <button type="button" class="btn-edit-sm" data-action="edit" data-id="${escapeHtml(st.id)}">Edit</button>
          <button type="button" class="btn-del-sm" data-action="delete" data-id="${escapeHtml(st.id)}">Del</button>
        </div>
      </li>
    `
    )
    .join("");
}

/* =========================================================
   CREATE / EDIT / DELETE / PROFILE MODAL
   ========================================================= */
function resetStudentForm() {
  state.editingId = null;
  state.studentPhotoDataUrl = "";

  const form = document.getElementById("studentEntryForm");
  if (form) form.reset();

  updateStudentPhotoUI("");
  document.getElementById("editBanner").classList.add("hidden");
  document.getElementById("saveStudentBtn").textContent = "Save Student";
  updateLiveCardPreview();
}

function handleStudentSubmit(e) {
  e.preventDefault();
  const draft = getFormDraftData();

  if (isFieldEnabled("studentName") && !draft.studentName) {
    showToast("Student Name bharna zaruri hai.", "error");
    return;
  }
  if (isFieldEnabled("classSection") && !draft.className) {
    showToast("Class select karna zaruri hai.", "error");
    return;
  }

  if (state.editingId) {
    const idx = studentsList.findIndex((s) => s.id === state.editingId);
    if (idx === -1) {
      showToast("Record nahi mila.", "error");
      return;
    }

    studentsList[idx] = {
      ...studentsList[idx],
      ...draft,
      updatedAt: new Date().toISOString()
    };

    if (!saveStudents()) return;
    const name = draft.studentName || "Student";
    resetStudentForm();
    updateNavBadge();
    showToast(`"${name}" update ho gaya.`, "success");
  } else {
    const record = {
      ...draft,
      id: "stu_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    studentsList.unshift(record);
    if (!saveStudents()) return;

    const keepClass = draft.className;
    const keepSection = draft.section;
    const name = draft.studentName || "Student";

    resetStudentForm();
    document.getElementById("studentClass").value = keepClass;
    document.getElementById("studentSection").value = keepSection;
    updateLiveCardPreview();
    updateNavBadge();
    showToast(`"${name}" save ho gaya!`, "success");
  }
}

function editStudentById(studentId) {
  const st = studentsList.find((s) => s.id === studentId);
  if (!st) return;

  closeStudentModal();
  switchTab("create");

  state.editingId = st.id;
  state.studentPhotoDataUrl = st.photo || "";

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val ?? "";
  };

  setVal("studentName", st.studentName);

  const classSel = document.getElementById("studentClass");
  if (st.className && ![...classSel.options].some((o) => o.value === st.className)) {
    const opt = document.createElement("option");
    opt.value = st.className;
    opt.textContent = st.className;
    classSel.appendChild(opt);
  }
  setVal("studentClass", st.className);
  setVal("studentSection", st.section);

  [
    "rollNo",
    "admissionNo",
    "dob",
    "bloodGroup",
    "gender",
    "house",
    "fatherName",
    "motherName",
    "guardianName",
    "mobile",
    "emergencyPhone",
    "address",
    "transportMode",
    "busRoute",
    "pickupStop",
    "hostelDetails",
    "medicalInfo",
    "penId",
    "aadhaarNo"
  ].forEach((field) => setVal(field, st[field]));

  const hasExtra = Boolean(
    st.transportMode ||
      st.busRoute ||
      st.pickupStop ||
      st.hostelDetails ||
      st.medicalInfo ||
      st.penId ||
      st.aadhaarNo
  );
  const extraAccordion = document.getElementById("secExtra");
  if (extraAccordion) extraAccordion.open = hasExtra;

  document.getElementById("studentPhoto").value = "";
  updateStudentPhotoUI(state.studentPhotoDataUrl);

  document.getElementById("editBannerText").textContent = `Editing: ${st.studentName || "Student"}`;
  document.getElementById("editBanner").classList.remove("hidden");
  document.getElementById("saveStudentBtn").textContent = "Update Student";

  if (state.previewHidden) togglePreviewBox(false);
  setCardSide("front");
  updateLiveCardPreview();
}

function deleteStudentById(studentId) {
  const target = studentsList.find((s) => s.id === studentId);
  if (!target) return;

  if (!window.confirm(`"${target.studentName || "Student"}" ko delete karna hai?`)) return;

  studentsList = studentsList.filter((s) => s.id !== studentId);
  if (!saveStudents()) return;

  if (state.editingId === studentId) {
    resetStudentForm();
  }

  closeStudentModal();
  renderStudentsList();
  showToast(`"${target.studentName || "Student"}" delete ho gaya.`);
}

function openStudentModal(studentId) {
  const st = studentsList.find((s) => s.id === studentId);
  if (!st) return;

  const modal = document.getElementById("studentModal");
  const titleEl = document.getElementById("modalStudentTitle");
  const bodyEl = document.getElementById("modalStudentBody");

  titleEl.textContent = st.studentName || "Student Profile";

  const skipKeys = new Set([
    "schoolName",
    "schoolLogo",
    "boardInfo",
    "schoolAddress",
    "session",
    "photo",
    "principalSign",
    "validUpto",
    "qrCode",
    "returnNotice",
    "generalRules",
    "schoolTiming"
  ]);

  const rowsHtml = Object.entries(FIELD_LABELS)
    .filter(([key]) => !skipKeys.has(key) && st[key])
    .map(
      ([key, label]) => `
      <div class="modal-kv">
        <strong>${escapeHtml(label)}</strong>
        ${escapeHtml(st[key])}
      </div>
    `
    )
    .join("");

  bodyEl.innerHTML = `
    <div class="modal-profile-head">
      ${
        st.photo
          ? `<img src="${st.photo}" alt="Photo" class="modal-profile-photo" />`
          : `<div class="student-mini-placeholder" style="width:68px;height:80px;font-size:20px;">${escapeHtml(getInitials(st.studentName))}</div>`
      }
      <div>
        <div style="font-size:15px;font-weight:800;color:#0f172a;">${escapeHtml(st.studentName || "Student")}</div>
        <div style="font-size:13px;color:#64748b;margin-top:2px;">${escapeHtml(st.classSection || st.className || "No Class")}${st.rollNo ? ` • Roll ${escapeHtml(st.rollNo)}` : ""}</div>
        <div style="font-size:12px;color:#4338ca;font-weight:600;margin-top:4px;">${escapeHtml(schoolConfig.name || "")}</div>
      </div>
    </div>

    <div class="modal-profile-grid">${rowsHtml}</div>

    <div class="modal-actions">
      <button type="button" class="btn-primary" data-modal-action="edit" data-id="${escapeHtml(st.id)}">Edit / Download Card</button>
      <button type="button" class="btn-del-sm" style="min-height:48px;padding:0 16px;border-radius:12px;" data-modal-action="delete" data-id="${escapeHtml(st.id)}">Delete</button>
    </div>
  `;

  modal.classList.remove("hidden");
}

function closeStudentModal() {
  document.getElementById("studentModal").classList.add("hidden");
}

function togglePreviewBox(forceHide = null) {
  state.previewHidden = forceHide !== null ? forceHide : !state.previewHidden;
  document.getElementById("previewCollapsible").classList.toggle("hidden", state.previewHidden);
  document.getElementById("togglePreviewBtn").textContent = state.previewHidden ? "Show" : "Hide";
}

/* =========================================================
   SCHOOL SETTINGS SAVE
   ========================================================= */
function handleSchoolConfigSubmit(e) {
  e.preventDefault();

  const rawClasses = (document.getElementById("cfgClasses").value || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  schoolConfig.name = (document.getElementById("cfgSchoolName").value || "").trim() || "SCHOOL NAME";
  schoolConfig.session = (document.getElementById("cfgSession").value || "").trim();
  schoolConfig.validUpto = (document.getElementById("cfgValidUpto").value || "").trim();
  schoolConfig.boardInfo = (document.getElementById("cfgBoardInfo").value || "").trim();
  schoolConfig.address = (document.getElementById("cfgAddress").value || "").trim();
  schoolConfig.classes = rawClasses.length > 0 ? rawClasses : [...DEFAULT_SCHOOL.classes];
  schoolConfig.schoolTiming = (document.getElementById("cfgSchoolTiming").value || "").trim();
  schoolConfig.returnNotice = (document.getElementById("cfgReturnNotice").value || "").trim();
  schoolConfig.generalRules = (document.getElementById("cfgGeneralRules").value || "").trim();

  if (saveSchoolConfig()) {
    applySchoolConfigToUI();
    showToast("School details save ho gayi!", "success");
  }
}

/* =========================================================
   EVENT BINDINGS
   ========================================================= */
function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("quickSchoolBtn").addEventListener("click", () => switchTab("school"));
  document.getElementById("addNewFromListBtn").addEventListener("click", () => {
    resetStudentForm();
    switchTab("create");
  });

  document.getElementById("togglePreviewBtn").addEventListener("click", () => togglePreviewBox());
  document.getElementById("btnHorizontal").addEventListener("click", () => setLayout("horizontal"));
  document.getElementById("btnVertical").addEventListener("click", () => setLayout("vertical"));
  document.getElementById("btnSideFront").addEventListener("click", () => setCardSide("front"));
  document.getElementById("btnSideBack").addEventListener("click", () => setCardSide("back"));
  document.getElementById("downloadCardBtn").addEventListener("click", () => downloadCardSidePng(state.side));
  document.getElementById("downloadBothBtn").addEventListener("click", downloadBothSidesPng);

  document.querySelectorAll("#studentEntryForm input, #studentEntryForm select").forEach((ctrl) => {
    if (ctrl.type !== "file") {
      ctrl.addEventListener("input", () => updateLiveCardPreview());
      ctrl.addEventListener("change", () => updateLiveCardPreview());
    }
  });

  document.getElementById("studentPhoto").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 420, 0.78, "image/jpeg", (dataUrl) => {
      state.studentPhotoDataUrl = dataUrl;
      updateStudentPhotoUI(dataUrl);
      updateLiveCardPreview();
    });
  });

  document.getElementById("clearPhotoBtn").addEventListener("click", () => {
    state.studentPhotoDataUrl = "";
    document.getElementById("studentPhoto").value = "";
    updateStudentPhotoUI("");
    updateLiveCardPreview();
  });

  document.getElementById("studentEntryForm").addEventListener("submit", handleStudentSubmit);

  document.getElementById("resetFormBtn").addEventListener("click", () => {
    resetStudentForm();
    showToast("Form clear ho gaya.");
  });

  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    resetStudentForm();
    showToast("Edit cancel ho gaya.");
  });

  document.getElementById("searchStudentInput").addEventListener("input", renderStudentsList);
  document.getElementById("filterClass").addEventListener("change", renderStudentsList);

  document.getElementById("studentNameList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "view") openStudentModal(id);
    else if (action === "edit") editStudentById(id);
    else if (action === "delete") deleteStudentById(id);
  });

  document.getElementById("closeModalBtn").addEventListener("click", closeStudentModal);
  document.getElementById("studentModal").addEventListener("click", (e) => {
    if (e.target.id === "studentModal") {
      closeStudentModal();
      return;
    }
    const actionBtn = e.target.closest("[data-modal-action]");
    if (!actionBtn) return;
    const { modalAction, id } = actionBtn.dataset;
    if (modalAction === "edit") editStudentById(id);
    else if (modalAction === "delete") deleteStudentById(id);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeStudentModal();
  });

  document.getElementById("schoolConfigForm").addEventListener("submit", handleSchoolConfigSubmit);

  document.getElementById("cfgSchoolLogoInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 260, 0.85, "image/png", (dataUrl) => {
      schoolConfig.schoolLogo = dataUrl;
      if (saveSchoolConfig()) {
        applySchoolConfigToUI();
        showToast("School logo update ho gaya!", "success");
      }
    });
  });

  document.getElementById("clearSchoolLogoBtn").addEventListener("click", () => {
    schoolConfig.schoolLogo = "";
    document.getElementById("cfgSchoolLogoInput").value = "";
    if (saveSchoolConfig()) {
      applySchoolConfigToUI();
      showToast("School logo hata diya gaya.");
    }
  });

  document.getElementById("cfgPrincipalSignInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 320, 0.9, "image/png", (dataUrl) => {
      schoolConfig.principalSign = dataUrl;
      if (saveSchoolConfig()) {
        applySchoolConfigToUI();
        showToast("Principal signature save ho gaya!", "success");
      }
    });
  });

  document.getElementById("clearSignBtn").addEventListener("click", () => {
    schoolConfig.principalSign = "";
    document.getElementById("cfgPrincipalSignInput").value = "";
    if (saveSchoolConfig()) {
      applySchoolConfigToUI();
      showToast("Principal signature hata diya gaya.");
    }
  });

  document.getElementById("fieldTogglesContainer").addEventListener("change", (e) => {
    const input = e.target.closest("input[data-field-key]");
    if (!input) return;
    const key = input.dataset.fieldKey;
    schoolConfig.fields[key] = input.checked;
    if (saveSchoolConfig()) {
      applySchoolConfigToUI();
    }
  });
}

/* =========================================================
   INIT APP
   ========================================================= */
function init() {
  setLayout(state.layout);
  setCardSide("front");
  applySchoolConfigToUI();
  updateNavBadge();
  bindEvents();
}

init();
