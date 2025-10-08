/*  Cloudinary Integration – unsigned upload  */
import { db } from "./firebase-config.js";
import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ------------- أعد كتابة القيم بما يطابق لوحة التحكم -------------
const CLOUD_NAME  = "dh3bfg4tk";      // Cloudinary cloud name
const UPLOAD_PRESET = "varphi_docs";  // الـ preset الذي أنشأته (Unsigned)

// ------------- عناصر الصفحة -------------
const uploadBtn   = document.getElementById("uploadBtn");
const uploadResult= document.getElementById("uploadResult");

if (uploadBtn) {
  uploadBtn.addEventListener("click", () => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    // دعم الصور + PDF + Word
    fileInput.accept = "image/*,.pdf,.doc,.docx";
    fileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      uploadResult.innerHTML = `
        <div class="upload-loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Uploading…</p>
        </div>`;
      uploadResult.classList.add("show");

      try {
        const url = await uploadToCloudinary(file);
        await handleUploadSuccess(url);
      } catch (err) {
        console.error(err);
        uploadResult.innerHTML = `
          <div class="upload-error">
            <i class="fas fa-exclamation-circle"></i>
            <p>Upload failed. ${err.message}</p>
          </div>`;
      }
    };
    fileInput.click();
  });
}

/* ----------  رفع الملف إلى Cloudinary  ---------- */
async function uploadToCloudinary(file) {
  // أصلحنا المسافة الزائدة بعد v1_1
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`;
  const fd  = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(url, { method: "POST", body: fd });
  if (!res.ok) throw new Error(res.statusText);
  const data = await res.json();
  console.log("Uploaded URL:", data.secure_url);
  return data.secure_url;
}

/* ----------  بعد النجاح: اعرض النتيجة واحفظها في Firestore  ---------- */
async function handleUploadSuccess(imageUrl) {
  uploadResult.innerHTML = `
    <div class="upload-success">
      <i class="fas fa-check-circle"></i>
      <p><strong>Upload successful!</strong></p>
      <p class="image-url">URL: <a href="${imageUrl}" target="_blank">${imageUrl}</a></p>
      <img src="${imageUrl}" alt="Preview" class="uploaded-preview">
    </div>`;

  try {
    await addDoc(collection(db, "events"), {
      imageUrl,
      title: "New Event",
      description: "Event description",
      date: new Date().toISOString(),
      createdAt: serverTimestamp()
    });
    console.log("Event saved to Firestore");
    // إذا كنت تعرض الأحداث في مكان آخر أعد تحميلها
    if (window.loadEvents) window.loadEvents();
  } catch (e) {
    console.error("Error saving to Firestore:", e);
  }
}

export { CLOUD_NAME, UPLOAD_PRESET };