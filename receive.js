import { db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { protectPage, setupShell } from "./common.js";
setupShell();
protectPage(async user=>{
  const u=(await getDoc(doc(db,"users",user.uid))).data()||{};
  document.querySelector("#receiveName").textContent=u.fullName||"—";
  document.querySelector("#receiveWallet").textContent=u.walletId||"—";
  document.querySelector("#receiveEmail").textContent=user.email||"—";
  const text=`MyWallet\n${u.fullName||""}\nWallet: ${u.walletId||""}\nEmail: ${user.email||""}`;
  document.querySelector("#copyWallet").onclick=async()=>{await navigator.clipboard.writeText(u.walletId||"");alert("تم نسخ رقم المحفظة.");};
  document.querySelector("#shareDetails").onclick=async()=>{navigator.share?await navigator.share({title:"MyWallet",text}):await navigator.clipboard.writeText(text);};
  const qr=document.querySelector("#qr");
  qr.src=`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`${location.origin}/send-money.html?wallet=${u.walletId||""}`)}`;
});
