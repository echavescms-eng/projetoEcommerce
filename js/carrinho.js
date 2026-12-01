document.addEventListener("DOMContentLoaded", () => {
  // ---------- Menu responsivo ----------
const botaoMenu = document.getElementById("menuToggle");
const menu = document.getElementById("menuNav");

if (botaoMenu && menu) {
    botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("is-open");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
    });
}
})


