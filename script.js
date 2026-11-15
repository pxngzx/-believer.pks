import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, set, push, remove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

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

// ชุดอิโมจิร่วงสไตล์ Whimsical (✨ 💗 🍰 🍭 🌸 💫 🧁)
const particleItems = ["✨", "💗", "🍰", "🍭", "🌸", "💫", "🧁"];
let particleInterval = null;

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
        particleInterval = setInterval(() => {
            if (localStorage.getItem("disableParticles") === "true") return;
            
            const item = document.createElement("div");
            item.className = "falling-item";
            item.innerText = particleItems[Math.floor(Math.random() * particleItems.length)];
            
            const left = Math.random() * 100;
            const duration = 6 + Math.random() * 6;
            const size = 16 + Math.random() * 16;
            
            item.style.left = `${left}%`;
            item.style.animationDuration = `${duration}s`;
            item.style.fontSize = `${size}px`;
            
            container.appendChild(item);

            setTimeout(() => {
                item.remove();
            }, duration * 1000);
        }, 500);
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
        btn.className = "px-3.5 py-2 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-600 font-bold text-xs shadow-sm transition flex items-center gap-1 hover-bounce";
    } else {
        icon.innerText = "💤";
        text.innerText = "เปิดเอฟเฟกต์";
        btn.className = "px-3.5 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold text-xs shadow-sm transition flex items-center gap-1 hover-bounce";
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
        container.innerHTML = "<p class='text-center text-xs text-gray-400 py-4'>🌸 ยังไม่มีข้อมูลสมาชิกในระบบ</p>";
        return;
    }
    const categories = [...new Set(members.map(m => m.category))];
    categories.forEach(cat => {
        const catBox = document.createElement("div");
        catBox.className = "bg-pink-50/60 p-5 rounded-3xl border border-pink-100 space-y-3";
        const title = document.createElement("h3");
        title.className = "text-base font-bold text-pink-600 pb-2 border-b border-pink-200 flex items-center justify-between";
        title.innerHTML = `<span>🌸 ${cat}</span> <span class="text-xs bg-white text-pink-500 px-2.5 py-0.5 rounded-full font-bold border border-pink-200">${members.filter(m => m.category === cat).length} คน</span>`;
        const grid = document.createElement("div");
        grid.className = "grid grid-cols-1 md:grid-cols-3 gap-3";

        members.filter(m => m.category === cat).forEach(m => {
            const card = document.createElement("div");
            card.className = "bg-white p-3.5 rounded-2xl shadow-sm border border-pink-100 flex items-center gap-3 hover-bounce cursor-pointer";
            card.onclick = () => showMemberDetail(m);
            const imgHTML = m.photo 
                ? `<img src="${m.photo}" class="w-12 h-12 object-cover border-2 border-pink-300 shadow-sm flex-shrink-0 blob-avatar">`
                : `<div class="w-12 h-12 bg-pink-100 text-pink-500 font-bold flex items-center justify-center text-xl flex-shrink-0 border border-pink-200 blob-avatar">🌸</div>`;
            card.innerHTML = `
                ${imgHTML}
                <div class="overflow-hidden">
                    <h4 class="font-bold text-gray-800 text-xs md:text-sm truncate">${m.name} ${m.nickname ? `(${m.nickname})` : ''}</h4>
                    <p class="text-[11px] text-pink-500 font-bold mt-0.5 truncate">⭐ ${m.role}</p>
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
    document.getElementById("detail-role").innerText = `⭐ ตำแหน่ง: ${m.role}`;
    document.getElementById("detail-quote").innerText = m.quote ? `"${m.quote}"` : '"ไม่มีคำคมระบุไว้"';
    const imgBox = document.getElementById("detail-img-box");
    if (m.photo) {
        imgBox.innerHTML = `<img src="${m.photo}" class="w-full h-full object-cover">`;
    } else {
        imgBox.innerHTML = `🌸`;
    }
    document.getElementById("detail-modal").classList.remove("hidden");
}

function renderPublicPolicies(policies) {
    const container = document.getElementById("policies-container");
    if (!container) return;
    container.innerHTML = "";
    if (policies.length === 0) {
        container.innerHTML = "<p class='text-center text-xs text-gray-400 py-4'>✨ ยังไม่มีประกาศนโยบายในขณะนี้</p>";
        return;
    }
    policies.forEach(p => {
        const card = document.createElement("div");
        card.className = "bg-white p-5 rounded-2xl border border-purple-100 shadow-sm hover-bounce space-y-2";
        card.innerHTML = `
            <span class="text-[10px] font-bold px-2.5 py-1 bg-purple-100 text-purple-600 rounded-full">✨ ${p.tag}</span>
            <h3 class="text-sm md:text-base font-bold text-gray-800 mt-2">${p.title}</h3>
            <p class="text-xs text-gray-500 leading-relaxed">${p.desc}</p>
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
        item.className = "bg-pink-50/50 p-3 rounded-2xl border border-pink-100 flex items-center justify-between text-xs";
        const imgHTML = m.photo 
            ? `<img src="${m.photo}" class="w-8 h-8 rounded-full object-cover border border-pink-300">`
            : `<span class="w-8 h-8 rounded-full bg-white text-pink-500 flex items-center justify-center font-bold text-sm border border-pink-200">🌸</span>`;
        item.innerHTML = `
            <div class="flex items-center gap-2.5 overflow-hidden">
                ${imgHTML}
                <div class="truncate">
                    <p class="font-bold text-gray-800 truncate">${m.name} (${m.nickname})</p>
                    <p class="text-[10px] text-pink-500 truncate">${m.role}</p>
                </div>
            </div>
            <button data-id="${m.firebaseId}" class="btn-delete-member px-2.5 py-1 bg-red-100 text-red-500 rounded-full font-bold hover:bg-red-200 transition text-[11px] flex-shrink-0">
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
        item.className = "bg-purple-50/50 p-3 rounded-2xl border border-purple-100 flex items-center justify-between text-xs";
        item.innerHTML = `
            <div class="truncate">
                <p class="font-bold text-gray-800 truncate">${p.title}</p>
                <p class="text-[10px] text-purple-500 font-bold">[${p.tag}]</p>
            </div>
            <button data-id="${p.firebaseId}" class="btn-delete-policy px-2.5 py-1 bg-red-100 text-red-500 rounded-full font-bold hover:bg-red-200 transition text-[11px] flex-shrink-0">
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
    const quote = document.getElementById("m-quote").value;
    const fileInput = document.getElementById("m-photo");
    
    const sendToFirebase = (photoData) => {
        const membersRef = ref(db, "members");
        const newMemberRef = push(membersRef);
        set(newMemberRef, { name, nickname, category, role, quote, photo: photoData, createdAt: Date.now() })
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
    const passcode = document.getElementById("passcode").value;
    const errorMsg = document.getElementById("error-msg");
    if (passcode === "PKadmin_123") {
        localStorage.setItem("isAdminLoggedIn", "true");
        window.location.href = "admin.html";
    } else {
        errorMsg.innerText = "รหัสผ่านไม่ถูกต้องน้า";
        errorMsg.classList.remove("hidden");
    }
}

function handleLogout() {
    localStorage.removeItem("isAdminLoggedIn");
    window.location.href = "login.html";
}

function openAddMemberModal() { document.getElementById("member-modal").classList.remove("hidden"); }
function openAddPolicyModal() { document.getElementById("policy-modal").classList.remove("hidden"); }
function closeModal(id) { document.getElementById(id).classList.add("hidden"); }

document.addEventListener("DOMContentLoaded", () => {
    createFallingParticles();
    listenToMembers();
    listenToPolicies();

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