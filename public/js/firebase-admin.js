/*  ==========================================
    ADMIN DASHBOARD  –  real-time everything
    ========================================== */
import { db, auth } from "./firebase-config.js";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* ----------------------------------------------------------
   1.  Navigation
---------------------------------------------------------- */
const menuItems = document.querySelectorAll(".menu-item");
const sections = document.querySelectorAll(".content-section");

menuItems.forEach(item =>
  item.addEventListener("click", () => {
    menuItems.forEach(i => i.classList.remove("active"));
    item.classList.add("active");
    sections.forEach(s => s.classList.remove("active"));
    document.getElementById(`${item.dataset.section}Section`).classList.add("active");
  })
);

/* ----------------------------------------------------------
   2.  Real-time counters
---------------------------------------------------------- */
let statsUnsub, regUnsub, msgUnsub, evtUnsub, salariesUnsub;

function listenStats() {
  const regRef = collection(db, "applications");
  statsUnsub = onSnapshot(regRef, snap => {
    const total = snap.size;
    const approved = snap.docs.filter(d => d.data().status === "approved").length;
    document.getElementById("totalRegistrations").textContent = total;
    document.getElementById("totalMembers").textContent = approved;
  });

  const evtRef = collection(db, "events");
  evtUnsub = onSnapshot(evtRef, snap =>
    document.getElementById("totalEvents").textContent = snap.size
  );
}

/* ----------------------------------------------------------
   3.  Recent registrations (5 only) + full table
---------------------------------------------------------- */
const recentBody = document.getElementById("recentRegistrationsBody");
const fullBody   = document.getElementById("registrationsBody");

function listenRegistrations() {
  const q = query(collection(db, "applications"), orderBy("createdAt", "desc"));
  regUnsub = onSnapshot(q, snap => {
    recentBody.innerHTML = "";
    snap.docs.slice(0, 5).forEach(d => recentBody.appendChild(createRow(d.data(), true, d.id)));
    if (snap.empty) recentBody.innerHTML = '<tr><td colspan="5" class="loading">No registrations yet</td></tr>';

    fullBody.innerHTML = "";
    snap.forEach(d => fullBody.appendChild(createRow(d.data(), false, d.id)));
    if (snap.empty) fullBody.innerHTML = '<tr><td colspan="7" class="loading">No registrations yet</td></tr>';
  });
}

/* ----------------------------------------------------------
   4.  Chat messages (admin can see everything)
---------------------------------------------------------- */
function listenChat() {
  const q = query(collection(db, "messages"), orderBy("timestamp", "asc"));
  msgUnsub = onSnapshot(q, snap => {
    const box = document.getElementById("messagesContainer");
    box.innerHTML = "";
    snap.forEach(d => displayChatMessage(d.data()));
    box.scrollTop = box.scrollHeight;
  });
}

function displayChatMessage(msg) {
  const user = auth.currentUser;
  const isOwn = user && msg.userId === user.uid;
  const time = (msg.timestamp?.toDate?.() || new Date()).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const div = document.createElement("div");
  div.className = "message" + (isOwn ? " own" : "");
  div.innerHTML = `
    <div class="message-header"><strong>${escapeHtml(msg.senderName)}</strong></div>
    <div class="message-bubble">${escapeHtml(msg.text)}</div>
    <div class="message-time">${time}</div>
  `;
  document.getElementById("messagesContainer").appendChild(div);
}

/* ----------------------------------------------------------
   5.  Events (public approved only)
---------------------------------------------------------- */
function listenEvents() {
  const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
  evtUnsub = onSnapshot(q, snap => {
    const grid = document.getElementById("eventsGrid");
    grid.innerHTML = "";
    snap.forEach(d => grid.appendChild(createEventCard(d.data())));
    if (snap.empty) grid.innerHTML = '<div class="loading">No events yet</div>';
  });
}

function createEventCard(data) {
  const div = document.createElement("div");
  div.className = "event-card";
  const date = data.date ? new Date(data.date).toLocaleDateString() : "TBA";
  div.innerHTML = `
    <img src="${data.imageUrl || '/placeholder.svg?height=150&width=250'}" alt="${data.title}" class="event-image">
    <div class="event-info">
      <div class="event-title">${data.title || "Untitled Event"}</div>
      <div class="event-date">${date}</div>
    </div>
  `;
  return div;
}

/* ----------------------------------------------------------
   6.  Approve / Reject registrations
---------------------------------------------------------- */
window.updateStatus = async (docId, newStatus) => {
  try {
    await updateDoc(doc(db, "applications", docId), { status: newStatus });
  } catch (e) {
    console.error(e);
    alert("Failed to update status");
  }
};

/* ----------------------------------------------------------
   7.  Search / filter
---------------------------------------------------------- */
const searchInput = document.getElementById("searchRegistrations");
const statusSel   = document.getElementById("statusFilter");

function filterTable() {
  const term   = searchInput.value.toLowerCase();
  const status = statusSel.value;
  document.querySelectorAll("#registrationsBody tr").forEach(row => {
    const name  = row.cells[0]?.textContent.toLowerCase() || "";
    const email = row.cells[1]?.textContent.toLowerCase() || "";
    const st    = row.cells[5]?.textContent.toLowerCase() || "";
    const match = (name.includes(term) || email.includes(term)) &&
                  (status === "all" || st.includes(status));
    row.style.display = match ? "" : "none";
  });
}
if (searchInput) searchInput.addEventListener("input", filterTable);
if (statusSel)   statusSel.addEventListener("change", filterTable);

/* ----------------------------------------------------------
   8.  Member Submit Event (member+ only)
---------------------------------------------------------- */
const memberForm = document.getElementById("memberEventForm");
const memberMsg  = document.getElementById("memberMsg");

if (memberForm) {
  memberForm.addEventListener("submit", async e => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    const file = document.getElementById("eventImage").files[0];
    if (!file) return;

    try {
      memberMsg.textContent = "Uploading…";
      const { secure_url } = await uploadToCloudinary(file);
      await addDoc(collection(db, "events"), {
        title      : document.getElementById("eventTitle").value.trim(),
        description: document.getElementById("eventDesc").value.trim(),
        date       : new Date(document.getElementById("eventDate").value),
        imageUrl   : secure_url,
        createdBy  : user.uid,
        createdAt  : serverTimestamp(),
        status     : "pending"
      });
      memberMsg.innerHTML = '<span style="color:#10b981;">Sent for approval ✓</span>';
      memberForm.reset();
    } catch (err) {
      console.error(err);
      memberMsg.innerHTML = '<span style="color:#ef4444;">Failed to send</span>';
    }
  });
}

/* ----------------------------------------------------------
   9.  Admin Approval Panel (admin+ only)
---------------------------------------------------------- */
function listenPendingEvents() {
  const q = query(collection(db, "events"), where("status", "==", "pending"));
  onSnapshot(q, snap => {
    const tbody = document.getElementById("pendingEventsBody");
    tbody.innerHTML = "";
    if (snap.empty) { tbody.innerHTML = '<tr><td colspan="4">No pending events</td></tr>'; return; }
    snap.forEach(doc => {
      const d = doc.data();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${d.title}</td>
        <td>${new Date(d.date).toLocaleDateString()}</td>
        <td>${d.createdBy}</td>
        <td>
          <button class="btn-approve" onclick="approveEvent('${doc.id}')">Approve</button>
          <button class="btn-reject"  onclick="rejectEvent('${doc.id}')">Reject</button>
        </td>`;
      tbody.appendChild(tr);
    });
  });
}

window.approveEvent = async id => {
  await updateDoc(doc(db, "events", id), { status: "approved" });
};
window.rejectEvent  = async id => {
  await updateDoc(doc(db, "events", id), { status: "rejected" });
};

/* ----------------------------------------------------------
   10.  Row builder helper
---------------------------------------------------------- */
function createRow(data, isRecent, docId) {
  const tr   = document.createElement("tr");
  const date = data.createdAt?.toDate?.()
    ? data.createdAt.toDate().toLocaleDateString()
    : "N/A";
  const status = data.status || "pending";

  tr.innerHTML = `
    <td>${data.fullName || "N/A"}</td>
    <td>${data.email || "N/A"}</td>
    <td>${data.major || "N/A"}</td>
    ${!isRecent ? `<td>${data.year || "N/A"}</td>` : ""}
    <td>${date}</td>
    <td><span class="status-badge status-${status}">${status}</span></td>
    ${!isRecent && currentPermissions.canApproveRegistrations ? `
    <td>
      <div class="action-buttons">
        <button class="btn-action btn-approve" onclick="updateStatus('${docId}', 'approved')">Approve</button>
        <button class="btn-action btn-reject"  onclick="updateStatus('${docId}', 'rejected')">Reject</button>
      </div>
    </td>` : ""}
  `;
  return tr;
}

/* ----------------------------------------------------------
   11.  Tiny helper
---------------------------------------------------------- */
function escapeHtml(str = "") {
  return str.replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[m]));
}

/* ----------------------------------------------------------
   12.  Role-based permissions
---------------------------------------------------------- */
let currentRole = null;
let currentPermissions = {};

function getRolePermissions(rank) {
  const permissions = {
    guest: {
      canViewRegistrations: false,
      canApproveRegistrations: false,
      canViewEvents: false,
      canApproveEvents: false,
      canChat: false,
      canViewSalaries: false
    },
    hr: {
      canViewRegistrations: true,
      canApproveRegistrations: true,
      canViewEvents: true,
      canApproveEvents: false,
      canChat: true,
      canViewSalaries: false
    },
    event: {
      canViewRegistrations: false,
      canApproveRegistrations: false,
      canViewEvents: true,
      canApproveEvents: false,
      canChat: true,
      canViewSalaries: false
    },
    ri: {
      canViewRegistrations: true,
      canApproveRegistrations: false,
      canViewEvents: true,
      canApproveEvents: false,
      canChat: true,
      canViewSalaries: false
    },
    re: {
      canViewRegistrations: true,
      canApproveRegistrations: false,
      canViewEvents: true,
      canApproveEvents: false,
      canChat: true,
      canViewSalaries: false
    },
    membre: {
      canViewRegistrations: true,
      canApproveRegistrations: false,
      canViewEvents: true,
      canApproveEvents: false,
      canChat: true,
      canViewSalaries: false
    },
    admin: {
      canViewRegistrations: true,
      canApproveRegistrations: true,
      canViewEvents: true,
      canApproveEvents: true,
      canChat: true,
      canViewSalaries: false
    },
    owner: {
      canViewRegistrations: true,
      canApproveRegistrations: true,
      canViewEvents: true,
      canApproveEvents: true,
      canChat: true,
      canViewSalaries: true
    }
  };
  return permissions[rank] || permissions.guest;
}

/* ----------------------------------------------------------
   13.  Salaries (Owner Only)
---------------------------------------------------------- */
const salaryForm   = document.getElementById('salaryForm');
const salaryBody     = document.getElementById('salariesBody');
const salaryUserSel  = document.getElementById('salaryUserSelect');

function listenSalaries() {
  const q = query(collection(db, "salaries"), orderBy("updatedAt", "desc"));
  salariesUnsub = onSnapshot(q, snap => {
    salaryBody.innerHTML = "";
    snap.forEach(docSnap => {
      const d = docSnap.data();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${d.fullName || '—'}</td>
        <td>${d.email}</td>
        <td>${d.month}</td>
        <td>${d.amount} دج</td>
        <td>${d.updatedAt?.toDate?.().toLocaleString('ar-DZ') || '—'}</td>
        <td>
          <button class="btn-action btn-reject" onclick="deleteSalary('${docSnap.id}')">حذف</button>
        </td>`;
      salaryBody.appendChild(tr);
    });
    if (snap.empty) salaryBody.innerHTML = '<tr><td colspan="6">لا توجد رواتب محفوظة</td></tr>';
  });
}

async function loadUsersForSalary() {
  const snap = await getDocs(collection(db, "users"));
  salaryUserSel.innerHTML = '<option value="">اختر عضوًا</option>';
  snap.forEach(docSnap => {
    const u = docSnap.data();
    if (u.role?.rank === 'guest') return;
    const opt = document.createElement("option");
    opt.value = docSnap.id;
    opt.textContent = `${u.fullName} (${u.email})`;
    salaryUserSel.appendChild(opt);
  });
}

if (salaryForm) {
  salaryForm.addEventListener("submit", async e => {
    e.preventDefault();
    const userId = salaryUserSel.value;
    const amount = Number(document.getElementById("salaryAmount").value);
    const month  = document.getElementById("salaryMonth").value;
    if (!userId || !amount || !month) return;

    const userSnap = await getDoc(doc(db, "users", userId));
    if (!userSnap.exists()) return;
    const userData = userSnap.data();

    await setDoc(doc(db, "salaries", `${userId}_${month}`), {
      userId,
      fullName: userData.fullName,
      email   : userData.email,
      amount,
      month,
      updatedAt: serverTimestamp()
    });

    salaryForm.reset();
    alert("✅ تم حفظ الراتب!");
  });
}

window.deleteSalary = async id => {
  if (!confirm("تأكيد الحذف؟")) return;
  await deleteDoc(doc(db, "salaries", id));
};

/* ----------------------------------------------------------
   14.  Auth Gate + Dashboard Init
---------------------------------------------------------- */

auth.onAuthStateChanged(async user => {
  if (!user) {
    window.location.href = "join.html";
    return;
  }

  const userSnap = await getDoc(doc(db, "users", user.uid));
  currentRole = userSnap.exists() ? userSnap.data().role?.rank || "guest" : "guest";
  currentPermissions = getRolePermissions(currentRole);

  if (currentRole === "guest") {
    alert("Access denied. You must be approved to access the admin dashboard.");
    window.location.href = "join.html";
    return;
  }

  // Show sections
  if (currentPermissions.canViewRegistrations) {
    document.getElementById('registrationsSection').style.display = 'block';
    document.getElementById('recentRegistrationsSection').style.display = 'block';
    listenRegistrations();
    listenStats();
  }
  if (currentPermissions.canViewEvents) {
    document.getElementById('eventsSection').style.display = 'block';
    listenEvents();
  }
  if (currentPermissions.canApproveEvents) {
    document.getElementById('adminApprovalSection').style.display = 'block';
    listenPendingEvents();
  }
  if (currentPermissions.canChat) {
    document.getElementById('chatSection').style.display = 'block';
    listenChat();
  }
  if (currentPermissions.canViewSalaries) {
    document.getElementById('salariesSection').style.display = 'block';
    loadUsersForSalary();
    listenSalaries();
  }

  // Hide login screen
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminDashboard').style.display = 'block';
});