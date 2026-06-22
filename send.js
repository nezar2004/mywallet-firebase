import { functions } from "./firebase-config.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-functions.js";
import { protectPage, setupShell, showAlert } from "./common.js";
setupShell(); protectPage();
document.querySelector("#sendForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const form=e.currentTarget, btn=form.querySelector("button[type=submit]"), alert=document.querySelector("#alert");
  const data=Object.fromEntries(new FormData(form));
  if(Number(data.amount)<=0) return showAlert(alert,"أدخل مبلغًا صالحًا.");
  if(!confirm(`تأكيد إرسال ${Number(data.amount).toFixed(2)} د.أ إلى المحفظة ${data.receiverWalletId}؟`)) return;
  btn.disabled=true; btn.textContent="جاري تنفيذ التحويل...";
  try{
    const call=httpsCallable(functions,"sendMoney");
    const result=await call({
      receiverWalletId:data.receiverWalletId.trim(),
      amount:Number(data.amount),
      note:data.note||"",
      operationId:crypto.randomUUID()
    });
    showAlert(alert,`تم التحويل بنجاح. المرجع: ${result.data.referenceNumber}`,"success");
    form.reset();
  }catch(err){ showAlert(alert,err.message?.replace("FirebaseError: ","")||"فشل التحويل."); }
  finally{btn.disabled=false;btn.textContent="إرسال الأموال";}
});
