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

  // ---------- Formulário de contato ----------
const formulario = document.querySelector("form");

if (formulario) {
    formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

      // remove mensagem anterior, se existir
    const antiga = formulario.querySelector(".form-feedback");
    if (antiga) antiga.remove();

    const mensagem = document.createElement("p");
    mensagem.className = "form-feedback";
    mensagem.setAttribute("role", "status");
    mensagem.textContent = "Mensagem enviada com sucesso! Responderemos em breve.";
    formulario.appendChild(mensagem);

    formulario.reset();
        });
    }
});