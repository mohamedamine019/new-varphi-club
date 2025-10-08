// Admin Dashboard JavaScript

// Login functionality
const loginForm = document.getElementById("loginForm")
const loginScreen = document.getElementById("loginScreen")
const adminDashboard = document.getElementById("adminDashboard")

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault()
    const username = document.getElementById("username").value
    const password = document.getElementById("password").value

    // Mock authentication
    if (username === "admin" && password === "admin123") {
      sessionStorage.setItem("isLoggedIn", "true")
      loginScreen.style.display = "none"
      adminDashboard.style.display = "flex"
      initDashboard()
    } else {
      alert("Incorrect username or password")
    }
  })
}

// Check if already logged in
if (sessionStorage.getItem("isLoggedIn") === "true") {
  loginScreen.style.display = "none"
  adminDashboard.style.display = "flex"
  initDashboard()
}

function logout() {
  sessionStorage.removeItem("isLoggedIn")
  location.reload()
}

// Sidebar navigation
const navItems = document.querySelectorAll(".nav-item")
const viewContents = document.querySelectorAll(".view-content")
const pageHeading = document.getElementById("pageHeading")

navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault()
    const view = item.getAttribute("data-view")
    showView(view)
  })
})

function showView(viewName) {
  // Update active nav item
  navItems.forEach((item) => {
    if (item.getAttribute("data-view") === viewName) {
      item.classList.add("active")
    } else {
      item.classList.remove("active")
    }
  })

  // Update active view
  viewContents.forEach((view) => {
    if (view.id === `${viewName}View`) {
      view.classList.add("active")
    } else {
      view.classList.remove("active")
    }
  })

  // Update page heading
  const headings = {
    dashboard: "Dashboard",
    members: "Member Management",
    events: "Event Management",
    chat: "Chat",
  }
  pageHeading.textContent = headings[viewName] || "Admin Panel"
}

// Mobile sidebar toggle
const mobileSidebarToggle = document.getElementById("mobileSidebarToggle")
const adminSidebar = document.getElementById("adminSidebar")

if (mobileSidebarToggle) {
  mobileSidebarToggle.addEventListener("click", () => {
    adminSidebar.classList.toggle("active")
  })
}

// Theme toggle
const themeToggle = document.getElementById("themeToggle")
const body = document.body

if (themeToggle) {
  const currentTheme = localStorage.getItem("theme") || "dark"
  if (currentTheme === "light") {
    body.classList.remove("dark-mode")
  }

  themeToggle.addEventListener("click", () => {
    body.classList.toggle("dark-mode")
    const theme = body.classList.contains("dark-mode") ? "dark" : "light"
    localStorage.setItem("theme", theme)
  })
}

// Initialize Dashboard
function initDashboard() {
  populateApplicationsTable()
  populateUpcomingEvents()
  populateMembersGrid()
  populateEventsList()
  populateChatList()
  populateChatMessages()
}

// Mock data
const mockApplications = [
  { id: 1, name: "Ahmed Mohamed", email: "ahmed@uni.edu", year: "Sophomore", date: "2025-03-10" },
  { id: 2, name: "Fatima Ali", email: "fatima@uni.edu", year: "Freshman", date: "2025-03-09" },
  { id: 3, name: "Mohamed Hassan", email: "mohamed@uni.edu", year: "Master's 1", date: "2025-03-08" },
  { id: 4, name: "Sara Ahmed", email: "sara@uni.edu", year: "Junior", date: "2025-03-07" },
]

const mockEvents = [
  { id: 1, title: "Calculus Workshop", date: "2025-03-15", time: "2:00 PM", location: "Hall A" },
  { id: 2, title: "Math Competition", date: "2025-03-22", time: "10:00 AM", location: "Main Auditorium" },
  { id: 3, title: "Topology Lecture", date: "2025-04-05", time: "3:00 PM", location: "Hall B" },
]

const mockMembers = [
  { id: 1, name: "Ahmed Mohamed", email: "ahmed@uni.edu.dz", role: "Admin" },
  { id: 2, name: "Fatima Ali", email: "fatima@uni.edu.dz", role: "Member" },
  { id: 3, name: "Mohamed Hassan", email: "mohamed@uni.edu.dz", role: "Member" },
  { id: 4, name: "Sara Ahmed", email: "sara@uni.edu.dz", role: "Member" },
  { id: 5, name: "Ali Hussein", email: "ali@uni.edu.dz", role: "Member" },
  { id: 6, name: "Nour Din", email: "nour@uni.edu.dz", role: "Member" },
]

const mockChats = [
  { id: 1, name: "General Group", lastMessage: "Hello everyone", time: "10:30 AM", unread: 3, active: true },
  { id: 2, name: "Ahmed Mohamed", lastMessage: "Thanks for the help", time: "9:15 AM", unread: 0, active: false },
  { id: 3, name: "Fatima Ali", lastMessage: "When is the next meeting?", time: "Yesterday", unread: 1, active: false },
]

const mockMessages = [
  { id: 1, sender: "Ahmed Mohamed", text: "Hello everyone in the group", time: "10:00 AM", own: false },
  { id: 2, sender: "You", text: "Welcome", time: "10:05 AM", own: true },
  { id: 3, sender: "Fatima Ali", text: "When is the next event?", time: "10:10 AM", own: false },
  { id: 4, sender: "You", text: "The next event is on March 15", time: "10:15 AM", own: true },
]

// Populate functions
function populateApplicationsTable() {
  const tbody = document.getElementById("applicationsTable")
  if (!tbody) return

  tbody.innerHTML = mockApplications
    .map(
      (app) => `
        <tr>
            <td>${app.name}</td>
            <td>${app.email}</td>
            <td>${app.year}</td>
            <td>${app.date}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-button approve" onclick="approveApplication(${app.id})">Approve</button>
                    <button class="action-button reject" onclick="rejectApplication(${app.id})">Reject</button>
                </div>
            </td>
        </tr>
    `,
    )
    .join("")
}

function populateUpcomingEvents() {
  const container = document.getElementById("upcomingEvents")
  if (!container) return

  container.innerHTML = mockEvents
    .map(
      (event) => `
        <div class="event-item">
            <div class="event-item-title">${event.title}</div>
            <div class="event-item-meta">
                <span>📅 ${event.date}</span>
                <span>🕐 ${event.time}</span>
                <span>📍 ${event.location}</span>
            </div>
        </div>
    `,
    )
    .join("")
}

function populateMembersGrid() {
  const grid = document.getElementById("membersGrid")
  if (!grid) return

  grid.innerHTML = mockMembers
    .map(
      (member) => `
        <div class="member-card">
            <div class="member-card-avatar">${member.name.charAt(0)}</div>
            <div class="member-card-name">${member.name}</div>
            <div class="member-card-email">${member.email}</div>
            <span class="member-card-role">${member.role}</span>
        </div>
    `,
    )
    .join("")
}

function populateEventsList() {
  const list = document.getElementById("eventsList")
  if (!list) return

  list.innerHTML = mockEvents
    .map(
      (event) => `
        <div class="event-list-item">
            <div class="event-list-info">
                <h3>${event.title}</h3>
                <div class="event-list-meta">
                    <span>📅 ${event.date}</span>
                    <span>🕐 ${event.time}</span>
                    <span>📍 ${event.location}</span>
                </div>
            </div>
            <div class="event-list-actions">
                <button class="icon-button" title="Edit">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
                    </svg>
                </button>
                <button class="icon-button" title="Delete">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"/>
                    </svg>
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

function populateChatList() {
  const list = document.getElementById("chatList")
  if (!list) return

  list.innerHTML = mockChats
    .map(
      (chat) => `
        <div class="chat-list-item ${chat.active ? "active" : ""}">
            <div class="chat-avatar">${chat.name.charAt(0)}</div>
            <div class="chat-list-info">
                <div class="chat-list-name">
                    <span>${chat.name}</span>
                    <span class="chat-list-time">${chat.time}</span>
                </div>
                <div class="chat-list-message">${chat.lastMessage}</div>
            </div>
            ${chat.unread > 0 ? `<div class="chat-list-unread">${chat.unread}</div>` : ""}
        </div>
    `,
    )
    .join("")
}

function populateChatMessages() {
  const container = document.getElementById("chatMessages")
  if (!container) return

  container.innerHTML = mockMessages
    .map(
      (msg) => `
        <div class="message ${msg.own ? "own" : "other"}">
            <div class="message-avatar">${msg.sender.charAt(0)}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">${msg.sender}</span>
                    <span class="message-time">${msg.time}</span>
                </div>
                <div class="message-text">${msg.text}</div>
            </div>
        </div>
    `,
    )
    .join("")

  // Scroll to bottom
  container.scrollTop = container.scrollHeight
}

// Chat input
const chatInput = document.getElementById("chatInput")
const sendButton = document.getElementById("sendButton")

if (chatInput && sendButton) {
  sendButton.addEventListener("click", sendMessage)
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      sendMessage()
    }
  })
}

function sendMessage() {
  const text = chatInput.value.trim()
  if (!text) return

  const container = document.getElementById("chatMessages")
  const newMessage = document.createElement("div")
  newMessage.className = "message own"
  newMessage.innerHTML = `
        <div class="message-avatar">أ</div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-sender">أنت</span>
                <span class="message-time">الآن</span>
            </div>
            <div class="message-text">${text}</div>
        </div>
    `
  container.appendChild(newMessage)
  container.scrollTop = container.scrollHeight

  chatInput.value = ""
  console.log("[v0] Message sent:", text)
}

// Action functions
function approveApplication(id) {
  console.log("[v0] Approved application:", id)
  alert(`Application #${id} has been approved`)
  // In real app, would make API call
}

function rejectApplication(id) {
  console.log("[v0] Rejected application:", id)
  alert(`Application #${id} has been rejected`)
  // In real app, would make API call
}

// Event Modal
function openEventModal() {
  document.getElementById("eventModal").classList.add("active")
  document.body.style.overflow = "hidden"
}

function closeEventModal() {
  document.getElementById("eventModal").classList.remove("active")
  document.body.style.overflow = ""
}

const eventForm = document.getElementById("eventForm")
if (eventForm) {
  eventForm.addEventListener("submit", (e) => {
    e.preventDefault()
    console.log("[v0] Event form submitted")
    alert("Event added successfully!")
    closeEventModal()
    eventForm.reset()
  })
}

// Member search
const memberSearch = document.getElementById("memberSearch")
if (memberSearch) {
  memberSearch.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase()
    const memberCards = document.querySelectorAll(".member-card")

    memberCards.forEach((card) => {
      const name = card.querySelector(".member-card-name").textContent.toLowerCase()
      const email = card.querySelector(".member-card-email").textContent.toLowerCase()

      if (name.includes(searchTerm) || email.includes(searchTerm)) {
        card.style.display = "block"
      } else {
        card.style.display = "none"
      }
    })
  })
}
