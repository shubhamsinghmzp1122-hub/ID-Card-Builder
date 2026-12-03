const STORAGE_KEY = "smart_school_id_students_v1";

const FIELD_LABELS = {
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
  address: "Address",
  medicalInfo: "Medical / Allergy",
  transportMode: "Transport Mode",
  busRoute: "Bus / Route No.",
  pickupStop: "Pickup / Drop Stop",
  hostelDetails: "Hostel & Room No.",
  penId: "PEN / APAAR ID",
  aadhaarNo: "Aadhaar No.",
  validUpto: "Valid Upto"
};

let state = {
  layout: "horizontal",
  editingId: null,
  studentPhotoDataUrl: "",
  schoolLogoDataUrl: "",
  principalSignDataUrl: "",
  students: loadStudents()
};

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

function saveStudentsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.students));
    return true;
  } catch (err) {
    setFormStatus("Storage full ho gaya hai—kuch purane records ya badi photos kam karein.", true);
    return false;
  }
}

function setFormStatus(message, isError = false) {
  const el = document.getElementById("formStatus");
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? "#dc2626" : "#15803d";
}

function getEnabledFields() {
  const map = {};
  document.querySelectorAll(".field-toggle").forEach((cb) => {
    map[cb.dataset.key] = cb.checked;
  });
  return map;
}

function getSelectedQrKeys() {
  const keys = [];
  document.querySelectorAll(".qr-data-toggle:checked").forEach((cb) => {
    keys.push(cb.dataset.qr);
  });
  return keys;
}

function getFormDraftData() {
  return {
    schoolName: (document.getElementById("cfgSchoolName")?.value || "").trim(),
    session: (document.getElementById("cfgSession")?.value || "").trim(),
    boardInfo: (document.getElementById("cfgBoard")?.value || "").trim(),
    schoolAddress: (document.getElementById("cfgSchoolContact")?.value || "").trim(),
    studentName: (document.getElementById("studentName")?.value || "").trim(),
    classSection: (document.getElementById("classSection")?.value || "").trim(),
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
    address: (document.getElementById("address")?.value || "").trim(),
    medicalInfo: (document.getElementById("medicalInfo")?.value || "").trim(),
    transportMode: (document.getElementById("transportMode")?.value || "").trim(),
    busRoute: (document.getElementById("busRoute")?.value || "").trim(),
    pickupStop: (document.getElementById("pickupStop")?.value || "").trim(),
    hostelDetails: (document.getElementById("hostelDetails")?.value || "").trim(),
    penId: (document.getElementById("penId")?.value || "").trim(),
    aadhaarNo: (document.getElementById("aadhaarNo")?.value || "").trim(),
    validUpto: (document.getElementById("validUpto")?.value || "").trim(),
    returnNotice: (document.getElementById("returnNotice")?.value || "").trim(),
    generalRules: (document.getElementById("generalRules")?.value || "").trim(),
    schoolTiming: (document.getElementById("schoolTiming")?.value || "").trim(),
    photo: state.studentPhotoDataUrl,
    schoolLogo: state.schoolLogoDataUrl,
    principalSign: state.principalSignDataUrl
  };
}

function syncFormFieldVisibility() {
  const enabled = getEnabledFields();

  document.querySelectorAll("[data-wrap]").forEach((wrap) => {
    const key = wrap.dataset.wrap;
    if (key in enabled) {
      wrap.classList.toggle("hidden", !enabled[key]);
    }
  });

  const qrBox = document.getElementById("qrContentBox");
  if (qrBox) {
    qrBox.classList.toggle("hidden", !enabled.qrCode);
  }
}

function buildQrPayload(data) {
  const qrKeys = getSelectedQrKeys();
  const parts = [];

  qrKeys.forEach((key) => {
    const val = data[key];
    if (val) {
      const label = FIELD_LABELS[key] || key;
      parts.push(`${label}: ${val}`);
    }
  });

  return parts.length > 0 ? parts.join(" | ") : "No QR fields selected";
}

function createSvgText(tag, attrs, textContent) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  if (textContent !== undefined) {
    el.textContent = textContent;
  }
  return el;
}

function renderDynamicRows(containerId, rows, startY, stepY, labelX, colonX, valX, maxRows) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  const visibleRows = rows.slice(0, maxRows);
  visibleRows.forEach((row, idx) => {
    const y = startY + idx * stepY;

    container.appendChild(
      createSvgText(
        "text",
        { x: labelX, y, "font-size": "15", "font-weight": "600", fill: "#64748b" },
        row.label
      )
    );

    container.appendChild(
      createSvgText(
        "text",
        { x: colonX, y, "font-size": "15", "font-weight": "700", fill: "#64748b" },
        ":"
      )
    );

    container.appendChild(
      createSvgText(
        "text",
        { x: valX, y, "font-size": "15", "font-weight": "700", fill: "#1e293b" },
        row.value
      )
    );
  });
}

function updateLiveCardPreview(customData = null) {
  const data = customData || getFormDraftData();
  const enabled = getEnabledFields();

  const displaySchoolName = enabled.schoolName ? (data.schoolName || "SCHOOL NAME") : "";
  const displayBoard = enabled.boardInfo ? data.boardInfo : "";
  const displayAddr = enabled.schoolAddress ? data.schoolAddress : "";
  const displaySession = enabled.session ? (data.session || "2026-27") : "";
  const displayStudentName = enabled.studentName ? (data.studentName || "STUDENT NAME") : "";
  const displayBlood = enabled.bloodGroup ? (data.bloodGroup ? `Blood: ${data.bloodGroup}` : "Blood: --") : "";
  const displayFooter = enabled.validUpto
    ? `STUDENT IDENTITY CARD • ${data.validUpto || "VALID"}`
    : "STUDENT IDENTITY CARD";

  const classRollParts = [];
  if (enabled.classSection && data.classSection) classRollParts.push(data.classSection);
  if (enabled.rollNo && data.rollNo) classRollParts.push(`Roll: ${data.rollNo}`);
  const combinedClassRoll = classRollParts.join(" | ") || "CLASS / ROLL";

  // Horizontal SVG updates
  document.getElementById("school-name").textContent = displaySchoolName;
  document.getElementById("school-sub").textContent = displayBoard;
  document.getElementById("school-address").textContent = displayAddr;
  document.getElementById("session-year").textContent = displaySession;
  document.getElementById("h-session-badge").style.display = enabled.session ? "" : "none";

  document.getElementById("h-logo-group").style.display = enabled.schoolLogo ? "" : "none";
  const hLogo = document.getElementById("h-school-logo");
  hLogo.setAttribute("href", enabled.schoolLogo && data.schoolLogo ? data.schoolLogo : "");

  document.getElementById("h-photo-group").style.display = enabled.photo ? "" : "none";
  const hPhoto = document.getElementById("student-photo");
  hPhoto.setAttribute("href", enabled.photo && data.photo ? data.photo : "");

  document.getElementById("h-blood-badge").style.display = enabled.bloodGroup ? "" : "none";
  document.getElementById("blood-group").textContent = displayBlood;

  document.getElementById("student-name").textContent = displayStudentName;
  document.getElementById("h-qr-group").style.display = enabled.qrCode ? "" : "none";

  const qrPayload = buildQrPayload(data);
  document.getElementById("h-qr-summary").textContent = enabled.qrCode ? `${getSelectedQrKeys().length} FIELDS` : "";

  document.getElementById("h-sign-group").style.display = enabled.principalSign ? "" : "none";
  document.getElementById("h-sign-img").setAttribute(
    "href",
    enabled.principalSign && data.principalSign ? data.principalSign : ""
  );
  document.getElementById("h-footer-text").textContent = displayFooter;

  // Vertical SVG updates
  document.getElementById("v-school-name").textContent = displaySchoolName;
  document.getElementById("v-school-sub").textContent = displayBoard;
  document.getElementById("v-school-addr").textContent = displayAddr;
  document.getElementById("v-session").textContent = displaySession;
  document.getElementById("v-session-badge").style.display = enabled.session ? "" : "none";

  document.getElementById("v-logo-group").style.display = enabled.schoolLogo ? "" : "none";
  const vLogo = document.getElementById("v-school-logo");
  vLogo.setAttribute("href", enabled.schoolLogo && data.schoolLogo ? data.schoolLogo : "");

  document.getElementById("v-photo-group").style.display = enabled.photo ? "" : "none";
  const vPhoto = document.getElementById("v-student-photo");
  vPhoto.setAttribute("href", enabled.photo && data.photo ? data.photo : "");

  document.getElementById("v-blood-badge").style.display = enabled.bloodGroup ? "" : "none";
  document.getElementById("v-blood").textContent = displayBlood;

  document.getElementById("v-student-name").textContent = displayStudentName;
  document.getElementById("v-class").textContent = combinedClassRoll;

  document.getElementById("v-qr-group").style.display = enabled.qrCode ? "" : "none";
  document.getElementById("v-sign-group").style.display = enabled.principalSign ? "" : "none";
  document.getElementById("v-sign-img").setAttribute(
    "href",
    enabled.principalSign && data.principalSign ? data.principalSign : ""
  );
  document.getElementById("v-footer-text").textContent = displayFooter;

  // Dynamic detail rows based on enabled checkboxes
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

  const activeRows = detailCandidates.filter((item) => enabled[item.key] && item.value);

  renderDynamicRows("h-dynamic-rows", activeRows, 246, 32, 268, 392, 408, 7);
  renderDynamicRows("v-dynamic-rows", activeRows, 502, 29, 52, 168, 182, 7);

  // Back side preview updates
  const returnEl = document.getElementById("backReturnNotice");
  const rulesEl = document.getElementById("backGeneralRules");
  const timingEl = document.getElementById("backSchoolTiming");
  const qrPayloadEl = document.getElementById("backQrPreview");

  returnEl.classList.toggle("hidden", !enabled.returnNotice);
  rulesEl.classList.toggle("hidden", !enabled.generalRules);
  timingEl.classList.toggle("hidden", !enabled.schoolTiming);
  qrPayloadEl.classList.toggle("hidden", !enabled.qrCode);

  returnEl.innerHTML = `<strong>Return Notice:</strong> ${escapeHtml(data.returnNotice || "-")}`;
  rulesEl.innerHTML = `<strong>General Rules:</strong> ${escapeHtml(data.generalRules || "-")}`;
  timingEl.innerHTML = `<strong>School Timing:</strong> ${escapeHtml(data.schoolTiming || "-")}`;
  qrPayloadEl.innerHTML = `<strong>QR Payload Preview:</strong> <code>${escapeHtml(qrPayload)}</code>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

function populateFilters() {
  const schoolSelect = document.getElementById("filterSchool");
  const classSelect = document.getElementById("filterClass");
  if (!schoolSelect || !classSelect) return;

  const prevSchool = schoolSelect.value;
  const prevClass = classSelect.value;

  const schools = [...new Set(state.students.map((s) => s.schoolName).filter(Boolean))];
  const classes = [...new Set(state.students.map((s) => s.classSection).filter(Boolean))];

  schoolSelect.innerHTML =
    `<option value="ALL">All Schools</option>` +
    schools.map((sc) => `<option value="${escapeHtml(sc)}">${escapeHtml(sc)}</option>`).join("");

  classSelect.innerHTML =
    `<option value="ALL">All Classes</option>` +
    classes.map((cl) => `<option value="${escapeHtml(cl)}">${escapeHtml(cl)}</option>`).join("");

  if ([...schoolSelect.options].some((o) => o.value === prevSchool)) {
    schoolSelect.value = prevSchool;
  }
  if ([...classSelect.options].some((o) => o.value === prevClass)) {
    classSelect.value = prevClass;
  }
}

function renderStudentNameList() {
  const listEl = document.getElementById("studentNameList");
  const countEl = document.getElementById("savedCount");
  const selectedSchool = document.getElementById("filterSchool")?.value || "ALL";
  const selectedClass = document.getElementById("filterClass")?.value || "ALL";

  const filtered = state.students.filter((st) => {
    const matchSchool = selectedSchool === "ALL" || st.schoolName === selectedSchool;
    const matchClass = selectedClass === "ALL" || st.classSection === selectedClass;
    return matchSchool && matchClass;
  });

  if (countEl) countEl.textContent = String(filtered.length);
  if (!listEl) return;

  if (filtered.length === 0) {
    listEl.innerHTML = `<li style="font-size:13px; color:#64748b; padding:8px;">Koi student record nahi mila.</li>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (st) => `
      <li class="student-list-item">
        <button type="button" class="student-name-btn" onclick="openStudentPage('${st.id}')">
          <strong>${escapeHtml(st.studentName || "Unnamed")}</strong>
          <span>${escapeHtml(st.classSection || "No Class")} • ${escapeHtml(st.schoolName || "School")}</span>
        </button>
        <button type="button" class="btn-del" onclick="deleteStudentRecord('${st.id}')">Delete</button>
      </li>
    `
    )
    .join("");
}

window.openStudentPage = function (studentId) {
  const student = state.students.find((s) => s.id === studentId);
  if (!student) return;

  updateLiveCardPreview(student);

  const modal = document.getElementById("studentModal");
  const titleEl = document.getElementById("modalStudentTitle");
  const bodyEl = document.getElementById("modalStudentBody");

  titleEl.textContent = student.studentName || "Student Profile";

  const rowsHtml = Object.entries(FIELD_LABELS)
    .filter(([key]) => student[key])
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
          ? `<img src="${student.photo}" alt="Student Photo" style="width:84px; height:84px; object-fit:cover; border-radius:10px; border:1px solid #cbd5e1;" />`
          : ""
      }
      <div>
        <div style="font-size:14px; font-weight:700;">${escapeHtml(student.schoolName || "")}</div>
        <div style="font-size:12px; color:#64748b;">${escapeHtml(student.boardInfo || "")}</div>
        <div style="font-size:12px; color:#64748b;">${escapeHtml(student.schoolAddress || "")}</div>
      </div>
    </div>
    <div class="modal-profile-grid">${rowsHtml}</div>
    <div class="back-qr-payload" style="margin-top:12px;">
      <strong>QR Data:</strong> <code>${escapeHtml(qrPayload)}</code>
    </div>
    <div style="margin-top:14px; display:flex; gap:10px;">
      <button type="button" class="btn-primary" onclick="editStudentRecord('${student.id}')">Edit Student</button>
      <button type="button" class="btn-secondary" onclick="closeStudentPage()">Close Page</button>
    </div>
  `;

  modal.classList.remove("hidden");
};

window.closeStudentPage = function () {
  document.getElementById("studentModal").classList.add("hidden");
  updateLiveCardPreview();
};

window.editStudentRecord = function (studentId) {
  const st = state.students.find((s) => s.id === studentId);
  if (!st) return;

  state.editingId = st.id;
  state.studentPhotoDataUrl = st.photo || "";
  if (st.schoolLogo) state.schoolLogoDataUrl = st.schoolLogo;
  if (st.principalSign) state.principalSignDataUrl = st.principalSign;

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null) el.value = val;
  };

  setVal("cfgSchoolName", st.schoolName);
  setVal("cfgSession", st.session);
  setVal("cfgBoard", st.boardInfo);
  setVal("cfgSchoolContact", st.schoolAddress);
  setVal("studentName", st.studentName);
  setVal("classSection", st.classSection);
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
  setVal("address", st.address);
  setVal("medicalInfo", st.medicalInfo);
  setVal("transportMode", st.transportMode);
  setVal("busRoute", st.busRoute);
  setVal("pickupStop", st.pickupStop);
  setVal("hostelDetails", st.hostelDetails);
  setVal("penId", st.penId);
  setVal("aadhaarNo", st.aadhaarNo);
  setVal("validUpto", st.validUpto);
  setVal("returnNotice", st.returnNotice);
  setVal("generalRules", st.generalRules);
  setVal("schoolTiming", st.schoolTiming);

  document.getElementById("saveStudentBtn").textContent = "Update Student Record";
  closeStudentPage();
  setFormStatus(`Editing "${st.studentName}"...`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteStudentRecord = function (studentId) {
  state.students = state.students.filter((s) => s.id !== studentId);
  if (state.editingId === studentId) {
    state.editingId = null;
    document.getElementById("saveStudentBtn").textContent = "Save Student & Add to List";
  }
  saveStudentsToStorage();
  populateFilters();
  renderStudentNameList();
  setFormStatus("Student record delete ho gaya.");
};

function bindEvents() {
  document.getElementById("btnHorizontal").addEventListener("click", () => setLayout("horizontal"));
  document.getElementById("btnVertical").addEventListener("click", () => setLayout("vertical"));

  document.getElementById("toggleBackPreviewBtn").addEventListener("click", function () {
    const backBox = document.getElementById("backSideWrapper");
    const isHidden = backBox.classList.toggle("hidden");
    this.textContent = isHidden ? "Show Back Side" : "Hide Back Side";
  });

  document.querySelectorAll(".field-toggle").forEach((cb) => {
    cb.addEventListener("change", () => {
      syncFormFieldVisibility();
      updateLiveCardPreview();
    });
  });

  document.querySelectorAll(".qr-data-toggle").forEach((cb) => {
    cb.addEventListener("change", () => updateLiveCardPreview());
  });

  document.querySelectorAll("input, select").forEach((ctrl) => {
    if (ctrl.type !== "file" && ctrl.type !== "checkbox") {
      ctrl.addEventListener("input", () => updateLiveCardPreview());
      ctrl.addEventListener("change", () => updateLiveCardPreview());
    }
  });

  document.getElementById("studentPhoto").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 450, 0.75, (dataUrl) => {
      state.studentPhotoDataUrl = dataUrl;
      updateLiveCardPreview();
    });
  });

  document.getElementById("cfgSchoolLogo").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 220, 0.8, (dataUrl) => {
      state.schoolLogoDataUrl = dataUrl;
      updateLiveCardPreview();
    });
  });

  document.getElementById("cfgPrincipalSign").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, 260, 0.8, (dataUrl) => {
      state.principalSignDataUrl = dataUrl;
      updateLiveCardPreview();
    });
  });

  document.getElementById("studentEntryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const draft = getFormDraftData();

    if (!draft.studentName || !draft.classSection) {
      setFormStatus("Student Name aur Class & Section bharna zaruri hai.", true);
      return;
    }

    if (state.editingId) {
      state.students = state.students.map((st) =>
        st.id === state.editingId ? { ...draft, id: state.editingId } : st
      );
      setFormStatus(`"${draft.studentName}" ka record update ho gaya.`);
      state.editingId = null;
      document.getElementById("saveStudentBtn").textContent = "Save Student & Add to List";
    } else {
      const newRecord = {
        ...draft,
        id: "stu_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)
      };
      state.students.unshift(newRecord);
      setFormStatus(`"${draft.studentName}" list mein save ho gaya.`);
    }

    if (saveStudentsToStorage()) {
      populateFilters();
      renderStudentNameList();
      document.getElementById("studentName").value = "";
      document.getElementById("rollNo").value = "";
      document.getElementById("admissionNo").value = "";
      document.getElementById("studentPhoto").value = "";
      state.studentPhotoDataUrl = "";
      updateLiveCardPreview();
    }
  });

  document.getElementById("resetFormBtn").addEventListener("click", () => {
    state.editingId = null;
    state.studentPhotoDataUrl = "";
    document.getElementById("studentEntryForm").reset();
    document.getElementById("saveStudentBtn").textContent = "Save Student & Add to List";
    setFormStatus("");
    updateLiveCardPreview();
  });

  document.getElementById("filterSchool").addEventListener("change", renderStudentNameList);
  document.getElementById("filterClass").addEventListener("change", renderStudentNameList);

  document.getElementById("closeModalBtn").addEventListener("click", closeStudentPage);
  document.getElementById("studentModal").addEventListener("click", (e) => {
    if (e.target.id === "studentModal") {
      closeStudentPage();
    }
  });
}

bindEvents();
syncFormFieldVisibility();
populateFilters();
renderStudentNameList();
updateLiveCardPreview();
