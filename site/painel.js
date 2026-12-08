let ongAtual = null;
let formPainel = document.forms.painel;
let listaProjetos = document.getElementById("lista-projetos");
let mensagemPainel = document.getElementById("mensagem-painel");

function mostrarSemAcesso(titulo, texto) {
    document.getElementById("painel").style.display = "none";
    document.getElementById("sem-acesso").style.display = "block";
    document.getElementById("sem-acesso-titulo").textContent = titulo;
    document.getElementById("sem-acesso-texto").textContent = texto;
}

function mostrarMensagemPainel(texto, classe) {
    mensagemPainel.setAttribute("class", classe);
    mensagemPainel.textContent = texto;
}

function atualizarResumo() {
    document.getElementById("painel-titulo").textContent = "Painel - " + ongAtual.nome;
    document.getElementById("resumo-area").textContent = ongAtual.area;
    document.getElementById("resumo-bairro").textContent = ongAtual.bairro;
    document.getElementById("resumo-projetos").textContent = ongAtual.projetos.length;
}

function desenharProjetos() {
    listaProjetos.textContent = "";
    ongAtual.projetos.forEach(function (projeto) {
        let item = document.createElement("li");
        let nome = document.createElement("span");
        nome.textContent = projeto.nome + " ";
        let botao = document.createElement("button");
        botao.setAttribute("type", "button");
        botao.setAttribute("class", "botao-claro botao-pequeno");
        botao.textContent = "Remover";
        botao.onclick = function () {
            removerProjeto(projeto);
        };
        item.appendChild(nome);
        item.appendChild(botao);
        listaProjetos.appendChild(item);
    });
    atualizarResumo();
}

async function salvar() {
    if (formPainel.nome.value.trim() === "" || formPainel.bairro.value.trim() === "" ||
        formPainel.descricao.value.trim() === "" || formPainel.contato.value.trim() === "") {
        mostrarMensagemPainel("Preencha todos os campos.", "erro");
        return;
    }
    try {
        let salva = await chamarApi("PUT", "/painel", {
            nome: formPainel.nome.value,
            bairro: formPainel.bairro.value,
            area: formPainel.area.value,
            descricao: formPainel.descricao.value,
            contato: formPainel.contato.value
        });
        ongAtual.nome = salva.nome;
        ongAtual.bairro = salva.bairro;
        ongAtual.area = salva.area;
        atualizarResumo();
        mostrarMensagemPainel("Alterações salvas!", "sucesso");
    } catch (erro) {
        mostrarMensagemPainel(erro.message, "erro");
    }
}

async function adicionarProjeto() {
    let campo = document.getElementById("novo-projeto");
    if (campo.value.trim() === "") {
        return;
    }
    try {
        let novo = await chamarApi("POST", "/painel/projetos", { nome: campo.value });
        ongAtual.projetos.push(novo);
        campo.value = "";
        desenharProjetos();
    } catch (erro) {
        mostrarMensagemPainel(erro.message, "erro");
    }
}

async function removerProjeto(projeto) {
    if (window.confirm("Remover o projeto \"" + projeto.nome + "\"?") === false) {
        return;
    }
    try {
        await chamarApi("DELETE", "/painel/projetos/" + projeto.id);
        ongAtual.projetos = ongAtual.projetos.filter(function (p) {
            return p.id !== projeto.id;
        });
        desenharProjetos();
    } catch (erro) {
        mostrarMensagemPainel(erro.message, "erro");
    }
}

window.onload = async function () {
    if (pegarToken() === null) {
        mostrarSemAcesso("Acesso não encontrado", "Entre pela Área da ONG para acessar o painel.");
        return;
    }

    try {
        ongAtual = await chamarApi("GET", "/painel");
    } catch (erro) {
        if (erro.status === 401) {
            sairDaConta();
            mostrarSemAcesso("Sessão expirada", "Entre novamente pela Área da ONG.");
        } else if (erro.status === 404) {
            mostrarSemAcesso("Nenhuma ONG nesta conta", "Esta conta não tem ONG vinculada.");
        } else {
            mostrarSemAcesso("Erro", erro.message);
        }
        return;
    }

    if (ongAtual.status !== "aprovada") {
        let situacao = "ainda está em análise pela equipe do EloSocial";
        if (ongAtual.status === "rejeitada") {
            situacao = "foi rejeitada pela equipe do EloSocial";
        }
        mostrarSemAcesso("Cadastro sem acesso ao painel", "O cadastro de " + ongAtual.nome + " " + situacao + ".");
        return;
    }

    formPainel.nome.value = ongAtual.nome;
    formPainel.bairro.value = ongAtual.bairro;
    formPainel.area.value = ongAtual.area;
    formPainel.descricao.value = ongAtual.descricao;
    formPainel.contato.value = ongAtual.contato;
    document.getElementById("link-publica").setAttribute("href", "ong.html?id=" + ongAtual.id);
    desenharProjetos();

    document.getElementById("botao-salvar").onclick = salvar;
    document.getElementById("botao-adicionar").onclick = adicionarProjeto;
    document.getElementById("botao-sair").onclick = function () {
        sairDaConta();
        document.location = "index.html";
    };
};
