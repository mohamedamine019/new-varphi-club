/*  Real-time Chat System  */
import { db, auth } from "./firebase-config.js";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";   // ← removed space

const messagesContainer = document.getElementById("messagesContainer");
const chatForm          = document.getElementById("chatForm");
const messageInput      = document.getElementById("messageInput");

let unsubscribe;                       // ← so we can detach the listener on sign-out

/* ----------  helper ---------- */
function escapeHtml(text = "") {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ----------  display a single message ---------- */
function displayMessage(msg) {
  const currentUser = auth.currentUser;
  const isOwn       = currentUser && msg.userId === currentUser.uid;

  const ts   = msg.timestamp?.toDate ? msg.timestamp.toDate() : new Date();
  const time = ts.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const div = document.createElement("div");
  div.className = "message" + (isOwn ? " own" : "");

  div.innerHTML = `
    <div class="message-header"><strong>${escapeHtml(msg.senderName)}</strong></div>
    <div class="message-bubble">${escapeHtml(msg.text)}</div>
    <div class="message-time">${time}</div>
  `;
  messagesContainer.appendChild(div);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/* ----------  start listening ---------- */
function initializeChat() {
  if (unsubscribe) unsubscribe();      // detach old listener (after sign-out for example)

  const q = query(collection(db, "messages"), orderBy("timestamp", "asc"));
  unsubscribe = onSnapshot(q, snap => {
    messagesContainer.innerHTML = "";
    snap.forEach(doc => displayMessage(doc.data()));
  }, err => {
    console.error("Chat snapshot error:", err);
  });
}

/* ----------  send message ---------- */
if (chatForm) {
  chatForm.addEventListener("submit", async e => {
    e.preventDefault();

    const user = auth.currentUser;
    if (!user) return alert("You must be logged in to send messages.");

    const text = messageInput.value.trim();
    if (!text) return;

    try {
      await addDoc(collection(db, "messages"), {
        text: text,
        senderName: user.email.split("@")[0],
        userId: user.uid,
        timestamp: serverTimestamp()
      });
      messageInput.value = "";
    } catch (e) {
      console.error(e);
      alert("Failed to send message. Please try again.");
    }
  });
}

/* ----------  auth state ---------- */
auth.onAuthStateChanged(user => {
  if (user) {
    initializeChat();
  } else {
    if (unsubscribe) unsubscribe();
    messagesContainer.innerHTML = "";
  }
});

export { initializeChat };