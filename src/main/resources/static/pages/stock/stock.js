// Seu JS da tela "Saldo por filial": aqui ficam as chamadas à API.
// As funções de tela estão no stock-ui.js (objeto StockUI); leia o comentário do topo de lá.
//
// Roteiro:
// 1. Ao abrir a página: buscar as filiais (GET /branches) e entregar para StockUI.setBranches.
//    Os produtos (GET /products), usados só para mostrar o nome, também podem ser buscados uma vez aqui.
// 2. No "change" do <select id="branch-select">:
//    - valor vazio → StockUI.reset()
//    - com filial → StockUI.clearMessage(), StockUI.setLoading(true),
//      buscar GET /branches/{code}/products (lembre do encodeURIComponent no código)
//      e entregar o resultado para StockUI.renderStock(produtosDaFilial, produtos).
// 3. Erro: a API responde { "message": "..." }. Mostre com StockUI.showMessage("error", ...)
//    e volte a tela com StockUI.reset().
