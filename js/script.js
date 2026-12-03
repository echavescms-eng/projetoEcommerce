document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("lista-produtos");
  const formulario = document.getElementById("form-busca");
  const campoBusca = document.getElementById("input-busca");
  const containerTags = document.getElementById("filtros");

  let produtosDisponiveis = [];
  const categoriasAtivas = new Set();
  const COTACAO_DOLAR = 5.5;

  const nomesCategorias = {
    beauty: "Beleza",
    fragrances: "Fragrâncias",
    furniture: "Móveis",
    groceries: "Mercado",
    "home-decoration": "Decorações",
    "kitchen-accessories": "Cozinha",
    laptops: "Notebooks",
    "mens-shirts": "Camisas Masculinas",
    "mens-shoes": "Calçados Masculinos",
    "mens-watches": "Relógios Masculinos",
    "mobile-accessories": "Acessórios para Celular",
    motorcycle: "Motos",
    "skin-care": "Cuidados com a Pele",
    smartphones: "Celulares",
    "sports-accessories": "Esportes",
    sunglasses: "Óculos de Sol",
    tablets: "Tablets",
    tops: "Blusas",
    vehicle: "Veículos",
    "womens-bags": "Bolsas",
    "womens-dresses": "Vestidos",
    "womens-jewellery": "Joias",
    "womens-shoes": "Calçados Femininos",
    "womens-watches": "Relógios Femininos"
  };

  const descricoesPt = {
  81: "O Lenovo Yoga 920 é um notebook conversível 2 em 1 com uma dobradiça flexível. Você pode usá-lo como notebook ou tablet, com versatilidade e mobilidade.",
  82: "O novo notebook Dell XPS 13 9300 é compacto e potente, com tela InfinityEdge praticamente sem bordas e alto desempenho para diferentes tarefas.",
  83: "A camisa masculina xadrez azul e preta é estilosa e confortável, com uma estampa clássica. Feita com tecido de alta qualidade, é adequada para ocasiões casuais e semif formais.",
  84: "A camiseta masculina Gigabyte Aorus é descolada e casual, ideal para fãs de games. Com o logotipo Aorus e um design moderno, é perfeita para expressar seu estilo gamer.",
  85: "A camisa masculina xadrez é versátil e atemporal, com uma estampa clássica. Seu caimento confortável e estilo casual fazem dela uma peça essencial para diversas ocasiões.",
  86: "A camisa masculina de manga curta é leve e estilosa, ideal para dias quentes. Com caimento confortável, combina um visual descontraído e arrumado.",
  87: "A camisa masculina xadrez é clássica e versátil. Adequada para várias ocasiões, dá um toque elegante ao seu guarda-roupa.",
  88: "O Nike Air Jordan 1 nas cores vermelha e preta é um tênis icônico de basquete, conhecido pelo design estiloso e pelo alto desempenho, muito apreciado por fãs de tênis e atletas.",
  89: "As chuteiras Nike para beisebol foram projetadas para oferecer máxima tração e desempenho no campo. Proporcionam estabilidade e suporte durante jogos e treinos.",
  90: "Os tênis Puma Future Rider combinam estilo retrô e conforto moderno. Ideais para o dia a dia, são uma opção estilosa e confortável.",
  91: "Os tênis esportivos em branco e vermelho combinam estilo e funcionalidade. A combinação das cores dá um toque marcante e cheio de energia.",
  92: "Outra versão dos tênis esportivos brancos e vermelhos, com um design exclusivo. Eles combinam estilo e conforto para ocasiões casuais.",
  93: "O relógio com pulseira de couro marrom tem um design clássico e elegante. A pulseira de couro legítimo e o mostrador sofisticado dão um toque refinado ao visual.",
  94: "A coleção Master da Longines reúne relógios elegantes e refinados, conhecidos pela precisão e pelo cuidado na fabricação. Seu design atemporal é símbolo de luxo e sofisticação.",
  95: "O Rolex Cellini Date com mostrador preto é um relógio clássico e prestigiado. Com mostrador preto e indicação de data, transmite sofisticação e representa a tradição da Rolex.",
  96: "O Rolex Cellini Moonphase é uma obra-prima da relojoaria, com indicação das fases da lua e design sofisticado. Reflete o compromisso da Rolex com a precisão e a elegância.",
  97: "O Rolex Datejust é um relógio icônico e versátil, com indicador de data. Conhecido pelo design atemporal e pela confiabilidade, representa a excelência relojoeira da Rolex.",
  98: "O Rolex Submariner é um lendário relógio de mergulho, com uma longa história. Conhecido pela durabilidade e resistência à água, é símbolo de aventura e exploração.",
  99: "O Amazon Echo Plus é uma caixa de som inteligente com Alexa integrada. Oferece som de alta qualidade e funciona como central de controle para dispositivos domésticos inteligentes.",
  100: "Os Apple AirPods oferecem uma experiência de áudio sem fio simples e prática. Com conexão fácil, som de alta qualidade e integração com a Siri, são ideais para ouvir música em qualquer lugar."
};

  function nomeCategoria(slug) {
    if (nomesCategorias[slug]) return nomesCategorias[slug];

    return slug
      .split("-")
      .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
      .join(" ");
  }

  function normalizar(texto) {
    return texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function formatarReal(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  // Adiciona o produto ao localStorage, que é compartilhado com carrinho.html.
  function adicionarAoCarrinho(produto) {
    const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    const existente = carrinho.find((item) => item.id === produto.id);

    if (existente) {
      existente.quantidade += 1;
    } else {
      carrinho.push({
        id: produto.id,
        title: produto.title,
        thumbnail: produto.thumbnail,
        preco: Number((produto.price * COTACAO_DOLAR).toFixed(2)),
        quantidade: 1
      });
    }

    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  }

  function criarBotaoTag(texto, categoria) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "tag";
    botao.textContent = texto;
    botao.dataset.categoria = categoria;
    botao.setAttribute("aria-pressed", "false");
    return botao;
  }

  function atualizarVisualTags() {
    if (!containerTags) return;

    containerTags.querySelectorAll(".tag").forEach((botao) => {
      const categoria = botao.dataset.categoria;
      const ativa =
        categoria === ""
          ? categoriasAtivas.size === 0
          : categoriasAtivas.has(categoria);

      botao.classList.toggle("tag--ativa", ativa);
      botao.setAttribute("aria-pressed", String(ativa));
    });
  }

  function criarTags() {
    if (!containerTags) return;

    const categorias = [
      ...new Set(produtosDisponiveis.map((produto) => produto.category))
    ].sort((a, b) =>
      nomeCategoria(a).localeCompare(nomeCategoria(b), "pt-BR")
    );

    containerTags.replaceChildren();
    containerTags.appendChild(criarBotaoTag("Todos", ""));

    categorias.forEach((categoria) => {
      containerTags.appendChild(
        criarBotaoTag(nomeCategoria(categoria), categoria)
      );
    });

    atualizarVisualTags();
  }

  function exibirProdutos(termo = "") {
    const busca = normalizar(termo);

    const produtosFiltrados = produtosDisponiveis.filter((produto) => {
      const textoProduto = normalizar(
        `${produto.title} ${produto.description} ${produto.category} ${nomeCategoria(produto.category)}`
      );

      const passaTexto = textoProduto.includes(busca);
      const passaCategoria =
        categoriasAtivas.size === 0 ||
        categoriasAtivas.has(produto.category);

      return passaTexto && passaCategoria;
    });

    container.replaceChildren();

    if (produtosFiltrados.length === 0) {
      const mensagem = document.createElement("p");
      mensagem.className = "sem-resultados";
      mensagem.textContent = "Nenhum produto encontrado nessa seleção.";
      container.appendChild(mensagem);
      return;
    }

    produtosFiltrados.forEach((produto) => {
      const card = document.createElement("article");
      card.className = "produto-card";

      const imagem = document.createElement("img");
      imagem.src = produto.thumbnail;
      imagem.alt = produto.title;
      imagem.loading = "lazy";

      const info = document.createElement("div");
      info.className = "produto-info";

      const titulo = document.createElement("h3");
      titulo.textContent = produto.title;

      const categoria = document.createElement("span");
      categoria.className = "produto-categoria";
      categoria.textContent = nomeCategoria(produto.category);

      const descricao = document.createElement("p");
      descricao.textContent =
      descricoesPt[produto.id] || produto.description;
      const preco = document.createElement("p");
      preco.className = "produto-preco";
      preco.textContent = formatarReal(produto.price * COTACAO_DOLAR);

      const botaoComprar = document.createElement("button");
      botaoComprar.type = "button";
      botaoComprar.className = "btn-comprar";
      botaoComprar.textContent = "Comprar";

      botaoComprar.addEventListener("click", () => {
        adicionarAoCarrinho(produto);

        botaoComprar.textContent = "Adicionado ✓";
        setTimeout(() => {
          botaoComprar.textContent = "Comprar";
        }, 1200);
      });

      info.append(titulo, categoria, descricao, preco, botaoComprar);
      card.append(imagem, info);
      container.appendChild(card);
    });
  }

  async function carregarProdutos() {
    container.textContent = "Carregando produtos...";

    try {
      const resposta = await fetch("https://dummyjson.com/products?limit=100");

      if (!resposta.ok) {
        throw new Error(`Erro na consulta: ${resposta.status}`);
      }

      const dados = await resposta.json();

      // Carrega os produtos de índice 80 até 99.
      produtosDisponiveis = dados.products.slice(80, 100);

      criarTags();
      exibirProdutos(campoBusca.value);
    } catch (erro) {
      console.error("Não foi possível carregar os produtos:", erro);
      container.textContent =
        "Erro ao carregar os produtos. Tente novamente.";
    }
  }

  if (containerTags) {
    containerTags.addEventListener("click", (evento) => {
      const botao = evento.target.closest(".tag");
      if (!botao) return;

      const categoria = botao.dataset.categoria;

      if (categoria === "") {
        categoriasAtivas.clear();
      } else if (categoriasAtivas.has(categoria)) {
        categoriasAtivas.delete(categoria);
      } else {
        categoriasAtivas.add(categoria);
      }

      atualizarVisualTags();
      exibirProdutos(campoBusca.value);
    });
  }

  if (formulario) {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      exibirProdutos(campoBusca.value);
    });
  }

  if (campoBusca) {
    campoBusca.addEventListener("input", () => {
      exibirProdutos(campoBusca.value);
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

  // Carrossel de promoções
  const slides = document.getElementById("slides");
  const carrossel = document.querySelector(".carrossel");

  if (slides && carrossel) {
    const imagens = slides.querySelectorAll("img");
    const indicadores = document.querySelectorAll("#indicadores .dot");
    const botaoAnterior = document.getElementById("prev");
    const botaoProximo = document.getElementById("next");
    let atual = 0;

    function irPara(indice) {
      atual = (indice + imagens.length) % imagens.length;

      const imagem = imagens[atual];
      const deslocamento =
        imagem.offsetLeft - (carrossel.clientWidth - imagem.clientWidth) / 2;

      slides.style.transform = `translateX(${-deslocamento}px)`;

      imagens.forEach((el, i) => {
        el.classList.toggle("ativo", i === atual);
      });

      indicadores.forEach((indicador, i) => {
        indicador.classList.toggle("ativo", i === atual);
        indicador.setAttribute("aria-selected", String(i === atual));
      });
    }

    if (botaoAnterior) {
      botaoAnterior.addEventListener("click", () => irPara(atual - 1));
    }

    if (botaoProximo) {
      botaoProximo.addEventListener("click", () => irPara(atual + 1));
    }

    indicadores.forEach((indicador, indice) => {
      indicador.addEventListener("click", () => irPara(indice));
    });

    window.addEventListener("resize", () => irPara(atual));
    window.addEventListener("load", () => irPara(0));
  }

  carregarProdutos();
});