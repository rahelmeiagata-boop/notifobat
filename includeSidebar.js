document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll("[data-include]").forEach(async el => {
        const fileName = el.getAttribute("data-include");
        const filePath = "components/" + fileName + ".html";

        try {
            const response = await fetch(filePath);

            // Jika file tidak ditemukan
            if (!response.ok) {
                el.innerHTML = `<p style="color:red; padding:10px;">
                    ⚠️ Sidebar gagal dimuat (${response.status})
                </p>`;
                return;
            }

            // Masukkan HTML ke elemen
            el.innerHTML = await response.text();

        } catch (error) {
            el.innerHTML = `<p style="color:red; padding:10px;">
                ❌ Terjadi kesalahan saat memuat sidebar.
            </p>`;
            console.error("Include error:", error);
        }
    });

});
