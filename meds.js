/* ============================================================
   meds.js — FINAL MULTI TIME, NO BUG VERSION 💗
   - Multi jam minum obat (times: [])
   - Notifikasi real-time 24 jam
   - Snooze 5 menit
   - Riwayat lengkap
   - Tambah Obat multipilih jam
   - Home selalu update data terbaru
   ============================================================ */

/* ----------------------- INIT PERMISSION ----------------------- */
document.addEventListener("DOMContentLoaded", () => {
    Notification.requestPermission();
});

/* ----------------------- CONFIG ----------------------- */
const MEDS_KEY = "medminder_medicines_v1";
const HISTORY_KEY = "medminder_history_v1";
const notifiedThisMinute = new Set();

/* ----------------------- UTIL ----------------------- */
const nowHHMM = () => {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};

const readMeds = () => JSON.parse(localStorage.getItem(MEDS_KEY) || "[]");
const writeMeds = (x) => localStorage.setItem(MEDS_KEY, JSON.stringify(x));

const readHistory = () => JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
const writeHistory = (x) => localStorage.setItem(HISTORY_KEY, JSON.stringify(x));

function addHistory(name, status) {
    const h = readHistory();
    h.unshift({
        name,
        status,
        time: new Date().toISOString()
    });
    writeHistory(h);
}

/* ----------------------- NOTIFICATION ----------------------- */
function sendNotif(title, body) {
    if (Notification.permission !== "granted") return;
    try {
        new Notification(title, { body });
    } catch (e) {
        console.warn(e);
    }
}

/* ----------------------- RENDER HOME ----------------------- */
function renderHome() {
    const slot = document.getElementById("homeMedCard");
    if (!slot) return;

    const meds = readMeds();
    if (meds.length === 0) {
        slot.innerHTML = `<div class="card noMed">Belum ada obat. <a href="tambah.html">Tambah obat</a></div>`;
        return;
    }

    slot.innerHTML = meds
        .map((m, i) => `
        <div class="card med-card">
            <div class="med-left">
                <div class="pill-icon">💊</div>
                <div>
                    <h3>${m.name}</h3>
                    <div style="color:#666">${m.dosage} • ${m.frequency}× sehari</div>
                    <div style="color:#777;font-size:13px">
                        Jam: ${m.times.join(", ")}
                        • Sisa hari: ${m.daysLeft}
                    </div>
                </div>
            </div>

            <div class="med-right">
                <button class="btn btn-primary" onclick="markAsTaken(${i})">Sudah Minum</button>
                <button class="btn btn-secondary" onclick="snooze(${i})">Nanti Dulu</button>
            </div>
        </div>
    `)
    .join("");
}

/* ----------------------- RENDER HISTORY ----------------------- */
function renderHistory() {
    const slot = document.getElementById("riwayatList");
    if (!slot) return;

    const h = readHistory();
    if (h.length === 0) {
        slot.innerHTML = `<div class="card">Belum ada riwayat.</div>`;
        return;
    }

    slot.innerHTML = h
        .map(e => `
        <div class="history-card card">
            <h3>${e.name}</h3>
            <div>${e.status}</div>
            <small>${new Date(e.time).toLocaleString()}</small>
        </div>
    `)
    .join("");
}

/* ----------------------- ACTIONS ----------------------- */
function markAsTaken(i) {
    const meds = readMeds();
    meds[i].daysLeft = Math.max(0, meds[i].daysLeft - 1);

    addHistory(meds[i].name, "Sudah minum");

    if (meds[i].daysLeft === 0) {
        meds.splice(i, 1);
    }

    writeMeds(meds);
    renderHome();
    renderHistory();
}

function snooze(i) {
    const meds = readMeds();
    const name = meds[i].name;

    addHistory(name, "Ditunda 5 menit");

    setTimeout(() => {
        sendNotif("Waktunya minum obat 💊", name);
        addHistory(name, "Notifikasi snooze muncul");
        renderHistory();
    }, 5 * 60 * 1000);

    alert("Notifikasi akan muncul 5 menit lagi 💗");
}

/* ----------------------- REAL-TIME NOTIFIKASI ----------------------- */
function checkTimes() {
    const meds = readMeds();
    if (meds.length === 0) return;

    const now = nowHHMM();

    meds.forEach(m => {
        if (!m.times) return;

        if (m.times.includes(now)) {
            const key = `${m.name}|${now}`;

            if (!notifiedThisMinute.has(key)) {
                sendNotif("Waktunya minum obat 💊", `${m.name} — sekarang waktunya`);
                addHistory(m.name, "Notifikasi jadwal dikirim");

                notifiedThisMinute.add(key);
                setTimeout(() => notifiedThisMinute.delete(key), 120000);
            }
        }
    });
}

/* ----------------------- TAMBAH OBAT ----------------------- */
function bindTambahForm() {
    const form = document.getElementById("formTambahObat");
    if (!form) return;

    form.addEventListener("submit", e => {
        e.preventDefault();

        const meds = readMeds();
        const freq = parseInt(form.frequency.value);

        const times = [];
        for (let i = 1; i <= freq; i++) {
            times.push(form["time" + i].value);
        }

        meds.push({
            id: Date.now().toString(),
            name: form.name.value,
            dosage: form.dosage.value,
            frequency: freq,
            times,
            daysLeft: parseInt(form.duration.value),
        });

        writeMeds(meds);
        alert("Obat berhasil ditambahkan!");
        window.location.href = "home.html";
    });
}

/* ----------------------- CLEAR HISTORY ----------------------- */
function clearHistory() {
    if (!confirm("Yakin ingin menghapus semua riwayat?")) return;

    localStorage.removeItem(HISTORY_KEY);

    const slot = document.getElementById("riwayatList");
    if (slot) slot.innerHTML = "<p>Riwayat sudah dibersihkan 💗🧹</p>";

    alert("Riwayat berhasil dihapus.");
}

/* ----------------------- INIT ----------------------- */
document.addEventListener("DOMContentLoaded", () => {
    renderHome();
    renderHistory();
    bindTambahForm();

    checkTimes();
    setInterval(checkTimes, 30000);
});
