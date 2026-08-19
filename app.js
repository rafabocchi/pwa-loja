if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(console.error);
    });
}

const STORAGE_KEY = "produtosLoja";
let produtos = [];
let deferredPrompt = null;

window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    const installBtn = document.getElementById("installBtn");
    if (installBtn) installBtn.hidden = false;
});

document.addEventListener("DOMContentLoaded", () => {
    carregaProdutos();
    renderizaProdutos();

    document.getElementById("produtoForm").addEventListener("submit", adicionarProduto);

    const installBtn = document.getElementById("installBtn");
    if (installBtn) {
        installBtn.addEventListener("click", async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            installBtn.hidden = true;
        });
    }
});

function carregaProdutos() {
    const dados = localStorage.getItem(STORAGE_KEY);
    produtos = dados ? JSON.parse(dados) : [];
}

function renderizaProdutos() {
    const lista = document.getElementById("produtoList");

    if (produtos.length === 0) {
        lista.innerHTML = '<p class="empty-message">Nenhum produto cadastrado.</p>';
        return;
    }

    lista.innerHTML = produtos.map(p => `
        <div class="produto-item">
            <img class="produto-imagem" src="${escapeHtml(p.imagem)}" alt="${escapeHtml(p.nome)}"
                 onerror="this.src='icone.png'">
            <div class="produto-info">
                <h3>${escapeHtml(p.nome)}</h3>
                <p class="descricao">${escapeHtml(p.descricao)}</p>
                <strong class="preco">R$ ${Number(p.preco).toFixed(2).replace(".", ",")}</strong>
                <div class="produto-actions">
                    <button class="btn btn-delete" onclick="deletarProduto('${p.id}')">Remover</button>
                </div>
            </div>
        </div>
    `).join("");
}

function toggleFormSection() {
    const formSection = document.getElementById("formSection");
    formSection.classList.toggle("visible");

    if (formSection.classList.contains("visible")) {
        document.getElementById("nomeProduto").focus();
    }
}

function mostrarNotificacao(mensagem) {
    const el = document.createElement("div");
    el.textContent = mensagem;
    el.className = "toast";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}

function salvarProdutos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(produtos));
}

function adicionarProduto(e) {
    e.preventDefault();

    const nome = document.getElementById("nomeProduto").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const preco = parseFloat(document.getElementById("preco").value);
    const imagem = document.getElementById("imagem").value.trim();

    if (!nome || !descricao || !imagem || Number.isNaN(preco) || preco < 0) {
        alert("Preencha todos os campos corretamente!");
        return;
    }

    const novoProduto = {
        id: Date.now().toString(),
        nome,
        descricao,
        preco,
        imagem,
        dataCriacao: new Date().toLocaleString("pt-BR")
    };

    produtos.push(novoProduto);
    salvarProdutos();

    document.getElementById("produtoForm").reset();
    toggleFormSection();
    renderizaProdutos();
    mostrarNotificacao("Produto adicionado com sucesso!");
}

function deletarProduto(id) {
    if (!confirm("Tem certeza que deseja remover este produto?")) return;

    produtos = produtos.filter(p => p.id !== id);
    salvarProdutos();
    renderizaProdutos();
    mostrarNotificacao("Produto removido com sucesso!");
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
}
