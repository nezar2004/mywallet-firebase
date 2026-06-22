import { auth, db, storage } from "./firebase-config.js";
import { doc, getDoc, updateDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";
import { updateProfile } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { protectPage, setupShell, showAlert } from "./common.js";
setupShell();
protectPage(async user=>{
  const snap=await getDoc(doc(db,"users",user.uid)), u=snap.data()||{};
  document.querySelector("#fullName").value=u.fullName||"";
  document.querySelector("#phoneNumber").value=u.phoneNumber||"";
  document.querySelector("#email").value=user.email||"";
  document.querySelector("#walletId").value=u.walletId||"";
  if(u.profileImageUrl) document.querySelector("#photo").src=u.profileImageUrl;

  document.querySelector("#profileForm").addEventListener("submit",async e=>{
    e.preventDefault(); const alert=document.querySelector("#alert");
    try{
      let profileImageUrl=u.profileImageUrl||"";
      const file=document.querySelector("#profileImage").files[0];
      if(file){
        if(file.size>5*1024*1024) throw new Error("حجم الصورة أكبر من 5MB.");
        const storageRef=ref(storage,`users/${user.uid}/profile/${Date.now()}-${file.name}`);
        await uploadBytes(storageRef,file); profileImageUrl=await getDownloadURL(storageRef);
      }
      const fullName=document.querySelector("#fullName").value.trim();
      await updateDoc(doc(db,"users",user.uid),{
        fullName,phoneNumber:document.querySelector("#phoneNumber").value.trim(),
        profileImageUrl,updatedAt:serverTimestamp()
      });
      await updateProfile(user,{displayName:fullName,photoURL:profileImageUrl||null});
      showAlert(alert,"تم حفظ الملف الشخصي.","success");
      if(profileImageUrl) document.querySelector("#photo").src=profileImageUrl;
    }catch(err){showAlert(alert,err.message||"تعذر حفظ البيانات.");}
  });
});
