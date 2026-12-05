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

let currentUser = resolveCurrentUser();

let state = {
  activeTab: "tab-superadmins",
  editingSaId: null,
  selectedStudentIds: new Set()
};

function resolveCurrentUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || "null");
    if (saved && saved.role === "owner") {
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
    id: "owner_master_1",
    name: "Main Owner",
    email: "owner@idcardstudio.in",
    role: "owner",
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
    setSaFormStatus("Browser storage full ho gaya hai.", true);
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

function setSaFormStatus(message, isError = false) {
  const el = document.getElementById("ownerSaFormStatus");
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? "#dc2626" : "#15803d";
}

function setPrintDeskStatus(message, isError = false) {
  const el = document.getElementById("printDeskStatus");
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? "#dc2626" : "#15803d";
}

/* =========================================================
   DATA HELPERS (SUPER ADMINS, SCHOOLS, STUDENTS)
   ========================================================= */
function getSuperAdmins() {
  return readList(KEYS.USERS).filter((u) => u.role === "superadmin");
}

function getAllSchools() {
  return readList(KEYS.SCHOOLS);
}

function getCombinedStudents() {
  const mainList = readList(KEYS.STUDENTS_MAIN);
  const schoolPageList = readList(KEYS.STUDENTS_SCHOOL_PAGE);
  const seen = new Set();
  const combined = [];

  [...mainList, ...schoolPageList].forEach((st) => {
    if (!st || !st.id) return;
    if (seen.has(st.id)) return;
    seen.add(st.id);
    combined.push({
      ...st,
      printStatus: st.printStatus === "printed" ? "printed" : "pending"
    });
  });

  return combined;
}

function findSchoolForStudent(student, schools) {
  if (!student) return null;
  if (student.schoolId) {
    const byId = schools.find((s) => s.id === student.schoolId);
    if (byId) return byId;
  }
  if (student.schoolName) {
    const target = student.schoolName.trim().toLowerCase();
    return schools.find((s) => (s.name || "").trim().toLowerCase() === target) || null;
  }
  return null;
}

function getSchoolKeyForStudent(student, schools) {
  const school = findSchoolForStudent(student, schools);
  if (school) return school.id;
  return "NAME::" + (student.schoolName || "Unknown School").trim().toLowerCase();
}

function getSuperAdminEmailForStudent(student, schools) {
  const school = findSchoolForStudent(student, schools);
  return school && school.createdBy ? school.createdBy.toLowerCase() : "";
}

function updateStudentPrintStatusInStorage(studentIds, nextStatus) {
  const idSet = new Set(studentIds);
  const patchList = (key) => {
    const list = readList(key);
    let changed = false;
    const updated = list.map((st) => {
      if (st && idSet.has(st.id)) {
        changed = true;
        return {
          ...st,
          printStatus: nextStatus,
          printedAt: nextStatus === "printed" ? new Date().toISOString() : null
        };
      }
      return st;
    });
    if (changed) writeList(key, updated);
  };

  patchList(KEYS.STUDENTS_MAIN);
  patchList(KEYS.STUDENTS_SCHOOL_PAGE);
}

function deleteStudentFromStorage(studentId) {
  const removeFrom = (key) => {
    const list = readList(key);
    const filtered = list.filter((st) => st && st.id !== studentId);
    if (filtered.length !== list.length) {
      writeList(key, filtered);
    }
  };
  removeFrom(KEYS.STUDENTS_MAIN);
  removeFrom(KEYS.STUDENTS_SCHOOL_PAGE);
}

/* =========================================================
   CLIPBOARD UTILITY
   ========================================================= */
function copyToClipboard(text, onSuccess) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
  } else {
    fallbackCopy(text, onSuccess);
  }
}

function fallbackCopy(text, onSuccess) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    onSuccess();
  } catch (err) {
    setSaFormStatus("Copy nahi ho paya, manually copy karein.", true);
  }
  document.body.removeChild(ta);
}

/* =========================================================
   TABS & TOP STATS
   ========================================================= */
function switchTab(tabId) {
  state.activeTab = tabId;

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });
}

function renderStats() {
  const superAdmins = getSuperAdmins();
  const schools = getAllSchools();
  const students = getCombinedStudents();

  const activeSa = superAdmins.filter((u) => (u.status || "active") === "active").length;
  const blockedSa = superAdmins.length - activeSa;

  const activeSchools = schools.filter((s) => (s.status || "active") === "active").length;
  const blockedSchools = schools.length - activeSchools;

  const printedCount = students.filter((st) => st.printStatus === "printed").length;
  const pendingCount = students.length - printedCount;

  document.getElementById("statSuperAdmins").textContent = String(superAdmins.length);
  document.getElementById("statSuperAdminsSub").textContent = `${activeSa} Active • ${blockedSa} Blocked`;

  document.getElementById("statSchools").textContent = String(schools.length);
  document.getElementById("statSchoolsSub").textContent = `${activeSchools} Active • ${blockedSchools} Blocked`;

  document.getElementById("statStudents").textContent = String(students.length);
  document.getElementById("statStudentsSub").textContent = `Across ${schools.length || 0} configured schools`;

  document.getElementById("statPendingPrint").textContent = String(pendingCount);
  document.getElementById("statPrintedSub").textContent = `${printedCount} Already Printed`;

  document.getElementById("tabCountSa").textContent = String(superAdmins.length);
  document.getElementById("tabCountSchools").textContent = String(schools.length);
  document.getElementById("tabCountStudents").textContent = String(students.length);
}

/* =========================================================
   TAB 1: SUPER ADMINS MANAGEMENT
   ========================================================= */
function generateSaPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let pass = "SA";
  for (let i = 0; i < 6; i++) {
    pass += chars[Math.floor(Math.random() * chars.length)];
  }
  return pass;
}

function resetSaForm(clearStatus = false) {
  state.editingSaId = null;
  document.getElementById("superAdminForm").reset();
  document.getElementById("saFormHeading").textContent = "Create New Super Admin";
  document.getElementById("saEditBadge").classList.add("hidden");
  document.getElementById("cancelSaEditBtn").classList.add("hidden");
  document.getElementById("saveSaBtn").textContent = "Create Super Admin";
  if (clearStatus) setSaFormStatus("");
}

function handleSuperAdminSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("saFullName").value.trim();
  const agencyName = document.getElementById("saAgencyName").value.trim();
  const phone = document.getElementById("saPhone").value.trim();
  const email = document.getElementById("saEmail").value.trim().toLowerCase();
  const password = document.getElementById("saPassword").value.trim();
  const notes = document.getElementById("saNotes").value.trim();

  if (!name || !email || !password) {
    setSaFormStatus("Full Name, Email aur Password bharna zaruri hai.", true);
    return;
  }

  if (password.length < 6) {
    setSaFormStatus("Password kam se kam 6 characters ka hona chahiye.", true);
    return;
  }

  const users = readList(KEYS.USERS);
  const duplicate = users.find(
    (u) => u.email && u.email.toLowerCase() === email && u.id !== state.editingSaId
  );

  if (duplicate) {
    setSaFormStatus("Ye email pehle se kisi account mein use ho raha hai.", true);
    return;
  }

  if (state.editingSaId) {
    const idx = users.findIndex((u) => u.id === state.editingSaId);
    if (idx === -1) {
      setSaFormStatus("Super Admin record nahi mila.", true);
      return;
    }

    const oldEmail = (users[idx].email || "").toLowerCase();
    users[idx] = {
      ...users[idx],
      name,
      agencyName,
      phone,
      email,
      password,
      notes,
      updatedAt: new Date().toISOString()
    };

    if (!writeList(KEYS.USERS, users)) return;

    // Agar email change hua hai toh uske schools ka createdBy bhi sync kar do
    if (oldEmail && oldEmail !== email) {
      const schools = getAllSchools().map((sc) =>
        (sc.createdBy || "").toLowerCase() === oldEmail ? { ...sc, createdBy: email } : sc
      );
      writeList(KEYS.SCHOOLS, schools);
    }

    resetSaForm(false);
    setSaFormStatus(`"${name}" ka account update ho gaya.`);
  } else {
    users.unshift({
      id: "sa_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name,
      agencyName,
      phone,
      email,
      password,
      notes,
      role: "superadmin",
      status: "active",
      createdBy: currentUser.email,
      createdAt: new Date().toISOString()
    });

    if (!writeList(KEYS.USERS, users)) return;
    resetSaForm(false);
    setSaFormStatus(`Super Admin "${name}" create ho gaya! Login: ${email}`);
  }

  refreshAllViews();
}

function renderSuperAdminsList() {
  const container = document.getElementById("superAdminList");
  const countEl = document.getElementById("filteredSaCount");
  const searchVal = (document.getElementById("searchSaInput")?.value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("filterSaStatus")?.value || "ALL";

  const superAdmins = getSuperAdmins();
  const schools = getAllSchools();

  const filtered = superAdmins.filter((sa) => {
    const status = sa.status || "active";
    const matchStatus = statusFilter === "ALL" || status === statusFilter;
    const matchSearch =
      !searchVal ||
      (sa.name || "").toLowerCase().includes(searchVal) ||
      (sa.email || "").toLowerCase().includes(searchVal) ||
      (sa.agencyName || "").toLowerCase().includes(searchVal) ||
      (sa.phone || "").toLowerCase().includes(searchVal);
    return matchStatus && matchSearch;
  });

  if (countEl) countEl.textContent = String(filtered.length);
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">Koi Super Admin nahi mila. Left side form se naya Super Admin banayein.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((sa) => {
      const status = sa.status || "active";
      const schoolCount = schools.filter(
        (sc) => (sc.createdBy || "").toLowerCase() === (sa.email || "").toLowerCase()
      ).length;

      return `
        <article class="record-card">
          <div class="record-top">
            <div>
              <div class="record-title">${escapeHtml(sa.name)}</div>
              <div class="record-meta">
                ${sa.agencyName ? `Zone: <b>${escapeHtml(sa.agencyName)}</b> • ` : ""}
                ${sa.phone ? `Phone: ${escapeHtml(sa.phone)} • ` : ""}
                Schools Added: <b>${schoolCount}</b>
                ${sa.notes ? `<br>Note: ${escapeHtml(sa.notes)}` : ""}
              </div>
            </div>
            <span class="status-pill ${status === "active" ? "status-active" : "status-blocked"}">
              ${status}
            </span>
          </div>

          <div class="record-creds">
            <strong>Login:</strong> ${escapeHtml(sa.email)} &nbsp;|&nbsp;
            <strong>Pass:</strong> ${escapeHtml(sa.password)}
          </div>

          <div class="record-actions">
            <button type="button" class="btn-action btn-view" onclick="viewSuperAdminDetail('${sa.id}')">View</button>
            <button type="button" class="btn-action btn-edit" onclick="editSuperAdmin('${sa.id}')">Edit</button>
            <button type="button" class="btn-action btn-copy" onclick="copySuperAdminLogin('${sa.id}')">Copy Login</button>
            <button type="button" class="btn-action ${status === "active" ? "btn-block" : "btn-unblock"}" onclick="toggleSuperAdminStatus('${sa.id}')">
              ${status === "active" ? "Block" : "Unblock"}
            </button>
            <button type="button" class="btn-action btn-del" onclick="deleteSuperAdmin('${sa.id}')">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

window.editSuperAdmin = function (saId) {
  const sa = getSuperAdmins().find((u) => u.id === saId);
  if (!sa) return;

  state.editingSaId = sa.id;
  document.getElementById("saFullName").value = sa.name || "";
  document.getElementById("saAgencyName").value = sa.agencyName || "";
  document.getElementById("saPhone").value = sa.phone || "";
  document.getElementById("saEmail").value = sa.email || "";
  document.getElementById("saPassword").value = sa.password || "";
  document.getElementById("saNotes").value = sa.notes || "";

  document.getElementById("saFormHeading").textContent = `Edit Super Admin: ${sa.name}`;
  document.getElementById("saEditBadge").classList.remove("hidden");
  document.getElementById("cancelSaEditBtn").classList.remove("hidden");
  document.getElementById("saveSaBtn").textContent = "Update Super Admin";

  closeOwnerModal();
  switchTab("tab-superadmins");
  setSaFormStatus(`Editing "${sa.name}"...`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.toggleSuperAdminStatus = function (saId) {
  const users = readList(KEYS.USERS);
  let target = null;

  const updated = users.map((u) => {
    if (u.id === saId && u.role === "superadmin") {
      const nextStatus = (u.status || "active") === "active" ? "blocked" : "active";
      target = { ...u, status: nextStatus, updatedAt: new Date().toISOString() };
      return target;
    }
    return u;
  });

  if (!target) return;
  if (!writeList(KEYS.USERS, updated)) return;

  refreshAllViews();
  setSaFormStatus(
    `Super Admin "${target.name}" ab ${target.status === "active" ? "ACTIVE" : "BLOCKED"} hai.`
  );
};

window.deleteSuperAdmin = function (saId) {
  const users = readList(KEYS.USERS);
  const target = users.find((u) => u.id === saId && u.role === "superadmin");
  if (!target) return;

  const ok = window.confirm(
    `Kya aap Super Admin "${target.name}" ko delete karna chahte hain? Unke schools database mein safe rahenge.`
  );
  if (!ok) return;

  const remaining = users.filter((u) => u.id !== saId);
  if (!writeList(KEYS.USERS, remaining)) return;

  if (state.editingSaId === saId) resetSaForm(false);
  closeOwnerModal();
  refreshAllViews();
  setSaFormStatus(`Super Admin "${target.name}" delete ho gaya.`);
};

window.copySuperAdminLogin = function (saId) {
  const sa = getSuperAdmins().find((u) => u.id === saId);
  if (!sa) return;

  const text =
    `Super Admin Portal Login\n` +
    `Name: ${sa.name}\n` +
    `Email: ${sa.email}\n` +
    `Password: ${sa.password}`;

  copyToClipboard(text, () => {
    setSaFormStatus(`"${sa.name}" ka login copy ho gaya — WhatsApp par bhej sakte hain.`);
  });
};

window.viewSuperAdminDetail = function (saId) {
  const sa = getSuperAdmins().find((u) => u.id === saId);
  if (!sa) return;

  const mySchools = getAllSchools().filter(
    (sc) => (sc.createdBy || "").toLowerCase() === (sa.email || "").toLowerCase()
  );

  openOwnerModal(
    "Super Admin Profile",
    sa.name,
    `
      <div class="cred-box">
        <strong>Login Email:</strong> ${escapeHtml(sa.email)}<br>
        <strong>Login Password:</strong> ${escapeHtml(sa.password)}<br>
        <strong>Account Status:</strong> ${escapeHtml((sa.status || "active").toUpperCase())}
      </div>

      <div class="modal-grid">
        <div class="modal-item"><strong>Zone / Agency:</strong> ${escapeHtml(sa.agencyName || "-")}</div>
        <div class="modal-item"><strong>Phone:</strong> ${escapeHtml(sa.phone || "-")}</div>
        <div class="modal-item"><strong>Schools Managed:</strong> ${mySchools.length}</div>
        <div class="modal-item"><strong>Owner Note:</strong> ${escapeHtml(sa.notes || "-")}</div>
      </div>

      <div style="margin-top:12px;">
        <strong style="font-size:13px;">Schools under ${escapeHtml(sa.name)}:</strong>
        <div class="tag-wrap">
          ${
            mySchools.length
              ? mySchools.map((sc) => `<span class="field-tag">${escapeHtml(sc.name)}</span>`).join("")
              : `<span class="field-tag">Abhi koi school add nahi kiya</span>`
          }
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-primary" onclick="editSuperAdmin('${sa.id}')">Edit Super Admin</button>
        <button type="button" class="btn-secondary" onclick="copySuperAdminLogin('${sa.id}')">Copy Login</button>
        <button type="button" class="btn-secondary" onclick="closeOwnerModal()">Close</button>
      </div>
    `
  );
};

/* =========================================================
   TAB 2: ALL SCHOOLS DIRECT CONTROL
   ========================================================= */
function populateSchoolSuperAdminFilters() {
  const superAdmins = getSuperAdmins();
  const schools = getAllSchools();

  const saMap = new Map();
  superAdmins.forEach((sa) => {
    saMap.set(sa.email.toLowerCase(), `${sa.name} (${sa.email})`);
  });
  schools.forEach((sc) => {
    if (sc.createdBy) {
      const key = sc.createdBy.toLowerCase();
      if (!saMap.has(key)) saMap.set(key, sc.createdBy);
    }
  });

  const optionsHtml =
    `<option value="ALL">All Super Admins</option>` +
    [...saMap.entries()]
      .map(([email, label]) => `<option value="${escapeHtml(email)}">${escapeHtml(label)}</option>`)
      .join("");

  ["filterSchoolBySa", "filterStuBySa"].forEach((id) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = optionsHtml;
    if ([...sel.options].some((o) => o.value === prev)) {
      sel.value = prev;
    }
  });
}

function renderOwnerSchoolsList() {
  const container = document.getElementById("ownerSchoolsList");
  const countEl = document.getElementById("filteredOwnerSchoolCount");
  const searchVal = (document.getElementById("searchOwnerSchool")?.value || "").trim().toLowerCase();
  const saFilter = document.getElementById("filterSchoolBySa")?.value || "ALL";
  const statusFilter = document.getElementById("filterOwnerSchoolStatus")?.value || "ALL";

  const schools = getAllSchools();
  const students = getCombinedStudents();

  const filtered = schools.filter((sc) => {
    const status = sc.status || "active";
    const matchStatus = statusFilter === "ALL" || status === statusFilter;
    const matchSa = saFilter === "ALL" || (sc.createdBy || "").toLowerCase() === saFilter;
    const matchSearch =
      !searchVal ||
      (sc.name || "").toLowerCase().includes(searchVal) ||
      (sc.address || "").toLowerCase().includes(searchVal) ||
      (sc.loginEmail || "").toLowerCase().includes(searchVal);
    return matchStatus && matchSa && matchSearch;
  });

  if (countEl) countEl.textContent = String(filtered.length);
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">Abhi koi school nahi mila. Super Admin jab school add karega toh yahan dikhega.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((sc) => {
      const status = sc.status || "active";
      const stuCount = students.filter(
        (st) =>
          st.schoolId === sc.id ||
          ((st.schoolName || "").trim().toLowerCase() === (sc.name || "").trim().toLowerCase())
      ).length;
      const enabledCount = Object.values(sc.fields || {}).filter(Boolean).length;

      return `
        <article class="record-card">
          <div class="record-top">
            <div>
              <div class="record-title">${escapeHtml(sc.name)}</div>
              <div class="record-meta">
                Added by: <b>${escapeHtml(sc.createdBy || "Direct")}</b><br>
                Session: ${escapeHtml(sc.session || "-")} • Layout: <b>${escapeHtml(sc.cardLayout || "both")}</b><br>
                Fields: ${enabledCount} • Students: <b>${stuCount}</b>
              </div>
            </div>
            <span class="status-pill ${status === "active" ? "status-active" : "status-blocked"}">
              ${status}
            </span>
          </div>

          <div class="record-creds">
            <strong>School Login:</strong> ${escapeHtml(sc.loginEmail || "-")} &nbsp;|&nbsp;
            <strong>Pass:</strong> ${escapeHtml(sc.loginPassword || "-")}
          </div>

          <div class="record-actions">
            <button type="button" class="btn-action btn-view" onclick="viewOwnerSchoolDetail('${sc.id}')">View Config</button>
            <button type="button" class="btn-action btn-copy" onclick="copyOwnerSchoolLogin('${sc.id}')">Copy Login</button>
            <button type="button" class="btn-action ${status === "active" ? "btn-block" : "btn-unblock"}" onclick="toggleOwnerSchoolStatus('${sc.id}')">
              ${status === "active" ? "Block School" : "Unblock School"}
            </button>
            <button type="button" class="btn-action btn-del" onclick="deleteOwnerSchool('${sc.id}')">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

window.toggleOwnerSchoolStatus = function (schoolId) {
  const schools = getAllSchools();
  let target = null;

  const updatedSchools = schools.map((sc) => {
    if (sc.id === schoolId) {
      const nextStatus = (sc.status || "active") === "active" ? "blocked" : "active";
      target = { ...sc, status: nextStatus, updatedAt: new Date().toISOString() };
      return target;
    }
    return sc;
  });

  if (!target) return;
  if (!writeList(KEYS.SCHOOLS, updatedSchools)) return;

  // School ke login user account ka status bhi sync karein
  const users = readList(KEYS.USERS).map((u) =>
    u.schoolId === schoolId && u.role === "school" ? { ...u, status: target.status } : u
  );
  writeList(KEYS.USERS, users);

  refreshAllViews();
};

window.deleteOwnerSchool = function (schoolId) {
  const schools = getAllSchools();
  const target = schools.find((s) => s.id === schoolId);
  if (!target) return;

  const ok = window.confirm(
    `Kya aap "${target.name}" ko permanently delete karna chahte hain? Iska school login bhi hat jayega.`
  );
  if (!ok) return;

  writeList(
    KEYS.SCHOOLS,
    schools.filter((s) => s.id !== schoolId)
  );
  writeList(
    KEYS.USERS,
    readList(KEYS.USERS).filter((u) => !(u.schoolId === schoolId && u.role === "school"))
  );

  closeOwnerModal();
  refreshAllViews();
};

window.copyOwnerSchoolLogin = function (schoolId) {
  const sc = getAllSchools().find((s) => s.id === schoolId);
  if (!sc) return;

  const text =
    `School ID Card Portal Login\n` +
    `School: ${sc.name}\n` +
    `Email: ${sc.loginEmail}\n` +
    `Password: ${sc.loginPassword}`;

  copyToClipboard(text, () => {
    alert(`"${sc.name}" ka login copy ho gaya!`);
  });
};

window.viewOwnerSchoolDetail = function (schoolId) {
  const sc = getAllSchools().find((s) => s.id === schoolId);
  if (!sc) return;

  const activeFields = Object.entries(sc.fields || {})
    .filter(([, val]) => Boolean(val))
    .map(([key]) => FIELD_LABELS[key] || key);

  const qrFields = (sc.qrFields || []).map((key) => FIELD_LABELS[key] || key);

  openOwnerModal(
    "School Configuration",
    sc.name,
    `
      <div class="cred-box">
        <strong>Login Email:</strong> ${escapeHtml(sc.loginEmail || "-")}<br>
        <strong>Login Password:</strong> ${escapeHtml(sc.loginPassword || "-")}<br>
        <strong>Super Admin:</strong> ${escapeHtml(sc.createdBy || "Direct")}<br>
        <strong>Status:</strong> ${escapeHtml((sc.status || "active").toUpperCase())}
      </div>

      <div class="modal-grid">
        <div class="modal-item"><strong>Session:</strong> ${escapeHtml(sc.session || "-")}</div>
        <div class="modal-item"><strong>Card Layout:</strong> ${escapeHtml(sc.cardLayout || "both")}</div>
        <div class="modal-item"><strong>Board:</strong> ${escapeHtml(sc.boardInfo || "-")}</div>
        <div class="modal-item"><strong>Valid Upto:</strong> ${escapeHtml(sc.validUpto || "-")}</div>
      </div>

      <div class="modal-item" style="margin-top:8px;">
        <strong>Address:</strong> ${escapeHtml(sc.address || "-")}
      </div>

      <div class="modal-item" style="margin-top:8px;">
        <strong>Classes:</strong> ${escapeHtml((sc.classes || []).join(", ") || "-")}
      </div>

      <div style="margin-top:12px;">
        <strong style="font-size:13px;">Enabled Fields (${activeFields.length}):</strong>
        <div class="tag-wrap">
          ${activeFields.map((f) => `<span class="field-tag">${escapeHtml(f)}</span>`).join("") || `<span class="field-tag">Default</span>`}
        </div>
      </div>

      <div style="margin-top:12px;">
        <strong style="font-size:13px;">QR Encoded Fields (${qrFields.length}):</strong>
        <div class="tag-wrap">
          ${qrFields.map((f) => `<span class="field-tag">${escapeHtml(f)}</span>`).join("") || `<span class="field-tag">None</span>`}
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-primary" onclick="jumpToSchoolStudents('${sc.id}')">Open in Print Desk</button>
        <button type="button" class="btn-secondary" onclick="closeOwnerModal()">Close</button>
      </div>
    `
  );
};

window.jumpToSchoolStudents = function (schoolId) {
  closeOwnerModal();
  switchTab("tab-students");
  const sel = document.getElementById("filterStuBySchool");
  if (sel && [...sel.options].some((o) => o.value === schoolId)) {
    sel.value = schoolId;
  }
  renderOwnerStudentsList();
};

/* =========================================================
   TAB 3: STUDENTS & ID CARD PRINT DESK
   ========================================================= */
function populateStudentFilters() {
  const schools = getAllSchools();
  const students = getCombinedStudents();

  const schoolSel = document.getElementById("filterStuBySchool");
  const classSel = document.getElementById("filterStuByClass");
  if (!schoolSel || !classSel) return;

  const prevSchool = schoolSel.value;
  const prevClass = classSel.value;

  const schoolOptions = new Map();
  schools.forEach((sc) => schoolOptions.set(sc.id, sc.name));
  students.forEach((st) => {
    const key = getSchoolKeyForStudent(st, schools);
    if (!schoolOptions.has(key)) {
      schoolOptions.set(key, st.schoolName || "Unknown School");
    }
  });

  schoolSel.innerHTML =
    `<option value="ALL">All Schools</option>` +
    [...schoolOptions.entries()]
      .map(([id, name]) => `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`)
      .join("");

  const classSet = new Set();
  students.forEach((st) => {
    const cls = st.classSection || st.className;
    if (cls) classSet.add(cls);
  });

  classSel.innerHTML =
    `<option value="ALL">All Classes</option>` +
    [...classSet]
      .sort()
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");

  if ([...schoolSel.options].some((o) => o.value === prevSchool)) {
    schoolSel.value = prevSchool;
  }
  if ([...classSel.options].some((o) => o.value === prevClass)) {
    classSel.value = prevClass;
  }
}

function getFilteredStudents() {
  const schools = getAllSchools();
  const students = getCombinedStudents();

  const saFilter = document.getElementById("filterStuBySa")?.value || "ALL";
  const schoolFilter = document.getElementById("filterStuBySchool")?.value || "ALL";
  const classFilter = document.getElementById("filterStuByClass")?.value || "ALL";
  const printFilter = document.getElementById("filterStuPrintStatus")?.value || "ALL";
  const searchVal = (document.getElementById("searchStudentInput")?.value || "").trim().toLowerCase();

  return students.filter((st) => {
    const stuSchoolKey = getSchoolKeyForStudent(st, schools);
    const stuSaEmail = getSuperAdminEmailForStudent(st, schools);
    const stuClass = st.classSection || st.className || "";

    const matchSa = saFilter === "ALL" || stuSaEmail === saFilter;
    const matchSchool = schoolFilter === "ALL" || stuSchoolKey === schoolFilter;
    const matchClass = classFilter === "ALL" || stuClass === classFilter;
    const matchPrint = printFilter === "ALL" || st.printStatus === printFilter;

    const matchSearch =
      !searchVal ||
      (st.studentName || "").toLowerCase().includes(searchVal) ||
      (st.admissionNo || "").toLowerCase().includes(searchVal) ||
      (st.rollNo || "").toLowerCase().includes(searchVal) ||
      (st.fatherName || "").toLowerCase().includes(searchVal) ||
      (st.mobile || "").toLowerCase().includes(searchVal) ||
      (st.schoolName || "").toLowerCase().includes(searchVal);

    return matchSa && matchSchool && matchClass && matchPrint && matchSearch;
  });
}

function updateSelectedCounter(filteredStudents) {
  const countEl = document.getElementById("selectedStuCount");
  const selectAllEl = document.getElementById("selectAllStudents");

  const visibleIds = filteredStudents.map((s) => s.id);
  const selectedVisible = visibleIds.filter((id) => state.selectedStudentIds.has(id));

  if (countEl) countEl.textContent = String(state.selectedStudentIds.size);
  if (selectAllEl) {
    selectAllEl.checked = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  }
}

function renderOwnerStudentsList() {
  const container = document.getElementById("ownerStudentsList");
  const countEl = document.getElementById("filteredOwnerStuCount");
  const schools = getAllSchools();
  const filtered = getFilteredStudents();

  if (countEl) countEl.textContent = String(filtered.length);
  updateSelectedCounter(filtered);

  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">Koi student record nahi mila. School panel mein student add hone ke baad yahan print ke liye aayenge.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((st) => {
      const school = findSchoolForStudent(st, schools);
      const schoolTitle = school ? school.name : st.schoolName || "School";
      const cls = st.classSection || st.className || "-";
      const isSelected = state.selectedStudentIds.has(st.id);

      return `
        <article class="student-item-card ${isSelected ? "selected" : ""}">
          <div class="student-item-header">
            <div class="student-check-wrap">
              <input type="checkbox" ${isSelected ? "checked" : ""} onchange="toggleStudentSelect('${st.id}', this.checked)" aria-label="Select ${escapeHtml(st.studentName)}" />
            </div>

            ${
              st.photo
                ? `<img src="${st.photo}" alt="Photo" class="student-thumb" />`
                : `<div class="student-thumb-placeholder">NO<br>PHOTO</div>`
            }

            <div class="student-info">
              <div class="record-title">${escapeHtml(st.studentName || "Unnamed Student")}</div>
              <div class="record-meta">
                <b>${escapeHtml(schoolTitle)}</b><br>
                Class: ${escapeHtml(cls)} ${st.rollNo ? `• Roll: ${escapeHtml(st.rollNo)}` : ""}<br>
                ${st.admissionNo ? `Adm: ${escapeHtml(st.admissionNo)}` : ""}
                ${st.mobile ? ` • Ph: ${escapeHtml(st.mobile)}` : ""}
              </div>
              <div class="student-badges">
                <span class="status-pill ${st.printStatus === "printed" ? "status-printed" : "status-pending"}">
                  ${st.printStatus}
                </span>
                ${st.bloodGroup ? `<span class="field-tag">Blood: ${escapeHtml(st.bloodGroup)}</span>` : ""}
              </div>
            </div>
          </div>

          <div class="record-actions">
            <button type="button" class="btn-action btn-view" onclick="viewOwnerStudentDetail('${st.id}')">Card Preview</button>
            <button type="button" class="btn-action btn-unblock" onclick="openPrintSheetForIds(['${st.id}'])">Print 1 Card</button>
            <button type="button" class="btn-action btn-del" onclick="deleteOwnerStudent('${st.id}')">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

window.toggleStudentSelect = function (studentId, checked) {
  if (checked) {
    state.selectedStudentIds.add(studentId);
  } else {
    state.selectedStudentIds.delete(studentId);
  }
  renderOwnerStudentsList();
};

window.deleteOwnerStudent = function (studentId) {
  const ok = window.confirm("Kya aap is student record ko permanently delete karna chahte hain?");
  if (!ok) return;

  state.selectedStudentIds.delete(studentId);
  deleteStudentFromStorage(studentId);
  closeOwnerModal();
  refreshAllViews();
  setPrintDeskStatus("Student record delete ho gaya.");
};

/* =========================================================
   SVG ID CARD RENDERER (HORIZONTAL & VERTICAL CR80)
   ========================================================= */
function resolveCardLayoutForStudent(student, school) {
  const override = document.getElementById("printLayoutSelect")?.value || "auto";
  if (override === "horizontal" || override === "vertical") return override;
  if (school && school.cardLayout === "vertical") return "vertical";
  return "horizontal";
}

function getDetailRowsForCard(student, school) {
  const fieldsCfg = school && school.fields ? school.fields : null;
  const isEnabled = (key) => (fieldsCfg ? Boolean(fieldsCfg[key]) : true);

  const candidates = [
    { key: "classSection", label: "Class & Sec", value: student.classSection || student.className },
    { key: "rollNo", label: "Roll No.", value: student.rollNo },
    { key: "admissionNo", label: "Adm. No.", value: student.admissionNo },
    { key: "dob", label: "DOB", value: student.dob },
    { key: "gender", label: "Gender", value: student.gender },
    { key: "house", label: "House", value: student.house },
    { key: "fatherName", label: "Father's Name", value: student.fatherName },
    { key: "motherName", label: "Mother's Name", value: student.motherName },
    { key: "guardianName", label: "Guardian", value: student.guardianName },
    { key: "mobile", label: "Mobile No.", value: student.mobile },
    { key: "emergencyPhone", label: "Emergency", value: student.emergencyPhone },
    { key: "medicalInfo", label: "Medical", value: student.medicalInfo },
    { key: "transportMode", label: "Transport", value: student.transportMode },
    { key: "busRoute", label: "Bus / Route", value: student.busRoute },
    { key: "pickupStop", label: "Bus Stop", value: student.pickupStop },
    { key: "hostelDetails", label: "Hostel", value: student.hostelDetails },
    { key: "penId", label: "PEN / APAAR", value: student.penId },
    { key: "aadhaarNo", label: "Aadhaar No.", value: student.aadhaarNo },
    { key: "address", label: "Address", value: student.address }
  ];

  return candidates.filter((item) => isEnabled(item.key) && item.value).slice(0, 7);
}

function buildCardSvgMarkup(student, school, layout, uid) {
  const fieldsCfg = school && school.fields ? school.fields : null;
  const on = (key) => (fieldsCfg ? Boolean(fieldsCfg[key]) : true);

  const schoolName = on("schoolName") ? (school?.name || student.schoolName || "SCHOOL NAME") : "";
  const boardInfo = on("boardInfo") ? (school?.boardInfo || student.boardInfo || "") : "";
  const schoolAddr = on("schoolAddress") ? (school?.address || student.schoolAddress || "") : "";
  const session = on("session") ? (school?.session || student.session || "2026-27") : "";
  const logoSrc = on("schoolLogo") ? (school?.schoolLogo || student.schoolLogo || "") : "";
  const signSrc = on("principalSign") ? (school?.principalSign || student.principalSign || "") : "";
  const validText = on("validUpto")
    ? `STUDENT IDENTITY CARD • ${school?.validUpto || student.validUpto || "VALID"}`
    : "STUDENT IDENTITY CARD";

  const stuName = on("studentName") ? (student.studentName || "STUDENT NAME") : "";
  const blood = student.bloodGroup ? `Blood: ${student.bloodGroup}` : "Blood: --";
  const rows = getDetailRowsForCard(student, school);

  if (layout === "vertical") {
    const clsParts = [];
    if (on("classSection") && (student.classSection || student.className)) {
      clsParts.push(student.classSection || student.className);
    }
    if (on("rollNo") && student.rollNo) clsParts.push(`ROLL: ${student.rollNo}`);
    const classPill = clsParts.join(" | ") || "STUDENT";

    const rowsSvg = rows
      .map((r, i) => {
        const y = 502 + i * 29;
        return `
          <text x="52" y="${y}" font-size="15" font-weight="600" fill="#64748b">${escapeHtml(r.label)}</text>
          <text x="168" y="${y}" font-size="15" font-weight="700" fill="#64748b">:</text>
          <text x="182" y="${y}" font-size="15" font-weight="700" fill="#1e293b">${escapeHtml(r.value)}</text>
        `;
      })
      .join("");

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 856" font-family="Segoe UI, Roboto, Arial, sans-serif">
        <defs>
          <linearGradient id="vg_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#065f46" />
            <stop offset="100%" stop-color="#047857" />
          </linearGradient>
          <clipPath id="vp_${uid}"><circle cx="270" cy="275" r="88" /></clipPath>
          <clipPath id="vl_${uid}"><circle cx="270" cy="54" r="30" /></clipPath>
        </defs>
        <rect width="540" height="856" rx="22" fill="#ffffff" />
        <path d="M 0 22 Q 0 0 22 0 L 518 0 Q 540 0 540 22 L 540 230 Q 270 300 0 230 Z" fill="url(#vg_${uid})" />
        <path d="M 0 230 Q 270 300 540 230 L 540 242 Q 270 312 0 242 Z" fill="#f59e0b" />

        ${
          on("schoolLogo")
            ? `<circle cx="270" cy="54" r="32" fill="#ffffff" />
               ${
                 logoSrc
                   ? `<image href="${logoSrc}" x="240" y="24" width="60" height="60" preserveAspectRatio="xMidYMid slice" clip-path="url(#vl_${uid})" />`
                   : `<text x="270" y="59" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">LOGO</text>`
               }`
            : ""
        }

        <text x="270" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">${escapeHtml(schoolName)}</text>
        <text x="270" y="138" text-anchor="middle" font-size="13" fill="#d1fae5">${escapeHtml(boardInfo)}</text>
        <text x="270" y="158" text-anchor="middle" font-size="12" fill="#a7f3d0">${escapeHtml(schoolAddr)}</text>

        ${
          on("photo")
            ? `<circle cx="270" cy="275" r="94" fill="#ffffff" stroke="#f59e0b" stroke-width="5" />
               <circle cx="270" cy="275" r="88" fill="#e2e8f0" />
               ${
                 student.photo
                   ? `<image href="${student.photo}" x="182" y="187" width="176" height="176" preserveAspectRatio="xMidYMid slice" clip-path="url(#vp_${uid})" />`
                   : `<text x="270" y="280" text-anchor="middle" font-size="13" font-weight="600" fill="#64748b">PHOTO</text>`
               }`
            : ""
        }

        ${
          on("session")
            ? `<rect x="38" y="255" width="106" height="28" rx="14" fill="#ecfdf5" stroke="#059669" stroke-width="1.5" />
               <text x="91" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">${escapeHtml(session)}</text>`
            : ""
        }

        ${
          on("bloodGroup")
            ? `<rect x="396" y="255" width="106" height="28" rx="14" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5" />
               <text x="449" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">${escapeHtml(blood)}</text>`
            : ""
        }

        <text x="270" y="412" text-anchor="middle" font-size="25" font-weight="800" fill="#0f172a">${escapeHtml(stuName)}</text>
        <rect x="145" y="424" width="250" height="30" rx="15" fill="#065f46" />
        <text x="270" y="444" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">${escapeHtml(classPill)}</text>

        <rect x="34" y="470" width="472" height="242" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5" />
        ${rowsSvg}

        ${
          on("qrCode")
            ? `<rect x="44" y="726" width="68" height="68" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
               <rect x="52" y="734" width="16" height="16" fill="none" stroke="#065f46" stroke-width="3" />
               <rect x="86" y="734" width="16" height="16" fill="none" stroke="#065f46" stroke-width="3" />
               <rect x="52" y="768" width="16" height="16" fill="none" stroke="#065f46" stroke-width="3" />
               <rect x="82" y="764" width="12" height="12" fill="#065f46" />`
            : ""
        }

        ${
          on("principalSign")
            ? `${signSrc ? `<image href="${signSrc}" x="355" y="732" width="125" height="38" preserveAspectRatio="xMidYMid meet" />` : ""}
               <line x1="340" y1="774" x2="495" y2="774" stroke="#475569" stroke-width="1.5" />
               <text x="417.5" y="794" text-anchor="middle" font-size="13" font-weight="700" fill="#065f46">Principal Signature</text>`
            : ""
        }

        <path d="M 0 814 L 540 814 L 540 834 Q 540 856 518 856 L 22 856 Q 0 856 0 834 Z" fill="#065f46" />
        <text x="270" y="840" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff" letter-spacing="1">${escapeHtml(validText)}</text>
      </svg>
    `;
  }

  // Horizontal SVG (856 x 540)
  const rowsSvg = rows
    .map((r, i) => {
      const y = 248 + i * 32;
      return `
        <text x="268" y="${y}" font-size="15" font-weight="600" fill="#64748b">${escapeHtml(r.label)}</text>
        <text x="392" y="${y}" font-size="15" font-weight="700" fill="#64748b">:</text>
        <text x="408" y="${y}" font-size="15" font-weight="700" fill="#1e293b">${escapeHtml(r.value)}</text>
      `;
    })
    .join("");

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 856 540" font-family="Segoe UI, Roboto, Arial, sans-serif">
      <defs>
        <linearGradient id="hg_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f294a" />
          <stop offset="100%" stop-color="#1e4b85" />
        </linearGradient>
        <linearGradient id="ha_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#fbbf24" />
        </linearGradient>
        <clipPath id="hp_${uid}"><rect x="48" y="185" width="180" height="215" rx="14" ry="14" /></clipPath>
        <clipPath id="hl_${uid}"><circle cx="85" cy="68" r="37" /></clipPath>
      </defs>
      <rect width="856" height="540" rx="20" fill="#ffffff" />
      <circle cx="800" cy="480" r="140" fill="#f1f5f9" />
      <circle cx="720" cy="520" r="90" fill="#e2e8f0" opacity="0.6" />
      <path d="M 0 20 Q 0 0 20 0 L 836 0 Q 856 0 856 20 L 856 135 L 0 135 Z" fill="url(#hg_${uid})" />
      <rect x="0" y="135" width="856" height="8" fill="url(#ha_${uid})" />

      ${
        on("schoolLogo")
          ? `<circle cx="85" cy="68" r="42" fill="#ffffff" />
             ${
               logoSrc
                 ? `<image href="${logoSrc}" x="48" y="31" width="74" height="74" preserveAspectRatio="xMidYMid slice" clip-path="url(#hl_${uid})" />`
                 : `<text x="85" y="73" text-anchor="middle" font-size="13" font-weight="bold" fill="#0f294a">LOGO</text>`
             }`
          : ""
      }

      <text x="148" y="54" font-size="25" font-weight="800" fill="#ffffff">${escapeHtml(schoolName)}</text>
      <text x="148" y="80" font-size="14" font-weight="500" fill="#cbd5e1">${escapeHtml(boardInfo)}</text>
      <text x="148" y="104" font-size="13" fill="#94a3b8">${escapeHtml(schoolAddr)}</text>

      ${
        on("session")
          ? `<rect x="705" y="22" width="125" height="30" rx="15" fill="#f59e0b" />
             <text x="767.5" y="42" text-anchor="middle" font-size="14" font-weight="700" fill="#0f294a">${escapeHtml(session)}</text>`
          : ""
      }

      ${
        on("photo")
          ? `<rect x="44" y="181" width="188" height="223" rx="16" fill="#e2e8f0" stroke="#1e4b85" stroke-width="3" />
             ${
               student.photo
                 ? `<image href="${student.photo}" x="48" y="185" width="180" height="215" preserveAspectRatio="xMidYMid slice" clip-path="url(#hp_${uid})" />`
                 : `<text x="138" y="298" text-anchor="middle" font-size="14" font-weight="600" fill="#64748b">STUDENT PHOTO</text>`
             }`
          : ""
      }

      ${
        on("bloodGroup")
          ? `<rect x="68" y="420" width="140" height="32" rx="16" fill="#fee2e2" stroke="#ef4444" stroke-width="1.5" />
             <text x="138" y="441" text-anchor="middle" font-size="14" font-weight="700" fill="#dc2626">${escapeHtml(blood)}</text>`
          : ""
      }

      <text x="268" y="205" font-size="26" font-weight="800" fill="#0f294a">${escapeHtml(stuName)}</text>
      <rect x="268" y="216" width="420" height="2" fill="#e2e8f0" />
      ${rowsSvg}

      ${
        on("qrCode")
          ? `<rect x="710" y="232" width="102" height="102" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
             <rect x="722" y="244" width="22" height="22" fill="none" stroke="#0f294a" stroke-width="3.5" />
             <rect x="778" y="244" width="22" height="22" fill="none" stroke="#0f294a" stroke-width="3.5" />
             <rect x="722" y="300" width="22" height="22" fill="none" stroke="#0f294a" stroke-width="3.5" />
             <rect x="754" y="276" width="14" height="14" fill="#0f294a" />
             <rect x="776" y="298" width="16" height="16" fill="#0f294a" />`
          : ""
      }

      ${
        on("principalSign")
          ? `${signSrc ? `<image href="${signSrc}" x="695" y="405" width="120" height="40" preserveAspectRatio="xMidYMid meet" />` : ""}
             <line x1="685" y1="448" x2="815" y2="448" stroke="#475569" stroke-width="1.5" />
             <text x="750" y="468" text-anchor="middle" font-size="13" font-weight="700" fill="#0f294a">Principal Signature</text>`
          : ""
      }

      <path d="M 0 496 L 856 496 L 856 520 Q 856 540 836 540 L 20 540 Q 0 540 0 520 Z" fill="#0f294a" />
      <text x="428" y="523" text-anchor="middle" font-size="13" font-weight="600" fill="#f8fafc" letter-spacing="1">${escapeHtml(validText)}</text>
    </svg>
  `;
}

window.viewOwnerStudentDetail = function (studentId) {
  const students = getCombinedStudents();
  const schools = getAllSchools();
  const st = students.find((s) => s.id === studentId);
  if (!st) return;

  const school = findSchoolForStudent(st, schools);
  const layout = resolveCardLayoutForStudent(st, school);
  const svgMarkup = buildCardSvgMarkup(st, school, layout, "modal_" + Date.now());

  const infoItems = Object.entries(FIELD_LABELS)
    .filter(([key]) => st[key] && key !== "photo" && key !== "schoolLogo" && key !== "principalSign")
    .map(
      ([key, label]) =>
        `<div class="modal-item"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(st[key])}</div>`
    )
    .join("");

  openOwnerModal(
    "Student Card Preview",
    st.studentName || "Student",
    `
      <div class="preview-svg-box">${svgMarkup}</div>
      <div class="modal-grid">${infoItems}</div>
      <div class="form-actions">
        <button type="button" class="btn-print-main" onclick="closeOwnerModal(); openPrintSheetForIds(['${st.id}'])">Print This Card</button>
        <button type="button" class="btn-secondary" onclick="closeOwnerModal()">Close</button>
      </div>
    `
  );
};

/* =========================================================
   A4 PRINT SHEET MODAL
   ========================================================= */
window.openPrintSheetForIds = function (idsArray) {
  const allStudents = getCombinedStudents();
  const schools = getAllSchools();
  const idSet = new Set(idsArray);
  const targetStudents = allStudents.filter((s) => idSet.has(s.id));

  if (targetStudents.length === 0) {
    setPrintDeskStatus("Print sheet kholne ke liye kam se kam 1 student select karein.", true);
    return;
  }

  const container = document.getElementById("printSheetContainer");
  const metaEl = document.getElementById("printSheetMeta");

  // Decide cards per A4 page (8 for horizontal, 9 for vertical)
  const firstSchool = findSchoolForStudent(targetStudents[0], schools);
  const firstLayout = resolveCardLayoutForStudent(targetStudents[0], firstSchool);
  const perPage = firstLayout === "vertical" ? 9 : 8;

  const pagesHtml = [];
  for (let i = 0; i < targetStudents.length; i += perPage) {
    const chunk = targetStudents.slice(i, i + perPage);
    const slotsHtml = chunk
      .map((st, idx) => {
        const sc = findSchoolForStudent(st, schools);
        const layout = resolveCardLayoutForStudent(st, sc);
        const uid = `p${i}_${idx}_${Date.now()}`;
        const slotClass = layout === "vertical" ? "print-card-vertical" : "print-card-horizontal";
        return `<div class="print-card-slot ${slotClass}">${buildCardSvgMarkup(st, sc, layout, uid)}</div>`;
      })
      .join("");

    pagesHtml.push(`<div class="print-page-grid">${slotsHtml}</div>`);
  }

  container.innerHTML = pagesHtml.join("");
  metaEl.textContent = `${targetStudents.length} Card(s) • ${pagesHtml.length} A4 Page(s) Ready`;
  document.getElementById("printSheetModal").classList.remove("hidden");
};

function closePrintSheetModal() {
  document.getElementById("printSheetModal").classList.add("hidden");
}

/* =========================================================
   UNIVERSAL MODAL HELPERS
   ========================================================= */
function openOwnerModal(roleTag, title, bodyHtml) {
  document.getElementById("modalRoleTag").textContent = roleTag;
  document.getElementById("modalDetailTitle").textContent = title;
  document.getElementById("ownerDetailBody").innerHTML = bodyHtml;
  document.getElementById("ownerDetailModal").classList.remove("hidden");
}

window.closeOwnerModal = function () {
  document.getElementById("ownerDetailModal").classList.add("hidden");
};

/* =========================================================
   MASTER REFRESH & EVENT BINDINGS
   ========================================================= */
function refreshAllViews() {
  renderStats();
  populateSchoolSuperAdminFilters();
  populateStudentFilters();
  renderSuperAdminsList();
  renderOwnerSchoolsList();
  renderOwnerStudentsList();
}

function bindEvents() {
  if (currentUser) {
    document.getElementById("ownerProfileInfo").textContent =
      `${currentUser.name || "Main Owner"} (${currentUser.email})`;
  }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(KEYS.CURRENT_USER);
    window.location.href = "index.html";
  });

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Tab 1: Super Admin Form & Filters
  document.getElementById("superAdminForm").addEventListener("submit", handleSuperAdminSubmit);
  document.getElementById("genSaPassBtn").addEventListener("click", () => {
    document.getElementById("saPassword").value = generateSaPassword();
  });
  document.getElementById("cancelSaEditBtn").addEventListener("click", () => {
    resetSaForm(false);
    setSaFormStatus("Edit cancel ho gaya.");
  });
  document.getElementById("resetSaFormBtn").addEventListener("click", () => resetSaForm(true));
  document.getElementById("searchSaInput").addEventListener("input", renderSuperAdminsList);
  document.getElementById("filterSaStatus").addEventListener("change", renderSuperAdminsList);

  // Tab 2: Schools Filters
  document.getElementById("searchOwnerSchool").addEventListener("input", renderOwnerSchoolsList);
  document.getElementById("filterSchoolBySa").addEventListener("change", renderOwnerSchoolsList);
  document.getElementById("filterOwnerSchoolStatus").addEventListener("change", renderOwnerSchoolsList);

  // Tab 3: Students & Print Desk
  document.getElementById("filterStuBySa").addEventListener("change", renderOwnerStudentsList);
  document.getElementById("filterStuBySchool").addEventListener("change", renderOwnerStudentsList);
  document.getElementById("filterStuByClass").addEventListener("change", renderOwnerStudentsList);
  document.getElementById("filterStuPrintStatus").addEventListener("change", renderOwnerStudentsList);
  document.getElementById("searchStudentInput").addEventListener("input", renderOwnerStudentsList);

  document.getElementById("selectAllStudents").addEventListener("change", (e) => {
    const filtered = getFilteredStudents();
    filtered.forEach((st) => {
      if (e.target.checked) {
        state.selectedStudentIds.add(st.id);
      } else {
        state.selectedStudentIds.delete(st.id);
      }
    });
    renderOwnerStudentsList();
  });

  document.getElementById("btnMarkPrinted").addEventListener("click", () => {
    const ids = [...state.selectedStudentIds];
    if (ids.length === 0) {
      setPrintDeskStatus("Pehle kam se kam 1 student select karein.", true);
      return;
    }
    updateStudentPrintStatusInStorage(ids, "printed");
    refreshAllViews();
    setPrintDeskStatus(`${ids.length} student(s) PRINTED mark ho gaye.`);
  });

  document.getElementById("btnMarkPending").addEventListener("click", () => {
    const ids = [...state.selectedStudentIds];
    if (ids.length === 0) {
      setPrintDeskStatus("Pehle kam se kam 1 student select karein.", true);
      return;
    }
    updateStudentPrintStatusInStorage(ids, "pending");
    refreshAllViews();
    setPrintDeskStatus(`${ids.length} student(s) PENDING mark ho gaye.`);
  });

  document.getElementById("openPrintSheetBtn").addEventListener("click", () => {
    const ids = [...state.selectedStudentIds];
    if (ids.length === 0) {
      const visible = getFilteredStudents().map((s) => s.id);
      if (visible.length === 0) {
        setPrintDeskStatus("Print karne ke liye koi student available nahi hai.", true);
        return;
      }
      openPrintSheetForIds(visible);
      return;
    }
    openPrintSheetForIds(ids);
  });

  // Modals
  document.getElementById("closeOwnerModalBtn").addEventListener("click", closeOwnerModal);
  document.getElementById("ownerDetailModal").addEventListener("click", (e) => {
    if (e.target.id === "ownerDetailModal") closeOwnerModal();
  });

  document.getElementById("closePrintSheetBtn").addEventListener("click", closePrintSheetModal);
  document.getElementById("printSheetModal").addEventListener("click", (e) => {
    if (e.target.id === "printSheetModal") closePrintSheetModal();
  });
  document.getElementById("btnTriggerPrint").addEventListener("click", () => {
    window.print();
  });
}

if (currentUser) {
  bindEvents();
  refreshAllViews();
}
