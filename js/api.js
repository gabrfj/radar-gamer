const CHEAPSHARK_URL = "https://www.cheapshark.com/api/1.0";
const CAMBIO_URL = "https://economia.awesomeapi.com.br/json/last/USD-BRL";

// O SEU proxy personalizado no Cloudflare Workers (não esqueça do /?url= no final)
const CORS_PROXY = "https://proxy-radar.jgabrielfsajatoba.workers.dev/?url=";

export async function buscarOfertas({
  title = "",
  upperPrice = 20,
  lowerPrice = 0,
  storeID = "",
  sortBy = "Deal Rating",
} = {}) {
  const params = new URLSearchParams();

  if (sortBy && !sortBy.includes("Client")) params.set("sortBy", sortBy);
  if (upperPrice !== "" && upperPrice !== undefined) params.set("upperPrice", upperPrice);
  if (lowerPrice > 0) params.set("lowerPrice", lowerPrice);
  if (title && title.trim()) params.set("title", title.trim());
  if (storeID) params.set("storeID", storeID);

  const urlOriginal = `${CHEAPSHARK_URL}/deals?${params.toString()}`;
  const urlComProxy = `${CORS_PROXY}${encodeURIComponent(urlOriginal)}`;
  
  const resposta = await fetch(urlComProxy);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as ofertas. Tente novamente.");
  }

  return resposta.json();
}

export async function buscarLojas() {
  const urlOriginal = `${CHEAPSHARK_URL}/stores`;
  const urlComProxy = `${CORS_PROXY}${encodeURIComponent(urlOriginal)}`;

  const resposta = await fetch(urlComProxy);
  if (!resposta.ok) throw new Error("Falha ao carregar as lojas.");
  return resposta.json();
}

export async function buscarCotacaoUSDparaBRL() {
  const resposta = await fetch(CAMBIO_URL);
  if (!resposta.ok) throw new Error("Não foi possível obter a cotação do dólar.");
  
  const dados = await resposta.json();
  const usdbrl = dados.USDBRL;

  if (!usdbrl || !usdbrl.bid) throw new Error("Resposta de cotação inválida.");

  return {
    taxa: Number(usdbrl.bid),
    atualizadoEm: usdbrl.create_date,
  };
}