const branchSelect = document.getElementById("branch-select");
let products = [];

branchSelect.addEventListener("change", loadBranchProducts);

async function loadBranches() {
    const getBranches = await fetch("/branches");
    if (!getBranches.ok) {
        StockUI.showMessage("error", "Não foi possivel carregar as filiais.")
    } else {
        const branches = await getBranches.json();
        StockUI.setBranches(branches);
    }
}

async function loadProducts() {
    const getProducts = await fetch("/products");
    if (!getProducts.ok) {
        StockUI.showMessage("error", "Não foi possivel carregar os produtos.")
    } else {
        products = await getProducts.json();
    }
}

async function loadBranchProducts() {
    const codeBranch = branchSelect.value;
    if (codeBranch === "") {
        StockUI.reset();
        return;
    }
    StockUI.clearMessage();
    StockUI.setLoading(true);
    const response = await fetch(`/branches/${encodeURIComponent(codeBranch)}/products`)
    if (response.ok) {
        const branchProducts = await response.json();
        StockUI.renderStock(branchProducts, products);
    } else {
        const error = await response.json();
        StockUI.showMessage("error", error.message);
        StockUI.reset();
    }
}

loadBranches();
loadProducts();