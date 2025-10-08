// Firebase Authentication
import { auth } from "./firebase-config.js"
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"

// Check authentication state on page load
onAuthStateChanged(auth, (user) => {
  const loginScreen = document.getElementById("loginScreen")
  const adminDashboard = document.getElementById("adminDashboard")

  if (user) {
    // User is signed in
    loginScreen.style.display = "none"
    adminDashboard.style.display = "flex"

    // Display user email
    const userEmailElement = document.getElementById("userEmail")
    if (userEmailElement) {
      userEmailElement.textContent = user.email
    }

    // Store user in sessionStorage
    sessionStorage.setItem(
      "user",
      JSON.stringify({
        uid: user.uid,
        email: user.email,
      }),
    )
  } else {
    // User is signed out
    loginScreen.style.display = "flex"
    adminDashboard.style.display = "none"
    sessionStorage.removeItem("user")
  }
})

// Login form handler
const loginForm = document.getElementById("loginForm")
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault()

    const email = document.getElementById("email").value
    const password = document.getElementById("password").value
    const errorMessage = document.getElementById("loginError")

    try {
      await signInWithEmailAndPassword(auth, email, password)
      errorMessage.classList.remove("show")
    } catch (error) {
      console.error("Login error:", error)
      errorMessage.textContent = getErrorMessage(error.code)
      errorMessage.classList.add("show")
    }
  })
}

// Logout button handler
const logoutBtn = document.getElementById("logoutBtn")
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error("Logout error:", error)
    }
  })
}

// Helper function to get user-friendly error messages
function getErrorMessage(errorCode) {
  switch (errorCode) {
    case "auth/invalid-email":
      return "Invalid email address."
    case "auth/user-disabled":
      return "This account has been disabled."
    case "auth/user-not-found":
      return "No account found with this email."
    case "auth/wrong-password":
      return "Incorrect password."
    case "auth/invalid-credential":
      return "Invalid email or password."
    default:
      return "An error occurred. Please try again."
  }
}

export { auth }
