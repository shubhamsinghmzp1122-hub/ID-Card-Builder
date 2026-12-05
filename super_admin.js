/*
// Abhi standalone testing ke liye false hai; Login page connect hone par true kar denge
const STRICT_AUTH = false;

const KEYS = {
  CURRENT_USER: "idcard_current_user",
  USERS: "idcard_users",
  SCHOOLS: "idcard_schools",
  STUDENTS_MAIN: "idcard_students",
  STUDENTS_SCHOOL_PAGE: "smart_school_id_students_v1"
};

const FIELD_LABELS = {
  schoolName: "School Name",
  schoolLogo: "School Logo",
  boardInfo: "Board / Affiliation",
  schoolAddress: "School Address & Contact",
  session: "Academic Session",
  photo: "Student Photo",
  studentName: "Student Name",
  classSection: "Class & Section",
  rollNo: "Roll Number",
  admissionNo: "Admission / SR No.",
  dob: "Date of Birth",
  gender: "Gender",
  house: "House",
  fatherName: "Father's Name",
  motherName: "Mother's Name",
  guardianName: "Guardian Name",
  mobile: "Mobile Number",
  emergencyPhone: "Emergency Contact",
  address: "Home Address",
  bloodGroup: "Blood Group",
  medicalInfo: "Medical / Allergy",
  transportMode: "Transport Mode",
  busRoute: "Bus / Route No.",
  pickupStop: "Pickup / Drop Stop",
  hostelDetails: "Hostel & Room No.",
  principalSign: "Principal Signature",
  validUpto: "Valid Upto / Issue Date",
  qrCode: "QR Code / Barcode",
  penId: "PEN / APAAR ID",
  aadhaarNo: "Aadhaar Number",
  returnNotice: "Return Notice (Back)",
  generalRules: "General Rules (Back)",
  schoolTiming: "School Timing (Back)"
};

const STANDARD_FIELDS = [
  "schoolName",
  "schoolLogo",
  "boardInfo",
  "schoolAddress",
  "session",
  "photo",
  "studentName",
  "classSection",
  "rollNo",
  "admissionNo",
  "dob",
  "fatherName",
  "mobile",
  "address",
  "bloodGroup",
  "principalSign",
  "validUpto",
  "qrCode"
];

const STANDARD_QR_FIELDS = [
  "schoolName",
  "studentName",
  "admissionNo",
  "classSection",
  "mobile"
];

const DEFAULT_CLASSES_TEXT =
  "Nursery, LKG, UKG, Class 1, Class 2, Class 3, Class 4, Class 5, Class 6, Class 7, Class 8, Class 9, Class 10";

let currentUser = resolveCurrentUser();

let state = {
  editingSchoolId: null,
  schoolLogoDataUrl: "",
  principalSignDataUrl: ""
};

function resolveCurrentUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || "null");
    if (saved && saved.role === "superadmin") {
      return saved;
    }
  } catch (err) {
    // ignore parse error
  }

  if (STRICT_AUTH) {
    window.location.href = "index.html";
    return null;
  }

  return {
    id: "sa_local_1",
    name: "Super Admin",
    email: "superadmin@local.in",
    role: "superadmin",
    status: "active"
  };
}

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
    setFormStatus("Storage limit full ho gaya hai. Chhoti size ka logo/signature upload karein.", true);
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
  const el = document.getElementById("saFormStatus");
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? "#dc2626" : "#15803d";
}

function syncQrBoxVisibility() {
  const qrToggle = document.getElementById("saToggleQrCode");
  const qrBox = document.getElementById("saQrContentBox");
  if (!qrToggle || !qrBox) return;
  qrBox.classList.toggle("hidden", !qrToggle.checked);
}

function getSelectedFieldsMap() {
  const fields = {};
  document.querySelectorAll(".field-toggle").forEach((cb) => {
    fields[cb.dataset.key] = cb.checked;
  });
  return fields;
}

function getSelectedQrFields() {
  const qrToggle = document.getElementById("saToggleQrCode");
  if (qrToggle && !qrToggle.checked) return [];

  const list = [];
  document.querySelectorAll(".qr-data-toggle:checked").forEach((cb) => {
    list.push(cb.dataset.qr);
  });
  return list;
}

function applyFieldsMap(fieldsMap, qrFieldsList) {
  document.querySelectorAll(".field-toggle").forEach((cb) => {
    cb.checked = Boolean(fieldsMap && fieldsMap[cb.dataset.key]);
  });

  const qrSet = new Set(Array.isArray(qrFieldsList) ? qrFieldsList : []);
  document.querySelectorAll(".qr-data-toggle").forEach((cb) => {
    cb.checked = qrSet.has(cb.dataset.qr);
  });

  syncQrBoxVisibility();
}

function applyPreset(mode) {
  if (mode === "all") {
    document.querySelectorAll(".field-toggle").forEach((cb) => {
      cb.checked = true;
    });
    document.querySelectorAll(".qr-data-toggle").forEach((cb) => {
      cb.checked = true;
    });
    syncQrBoxVisibility();
    setFormStatus("Saare ID card options select ho gaye.");
    return;
  }

  const stdSet = new Set(STANDARD_FIELDS);
  const stdQrSet = new Set(STANDARD_QR_FIELDS);

  document.querySelectorAll(".field-toggle").forEach((cb) => {
    cb.checked = stdSet.has(cb.dataset.key);
  });
  document.querySelectorAll(".qr-data-toggle").forEach((cb) => {
    cb.checked = stdQrSet.has(cb.dataset.qr);
  });

  syncQrBoxVisibility();
  setFormStatus("Standard school ID card options apply ho gaye.");
}

function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let pass = "SCH";
  for (let i = 0; i < 5; i++) {
    pass += chars[Math.floor(Math.random() * chars.length)];
  }
  return pass;
}

function compressImage(file, maxDimension, callback) {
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
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const isTransparentType = file.type === "image/png" || file.type === "image/webp";
      const dataUrl = isTransparentType
        ? canvas.toDataURL("image/png")
        : canvas.toDataURL("image/jpeg", 0.8);

      callback(dataUrl);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function updateImagePreview(imgId, dataUrl) {
  const img = document.getElementById(imgId);
  if (!img) return;
  if (dataUrl) {
    img.src = dataUrl;
    img.classList.remove("hidden");
  } else {
    img.src = "";
    img.classList.add("hidden");
  }
}

function getMySchools() {
  const allSchools = readList(KEYS.SCHOOLS);
  if (!currentUser) return [];
  return allSchools.filter(
    (sc) => !sc.createdBy || sc.createdBy.toLowerCase() === currentUser.email.toLowerCase()
  );
}

function getStudentCountForSchool(school) {
  const mainStudents = readList(KEYS.STUDENTS_MAIN);
  const pageStudents = readList(KEYS.STUDENTS_SCHOOL_PAGE);

  const seenIds = new Set();
  const combined = [];

  [...mainStudents, ...pageStudents].forEach((st) => {
    if (!st) return;
    if (st.id && seenIds.has(st.id)) return;
    if (st.id) seenIds.add(st.id);
    combined.push(st);
  });

  return combined.filter((st) => {
    if (st.schoolId && st.schoolId === school.id) return true;
    if (
      st.schoolName &&
      school.name &&
      st.schoolName.trim().toLowerCase() === school.name.trim().toLowerCase()
    ) {
      return true;
    }
    return false;
  }).length;
}

function syncSchoolUserAccount(schoolObj) {
  const users = readList(KEYS.USERS);
  const existingIdx = users.findIndex((u) => u.schoolId === schoolObj.id && u.role === "school");

  const userRecord = {
    id: existingIdx >= 0 ? users[existingIdx].id : "sch_user_" + Date.now(),
    name: schoolObj.name,
    email: schoolObj.loginEmail,
    password: schoolObj.loginPassword,
    role: "school",
    schoolId: schoolObj.id,
    status: schoolObj.status || "active",
    createdBy: schoolObj.createdBy
  };

  if (existingIdx >= 0) {
    users[existingIdx] = userRecord;
  } else {
    users.push(userRecord);
  }

  return writeList(KEYS.USERS, users);
}

function removeSchoolUserAccount(schoolId) {
  const users = readList(KEYS.USERS);
  const filtered = users.filter((u) => !(u.schoolId === schoolId && u.role === "school"));
  writeList(KEYS.USERS, filtered);
}

function resetSchoolForm(clearStatus = false) {
  state.editingSchoolId = null;
  state.schoolLogoDataUrl = "";
  state.principalSignDataUrl = "";

  const form = document.getElementById("schoolConfigForm");
  if (form) form.reset();

  document.getElementById("saSession").value = "2026 - 2027";
  document.getElementById("saCardLayout").value = "both";
  document.getElementById("saClasses").value = DEFAULT_CLASSES_TEXT;
  document.getElementById("saValidUpto").value = "VALID UPTO MARCH 2027";
  document.getElementById("saSchoolTiming").value = "08:00 AM - 02:00 PM";
  document.getElementById("saReturnNotice").value = "If found, please return to the school office.";
  document.getElementById("saGeneralRules").value =
    "Wearing the ID card daily is compulsory. Duplicate card fee applies on loss.";

  updateImagePreview("saLogoPreview", "");
  updateImagePreview("saSignPreview", "");

  document.getElementById("formHeading").textContent = "1. Add New School & Setup ID Card";
  document.getElementById("editModeBadge").classList.add("hidden");
  document.getElementById("cancelEditBtn").classList.add("hidden");
  document.getElementById("saveSchoolBtn").textContent = "Create School & Save Config";

  const stdFieldsMap = {};
  STANDARD_FIELDS.forEach((k) => {
    stdFieldsMap[k] = true;
  });
  applyFieldsMap(stdFieldsMap, STANDARD_QR_FIELDS);

  if (clearStatus) setFormStatus("");
}

function renderStats() {
  const mySchools = getMySchools();
  const activeCount = mySchools.filter((s) => (s.status || "active") === "active").length;
  const blockedCount = mySchools.filter((s) => s.status === "blocked").length;

  let totalStudents = 0;
  mySchools.forEach((sc) => {
    totalStudents += getStudentCountForSchool(sc);
  });

  document.getElementById("statTotalSchools").textContent = String(mySchools.length);
  document.getElementById("statActiveSchools").textContent = String(activeCount);
  document.getElementById("statBlockedSchools").textContent = String(blockedCount);
  document.getElementById("statTotalStudents").textContent = String(totalStudents);
}

function renderSchoolsList() {
  const container = document.getElementById("mySchoolsList");
  const countEl = document.getElementById("filteredSchoolCount");
  const searchVal = (document.getElementById("searchSchoolInput")?.value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("filterSchoolStatus")?.value || "ALL";

  const mySchools = getMySchools();
  const filtered = mySchools.filter((sc) => {
    const status = sc.status || "active";
    const matchStatus = statusFilter === "ALL" || status === statusFilter;
    const matchSearch =
      !searchVal ||
      (sc.name || "").toLowerCase().includes(searchVal) ||
      (sc.loginEmail || "").toLowerCase().includes(searchVal) ||
      (sc.address || "").toLowerCase().includes(searchVal);
    return matchStatus && matchSearch;
  });

  if (countEl) countEl.textContent = String(filtered.length);
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">Koi school nahi mila. Left side form se naya school add karein.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((sc) => {
      const status = sc.status || "active";
      const enabledCount = Object.values(sc.fields || {}).filter(Boolean).length;
      const qrCount = Array.isArray(sc.qrFields) ? sc.qrFields.length : 0;
      const studentCount = getStudentCountForSchool(sc);
      const layoutLabel =
        sc.cardLayout === "horizontal"
          ? "Horizontal"
          : sc.cardLayout === "vertical"
          ? "Vertical"
          : "Horizontal + Vertical";

      return `
        <article class="school-card">
          <div class="school-card-top">
            <div>
              <div class="school-card-title">${escapeHtml(sc.name)}</div>
              <div class="school-card-meta">
                Session: <b>${escapeHtml(sc.session || "-")}</b> • Layout: <b>${layoutLabel}</b><br>
                Classes: ${sc.classes ? sc.classes.length : 0} • Active Fields: ${enabledCount} • QR Fields: ${qrCount} • Students: ${studentCount}
              </div>
            </div>
            <span class="status-pill ${status === "active" ? "status-active" : "status-blocked"}">
              ${status}
            </span>
          </div>

          <div class="school-card-creds">
            <strong>School Login:</strong> ${escapeHtml(sc.loginEmail || "-")} &nbsp;|&nbsp;
            <strong>Pass:</strong> ${escapeHtml(sc.loginPassword || "-")}
          </div>

          <div class="school-card-actions">
            <button type="button" class="btn-action btn-view" onclick="openSchoolModal('${sc.id}')">View</button>
            <button type="button" class="btn-action btn-edit" onclick="editSchool('${sc.id}')">Edit</button>
            <button type="button" class="btn-action btn-copy" onclick="copySchoolCredentials('${sc.id}')">Copy Login</button>
            <button type="button" class="btn-action ${status === "active" ? "btn-block" : "btn-unblock"}" onclick="toggleSchoolStatus('${sc.id}')">
              ${status === "active" ? "Block" : "Unblock"}
            </button>
            <button type="button" class="btn-action btn-del" onclick="deleteSchool('${sc.id}')">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function handleFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("saSchoolName").value.trim();
  const session = document.getElementById("saSession").value.trim();
  const boardInfo = document.getElementById("saBoardInfo").value.trim();
  const cardLayout = document.getElementById("saCardLayout").value;
  const address = document.getElementById("saSchoolAddress").value.trim();
  const classesRaw = document.getElementById("saClasses").value.trim();
  const loginEmail = document.getElementById("saSchoolEmail").value.trim().toLowerCase();
  const loginPassword = document.getElementById("saSchoolPassword").value.trim();
  const validUpto = document.getElementById("saValidUpto").value.trim();
  const schoolTiming = document.getElementById("saSchoolTiming").value.trim();
  const returnNotice = document.getElementById("saReturnNotice").value.trim();
  const generalRules = document.getElementById("saGeneralRules").value.trim();

  if (!name || !session || !address || !loginEmail || !loginPassword) {
    setFormStatus("School Name, Session, Address aur Login Email/Password bharna zaruri hai.", true);
    return;
  }

  if (loginPassword.length < 6) {
    setFormStatus("Password kam se kam 6 characters ka hona chahiye.", true);
    return;
  }

  const classes = classesRaw
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  if (classes.length === 0) {
    setFormStatus("Kam se kam ek class add karein (comma se alag karke).", true);
    return;
  }

  const allSchools = readList(KEYS.SCHOOLS);
  const allUsers = readList(KEYS.USERS);

  const duplicateSchool = allSchools.find(
    (sc) =>
      sc.loginEmail &&
      sc.loginEmail.toLowerCase() === loginEmail &&
      sc.id !== state.editingSchoolId
  );

  const duplicateUser = allUsers.find(
    (u) =>
      u.email &&
      u.email.toLowerCase() === loginEmail &&
      u.schoolId !== state.editingSchoolId
  );

  if (duplicateSchool || duplicateUser) {
    setFormStatus("Ye login email pehle se use ho raha hai. Koi dusra email dalein.", true);
    return;
  }

  const fields = getSelectedFieldsMap();
  const qrFields = getSelectedQrFields();

  if (state.editingSchoolId) {
    const idx = allSchools.findIndex((s) => s.id === state.editingSchoolId);
    if (idx === -1) {
      setFormStatus("School record nahi mila.", true);
      return;
    }

    const existing = allSchools[idx];
    const updatedSchool = {
      ...existing,
      name,
      session,
      boardInfo,
      cardLayout,
      address,
      classes,
      schoolLogo: state.schoolLogoDataUrl,
      principalSign: state.principalSignDataUrl,
      loginEmail,
      loginPassword,
      validUpto,
      schoolTiming,
      returnNotice,
      generalRules,
      fields,
      qrFields,
      updatedAt: new Date().toISOString()
    };

    allSchools[idx] = updatedSchool;

    if (!writeList(KEYS.SCHOOLS, allSchools)) return;
    syncSchoolUserAccount(updatedSchool);

    resetSchoolForm(false);
    setFormStatus(`"${name}" ka configuration update ho gaya.`);
  } else {
    const newSchool = {
      id: "school_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name,
      session,
      boardInfo,
      cardLayout,
      address,
      classes,
      schoolLogo: state.schoolLogoDataUrl,
      principalSign: state.principalSignDataUrl,
      loginEmail,
      loginPassword,
      validUpto,
      schoolTiming,
      returnNotice,
      generalRules,
      fields,
      qrFields,
      status: "active",
      createdBy: currentUser.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    allSchools.unshift(newSchool);

    if (!writeList(KEYS.SCHOOLS, allSchools)) return;
    syncSchoolUserAccount(newSchool);

    resetSchoolForm(false);
    setFormStatus(`"${name}" create ho gaya! Login: ${loginEmail}`);
  }

  renderStats();
  renderSchoolsList();
}

window.editSchool = function (schoolId) {
  const allSchools = readList(KEYS.SCHOOLS);
  const sc = allSchools.find((s) => s.id === schoolId);
  if (!sc) return;

  state.editingSchoolId = sc.id;
  state.schoolLogoDataUrl = sc.schoolLogo || "";
  state.principalSignDataUrl = sc.principalSign || "";

  document.getElementById("saSchoolName").value = sc.name || "";
  document.getElementById("saSession").value = sc.session || "";
  document.getElementById("saBoardInfo").value = sc.boardInfo || "";
  document.getElementById("saCardLayout").value = sc.cardLayout || "both";
  document.getElementById("saSchoolAddress").value = sc.address || "";
  document.getElementById("saClasses").value = (sc.classes || []).join(", ");
  document.getElementById("saSchoolEmail").value = sc.loginEmail || "";
  document.getElementById("saSchoolPassword").value = sc.loginPassword || "";
  document.getElementById("saValidUpto").value = sc.validUpto || "";
  document.getElementById("saSchoolTiming").value = sc.schoolTiming || "";
  document.getElementById("saReturnNotice").value = sc.returnNotice || "";
  document.getElementById("saGeneralRules").value = sc.generalRules || "";

  document.getElementById("saSchoolLogo").value = "";
  document.getElementById("saPrincipalSign").value = "";
  updateImagePreview("saLogoPreview", state.schoolLogoDataUrl);
  updateImagePreview("saSignPreview", state.principalSignDataUrl);

  applyFieldsMap(sc.fields || {}, sc.qrFields || []);

  document.getElementById("formHeading").textContent = `Edit School: ${sc.name}`;
  document.getElementById("editModeBadge").classList.remove("hidden");
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  document.getElementById("saveSchoolBtn").textContent = "Update School & Save Config";

  closeSchoolModal();
  setFormStatus(`Editing "${sc.name}"...`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.toggleSchoolStatus = function (schoolId) {
  const allSchools = readList(KEYS.SCHOOLS);
  let toggledSchool = null;

  const updatedSchools = allSchools.map((sc) => {
    if (sc.id === schoolId) {
      const nextStatus = (sc.status || "active") === "active" ? "blocked" : "active";
      toggledSchool = { ...sc, status: nextStatus, updatedAt: new Date().toISOString() };
      return toggledSchool;
    }
    return sc;
  });

  if (!toggledSchool) return;
  if (!writeList(KEYS.SCHOOLS, updatedSchools)) return;

  syncSchoolUserAccount(toggledSchool);
  renderStats();
  renderSchoolsList();
  setFormStatus(
    `"${toggledSchool.name}" ab ${toggledSchool.status === "active" ? "ACTIVE" : "BLOCKED"} hai.`
  );
};

window.deleteSchool = function (schoolId) {
  const allSchools = readList(KEYS.SCHOOLS);
  const target = allSchools.find((s) => s.id === schoolId);
  if (!target) return;

  const ok = window.confirm(
    `Kya aap "${target.name}" ko delete karna chahte hain? Iska login account bhi hat jayega.`
  );
  if (!ok) return;

  const remaining = allSchools.filter((s) => s.id !== schoolId);
  if (!writeList(KEYS.SCHOOLS, remaining)) return;
  removeSchoolUserAccount(schoolId);

  if (state.editingSchoolId === schoolId) {
    resetSchoolForm(false);
  }

  closeSchoolModal();
  renderStats();
  renderSchoolsList();
  setFormStatus(`"${target.name}" delete ho gaya.`);
};

window.copySchoolCredentials = function (schoolId) {
  const allSchools = readList(KEYS.SCHOOLS);
  const sc = allSchools.find((s) => s.id === schoolId);
  if (!sc) return;

  const text =
    `School ID Card Portal Login\n` +
    `School: ${sc.name}\n` +
    `Email: ${sc.loginEmail}\n` +
    `Password: ${sc.loginPassword}`;

  const onCopied = () => {
    setFormStatus(`"${sc.name}" ka login copy ho gaya — ab WhatsApp par paste kar sakte hain.`);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onCopied).catch(() => fallbackCopyText(text, onCopied));
  } else {
    fallbackCopyText(text, onCopied);
  }
};

function fallbackCopyText(text, onDone) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    onDone();
  } catch (err) {
    setFormStatus("Copy nahi ho paya, manually select karke copy karein.", true);
  }
  document.body.removeChild(ta);
}

window.openSchoolModal = function (schoolId) {
  const allSchools = readList(KEYS.SCHOOLS);
  const sc = allSchools.find((s) => s.id === schoolId);
  if (!sc) return;

  const modal = document.getElementById("schoolDetailModal");
  const titleEl = document.getElementById("modalSchoolName");
  const bodyEl = document.getElementById("modalSchoolBody");

  titleEl.textContent = sc.name || "School Summary";

  const activeFieldKeys = Object.entries(sc.fields || {})
    .filter(([, enabled]) => Boolean(enabled))
    .map(([key]) => FIELD_LABELS[key] || key);

  const qrFieldNames = (sc.qrFields || []).map((key) => FIELD_LABELS[key] || key);
  const studentCount = getStudentCountForSchool(sc);

  const mediaHtml =
    sc.schoolLogo || sc.principalSign
      ? `
        <div style="display:flex; gap:14px; flex-wrap:wrap; margin-bottom:10px;">
          ${
            sc.schoolLogo
              ? `<div><div style="font-size:11px; color:#64748b; margin-bottom:4px;">School Logo</div><img src="${sc.schoolLogo}" alt="Logo" class="upload-thumb" /></div>`
              : ""
          }
          ${
            sc.principalSign
              ? `<div><div style="font-size:11px; color:#64748b; margin-bottom:4px;">Principal Sign</div><img src="${sc.principalSign}" alt="Sign" class="upload-thumb" /></div>`
              : ""
          }
        </div>
      `
      : "";

  bodyEl.innerHTML = `
    ${mediaHtml}
    <div class="cred-box">
      <strong>School Login Email:</strong> ${escapeHtml(sc.loginEmail || "-")}<br>
      <strong>School Login Password:</strong> ${escapeHtml(sc.loginPassword || "-")}<br>
      <strong>Status:</strong> ${escapeHtml((sc.status || "active").toUpperCase())}
    </div>

    <div class="modal-grid">
      <div class="modal-item"><strong>Session:</strong> ${escapeHtml(sc.session || "-")}</div>
      <div class="modal-item"><strong>Card Layout:</strong> ${escapeHtml(sc.cardLayout || "both")}</div>
      <div class="modal-item"><strong>Board / Affiliation:</strong> ${escapeHtml(sc.boardInfo || "-")}</div>
      <div class="modal-item"><strong>Students Saved:</strong> ${studentCount}</div>
      <div class="modal-item"><strong>Valid Upto:</strong> ${escapeHtml(sc.validUpto || "-")}</div>
      <div class="modal-item"><strong>School Timing:</strong> ${escapeHtml(sc.schoolTiming || "-")}</div>
    </div>

    <div class="modal-item" style="margin-top:8px;">
      <strong>Address &amp; Contact:</strong> ${escapeHtml(sc.address || "-")}
    </div>

    <div class="modal-item" style="margin-top:8px;">
      <strong>Allowed Classes (${(sc.classes || []).length}):</strong> ${escapeHtml((sc.classes || []).join(", "))}
    </div>

    <div style="margin-top:12px;">
      <strong style="font-size:13px;">Enabled ID Card Fields (${activeFieldKeys.length}):</strong>
      <div class="tag-wrap">
        ${
          activeFieldKeys.length
            ? activeFieldKeys.map((label) => `<span class="field-tag">${escapeHtml(label)}</span>`).join("")
            : `<span class="field-tag">None</span>`
        }
      </div>
    </div>

    <div style="margin-top:12px;">
      <strong style="font-size:13px;">QR Code Inside Data (${qrFieldNames.length}):</strong>
      <div class="tag-wrap">
        ${
          qrFieldNames.length
            ? qrFieldNames.map((label) => `<span class="field-tag">${escapeHtml(label)}</span>`).join("")
            : `<span class="field-tag">QR Disabled / Empty</span>`
        }
      </div>
    </div>

    <div class="form-actions" style="margin-top:16px;">
      <button type="button" class="btn-primary" onclick="editSchool('${sc.id}')">Edit School Config</button>
      <button type="button" class="btn-secondary" onclick="copySchoolCredentials('${sc.id}')">Copy Login</button>
      <button type="button" class="btn-secondary" onclick="closeSchoolModal()">Close</button>
    </div>
  `;

  modal.classList.remove("hidden");
};

window.closeSchoolModal = function () {
  const modal = document.getElementById("schoolDetailModal");
  if (modal) modal.classList.add("hidden");
};

function bindEvents() {
  if (currentUser) {
    document.getElementById("saProfileInfo").textContent =
      `${currentUser.name || "Super Admin"} (${currentUser.email})`;
  }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(KEYS.CURRENT_USER);
    window.location.href = "index.html";
  });

  document.getElementById("schoolConfigForm").addEventListener("submit", handleFormSubmit);

  document.getElementById("generatePassBtn").addEventListener("click", () => {
    document.getElementById("saSchoolPassword").value = generatePassword();
  });

  document.getElementById("saToggleQrCode").addEventListener("change", syncQrBoxVisibility);

  document.getElementById("btnPresetStandard").addEventListener("click", () => applyPreset("standard"));
  document.getElementById("btnPresetAll").addEventListener("click", () => applyPreset("all"));

  document.getElementById("saSchoolLogo").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImage(file, 220, (dataUrl) => {
      state.schoolLogoDataUrl = dataUrl;
      updateImagePreview("saLogoPreview", dataUrl);
    });
  });

  document.getElementById("saPrincipalSign").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    compressImage(file, 260, (dataUrl) => {
      state.principalSignDataUrl = dataUrl;
      updateImagePreview("saSignPreview", dataUrl);
    });
  });

  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    resetSchoolForm(false);
    setFormStatus("Edit cancel ho gaya.");
  });

  document.getElementById("resetSchoolFormBtn").addEventListener("click", () => {
    resetSchoolForm(true);
  });

  document.getElementById("searchSchoolInput").addEventListener("input", renderSchoolsList);
  document.getElementById("filterSchoolStatus").addEventListener("change", renderSchoolsList);

  document.getElementById("closeSchoolModalBtn").addEventListener("click", closeSchoolModal);
  document.getElementById("schoolDetailModal").addEventListener("click", (e) => {
    if (e.target.id === "schoolDetailModal") {
      closeSchoolModal();
    }
  });
}

if (currentUser) {
  bindEvents();
  syncQrBoxVisibility();
  renderStats();
  renderSchoolsList();
}
