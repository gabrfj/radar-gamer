import {
  buscarOfertas,
  buscarLojas,
  buscarCotacaoUSDparaBRL,
} from "./api.js";

// ---------- Referências ao DOM ----------
const form = document.querySelector("#form-busca");
const inputTitulo = document.querySelector("#titulo");
const inputPrecoMax = document.querySelector("#preco-max");
const inputPrecoMin = document.querySelector("#preco-min");
const inputDescontoMin = document.querySelector("#desconto-min");
const selectLoja = document.querySelector("#loja");
const selectOrdenar = document.querySelector("#ordenar");
const btnLimpar = document.querySelector("#btn-limpar");
const lista = document.querySelector("#lista-ofertas");
const status = document.querySelector("#status");
const avisoCotacao = document.querySelector("#aviso-cotacao");
const contadorResultados = document.querySelector("#contador-resultados");

// ---------- Estado ----------
const mapaLojas = {};       
let cotacao = null;         
let ultimaAtualizacao = 0;  
const CACHE_COTACAO_MS = 30 * 60 * 1000; // 30 minutos

// ---------- Utilitários ----------
function mostrarStatus(mensagem, tipo) {
  status.textContent = mensagem;
  status.className = `status ${tipo}`;
  status.hidden = false;
}

function esconderStatus() {
  status.hidden = true;
  status.textContent = "";
}

function formatarBRL(valorEmUSD, taxa) {
  const emReais = Number(valorEmUSD) * taxa;
  return emReais.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarUSD(valor) {
  return Number(valor).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function urlThumb(thumb) {
  if (!thumb) return "https://placehold.co/240x120/1a1a24/00ff88?text=Sem+Imagem";
  if (thumb.startsWith("http")) return thumb;
  return `https://www.cheapshark.com${thumb}`;
}

function atualizarAvisoCotacao() {
  if (!cotacao) {
    avisoCotacao.hidden = true;
    return;
  }
  const taxaFormatada = cotacao.taxa.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const dataFormatada = cotacao.atualizadoEm ? new Date(cotacao.atualizadoEm).toLocaleString("pt-BR") : "agora";
  
  avisoCotacao.innerHTML = `Cotação usada: <strong>US$ 1 = R$ ${taxaFormatada}</strong> (atualizada em ${dataFormatada}).`;
  avisoCotacao.hidden = false;
}

// ---------- Cotação ----------
async function garantirCotacao() {
  const agora = Date.now();
  if (cotacao !== null && agora - ultimaAtualizacao <= CACHE_COTACAO_MS) return cotacao;

  try {
    cotacao = await buscarCotacaoUSDparaBRL();
    ultimaAtualizacao = agora;
    atualizarAvisoCotacao();
  } catch (erro) {
    if (!cotacao) {
      avisoCotacao.textContent = "Não foi possível obter a cotação do dólar. Os preços podem estar imprecisos.";
      avisoCotacao.hidden = false;
    }
    console.warn("Falha ao obter cotação:", erro.message);
  }
  return cotacao;
}

// ---------- LocalStorage ----------
function salvarFiltros() {
  const filtros = {
    titulo: inputTitulo.value,
    precoMax: inputPrecoMax.value,
    precoMin: inputPrecoMin.value,
    descontoMin: inputDescontoMin.value,
    loja: selectLoja.value,
    ordenar: selectOrdenar.value
  };
  localStorage.setItem("radarGamerFiltros", JSON.stringify(filtros));
}

function carregarFiltrosSalvos() {
  const salvo = localStorage.getItem("radarGamerFiltros");
  if (!salvo) return false;
  
  try {
    const filtros = JSON.parse(salvo);
    inputTitulo.value = filtros.titulo || "";
    inputPrecoMax.value = filtros.precoMax || ""; // Agora fica vazio se não tiver valor
    inputPrecoMin.value = filtros.precoMin || ""; // Agora fica vazio se não tiver valor
    inputDescontoMin.value = filtros.descontoMin || ""; // Agora fica vazio se não tiver valor
    if (filtros.ordenar) selectOrdenar.value = filtros.ordenar;
    
    setTimeout(() => {
      if (filtros.loja) selectLoja.value = filtros.loja;
    }, 500); 
    return true;
  } catch (e) {
    return false;
  }
}

// ---------- Renderização ----------
function criarCard(oferta) {
  const article = document.createElement("article");
  article.className = "card";

  const img = document.createElement("img");
  img.src = urlThumb(oferta.thumb);
  img.alt = `Capa do jogo ${oferta.title}`;
  img.loading = "lazy";

  const info = document.createElement("div");
  info.className = "card-info";

  const titulo = document.createElement("h3");
  titulo.textContent = oferta.title;

  const loja = document.createElement("p");
  loja.className = "loja";
  loja.textContent = mapaLojas[oferta.storeID] ?? "Loja desconhecida";

  const precos = document.createElement("p");
  precos.className = "precos";

  if (cotacao) {
    const normal = document.createElement("span");
    normal.className = "preco-normal";
    normal.textContent = formatarBRL(oferta.normalPrice, cotacao.taxa);

    const promo = document.createElement("strong");
    promo.className = "preco-promo";
    promo.textContent = formatarBRL(oferta.salePrice, cotacao.taxa);
    precos.append(normal, "→", promo);
  } else {
    const promo = document.createElement("strong");
    promo.className = "preco-promo";
    promo.textContent = formatarUSD(oferta.salePrice);
    precos.append(promo);
  }

  const usdRef = document.createElement("span");
  usdRef.className = "preco-usd";
  usdRef.textContent = `Original: ${formatarUSD(oferta.salePrice)}`;

  const desconto = document.createElement("p");
  desconto.className = "desconto";
  desconto.textContent = `-${Math.round(Number(oferta.savings))}%`;

  const link = document.createElement("a");
  link.className = "botao";
  link.href = `https://www.cheapshark.com/redirect?dealID=${oferta.dealID}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Ver oferta";

  info.append(titulo, loja, precos, usdRef, desconto, link);
  article.append(img, info);
  return article;
}

function renderizar(ofertas) {
  lista.innerHTML = "";
  
  if (ofertas.length === 0) {
    contadorResultados.hidden = true;
    return;
  }

  contadorResultados.textContent = `${ofertas.length} oferta(s) encontrada(s)`;
  contadorResultados.hidden = false;

  const fragmento = document.createDocumentFragment();
  ofertas.forEach((oferta) => fragmento.appendChild(criarCard(oferta)));
  lista.appendChild(fragmento);
}

// ---------- Lógica Principal ----------
async function carregarLojas() {
  try {
    const lojas = await buscarLojas();
    lojas.forEach((loja) => {
      mapaLojas[loja.storeID] = loja.storeName;
      const opt = document.createElement("option");
      opt.value = loja.storeID;
      opt.textContent = loja.storeName;
      selectLoja.appendChild(opt);
    });
  } catch (erro) {
    console.warn("Não foi possível carregar a lista de lojas:", erro.message);
  }
}

async function executarBusca(event) {
  if (event) event.preventDefault();
  salvarFiltros();

  mostrarStatus("Carregando ofertas...", "loading");
  lista.innerHTML = "";
  contadorResultados.hidden = true;

  try {
    await garantirCotacao();

    const taxaSegura = cotacao ? cotacao.taxa : 5.0; 
    
    // Se o campo estiver vazio, a variável fica null
    const valorMaxReais = inputPrecoMax.value ? Number(inputPrecoMax.value) : null;
    const valorMinReais = inputPrecoMin.value ? Number(inputPrecoMin.value) : null;
    
    const filtros = {
      title: inputTitulo.value,
      // Se for null, envia undefined para a API ignorar o filtro
      upperPrice: valorMaxReais ? Number((valorMaxReais / taxaSegura).toFixed(2)) : undefined,
      lowerPrice: valorMinReais ? Number((valorMinReais / taxaSegura).toFixed(2)) : 0,
      storeID: selectLoja.value,
      sortBy: selectOrdenar.value,
    };

    let ofertas = await buscarOfertas(filtros);

    const descMin = Number(inputDescontoMin.value);
    if (descMin > 0) {
      ofertas = ofertas.filter(oferta => Number(oferta.savings) >= descMin);
    }

    if (filtros.sortBy === "PriceClient") {
      ofertas.sort((a, b) => Number(a.salePrice) - Number(b.salePrice));
    } else if (filtros.sortBy === "SavingsClient") {
      ofertas.sort((a, b) => Number(b.savings) - Number(a.savings));
    }

    if (ofertas.length === 0) {
      mostrarStatus("Nenhuma oferta encontrada com esses filtros. Tente ser menos específico.", "info");
      return;
    }

    renderizar(ofertas);
    esconderStatus();
  } catch (erro) {
    mostrarStatus(erro.message, "erro");
  }
}

// ---------- Eventos ----------
form.addEventListener("submit", executarBusca);

btnLimpar.addEventListener("click", () => {
  form.reset(); // Isso já limpa todos os inputs, já que removemos os value no HTML
  localStorage.removeItem("radarGamerFiltros");
  executarBusca();
});

// ---------- Inicialização ----------
document.querySelector("#ano-atual").textContent = new Date().getFullYear();

(async () => {
  await carregarLojas();
  const temFiltrosSalvos = carregarFiltrosSalvos();
  if (!temFiltrosSalvos) {
    executarBusca();
  } else {
    setTimeout(executarBusca, 600); 
  }
})();