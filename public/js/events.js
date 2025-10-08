// Events Page JavaScript
import { collection, query, where, onSnapshot, orderBy } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase-config.js";

const q = query(
  collection(db, "events"),
  where("status", "==", "approved"),
  orderBy("date", "asc")
);

onSnapshot(q, snap => {
  const grid = document.getElementById("eventsGrid");
  grid.innerHTML = "";
  snap.forEach(doc => {
    const ev = doc.data();
    const card = document.createElement("div");
    card.className = "event-card";
    card.innerHTML = `
      <img src="${ev.imageUrl}" alt="${ev.title}" loading="lazy">
      <div class="event-content">
        <h3>${ev.title}</h3>
        <p>${ev.description}</p>
        <span>${new Date(ev.date).toLocaleDateString()}</span>
      </div>`;
    grid.appendChild(card);
  });
  if (snap.empty) grid.innerHTML = '<p>No approved events yet.</p>';
});
// Countdown Timer
function initCountdown() {
  const countdownDate = new Date("April 25, 2025 09:00:00").getTime()

  const updateCountdown = () => {
    const now = new Date().getTime()
    const distance = countdownDate - now

    if (distance < 0) {
      document.getElementById("countdown").innerHTML = '<p class="countdown-ended">Registration Ended</p>'
      return
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24))
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((distance % (1000 * 60)) / 1000)

    document.getElementById("days").textContent = String(days).padStart(2, "0")
    document.getElementById("hours").textContent = String(hours).padStart(2, "0")
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0")
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0")
  }

  updateCountdown()
  setInterval(updateCountdown, 1000)
}

// Event Filtering
function initFilters() {
  const typeFilter = document.getElementById("typeFilter")
  const levelFilter = document.getElementById("levelFilter")
  const searchInput = document.getElementById("searchInput")
  const eventsGrid = document.getElementById("eventsGrid")
  const eventCards = eventsGrid.querySelectorAll(".event-card")

  function filterEvents() {
    const typeValue = typeFilter.value
    const levelValue = levelFilter.value
    const searchValue = searchInput.value.toLowerCase()

    eventCards.forEach((card) => {
      const cardType = card.getAttribute("data-type")
      const cardLevel = card.getAttribute("data-level")
      const cardTitle = card.querySelector(".event-card-title").textContent.toLowerCase()
      const cardDescription = card.querySelector(".event-card-description").textContent.toLowerCase()

      const typeMatch = typeValue === "all" || cardType === typeValue
      const levelMatch = levelValue === "all" || cardLevel === levelValue
      const searchMatch = searchValue === "" || cardTitle.includes(searchValue) || cardDescription.includes(searchValue)

      if (typeMatch && levelMatch && searchMatch) {
        card.style.display = "block"
      } else {
        card.style.display = "none"
      }
    })
  }

  typeFilter.addEventListener("change", filterEvents)
  levelFilter.addEventListener("change", filterEvents)
  searchInput.addEventListener("input", filterEvents)
}

// Event Modal
const eventData = {
  1: {
    title: "Calculus Workshop",
    date: "March 15, 2025",
    time: "2:00 PM - 4:00 PM",
    location: "Hall A",
    level: "Beginner",
    seats: 25,
    description:
      "Comprehensive workshop covering the fundamentals of calculus with practical applications in physics and engineering. We'll cover basic concepts, rules, and various techniques for solving problems.",
    speakers: ["Dr. Mohamed Amin", "Dr. Fatima Zahra"],
    agenda: [
      "Introduction to Differentiation (30 minutes)",
      "Applications of Differentiation (30 minutes)",
      "Break (15 minutes)",
      "Introduction to Integration (30 minutes)",
      "Practical Examples and Exercises (15 minutes)",
    ],
  },
  2: {
    title: "University Math Olympiad",
    date: "March 22, 2025",
    time: "10:00 AM - 1:00 PM",
    location: "Main Auditorium",
    level: "Intermediate",
    seats: 50,
    description:
      "Comprehensive competition testing your skills in various branches of mathematics. Valuable prizes for the top three winners and participation certificates for all contestants.",
    speakers: ["Judging Committee"],
    agenda: [
      "Registration and Welcome (30 minutes)",
      "Round 1: Algebra and Geometry (60 minutes)",
      "Break (15 minutes)",
      "Round 2: Analysis and Probability (60 minutes)",
      "Results Announcement and Prize Distribution (15 minutes)",
    ],
  },
  3: {
    title: "Introduction to Topology",
    date: "April 5, 2025",
    time: "3:00 PM - 5:00 PM",
    location: "Lecture Hall B",
    level: "Advanced",
    seats: 15,
    description:
      "Advanced lecture introducing fundamental concepts in topology with Professor Ahmed Ben Ali, Mathematics Professor at Sorbonne University.",
    speakers: ["Professor Ahmed Ben Ali"],
    agenda: [
      "Introduction to Topological Spaces (40 minutes)",
      "Continuity and Compactness (40 minutes)",
      "Break (10 minutes)",
      "Examples and Applications (20 minutes)",
      "Discussion and Q&A (10 minutes)",
    ],
  },
  4: {
    title: "Mathematics and Cryptography",
    date: "April 12, 2025",
    time: "2:00 PM - 4:00 PM",
    location: "Computer Lab",
    level: "Intermediate",
    seats: 30,
    description:
      "Interactive seminar on the role of mathematics in information security and modern cryptography, with practical applications on encryption algorithms.",
    speakers: ["Dr. Yassin Boualem", "Eng. Sara Hamdi"],
    agenda: [
      "Cryptography Basics (30 minutes)",
      "Number Theory and Cryptography (30 minutes)",
      "Break (15 minutes)",
      "Practical Applications (30 minutes)",
      "Open Discussion (15 minutes)",
    ],
  },
  5: {
    title: "Python Programming for Mathematics",
    date: "April 18, 2025",
    time: "10:00 AM - 1:00 PM",
    location: "Computer Lab",
    level: "Beginner",
    seats: 20,
    description:
      "Practical workshop to learn how to use Python in solving mathematical problems, focusing on NumPy and Matplotlib libraries.",
    speakers: ["Eng. Karim Ben Saleh"],
    agenda: [
      "Introduction to Python (45 minutes)",
      "NumPy Library for Calculations (45 minutes)",
      "Break (15 minutes)",
      "Plotting with Matplotlib (45 minutes)",
      "Practical Project (30 minutes)",
    ],
  },
  6: {
    title: "International Math Challenge",
    date: "April 28, 2025",
    time: "9:00 AM - 12:00 PM",
    location: "Online",
    level: "Advanced",
    seats: 10,
    description:
      "International online competition in collaboration with universities from Europe and Asia. Opportunity to compete with the best students globally.",
    speakers: ["International Committee"],
    agenda: [
      "Registration and Technical Setup (30 minutes)",
      "Round 1 (60 minutes)",
      "Break (15 minutes)",
      "Round 2 (60 minutes)",
      "Results Announcement (15 minutes)",
    ],
  },
}

function openEventModal(eventId) {
  const modal = document.getElementById("eventModal")
  const modalBody = document.getElementById("modalBody")
  const event = eventData[eventId]

  if (!event) return

  const modalContent = `
        <h2 class="modal-title">${event.title}</h2>
        <div class="modal-meta">
            <div class="modal-meta-item">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/>
                </svg>
                <span>${event.date}</span>
            </div>
            <div class="modal-meta-item">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/>
                </svg>
                <span>${event.time}</span>
            </div>
            <div class="modal-meta-item">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a6 6 0 00-6 6c0 4.314 6 10 6 10s6-5.686 6-10a6 6 0 00-6-6zm0 8a2 2 0 110-4 2 2 0 010 4z"/>
                </svg>
                <span>${event.location}</span>
            </div>
        </div>
        <div class="modal-info">
            <div class="modal-info-item">
                <strong>Level:</strong> ${event.level}
            </div>
            <div class="modal-info-item">
                <strong>Seats Remaining:</strong> ${event.seats}
            </div>
        </div>
        <div class="modal-section">
            <h3 class="modal-section-title">Description</h3>
            <p class="modal-description">${event.description}</p>
        </div>
        <div class="modal-section">
            <h3 class="modal-section-title">Speakers</h3>
            <ul class="modal-list">
                ${event.speakers.map((speaker) => `<li>${speaker}</li>`).join("")}
            </ul>
        </div>
        <div class="modal-section">
            <h3 class="modal-section-title">Agenda</h3>
            <ul class="modal-list">
                ${event.agenda.map((item) => `<li>${item}</li>`).join("")}
            </ul>
        </div>
        <div class="modal-actions">
            <button class="modal-register-btn" onclick="registerForEvent(${eventId})">Register Now</button>
            <button class="modal-calendar-btn" onclick="addToCalendar(${eventId})">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/>
                </svg>
                Add to Calendar
            </button>
        </div>
    `

  modalBody.innerHTML = modalContent
  modal.classList.add("active")
  document.body.style.overflow = "hidden"
}

function closeEventModal() {
  const modal = document.getElementById("eventModal")
  modal.classList.remove("active")
  document.body.style.overflow = ""
}

function registerForEvent(eventId) {
  alert(`You have successfully registered for the event! We'll send you confirmation via email.`)
  closeEventModal()
}

function addToCalendar(eventId) {
  const event = eventData[eventId]
  // In a real implementation, this would generate an .ics file
  alert(`Calendar file will be downloaded for "${event.title}"`)
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  initCountdown()
  initFilters()

  // Close modal on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeEventModal()
    }
  })
})
