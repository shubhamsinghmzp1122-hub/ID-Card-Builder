/*
// Live delivery ke time isko false kar dena — Quick Test (Dev Mode) box hide ho jayega
const SHOW_DEMO_PANEL = true;

const KEYS = {
  CURRENT_USER: "idcard_current_user",
  USERS: "idcard_users",
  SCHOOLS: "idcard_schools",
  STUDENTS_MAIN: "idcard_students",
  REMEMBERED_EMAIL: "idcard_remembered_email"
};

const ROLE_ROUTES = {
  owner: "owner.html",
  superadmin: "super_admin.html",
  school: "school.html"
};

const ROLE_LABELS = {
  owner: "Owner",
  superadmin: "Super Admin",
  school: "School Admin"
};

const DEFAULT_OWNER = {
  id: "owner_master_1",
  name: "Main Owner",
  email: "owner@idcardstudio.in",
  password: "owner123",
  role: "owner",
  status: "active",
  createdAt: new Date().toISOString()
};

const DEFAULT_DEMO_SUPERADMIN = {
  id: "sa_demo_1",
  name: "Demo Super Admin",
  agencyName: "Sonbhadra Zone",
  phone: "9876543210",
  email: "agent@idcardstudio.in",
  password: "agent123",
  notes: "Default test reseller",
  role: "superadmin",
  status: "active",
  createdBy: "owner@idcardstudio.in",
  createdAt: new Date().toISOString()
};

const DEFAULT_DEMO_SCHOOL = {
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
  loginEmail: "school@idcardstudio.in",
  loginPassword: "school123",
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
  status: "active",
  createdBy: "agent@idcardstudio.in",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

const DEFAULT_DEMO_SCHOOL_USER = {
  id: "sch_user_demo_1",
  name: DEFAULT_DEMO_SCHOOL.name,
  email: DEFAULT_DEMO_SCHOOL.loginEmail,
  password: DEFAULT_DEMO_SCHOOL.loginPassword,
  role: "school",
  schoolId: DEFAULT_DEMO_SCHOOL.id,
  status: "active",
  createdBy: "agent@idcardstudio.in",
  createdAt: new Date().toISOString()
};

let selectedRole = "auto";

/* =========================================================
   STORAGE HELPERS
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
    showAlert("Browser storage error aa raha hai. Kripya browser cache check karein.", "error");
    return false;
  }
}

function getCurrentSession() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || "null");
  } catch (err) {
    return null;
  }
}

/* =========================================================
   INITIAL DATA SEEDING (NON-DESTRUCTIVE)
   ========================================================= */
function ensureInitialAccounts() {
  const users = readList(KEYS.USERS);
  let usersChanged = false;

  // Kam se kam ek Master Owner account hona zaruri hai
  if (!users.some((u) => u && u.role === "owner")) {
    users.unshift({ ...DEFAULT_OWNER });
    usersChanged = true;
  }

  // Agar bilkul fresh setup hai (koi Super Admin ya School nahi), toh demo accounts seed kar do
  if (SHOW_DEMO_PANEL && users.length === 1) {
    users.push({ ...DEFAULT_DEMO_SUPERADMIN });
    users.push({ ...DEFAULT_DEMO_SCHOOL_USER });
    usersChanged = true;

    const schools = readList(KEYS.SCHOOLS);
    if (!schools.some((s) => s && s.id === DEFAULT_DEMO_SCHOOL.id)) {
      schools.push({ ...DEFAULT_DEMO_SCHOOL });
      writeList(KEYS.SCHOOLS, schools);
    }
  }

  if (usersChanged) {
    writeList(KEYS.USERS, users);
  }
}

function resetDemoAccounts() {
  const ok = window.confirm(
    "Kya aap default demo logins (Owner, Super Admin, School) add/reset karna chahte hain? Aapke baaki banaye hue accounts safe rahenge."
  );
  if (!ok) return;

  const users = readList(KEYS.USERS);
  const schools = readList(KEYS.SCHOOLS);

  const upsertUser = (demoUser) => {
    const idx = users.findIndex(
      (u) =>
        u &&
        (u.id === demoUser.id ||
          (u.email || "").toLowerCase() === demoUser.email.toLowerCase())
    );
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...demoUser, status: "active" };
    } else {
      users.push({ ...demoUser });
    }
  };

  upsertUser(DEFAULT_OWNER);
  upsertUser(DEFAULT_DEMO_SUPERADMIN);
  upsertUser(DEFAULT_DEMO_SCHOOL_USER);
  writeList(KEYS.USERS, users);

  const sIdx = schools.findIndex((s) => s && s.id === DEFAULT_DEMO_SCHOOL.id);
  if (sIdx >= 0) {
    schools[sIdx] = { ...schools[sIdx], ...DEFAULT_DEMO_SCHOOL, status: "active" };
  } else {
    schools.push({ ...DEFAULT_DEMO_SCHOOL });
  }
  writeList(KEYS.SCHOOLS, schools);

  showAlert("Demo accounts ready ho gaye! Neeche kisi bhi Fill button par click karein.", "success");
  const hint = document.getElementById("demoHintText");
  if (hint) {
    hint.textContent = "Demo accounts reset ho gaye: Owner, Super Admin aur School sab active hain.";
  }
}

/* =========================================================
   UI ALERT & ROLE TABS
   ========================================================= */
function showAlert(message, type = "error") {
  const alertBox = document.getElementById("loginAlert");
  if (!alertBox) return;

  if (!message) {
    alertBox.className = "alert-box hidden";
    alertBox.textContent = "";
    return;
  }

  alertBox.className = `alert-box alert-${type}`;
  alertBox.textContent = message;
}

function setActiveRoleTab(role) {
  selectedRole = role;
  document.querySelectorAll(".role-tab").forEach((btn) => {
    const isMatch = btn.dataset.role === role;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-selected", isMatch ? "true" : "false");
  });

  const submitBtn = document.getElementById("loginSubmitBtn");
  if (submitBtn) {
    if (role === "auto") {
      submitBtn.textContent = "Sign In to Dashboard";
    } else {
      submitBtn.textContent = `Sign In as ${ROLE_LABELS[role] || role}`;
    }
  }
}

/* =========================================================
   ACTIVE SESSION RESUME BANNER
   ========================================================= */
function checkActiveSession() {
  const banner = document.getElementById("activeSessionBanner");
  const session = getCurrentSession();

  if (!banner || !session || !session.email || !ROLE_ROUTES[session.role]) {
    if (banner) banner.classList.add("hidden");
    return;
  }

  // Verify live status in users & schools list
  const users = readList(KEYS.USERS);
  const liveUser = users.find(
    (u) => u && (u.email || "").toLowerCase() === session.email.toLowerCase()
  );

  if (!liveUser || liveUser.status === "blocked") {
    localStorage.removeItem(KEYS.CURRENT_USER);
    banner.classList.add("hidden");
    if (liveUser && liveUser.status === "blocked") {
      showAlert("Aapka account block kar diya gaya hai. Kripya admin se contact karein.", "warn");
    }
    return;
  }

  if (liveUser.role === "school" && liveUser.schoolId) {
    const school = readList(KEYS.SCHOOLS).find((s) => s && s.id === liveUser.schoolId);
    if (school && school.status === "blocked") {
      localStorage.removeItem(KEYS.CURRENT_USER);
      banner.classList.add("hidden");
      showAlert("Aapka school account block kar diya gaya hai.", "warn");
      return;
    }
  }

  document.getElementById("sessionUserName").textContent = liveUser.name || liveUser.email;
  document.getElementById("sessionUserRole").textContent = ROLE_LABELS[liveUser.role] || liveUser.role;
  banner.classList.remove("hidden");
}

/* =========================================================
   LOGIN AUTHENTICATION & ROLE ROUTING
   ========================================================= */
function handleLoginSubmit(e) {
  e.preventDefault();
  showAlert("");

  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const rememberBox = document.getElementById("rememberEmail");

  const email = (emailInput.value || "").trim().toLowerCase();
  const password = (passwordInput.value || "").trim();

  if (!email || !password) {
    showAlert("Kripya apna email aur password dono dalein.", "error");
    return;
  }

  const users = readList(KEYS.USERS);
  const matchedUser = users.find(
    (u) => u && (u.email || "").trim().toLowerCase() === email && u.password === password
  );

  if (!matchedUser) {
    showAlert("Galat email ya password hai. Dobara check karke try karein.", "error");
    return;
  }

  // Role tab mismatch check (sirf tab jab user ne 'Auto' ki jagah specific role select kiya ho)
  if (selectedRole !== "auto" && matchedUser.role !== selectedRole) {
    const actualLabel = ROLE_LABELS[matchedUser.role] || matchedUser.role;
    showAlert(
      `Ye login ${actualLabel} account ka hai. Kripya "${actualLabel}" ya "Auto" tab select karein.`,
      "warn"
    );
    return;
  }

  // Account block check
  if ((matchedUser.status || "active") === "blocked") {
    const contactWhom =
      matchedUser.role === "school" ? "Super Admin ya Main Owner" : "Main Owner";
    showAlert(
      `Aapka account BLOCK hai. Unblock karwane ke liye ${contactWhom} se contact karein.`,
      "error"
    );
    return;
  }

  // School account ke liye linked school record bhi verify karein
  if (matchedUser.role === "school") {
    const schools = readList(KEYS.SCHOOLS);
    const linkedSchool = schools.find(
      (s) =>
        s &&
        (s.id === matchedUser.schoolId ||
          (s.loginEmail || "").toLowerCase() === email)
    );

    if (linkedSchool && (linkedSchool.status || "active") === "blocked") {
      showAlert(
        "Is school ka portal temporarily BLOCK kar diya gaya hai. Kripya admin se contact karein.",
        "error"
      );
      return;
    }

    if (linkedSchool && !matchedUser.schoolId) {
      matchedUser.schoolId = linkedSchool.id;
    }
  }

  const targetPage = ROLE_ROUTES[matchedUser.role];
  if (!targetPage) {
    showAlert("Is account ka role properly configured nahi hai.", "error");
    return;
  }

  // Remember email preference save karein
  if (rememberBox && rememberBox.checked) {
    localStorage.setItem(KEYS.REMEMBERED_EMAIL, email);
  } else {
    localStorage.removeItem(KEYS.REMEMBERED_EMAIL);
  }

  // Clean session object save karein (password session mein store nahi karenge)
  const sessionPayload = {
    id: matchedUser.id,
    name: matchedUser.name || matchedUser.email,
    email: matchedUser.email,
    role: matchedUser.role,
    schoolId: matchedUser.schoolId || null,
    status: matchedUser.status || "active",
    loggedInAt: new Date().toISOString()
  };

  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(sessionPayload));

  showAlert(
    `Login successful! ${ROLE_LABELS[matchedUser.role]} dashboard open ho raha hai...`,
    "success"
  );

  setTimeout(() => {
    window.location.href = targetPage;
  }, 350);
}

/* =========================================================
   QUICK TEST AUTO-FILL (DEV MODE)
   ========================================================= */
function fillDemoCredentials(role) {
  const users = readList(KEYS.USERS);
  let target = users.find((u) => u && u.role === role && (u.status || "active") === "active");

  if (!target) {
    target = users.find((u) => u && u.role === role);
  }

  if (!target) {
    showAlert(
      `Abhi koi ${ROLE_LABELS[role] || role} account nahi bana hai. "Reset Demo" button dabayein.`,
      "warn"
    );
    return;
  }

  document.getElementById("loginEmail").value = target.email;
  document.getElementById("loginPassword").value = target.password;
  setActiveRoleTab(role);
  showAlert("");

  const hint = document.getElementById("demoHintText");
  if (hint) {
    hint.textContent = `${ROLE_LABELS[role]} filled: ${target.email} — ab Sign In par click karein.`;
  }
}

/* =========================================================
   MODALS: HELP & MASTER OWNER SETUP
   ========================================================= */
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove("hidden");
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add("hidden");
}

function openOwnerSetupModal() {
  const users = readList(KEYS.USERS);
  const existingOwner = users.find((u) => u && u.role === "owner");

  document.getElementById("setupOwnerName").value = existingOwner?.name || "Main Owner";
  document.getElementById("setupOwnerEmail").value = existingOwner?.email || "";
  document.getElementById("setupOwnerPassword").value = existingOwner?.password || "";

  const statusEl = document.getElementById("setupStatusMsg");
  statusEl.textContent = "";
  openModal("ownerSetupModal");
}

function handleOwnerSetupSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("setupOwnerName").value.trim();
  const email = document.getElementById("setupOwnerEmail").value.trim().toLowerCase();
  const password = document.getElementById("setupOwnerPassword").value.trim();
  const statusEl = document.getElementById("setupStatusMsg");

  if (!name || !email || !password) {
    statusEl.style.color = "#dc2626";
    statusEl.textContent = "Name, Email aur Password teeno bharna zaruri hai.";
    return;
  }

  if (password.length < 6) {
    statusEl.style.color = "#dc2626";
    statusEl.textContent = "Password kam se kam 6 characters ka rakhein.";
    return;
  }

  const users = readList(KEYS.USERS);
  const ownerIdx = users.findIndex((u) => u && u.role === "owner");

  // Check duplicate email with any non-owner account
  const conflict = users.find(
    (u, idx) =>
      u &&
      idx !== ownerIdx &&
      (u.email || "").trim().toLowerCase() === email
  );

  if (conflict) {
    statusEl.style.color = "#dc2626";
    statusEl.textContent = "Ye email kisi Super Admin ya School account mein use ho raha hai.";
    return;
  }

  const updatedOwner = {
    ...(ownerIdx >= 0 ? users[ownerIdx] : DEFAULT_OWNER),
    id: ownerIdx >= 0 ? users[ownerIdx].id : "owner_master_1",
    name,
    email,
    password,
    role: "owner",
    status: "active",
    updatedAt: new Date().toISOString()
  };

  if (ownerIdx >= 0) {
    users[ownerIdx] = updatedOwner;
  } else {
    users.unshift(updatedOwner);
  }

  if (!writeList(KEYS.USERS, users)) return;

  // Agar current active session owner ka hi hai toh usko bhi refresh kar dein
  const session = getCurrentSession();
  if (session && session.role === "owner") {
    localStorage.setItem(
      KEYS.CURRENT_USER,
      JSON.stringify({
        ...session,
        name: updatedOwner.name,
        email: updatedOwner.email
      })
    );
  }

  document.getElementById("loginEmail").value = email;
  document.getElementById("loginPassword").value = password;
  setActiveRoleTab("owner");

  statusEl.style.color = "#15803d";
  statusEl.textContent = "Master Owner login update ho gaya!";
  checkActiveSession();

  setTimeout(() => {
    closeModal("ownerSetupModal");
    showAlert(`Master Owner email set: ${email}. Ab aap login kar sakte hain.`, "success");
  }, 550);
}

/* =========================================================
   INIT & EVENT BINDING
   ========================================================= */
function initPortal() {
  ensureInitialAccounts();

  // Demo panel toggle
  const demoBox = document.getElementById("demoAccessBox");
  if (demoBox && !SHOW_DEMO_PANEL) {
    demoBox.classList.add("hidden");
  }

  // Remembered email load karein
  const savedEmail = localStorage.getItem(KEYS.REMEMBERED_EMAIL);
  if (savedEmail) {
    document.getElementById("loginEmail").value = savedEmail;
  }

  checkActiveSession();

  // Role tabs
  document.querySelectorAll(".role-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveRoleTab(tab.dataset.role);
      showAlert("");
    });
  });

  // Show / Hide password
  document.getElementById("togglePasswordBtn").addEventListener("click", function () {
    const passInput = document.getElementById("loginPassword");
    const isPassword = passInput.type === "password";
    passInput.type = isPassword ? "text" : "password";
    this.textContent = isPassword ? "Hide" : "Show";
    this.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });

  // Login submit
  document.getElementById("loginForm").addEventListener("submit", handleLoginSubmit);

  // Active session banner buttons
  document.getElementById("resumeDashboardBtn").addEventListener("click", () => {
    const session = getCurrentSession();
    if (session && ROLE_ROUTES[session.role]) {
      window.location.href = ROLE_ROUTES[session.role];
    }
  });

  document.getElementById("switchAccountBtn").addEventListener("click", () => {
    localStorage.removeItem(KEYS.CURRENT_USER);
    checkActiveSession();
    showAlert("Aap logout ho gaye hain. Ab dusre account se login kar sakte hain.", "success");
  });

  // Demo buttons
  document.querySelectorAll(".btn-demo").forEach((btn) => {
    btn.addEventListener("click", () => fillDemoCredentials(btn.dataset.fillRole));
  });

  const resetDemoBtn = document.getElementById("resetDemoDataBtn");
  if (resetDemoBtn) {
    resetDemoBtn.addEventListener("click", resetDemoAccounts);
  }

  // Help Modal
  document.getElementById("forgotPassBtn").addEventListener("click", () => openModal("helpModal"));
  document.getElementById("openHelpFooterBtn").addEventListener("click", () => openModal("helpModal"));
  document.getElementById("closeHelpModalBtn").addEventListener("click", () => closeModal("helpModal"));
  document.getElementById("closeHelpModalFooterBtn").addEventListener("click", () => closeModal("helpModal"));
  document.getElementById("helpModal").addEventListener("click", (e) => {
    if (e.target.id === "helpModal") closeModal("helpModal");
  });

  // Master Owner Setup Modal
  document.getElementById("openOwnerSetupBtn").addEventListener("click", openOwnerSetupModal);
  document.getElementById("closeSetupModalBtn").addEventListener("click", () => closeModal("ownerSetupModal"));
  document.getElementById("cancelSetupModalBtn").addEventListener("click", () => closeModal("ownerSetupModal"));
  document.getElementById("ownerSetupModal").addEventListener("click", (e) => {
    if (e.target.id === "ownerSetupModal") closeModal("ownerSetupModal");
  });
  document.getElementById("ownerSetupForm").addEventListener("submit", handleOwnerSetupSubmit);

  // Escape key se open modals close karein
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal("helpModal");
      closeModal("ownerSetupModal");
    }
  });
}

initPortal();
