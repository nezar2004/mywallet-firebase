import { db } from "./firebase-config.js";
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { protectPage, setupShell, dateText } from "./common.js";
setupShell();
protectPage(user=>{
  const q=query(collection(db,"notifications"),where("userId","==",user.uid),orderBy("createdAt","desc"));
  onSnapshot(q,snap=>{
    const box=document.querySelector("#notificationList");
    box.innerHTML=snap.empty?'<div class="empty">لا توجد إشعارات.</div>':snap.docs.map(d=>{
      const n=d.data();
      return `<button class="list-item" style="width:100%;background:var(--surface);color:var(--text);text-align:inherit" data-id="${d.id}" data-read="${n.isRead}">
        <div><strong>${n.title}</strong><div class="muted">${n.message}</div><small class="muted">${dateText(n.createdAt)}</small></div>
        ${n.isRead?'':'<span class="badge pending">جديد</span>'}
      </button>`;
    }).join("");
    box.querySelectorAll("[data-id]").forEach(el=>el.onclick=()=>updateDoc(doc(db,"notifications",el.dataset.id),{isRead:true}));
  });
});
