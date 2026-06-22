import { db } from "./firebase-config.js";
import { collection, query, where, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { protectPage, setupShell, money, dateText } from "./common.js";
setupShell();
protectPage(user=>{
  const q=query(collection(db,"transactions"),where("participants","array-contains",user.uid),orderBy("createdAt","desc"));
  onSnapshot(q,snap=>{
    const box=document.querySelector("#transactionsList");
    const search=(document.querySelector("#search")?.value||"").toLowerCase();
    const rows=snap.docs.map(d=>d.data()).filter(t=>!search||String(t.referenceNumber).toLowerCase().includes(search));
    box.innerHTML=rows.length?rows.map(t=>{
      const incoming=t.receiverId===user.uid;
      return `<div class="list-item"><div><strong>${incoming?"تحويل مستلم":"تحويل مرسل"}</strong><div class="muted">${t.referenceNumber} • ${dateText(t.createdAt)}</div></div><div style="text-align:end"><strong class="${incoming?"positive":"negative"}">${incoming?"+":"-"}${money(t.amount)}</strong><div><span class="badge success">${t.status}</span></div></div></div>`;
    }).join(""):'<div class="empty">لا توجد معاملات.</div>';
  });
});
