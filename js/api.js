const CHEAPSHARK_URL = "https://www.cheapshark.com/api/1.0";
const CAMBIO_URL = "https://economia.awesomeapi.com.br/json/last/USD-BRL";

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

  // CHAMADA DIRETA, SEM PROXY
  const urlOriginal = `${CHEAPSHARK_URL}/deals?${params.toString()}`;
  
  const resposta = await fetch(urlOriginal);
  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as ofertas. Tente novamente.");
  }
  return resposta.json();
}

export async function buscarLojas() {
  // CHAMADA DIRETA, SEM PROXY
  const urlOriginal = `${CHEAPSHARK_URL}/stores`;
  
  const resposta = await fetch(urlOriginal);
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