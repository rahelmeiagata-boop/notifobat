/* ============================================================
   profile.js — FINAL VERSION
   - Menyimpan nama & email
   - Update otomatis ke halaman Home
   - Validasi data
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  
  const saved = JSON.parse(localStorage.getItem("medminder_profile") || "{}");

  // tampilkan data ke form (jika ada)
  document.getElementById("profileName").value = saved.name || "";
  document.getElementById("profileEmail").value = saved.email || "";

});


function saveProfile() {

  const name = document.getElementById("profileName").value.trim();
  const email = document.getElementById("profileEmail").value.trim();

  // ----------- Validasi ----------- //
  if (name.length < 2) {
      alert("Nama minimal 2 huruf ya 💗");
      return;
  }

  if (email !== "" && !email.includes("@")) {
      alert("Format email tidak valid!");
      return;
  }

  const data = { name, email };

  // Simpan ke localStorage
  localStorage.setItem("medminder_profile", JSON.stringify(data));

  alert("Profil berhasil disimpan! 💗");

  // kembali ke home
  window.location.href = "home.html";
}
