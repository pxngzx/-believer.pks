import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, set, push, remove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCQiR7lr90GyANP9y_raerQrP79YRrEvrs",
  authDomain: "council-school.firebaseapp.com",
  databaseURL: "https://council-school-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "council-school",
  storageBucket: "council-school.firebasestorage.app",
  messagingSenderId: "653121052557",
  appId: "1:653121052557:web:291532d64115114ff267c4",
  measurementId: "G-RT1MNRNNMT"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

const ALLOWED_ADMIN_EMAIL = "beliveparty27@gmail.com";

const particleItems = ["✨", "🥨", "🧸", "🍪"];
let particleInterval = null;

function formatInstagram(igRaw) {
    if (!igRaw || !igRaw.trim()) return null;
    const trimmed = igRaw.trim();
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        const cleanHandle = trimmed.replace(/\/+$/, "").split("/").pop().split("?")[0];
        return {
            handle: cleanHandle ? `@${cleanHandle.replace(/^@/, "")}` : "Instagram",
            url: trimmed
        };
    }
    const handle = trimmed.replace(/^@/, "").replace(/^instagram\.com\//i, "").trim();
    if (!handle) return null;
    return {
        handle: `@${handle}`,
        url: `https://instagram.com/${handle}`
    };
}

function createFallingParticles() {
    const container = document.getElementById("falling-container");
    if (!container) return;

    const isEffectDisabled = localStorage.getItem("disableParticles") === "true";
    if (isEffectDisabled) {
        updateParticleButtonUI(false);
        return;
    }

    updateParticleButtonUI(true);

    if (!particleInterval) {
        const spawnDelay = window.innerWidth < 768 ? 950 : 550;
        particleInterval = setInterval(() => {
            if (localStorage.getItem("disableParticles") === "true") return;

            const isMobile = window.innerWidth < 768;
            const item = document.createElement("div");
            item.className = "falling-item";
            item.innerText = particleItems[Math.floor(Math.random() * particleItems.length)];

            const left = Math.random() * 94;
            const duration = isMobile ? 7 + Math.random() * 5 : 6 + Math.random() * 6;
            const size = isMobile ? 14 + Math.random() * 10 : 16 + Math.random() * 16;

            item.style.left = `${left}%`;
            item.style.animationDuration = `${duration}s`;
            item.style.fontSize = `${size}px`;

            container.appendChild(item);

            setTimeout(() => {
                item.remove();
            }, duration * 1000);
        }, spawnDelay);
    }
}

function toggleFallingParticles() {
    const container = document.getElementById("falling-container");
    const isDisabled = localStorage.getItem("disableParticles") === "true";

    if (isDisabled) {
        localStorage.setItem("disableParticles", "false");
        updateParticleButtonUI(true);
        createFallingParticles();
    } else {
        localStorage.setItem("disableParticles", "true");
        updateParticleButtonUI(false);
        if (container) container.innerHTML = "";
    }
}

function updateParticleButtonUI(isActive) {
    const icon = document.getElementById("particle-icon");
    const text = document.getElementById("particle-text");
    const btn = document.getElementById("toggle-particles-btn");

    if (!icon || !text || !btn) return;

    if (isActive) {
        icon.innerText = "✨";
        text.innerText = "ปิดเอฟเฟกต์";
        btn.className = "min-h-[38px] px-3 sm:px-3.5 py-2 rounded-full bg-[#f5ebe0] hover:bg-[#e6ccb2] text-[#7f5539] font-bold text-xs shadow-sm transition flex items-center gap-1 hover-bounce shrink-0";
    } else {
        icon.innerText = "💤";
        text.innerText = "เปิดเอฟเฟกต์";
        btn.className = "min-h-[38px] px-3 sm:px-3.5 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold text-xs shadow-sm transition flex items-center gap-1 hover-bounce shrink-0";
    }
}

function listenToMembers() {
    const membersRef = ref(db, "members");
    onValue(membersRef, (snapshot) => {
        const data = snapshot.val();
        const membersList = [];
        if (data) {
            Object.keys(data).forEach(key => {
                membersList.push({ firebaseId: key, ...data[key] });
            });
        }
        if (document.getElementById("members-container")) renderPublicMembers(membersList);
        if (document.getElementById("admin-members-list")) renderAdminMembers(membersList);
    });
}

function listenToPolicies() {
    const policiesRef = ref(db, "policies");
    onValue(policiesRef, (snapshot) => {
        const data = snapshot.val();
        const policiesList = [];
        if (data) {
            Object.keys(data).forEach(key => {
                policiesList.push({ firebaseId: key, ...data[key] });
            });
        }
        if (document.getElementById("policies-container")) renderPublicPolicies(policiesList);
        if (document.getElementById("admin-policies-list")) renderAdminPolicies(policiesList);
    });
}

function renderPublicMembers(members) {
    const container = document.getElementById("members-container");
    if (!container) return;
    container.innerHTML = "";
    if (members.length === 0) {
        container.innerHTML = "<p class='text-center text-xs sm:text-sm text-[#8e6e58] py-4'>🧸 ยังไม่มีข้อมูลสมาชิกในระบบ</p>";
        return;
    }
    const categories = [...new Set(members.map(m => m.category))];
    categories.forEach(cat => {
        const catBox = document.createElement("div");
        catBox.className = "bg-[#faf3eb]/90 p-4 sm:p-5 rounded-3xl border border-[#e6ccb2] space-y-3";
        const title = document.createElement("h3");
        title.className = "text-sm sm:text-base font-bold text-[#7f5539] pb-2 border-b border-[#e0bfa2] flex items-center justify-between gap-2";
        title.innerHTML = `<span>🥨 ${cat}</span> <span class="text-xs bg-white text-[#7f5539] px-2.5 py-0.5 rounded-full font-bold border border-[#e0bfa2] shrink-0">${members.filter(m => m.category === cat).length} คน</span>`;

        const grid = document.createElement("div");
        grid.className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3";

        members.filter(m => m.category === cat).forEach(m => {
            const card = document.createElement("div");
            card.className = "bg-white p-3.5 rounded-2xl shadow-sm border border-[#e6ccb2] flex items-center gap-3 hover-bounce cursor-pointer min-h-[68px]";
            card.onclick = () => showMemberDetail(m);
            const imgHTML = m.photo
                ? `<img src="${m.photo}" alt="${m.name}" class="w-12 h-12 object-cover border-2 border-[#c89f7c] shadow-sm shrink-0 blob-avatar">`
                : `<div class="w-12 h-12 bg-[#f5ebe0] text-[#7f5539] font-bold flex items-center justify-center text-xl shrink-0 border border-[#e0bfa2] blob-avatar">🧸</div>`;
            const igInfo = formatInstagram(m.ig);
            const igHTML = igInfo ? `<p class="text-[11px] text-[#7f5539] font-bold mt-0.5 truncate">IG: ${igInfo.handle}</p>` : '';
            card.innerHTML = `
                ${imgHTML}
                <div class="min-w-0 flex-1">
                    <h4 class="font-bold text-[#4a3525] text-xs sm:text-sm truncate">${m.name} ${m.nickname ? `(${m.nickname})` : ''}</h4>
                    <p class="text-xs text-[#8e6e58] font-semibold mt-0.5 truncate">🍪 ${m.role}</p>
                    ${igHTML}
                </div>
            `;
            grid.appendChild(card);
        });
        catBox.appendChild(title);
        catBox.appendChild(grid);
        container.appendChild(catBox);
    });
}

function showMemberDetail(m) {
    document.getElementById("detail-name").innerText = m.name;
    document.getElementById("detail-nickname").innerText = m.nickname ? `ชื่อเล่น: ${m.nickname}` : '';
    document.getElementById("detail-category").innerText = m.category;
    document.getElementById("detail-role").innerText = `🍪 ตำแหน่ง: ${m.role}`;
    document.getElementById("detail-quote").innerText = m.quote ? `"${m.quote}"` : '"ไม่มีคำคมระบุไว้"';

    const igBox = document.getElementById("detail-ig");
    if (igBox) {
        const igInfo = formatInstagram(m.ig);
        if (igInfo) {
            igBox.innerHTML = `<a href="${igInfo.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#faf3eb] hover:bg-[#f5ebe0] text-[#7f5539] font-bold text-xs border border-[#e0bfa2] transition">📷 ${igInfo.handle}</a>`;
        } else {
            igBox.innerHTML = "";
        }
    }

    const imgBox = document.getElementById("detail-img-box");
    if (m.photo) {
        imgBox.innerHTML = `<img src="${m.photo}" alt="${m.name}" class="w-full h-full object-cover">`;
    } else {
        imgBox.innerHTML = `🧸`;
    }
    document.getElementById("detail-modal").classList.remove("hidden");
}

function renderPublicPolicies(policies) {
    const container = document.getElementById("policies-container");
    if (!container) return;
    container.innerHTML = "";
    if (policies.length === 0) {
        container.innerHTML = "<p class='text-center text-xs sm:text-sm text-[#8e6e58] py-4 col-span-full'>✨ ยังไม่มีประกาศนโยบายในขณะนี้</p>";
        return;
    }
    policies.forEach(p => {
        const card = document.createElement("div");
        card.className = "bg-white p-4 sm:p-5 rounded-2xl border border-[#e6ccb2] shadow-sm hover-bounce space-y-2";
        card.innerHTML = `
            <span class="inline-block text-xs font-bold px-2.5 py-1 bg-[#f5ebe0] text-[#7f5539] rounded-full border border-[#e0bfa2]">✨ ${p.tag}</span>
            <h3 class="text-sm sm:text-base font-bold text-[#4a3525] mt-1">${p.title}</h3>
            <p class="text-xs sm:text-sm text-[#6f4930] leading-relaxed">${p.desc}</p>
        `;
        container.appendChild(card);
    });
}

function renderAdminMembers(members) {
    const container = document.getElementById("admin-members-list");
    if (!container) return;
    container.innerHTML = "";
    members.forEach(m => {
        const item = document.createElement("div");
        item.className = "bg-[#faf3eb] p-3 rounded-2xl border border-[#e6ccb2] flex items-center justify-between gap-2 text-xs";
        const imgHTML = m.photo
            ? `<img src="${m.photo}" alt="${m.name}" class="w-9 h-9 rounded-full object-cover border border-[#c89f7c] shrink-0">`
            : `<span class="w-9 h-9 rounded-full bg-white text-[#7f5539] flex items-center justify-center font-bold text-sm border border-[#e0bfa2] shrink-0">🧸</span>`;
        const igInfo = formatInstagram(m.ig);
        const igText = igInfo ? ` · IG: ${igInfo.handle}` : "";
        item.innerHTML = `
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
                ${imgHTML}
                <div class="min-w-0 flex-1">
                    <p class="font-bold text-[#4a3525] truncate">${m.name}${m.nickname ? ` (${m.nickname})` : ''}</p>
                    <p class="text-xs text-[#8e6e58] truncate">${m.role}${igText}</p>
                </div>
            </div>
            <button data-id="${m.firebaseId}" class="btn-delete-member min-h-[34px] px-3 py-1 bg-red-100 text-red-700 rounded-full font-bold hover:bg-red-200 transition text-xs shrink-0">
                🗑️ ลบ
            </button>
        `;
        container.appendChild(item);
    });

    document.querySelectorAll(".btn-delete-member").forEach(btn => {
        btn.onclick = () => deleteMember(btn.getAttribute("data-id"));
    });
}

function renderAdminPolicies(policies) {
    const container = document.getElementById("admin-policies-list");
    if (!container) return;
    container.innerHTML = "";
    policies.forEach(p => {
        const item = document.createElement("div");
        item.className = "bg-[#f5ebe0]/80 p-3 rounded-2xl border border-[#e0bfa2] flex items-center justify-between gap-2 text-xs";
        item.innerHTML = `
            <div class="min-w-0 flex-1">
                <p class="font-bold text-[#4a3525] truncate">${p.title}</p>
                <p class="text-xs text-[#7f5539] font-bold">[${p.tag}]</p>
            </div>
            <button data-id="${p.firebaseId}" class="btn-delete-policy min-h-[34px] px-3 py-1 bg-red-100 text-red-700 rounded-full font-bold hover:bg-red-200 transition text-xs shrink-0">
                🗑️ ลบ
            </button>
        `;
        container.appendChild(item);
    });

    document.querySelectorAll(".btn-delete-policy").forEach(btn => {
        btn.onclick = () => deletePolicy(btn.getAttribute("data-id"));
    });
}

function handleAddMember(e) {
    e.preventDefault();
    const name = document.getElementById("m-name").value;
    const nickname = document.getElementById("m-nickname").value;
    const category = document.getElementById("m-category").value;
    const role = document.getElementById("m-role").value;
    const ig = document.getElementById("m-ig") ? document.getElementById("m-ig").value.trim() : "";
    const quote = document.getElementById("m-quote").value;
    const fileInput = document.getElementById("m-photo");

    const sendToFirebase = (photoData) => {
        const membersRef = ref(db, "members");
        const newMemberRef = push(membersRef);
        set(newMemberRef, { name, nickname, category, role, ig, quote, photo: photoData, createdAt: Date.now() })
        .then(() => {
            e.target.reset();
            closeModal("member-modal");
        });
    };

    if (fileInput && fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(event) { sendToFirebase(event.target.result); };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        sendToFirebase("");
    }
}

function handleAddPolicy(e) {
    e.preventDefault();
    const title = document.getElementById("p-title").value;
    const tag = document.getElementById("p-tag").value;
    const desc = document.getElementById("p-desc").value;

    const policiesRef = ref(db, "policies");
    const newPolicyRef = push(policiesRef);
    set(newPolicyRef, { title, tag, desc, createdAt: Date.now() })
    .then(() => {
        e.target.reset();
        closeModal("policy-modal");
    });
}

function deleteMember(firebaseId) {
    if (confirm("ต้องการลบสมาชิกท่านนี้เเน่นะ")) {
        const targetRef = ref(db, `members/${firebaseId}`);
        remove(targetRef);
    }
}

function deletePolicy(firebaseId) {
    if (confirm("ต้องการลบนโยบายนี้เเน่นะ")) {
        const targetRef = ref(db, `policies/${firebaseId}`);
        remove(targetRef);
    }
}

function handlePasscodeLogin(e) {
    e.preventDefault();
    const email = document.getElementById("admin-email").value.trim().toLowerCase();
    const password = document.getElementById("passcode").value;
    const errorMsg = document.getElementById("error-msg");

    if (email !== ALLOWED_ADMIN_EMAIL) {
        errorMsg.innerText = "อีเมลนี้ไม่มีสิทธิ์เข้าใช้งานแอดมินน้า";
        errorMsg.classList.remove("hidden");
        return;
    }

    errorMsg.classList.add("hidden");

    signInWithEmailAndPassword(auth, email, password)
        .then(() => {
            localStorage.setItem("isAdminLoggedIn", "true");
            window.location.href = "admin.html";
        })
        .catch(() => {
            errorMsg.innerText = "อีเมลหรือรหัสผ่านไม่ถูกต้องน้า";
            errorMsg.classList.remove("hidden");
        });
}

function handleLogout() {
    signOut(auth).finally(() => {
        localStorage.removeItem("isAdminLoggedIn");
        window.location.href = "login.html";
    });
}

function openAddMemberModal() { document.getElementById("member-modal").classList.remove("hidden"); }
function openAddPolicyModal() { document.getElementById("policy-modal").classList.remove("hidden"); }
function closeModal(id) { document.getElementById(id).classList.add("hidden"); }

document.addEventListener("DOMContentLoaded", () => {
    createFallingParticles();
    listenToMembers();
    listenToPolicies();

    const isAdminPage = document.getElementById("admin-members-list") !== null;
    if (isAdminPage) {
        onAuthStateChanged(auth, (user) => {
            if (!user || user.email !== ALLOWED_ADMIN_EMAIL) {
                localStorage.removeItem("isAdminLoggedIn");
                window.location.href = "login.html";
            }
        });
    }

    window.openAddMemberModal = openAddMemberModal;
    window.openAddPolicyModal = openAddPolicyModal;
    window.closeModal = closeModal;
    window.handleLogout = handleLogout;
    window.handleAddMember = handleAddMember;
    window.handleAddPolicy = handleAddPolicy;
    window.handlePasscodeLogin = handlePasscodeLogin;
    window.toggleFallingParticles = toggleFallingParticles;

    const btnCloseDetail = document.getElementById("close-detail-modal");
    if (btnCloseDetail) btnCloseDetail.onclick = () => closeModal("detail-modal");
});