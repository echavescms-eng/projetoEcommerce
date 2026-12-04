// ------------------------------- Modal de produto e pagamento -------------------------------
// Site de demonstração: o QR Code é apenas ilustrativo e não realiza cobrança real.
// O QR Code é gerado pela API pública api.qrserver.com (precisa de internet).

(function () {
  let overlay, toast, ultimoFoco, produtoAtual, aoConcluir;

  function formatarReal(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  // Mesmo formato usado no carrinho.js
  function lerCarrinho() {
    try {
      return JSON.parse(localStorage.getItem("carrinho")) || [];
    } catch {
      return [];
    }
  }

  function salvarCarrinho(carrinho) {
    try {
      localStorage.setItem("carrinho", JSON.stringify(carrinho));
    } catch { /* localStorage indisponível */ }
  }

  // Cria o modal uma única vez, na primeira vez que for usado
  function criarModal() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.className = "modal";
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modalTitulo">
        <div class="modal__header">
          <h2 class="modal__titulo" id="modalTitulo">Produto selecionado</h2>
          <button class="modal__fechar" type="button" data-acao="fechar" aria-label="Fechar">✕</button>
        </div>

        <div class="modal__body">
          <img class="modal__img" alt="">
          <h3 class="modal__nome"></h3>
          <p class="modal__preco"></p>
          <p class="modal__pergunta">Como deseja continuar?</p>

          <div class="modal__qr" hidden>
            <p class="modal__qr-titulo">QR Code para finalizar a compra</p>
            <div class="modal__qr-codigo"></div>
            <p class="modal__qr-texto">Escaneie o código para realizar o pagamento.</p>
            <p class="modal__qr-pedido"></p>
          </div>
        </div>

        <div class="modal__footer">
          <button class="modal__btn modal__btn--cinza" type="button" data-acao="continuar">Continuar comprando</button>
          <button class="modal__btn modal__btn--azul" type="button" data-acao="carrinho">🛒 Adicionar ao carrinho</button>
          <button class="modal__btn modal__btn--verde" type="button" data-acao="finalizar">Finalizar compra</button>
          <button class="modal__btn modal__btn--verde" type="button" data-acao="concluir" hidden>Já paguei</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    toast = document.createElement("div");
    toast.className = "modal-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);

    // Fecha ao clicar fora da caixa
    overlay.addEventListener("click", (evento) => {
      if (evento.target === overlay) fechar();
    });

    // Botões do modal
    overlay.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-acao]");
      if (!botao) return;

      const acao = botao.dataset.acao;
      if (acao === "fechar" || acao === "continuar") fechar();
      if (acao === "carrinho") adicionarAoCarrinho();
      if (acao === "finalizar") mostrarQR(produtoAtual.preco);
      if (acao === "concluir") concluirPedido();
    });

    // Fecha com Esc
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && !overlay.hidden) fechar();
    });
  }

  function el(seletor) {
    return overlay.querySelector(seletor);
  }

  function botao(acao) {
    return overlay.querySelector(`[data-acao="${acao}"]`);
  }

  function abrir() {
    ultimoFoco = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("modal-aberto");
    el(".modal__fechar").focus();
  }

  function fechar() {
    overlay.hidden = true;
    document.body.classList.remove("modal-aberto");
    if (ultimoFoco) ultimoFoco.focus();
  }

  function mostrarToast(mensagem) {
    toast.textContent = mensagem;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
  }

  function gerarQR(texto) {
  const container = el(".modal__qr-codigo");
  container.replaceChildren();

  const img = document.createElement("img");
  img.alt = "QR Code do pedido";
  img.width = 180;
  img.height = 180;
  img.src =
    "https://api.qrserver.com/v1/create-qr-code/" +
    `?size=180x180&margin=8&data=${encodeURIComponent(texto)}`;
  img.onerror = () => {
    container.textContent = "Não foi possível gerar o QR Code.";
  };

  container.appendChild(img);
}

  function mostrarQR(valor) {
    const pedido = Math.floor(100000 + Math.random() * 900000);
    const texto =
      `BIZU EXPRESS - Pedido #${pedido}\n` +
      `Valor: ${formatarReal(valor)}\n` +
      `Pagamento de demonstração`;

    gerarQR(texto);
    el(".modal__qr-pedido").textContent = `Pedido #${pedido} · ${formatarReal(valor)}`;
    el(".modal__qr").hidden = false;
    el(".modal__pergunta").hidden = true;
    botao("finalizar").hidden = true;
    botao("concluir").hidden = false;
  }

  function adicionarAoCarrinho() {
    const carrinho = lerCarrinho();
    const existente = carrinho.find((item) => item.id === produtoAtual.id);

    if (existente) {
      existente.quantidade += 1;
    } else {
      carrinho.push({ ...produtoAtual, quantidade: 1 });
    }

    salvarCarrinho(carrinho);
    fechar();
    mostrarToast(`${produtoAtual.title} foi adicionado ao carrinho`);
  }

  function concluirPedido() {
    fechar();
    mostrarToast("Pedido confirmado! Obrigado pela compra.");
    if (typeof aoConcluir === "function") aoConcluir();
  }

  // Volta o modal ao estado inicial
  function resetar() {
    el(".modal__qr").hidden = true;
    el(".modal__qr-codigo").replaceChildren();
    el(".modal__pergunta").hidden = false;
    el(".modal__img").hidden = false;
    ["continuar", "carrinho", "finalizar"].forEach((a) => (botao(a).hidden = false));
    botao("continuar").textContent = "Continuar comprando";
    botao("concluir").hidden = true;
    aoConcluir = null;
  }

  // ---------- Funções públicas ----------

  // Abre o modal de um produto.
  // Aceita { id, title, thumbnail, preco } ou { id, title, thumbnail, price }
  function abrirProduto(produto) {
    criarModal();
    resetar();

    produtoAtual = {
      id: Number(produto.id),
      title: produto.title,
      thumbnail: produto.thumbnail,
      preco: Number(produto.preco ?? produto.price)
    };

    el(".modal__titulo").textContent = "Produto selecionado";
    el(".modal__img").src = produtoAtual.thumbnail;
    el(".modal__img").alt = produtoAtual.title;
    el(".modal__nome").textContent = produtoAtual.title;
    el(".modal__preco").textContent = formatarReal(produtoAtual.preco);
    el(".modal__pergunta").textContent = "Como deseja continuar?";

    abrir();
  }

  // Abre o modal de pagamento do carrinho inteiro.
  // { total, quantidade, aoConcluir }
  function abrirPagamento({ total, quantidade, aoConcluir: callback }) {
    criarModal();
    resetar();

    aoConcluir = () => {
      salvarCarrinho([]);
      if (typeof callback === "function") callback();
    };

    el(".modal__titulo").textContent = "Finalizar compra";
    el(".modal__img").hidden = true;
    el(".modal__nome").textContent =
      `${quantidade} ${quantidade === 1 ? "item" : "itens"} no carrinho`;
    el(".modal__preco").textContent = formatarReal(total);

    botao("carrinho").hidden = true;
    botao("continuar").textContent = "Voltar";

    mostrarQR(total);
    abrir();
  }

  window.BizuModal = { abrirProduto, abrirPagamento };

  // Atalho: qualquer botão com data-comprar abre o modal sozinho, ex.:
  // <button data-comprar data-id="1" data-title="Batom" data-thumbnail="img.png" data-preco="12.99">Compre Agora</button>
  document.addEventListener("click", (evento) => {
    const gatilho = evento.target.closest("[data-comprar]");
    if (!gatilho) return;

    abrirProduto({
      id: gatilho.dataset.id,
      title: gatilho.dataset.title,
      thumbnail: gatilho.dataset.thumbnail,
      preco: gatilho.dataset.preco
    });
  });
})();
