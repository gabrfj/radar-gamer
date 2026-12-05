# 🎮 Radar Gamer | Caça-Promoções

O **Radar Gamer** é uma aplicação web responsiva e acessível desenvolvida para encontrar as melhores promoções de jogos de PC. O projeto consome a API pública **CheapShark** para buscar ofertas em diversas lojas e utiliza a API **AwesomeAPI** para conversão de câmbio em tempo real, permitindo que o usuário visualize todos os preços em Reais (BRL) e filtre os jogos de acordo com o seu bolso.

## 🔗 Links do Projeto
* **Deploy (Site no ar):** [Acesse o Radar Gamer aqui](https://gabrfj.github.io/radar-gamer/)
* **Repositório:** [github.com/gabrfj/radar-gamer](https://github.com/gabrfj/radar-gamer)

## ✨ Funcionalidades

- **Consumo de APIs REST:** Requisições assíncronas (`fetch` e `async/await`) feitas **diretamente** para a CheapShark (aproveitando o suporte nativo a CORS) e para a AwesomeAPI.
- **Conversão de Moedas:** Integração em tempo real para converter os preços de Dólar (USD) para Real (BRL) na exibição dos cards.
- **Filtros Dinâmicos:** Busca por nome do jogo, preço mínimo/máximo (com conversão automática para dólar na API) e desconto mínimo.
- **Ordenação Client-Side:** Ordenação dos resultados por menor preço ou maior desconto diretamente no navegador.
- **Persistência de Dados:** Uso de `localStorage` para salvar as preferências de filtro do usuário, carregando-as automaticamente ao retornar ao site.
- **Feedback Visual:** Indicadores de carregamento (loading) e tratamento de erros com mensagens amigáveis.
- **Interface Responsiva:** Layout adaptável para celulares, tablets e desktops utilizando CSS Grid e Flexbox.
- **Acessibilidade:** Uso de HTML semântico, atributos `aria-live` para leitores de tela, navegação por teclado e contraste adequado.
- **Favicon Personalizado:** Ícone de controle (🎮) exibido na aba do navegador via SVG inline.

## 🛠️ Tecnologias Utilizadas

* **HTML5:** Estruturação semântica e acessível.
* **CSS3:** Estilização responsiva (Flexbox e Grid Layout), variáveis CSS e animações de loading.
* **JavaScript (ES6+):** Módulos, Arrow Functions, Promises, manipulação de DOM e estado.
* **[CheapShark API](https://apidocs.cheapshark.com/):** Dados de promoções de jogos.
* **[AwesomeAPI](https://docs.awesomeapi.com.br/):** Cotações de moedas em tempo real.

## 🚀 Como Executar o Projeto Localmente

1. Clone este repositório:
   git clone https://github.com/gabrfj/radar-gamer.git
2. Abra a pasta do projeto no seu editor de código (VS Code).
3. Para que os módulos JavaScript e as requisições `fetch` funcionem corretamente, é necessário rodar o projeto em um servidor local. 
   * Se estiver usando o VS Code, instale a extensão **Live Server**.
   * Clique com o botão direito no arquivo `index.html` e selecione **"Open with Live Server"**.
4. O projeto abrirá no seu navegador no endereço `http://127.0.0.1:5500/`.

## 📁 Estrutura do Projeto

* **`css/styles.css`**: Estilização (Tema Dark, Grid, Flexbox, Responsividade).
* **`js/api.js`**: Módulo de requisições (CheapShark e AwesomeAPI).
* **`js/main.js`**: Lógica de DOM, filtros, ordenação e localStorage.
* **`index.html`**: Estrutura HTML semântica.

## 📝 Notas Técnicas

* **Sobre o CORS:** Durante o desenvolvimento, foram testados proxies públicos (Cloudflare Workers, AllOrigins, CorsProxy) para contornar o bloqueio do navegador. No entanto, muitos apresentaram instabilidade, limites de requisição ou bloqueios da própria API. A solução definitiva foi remover o proxy e realizar a **chamada direta** do navegador para a API do CheapShark, que suporta CORS nativamente. Isso eliminou dependências externas e garantiu maior confiabilidade e velocidade ao projeto.

## 👤 Autor

Desenvolvido por **João Gabriel (gabrfj)** como parte da avaliação prática da disciplina de Desenvolvimento Front-End.