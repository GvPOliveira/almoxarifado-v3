// Interatividade da tela "Saldo por filial" (sem chamadas à API).
//
// Este arquivo cria o objeto StockUI, que o seu stock.js usa para desenhar a tela:
//
//   StockUI.setBranches(filiais)
//       Preenche o <select id="branch-select">. Recebe a lista do GET /branches como veio da API:
//       [{ code: "001", name: "Filial Centro" }, ...]
//
//   StockUI.setLoading(true)
//       Mostra "Carregando..." e trava o select enquanto a busca acontece.
//
//   StockUI.renderStock(produtosDaFilial, produtos)
//       Desenha a tabela e os totais. Recebe as duas listas como vieram da API:
//         produtosDaFilial: GET /branches/{code}/products → [{ productCode, branchCode, location, quantity }]
//         produtos (opcional, para mostrar o nome): GET /products → [{ code, name }]
//       Também destrava o select e libera o campo de busca.
//
//   StockUI.reset()
//       Volta ao estado inicial ("Nenhuma filial selecionada"). Use quando o select voltar para "".
//
//   StockUI.showMessage("error", texto)  /  StockUI.clearMessage()
//       Mostra ou esconde a mensagem do <div id="stock-message">.
//
// Para saber quando a filial muda, escute o "change" do <select id="branch-select"> no seu stock.js.
// A busca por produto (campo #product-search) é toda feita aqui, sem chamar a API.

const StockUI = (() => {
    const branchSelect = document.getElementById("branch-select");
    const searchInput = document.getElementById("product-search");
    const message = document.getElementById("stock-message");
    const summary = document.getElementById("stock-summary");
    const empty = document.getElementById("stock-empty");
    const tableWrap = document.getElementById("stock-table");
    const rows = document.getElementById("stock-rows");

    // Itens já juntados com o nome do produto: [{ code, name, location, quantity }]
    let currentItems = [];

    function setBranches(branches) {
        branchSelect.length = 1; // mantém só o "Selecione a filial"
        for (const branch of branches) {
            const option = document.createElement("option");
            option.value = branch.code;
            option.textContent = branch.code + " - " + branch.name;
            branchSelect.append(option);
        }
    }

    function setLoading(loading) {
        branchSelect.disabled = loading;
        if (loading) {
            summary.hidden = true;
            showEmpty("Carregando saldo...", "Buscando os produtos da filial.");
        }
    }

    function renderStock(branchProducts, products = []) {
        const names = new Map(products.map(product => [product.code, product.name]));
        currentItems = branchProducts.map(branchProduct => ({
            code: branchProduct.productCode,
            name: names.get(branchProduct.productCode) ?? "",
            location: branchProduct.location,
            quantity: branchProduct.quantity
        }));

        branchSelect.disabled = false;
        searchInput.disabled = false;
        updateSummary();
        renderRows();
    }

    function reset() {
        currentItems = [];
        branchSelect.disabled = false;
        searchInput.value = "";
        searchInput.disabled = true;
        summary.hidden = true;
        showEmpty("Nenhuma filial selecionada", "Escolha uma filial para ver o saldo dos produtos.");
    }

    function showMessage(type, text) {
        message.className = "message message-" + type;
        message.textContent = text;
        message.hidden = false;
    }

    function clearMessage() {
        message.hidden = true;
        message.textContent = "";
    }

    // ===== Desenho da tabela =====

    function renderRows() {
        if (currentItems.length === 0) {
            const link = document.createElement("a");
            link.href = "/pages/branch-products/branch-products.html";
            link.textContent = "Vincular produto";
            showEmpty("Nenhum produto vinculado a esta filial", "Vincule produtos em ", link, ".");
            return;
        }

        const term = searchInput.value.trim().toLowerCase();
        const visible = term === ""
            ? currentItems
            : currentItems.filter(item =>
                item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));

        if (visible.length === 0) {
            showEmpty("Nenhum produto encontrado", "Nada corresponde a \"" + searchInput.value.trim() + "\" nesta filial.");
            return;
        }

        empty.hidden = true;
        tableWrap.hidden = false;
        rows.replaceChildren(...visible.map(rowFor));
    }

    function rowFor(item) {
        const row = document.createElement("tr");

        const codeCell = document.createElement("td");
        const code = document.createElement("span");
        code.className = "code";
        code.textContent = item.code;
        codeCell.append(code);

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name || "—";

        const locationCell = document.createElement("td");
        if (item.location) {
            locationCell.textContent = item.location;
        } else {
            const noLocation = document.createElement("span");
            noLocation.className = "stock-location-empty";
            noLocation.textContent = "Sem localização";
            locationCell.append(noLocation);
        }

        const quantityCell = document.createElement("td");
        quantityCell.className = "number";
        if (item.quantity > 0) {
            const quantity = document.createElement("span");
            quantity.className = "stock-quantity";
            quantity.textContent = item.quantity;
            quantityCell.append(quantity);
        } else {
            const zero = document.createElement("span");
            zero.className = "stock-quantity-zero";
            const badge = document.createElement("span");
            badge.className = "badge badge-pending";
            badge.textContent = "sem saldo";
            zero.append(badge, "0");
            quantityCell.append(zero);
        }

        row.append(codeCell, nameCell, locationCell, quantityCell);
        return row;
    }

    function updateSummary() {
        const withStock = currentItems.filter(item => item.quantity > 0).length;
        summary.querySelector('[data-metric="total"]').textContent = currentItems.length;
        summary.querySelector('[data-metric="with-stock"]').textContent = withStock;
        summary.querySelector('[data-metric="without-stock"]').textContent = currentItems.length - withStock;
        summary.hidden = false;
    }

    function showEmpty(title, ...content) {
        tableWrap.hidden = true;
        rows.replaceChildren();
        const strong = document.createElement("strong");
        strong.textContent = title;
        empty.replaceChildren(strong, ...content);
        empty.hidden = false;
    }

    searchInput.addEventListener("input", renderRows);

    return {setBranches, setLoading, renderStock, reset, showMessage, clearMessage};
})();
