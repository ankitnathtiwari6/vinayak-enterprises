// Menu button for phones and tablets.
const menu = document.querySelector(".menu"), nav = document.getElementById("nav");
const setMenu = (open) => {
  menu.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
  document.documentElement.classList.toggle("menu-open", open);
};
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); } });
document.addEventListener("click", (e) => { if (nav.classList.contains("open") && !e.target.closest(".bar")) setMenu(false); });
matchMedia("(min-width:1181px)").addEventListener("change", () => setMenu(false));
