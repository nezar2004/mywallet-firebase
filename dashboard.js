import { db } from "./firebase-config.js";
import { doc, onSnapshot, collection, query, where, orderBy, limit } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { protectPage, setupShell, money, dateText } from "./common.js";

setupShell();
let stops = [];
protectPage(user => {
  stops.push(onSnapshot(doc(db, "users", user.uid), snap => {
    const u = snap.data() || {};
    document.querySelector("#userName").textContent = u.fullName || user.displayName || "مستخدم";
    document.querySelector("#walletId").textContent = u.walletId || "—";
    document.querySelector("#verification").textContent = u.verificationStatus || "غير مقدم";
  }));
  stops.push(onSnapshot(doc(db, "wallets", user.uid), snap => {
    const w = snap.data() || {};
    document.querySelector("#balance").textContent = money(w.availableBalance);
    document.querySelector("#pending").textContent = money(w.pendingBalance);
    document.querySelector("#received").textContent = money(w.totalReceived);
    document.querySelector("#sent").textContent = money(w.totalSent);
  }));
  const q = query(collection(db,"transactions"), where("participants","array-contains",user.uid), orderBy("createdAt","desc"), limit(5));
  stops.push(onSnapshot(q, snap => {
    const box = document.querySelector("#recentTransactions");
    if (snap.empty) return box.innerHTML = '<div class="empty">لا توجد معاملات بعد.</div>';
    box.innerHTML = snap.docs.map(d => {
      const t=d.data(), incoming=t.receiverId===user.uid;
      return `<a class="list-item" href="transactions.html">
        <div class="row"><div class="avatar">${incoming?"↓":"↑"}</div><div><strong>${incoming?"أموال مستلمة":"أموال مرسلة"}</strong><div class="muted">${dateText(t.createdAt)}</div></div></div>
        <strong class="${incoming?"positive":"negative"}">${incoming?"+":"-"}${money(t.amount)}</strong>
      </a>`;
    }).join("");
  }));
});
window.addEventListener("beforeunload",()=>stops.forEach(x=>x()));
