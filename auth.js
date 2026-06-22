import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, updateProfile
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { showAlert } from "./common.js";

const registerForm = document.querySelector("#registerForm");
if (registerForm) registerForm.addEventListener("submit", async e => {
  e.preventDefault();
  const alert = document.querySelector("#alert");
  const btn = registerForm.querySelector("button[type=submit]");
  const data = Object.fromEntries(new FormData(registerForm));
  if (data.password !== data.confirmPassword) return showAlert(alert, "كلمتا المرور غير متطابقتين.");
  if (!data.terms) return showAlert(alert, "يجب الموافقة على الشروط.");
  btn.disabled = true; btn.textContent = "جاري إنشاء الحساب...";
  try {
    const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
    await updateProfile(cred.user, { displayName: data.fullName.trim() });
    const walletId = `MW${Date.now().toString().slice(-8)}${cred.user.uid.slice(0,4).toUpperCase()}`;
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid, fullName: data.fullName.trim(), email: data.email.trim().toLowerCase(),
      phoneNumber: data.phone.trim(), profileImageUrl: "", walletId,
      accountStatus: "active", verificationStatus: "not-submitted",
      preferredLanguage: "ar", preferredTheme: "light", emailVerified: false,
      phoneVerified: false, twoFactorEnabled: false,
      notificationPreferences: { transactions: true, security: true, promotions: false },
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    });
    await setDoc(doc(db, "wallets", cred.user.uid), {
      userId: cred.user.uid, walletId, availableBalance: 0, pendingBalance: 0,
      currency: "JOD", status: "active", totalReceived: 0, totalSent: 0,
      totalDeposited: 0, totalWithdrawn: 0,
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    });
    await sendEmailVerification(cred.user);
    location.href = "dashboard.html";
  } catch (err) {
    showAlert(alert, firebaseMessage(err.code));
  } finally { btn.disabled = false; btn.textContent = "إنشاء الحساب"; }
});

const loginForm = document.querySelector("#loginForm");
if (loginForm) loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  const alert = document.querySelector("#alert");
  const btn = loginForm.querySelector("button[type=submit]");
  const data = Object.fromEntries(new FormData(loginForm));
  btn.disabled = true; btn.textContent = "جاري الدخول...";
  try {
    await signInWithEmailAndPassword(auth, data.email.trim(), data.password);
    location.href = "dashboard.html";
  } catch (err) { showAlert(alert, firebaseMessage(err.code)); }
  finally { btn.disabled = false; btn.textContent = "تسجيل الدخول"; }
});

const forgotForm = document.querySelector("#forgotForm");
if (forgotForm) forgotForm.addEventListener("submit", async e => {
  e.preventDefault();
  const alert = document.querySelector("#alert");
  const email = new FormData(forgotForm).get("email");
  try {
    await sendPasswordResetEmail(auth, email.trim());
    showAlert(alert, "تم إرسال رابط استعادة كلمة المرور إلى بريدك.", "success");
  } catch (err) { showAlert(alert, firebaseMessage(err.code)); }
});

function firebaseMessage(code){
  return ({
    "auth/email-already-in-use":"البريد مستخدم مسبقًا.",
    "auth/invalid-email":"البريد الإلكتروني غير صالح.",
    "auth/weak-password":"كلمة المرور ضعيفة.",
    "auth/invalid-credential":"البريد أو كلمة المرور غير صحيحة.",
    "auth/too-many-requests":"محاولات كثيرة. حاول لاحقًا.",
    "auth/network-request-failed":"تعذر الاتصال بالإنترنت."
  })[code] || "حدث خطأ غير متوقع.";
}
