/********************************************************************
 * 1.  Firebase + Cloudinary
 *******************************************************************/
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBaXGpuWNMljzpWTLGvpd1WleKge2IBcX8",
  authDomain: "varphi-club-app.firebaseapp.com",
  projectId: "varphi-club-app",
  storageBucket: "varphi-club-app.firebasestorage.app",
  messagingSenderId: "801280688843",
  appId: "1:801280688843:web:f305ca1178a20400c9114e"
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

/* ---------- Cloudinary ---------- */
const CLOUD_NAME    = "dh3bfg4tk";
const UPLOAD_PRESET = "varphi_docs";

async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`;
  const fd  = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", UPLOAD_PRESET);
  const res = await fetch(url, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Cloudinary upload failed");
  return await res.json();
}

/* ---------- Timeline ---------- */
let completedSteps = 0;
const totalSteps = 5;

window.completeStep = function (stepNumber) {
  const step = document.querySelector(`.timeline-step[data-step="${stepNumber}"]`);
  if (!step.classList.contains("completed")) {
    step.classList.add("completed");
    completedSteps++;
    updateProgress();
    if (stepNumber < 4) {
      const next = document.querySelector(`.timeline-step[data-step="${stepNumber + 1}"]`);
      next?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (stepNumber === 4) scrollToForm();
  }
};
window.scrollToForm = () =>
  document.getElementById("registrationForm").scrollIntoView({ behavior: "smooth", block: "start" });

function updateProgress() {
  const percent = Math.round((completedSteps / totalSteps) * 100);
  document.getElementById("progressBar").style.width = `${percent}%`;
  document.getElementById("progressText").textContent = `${percent}%`;
}

/* ---------- Form & Validation ---------- */
const form      = document.getElementById("joinForm");
const submitBtn = document.getElementById("submitButton");

const gmailRE = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

const validators = {
  fullName: v => v.trim().length < 3 ? "Name ≥ 3 chars" : "",
  email   : v => !gmailRE.test(v) ? "Must be a valid @gmail.com address" : "",
  phone   : v => v && !/^(\+1|1)?[0-9]{10}$/.test(v) ? "Invalid phone" : "",
  year    : v => !v ? "Select year" : "",
  major   : v => v.trim().length < 3 ? "Major ≥ 3 chars" : "",
  reason  : v => {
    const len = v.trim().length;
    return len < 50 ? "≥ 50 chars" : len > 500 ? "≤ 500 chars" : "";
  },
  terms: c => !c ? "Accept terms" : ""
};

function validateField(name, value) {
  const errEl  = document.getElementById(`${name}Error`);
  const input  = document.getElementById(name);
  const err    = validators[name]?.(value) ?? "";
  errEl.textContent = err;
  errEl.classList.toggle("show", !!err);
  input.classList.toggle("error", !!err);
  input.classList.toggle("valid", !err && (value || name === "terms"));
  return !err;
}

function checkFormValidity() {
  const data = Object.fromEntries(new FormData(form).entries());
  const ok   =
    validateField("fullName", data.fullName) &&
    validateField("email",    data.email)    &&
    validateField("phone",    data.phone || "") &&
    validateField("year",     data.year)     &&
    validateField("major",    data.major)    &&
    validateField("reason",   data.reason)   &&
    validateField("terms",    data.terms === "on");
  submitBtn.disabled = !ok;
}

["fullName","email","phone","year","major","reason","terms"].forEach(id =>
  document.getElementById(id).addEventListener("input", checkFormValidity)
);

/* ---------- Character counter ---------- */
const reasonEl = document.getElementById("reason");
const counter  = document.getElementById("charCount");
reasonEl.addEventListener("input", e => counter.textContent = e.target.value.length);

/* ---------- File upload preview ---------- */
const fileInput   = document.getElementById("cv");
const fileNameSpan= document.getElementById("fileName");
fileInput.addEventListener("change", e =>
  fileNameSpan.textContent = e.target.files[0]?.name || "Choose file (PDF, DOC, DOCX)")
;

/* ---------- Submit (with user creation + role) ---------- */
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (submitBtn.disabled) return;

  submitBtn.disabled = true;
  submitBtn.querySelector(".button-text").textContent = "Uploading…";

  try {
    // 1. Ensure we are signed in (anonymous is enough)
    if (!auth.currentUser) await signInAnonymously(auth);
    const uid = auth.currentUser.uid;

    // 2. Upload file if any
    let fileUrl = null;
    if (fileInput.files[0]) {
      const { secure_url } = await uploadToCloudinary(fileInput.files[0]);
      fileUrl = secure_url;
    }

    // 3. Form data
    const data = Object.fromEntries(new FormData(form).entries());
    const ref  = "MC" + Date.now().toString().slice(-8);

    // 4. Create user doc (first time only) with default role
    // 4. Create user doc (first time only) with role = guest
const userRef = doc(db, "users", uid);
const userSnap = await getDoc(userRef);
if (!userSnap.exists()) {
  await setDoc(userRef, {
    email: data.email.trim(),
    fullName: data.fullName.trim(),
    role: {
      rank: "guest",
      label: "Guest"
    },
    createdAt: serverTimestamp()
  });
}

    // 5. Save application
    await addDoc(collection(db, "applications"), {
      reference: ref,
      fullName : data.fullName.trim(),
      email    : data.email.trim(),
      phone    : data.phone?.trim() || null,
      year     : data.year,
      major    : data.major.trim(),
      reason   : data.reason.trim(),
      cvUrl    : fileUrl,
      userId   : uid,
      createdAt: serverTimestamp()
    });

    // 6. Success UI
    document.getElementById("referenceNumber").textContent = ref;
    document.getElementById("successModal").classList.add("active");
    document.body.style.overflow = "hidden";

    completedSteps = 5;
    updateProgress();
    document.querySelector('.timeline-step[data-step="5"]').classList.add("completed");

    form.reset();
    counter.textContent = "0";
    fileNameSpan.textContent = "Choose file (PDF, DOC, DOCX)";
  } catch (err) {
    console.error(err);
    alert("Error submitting application. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector(".button-text").textContent = "Submit Application";
  }
});

/* ---------- Modal ---------- */
window.closeSuccessModal = () => {
  document.getElementById("successModal").classList.remove("active");
  document.body.style.overflow = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
};

document.addEventListener("DOMContentLoaded", updateProgress);