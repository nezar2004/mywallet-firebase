import { auth } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

export function applyPreferences(){
  const theme = localStorage.getItem("theme") || "light";
  const lang = localStorage.getItem("lang") || "ar";
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}
applyPreferences();

export function protectPage(callback){
  return onAuthStateChanged(auth, user => {
    if (!user) location.href = "login.html";
    else callback?.(user);
  });
}

export function setupShell(){
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next); applyPreferences();
  }));
  document.querySelectorAll("[data-lang-toggle]").forEach(btn => btn.addEventListener("click", () => {
    const next = document.documentElement.lang === "ar" ? "en" : "ar";
    localStorage.setItem("lang", next); applyPreferences(); location.reload();
  }));
  document.querySelectorAll("[data-logout]").forEach(btn => btn.addEventListener("click", async () => {
    if (confirm("هل تريد تسجيل الخروج؟")) { await signOut(auth); location.href = "login.html"; }
  }));
}

export function showAlert(el, message, type="error"){
  el.textContent = message; el.className = `alert show ${type}`;
}
export function money(n){ return `${Number(n || 0).toFixed(2)} د.أ`; }
export function dateText(ts){ return ts?.toDate ? ts.toDate().toLocaleString("ar-JO") : "—"; }
