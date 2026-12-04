document.addEventListener("DOMContentLoaded", () => {
  const listaEl = document.getElementById("carrinho-itens");
  const qtdEl = document.getElementById("resumo-qtd");
  const subtotalEl = document.getElementById("resumo-subtotal");
  const totalEl = document.getElementById("resumo-total");
  const pixEl = document.getElementById("resumo-pix");
  const botaoLimpar = document.getElementById("btn-limpar");
  const botaoFinalizar = document.getElementById("btn-finalizar");

  function formatarReal(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function lerCarrinho() {
    try {
      return JSON.parse(localStorage.getItem("carrinho")) || [];
    } catch {
      return [];
    }
  }

  function salvarCarrinho(carrinho) {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  }

  function calcularTotais(carrinho) {
    const quantidade = carrinho.reduce(
      (soma, item) => soma + item.quantidade,
      0
    );
    const subtotal = carrinho.reduce(
      (soma, item) => soma + item.preco * item.quantidade,
      0
    );
    return { quantidade, subtotal, pix: subtotal * 0.95 };
  }

  function atualizarResumo(carrinho) {
    const { quantidade, subtotal, pix } = calcularTotais(carrinho);

    qtdEl.textContent = quantidade;
    subtotalEl.textContent = formatarReal(subtotal);
    totalEl.textContent = formatarReal(subtotal);
    pixEl.textContent = formatarReal(pix);
  }

  function renderizar() {
    const carrinho = lerCarrinho();
    listaEl.replaceChildren();

    if (carrinho.length === 0) {
      const vazio = document.createElement("div");
      vazio.className = "carrinho__vazio";

      const mensagem = document.createElement("p");
      mensagem.textContent = "Seu carrinho está vazio.";

      const link = document.createElement("a");
      link.href = "index.html#produtos";
      link.className = "btn-finalizar";
      link.textContent = "Ver produtos";

      vazio.append(mensagem, link);
      listaEl.appendChild(vazio);
    } else {
      carrinho.forEach((item) => {
        const elemento = document.createElement("article");
        elemento.className = "item";
        elemento.dataset.id = item.id;

        const imagem = document.createElement("img");
        imagem.src = item.thumbnail;
        imagem.alt = item.title;

        const info = document.createElement("div");
        info.className = "item__info";

        const titulo = document.createElement("h3");
        titulo.textContent = item.title;

        const precoUnitario = document.createElement("span");
        precoUnitario.className = "item__unit";
        precoUnitario.textContent = `${formatarReal(item.preco)} cada`;

        info.append(titulo, precoUnitario);

        const controles = document.createElement("div");
        controles.className = "item__qtd";

        const menos = document.createElement("button");
        menos.type = "button";
        menos.dataset.acao = "menos";
        menos.setAttribute("aria-label", "Diminuir quantidade");
        menos.textContent = "−";

        const quantidade = document.createElement("span");
        quantidade.textContent = item.quantidade;

        const mais = document.createElement("button");
        mais.type = "button";
        mais.dataset.acao = "mais";
        mais.setAttribute("aria-label", "Aumentar quantidade");
        mais.textContent = "+";

        controles.append(menos, quantidade, mais);

        const totalItem = document.createElement("strong");
        totalItem.className = "item__total";
        totalItem.textContent = formatarReal(item.preco * item.quantidade);

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "item__remover";
        remover.dataset.acao = "remover";
        remover.setAttribute("aria-label", "Remover item");
        remover.textContent = "✕";

        elemento.append(imagem, info, controles, totalItem, remover);
        listaEl.appendChild(elemento);
      });
    }

    atualizarResumo(carrinho);
  }

  listaEl.addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-acao]");
    if (!botao) return;

    const elemento = botao.closest(".item");
    const id = Number(elemento.dataset.id);
    let carrinho = lerCarrinho();
    const item = carrinho.find((produto) => produto.id === id);

    if (!item) return;

    if (botao.dataset.acao === "mais") {
      item.quantidade += 1;
    } else if (botao.dataset.acao === "menos") {
      item.quantidade -= 1;
    }

    if (botao.dataset.acao === "remover" || item.quantidade <= 0) {
      carrinho = carrinho.filter((produto) => produto.id !== id);
    }

    salvarCarrinho(carrinho);
    renderizar();
  });

  if (botaoLimpar) {
    botaoLimpar.addEventListener("click", () => {
      localStorage.removeItem("carrinho");
      renderizar();
    });
  }

  if (botaoFinalizar) {
    botaoFinalizar.addEventListener("click", () => {
      const carrinho = lerCarrinho();

      if (carrinho.length === 0) {
        alert("Seu carrinho está vazio.");
        return;
      }

      const { quantidade, pix } = calcularTotais(carrinho);

      // Abre o modal com o QR Code (valor com o desconto do Pix).
      // Ao clicar em "Já paguei", o carrinho é esvaziado e a tela atualizada.
      if (window.BizuModal) {
        window.BizuModal.abrirPagamento({
          total: pix,
          quantidade,
          aoConcluir: renderizar
        });
      } else {
        alert("Compra finalizada! (modal.js não foi carregado)");
      }
    });
  }

  // Menu responsivo
  const botaoMenu = document.getElementById("menuToggle");
  const menu = document.getElementById("menuNav");

  if (botaoMenu && menu) {
    botaoMenu.addEventListener("click", () => {
      const aberto = menu.classList.toggle("is-open");
      botaoMenu.setAttribute("aria-expanded", String(aberto));
    });
  }

  renderizar();
});

