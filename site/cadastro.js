let form = document.forms.cadastro;
let caixaMensagens = document.getElementById("mensagens");

function mostrarMensagem(texto, classe) {
    let paragrafo = document.createElement("p");
    paragrafo.textContent = texto;
    paragrafo.setAttribute("class", classe);
    caixaMensagens.appendChild(paragrafo);
}

async function enviar() {
    caixaMensagens.textContent = "";
    caixaMensagens.style.display = "block";

    let erros = [];

    if (form.nome.value.trim().length < 3) {
        erros.push("Informe o nome da ONG (mínimo 3 letras).");
    }
    if (cnpjValido(form.cnpj.value) === false) {
        erros.push("CNPJ inválido. Confira os 14 números.");
    }
    let email = form.email.value;
    if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
        erros.push("Informe um e-mail válido.");
    }
    if (form.bairro.value.trim() === "") {
        erros.push("Informe o bairro.");
    }
    if (form.area.value === "") {
        erros.push("Escolha a área de atuação.");
    }
    if (form.descricao.value.trim().length < 20) {
        erros.push("A descrição precisa ter pelo menos 20 caracteres.");
    }
    if (form.aceite.checked === false) {
        erros.push("Marque a declaração de que as informações são verdadeiras.");
    }

    if (erros.length > 0) {
        erros.forEach(function (erro) {
            mostrarMensagem(erro, "erro");
        });
        return;
    }

    let botao = document.getElementById("botao-enviar");
    botao.disabled = true;

    try {
        let resposta = await chamarApi("POST", "/ongs", {
            nome: form.nome.value,
            cnpj: form.cnpj.value,
            contato: form.email.value,
            bairro: form.bairro.value,
            area: form.area.value,
            descricao: form.descricao.value
        });
        mostrarMensagem(resposta.mensagem, "sucesso");

        form.nome.value = "";
        form.cnpj.value = "";
        form.email.value = "";
        form.bairro.value = "";
        form.area.value = "";
        form.descricao.value = "";
        form.aceite.checked = false;
    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    }
    botao.disabled = false;
}

document.getElementById("botao-enviar").onclick = enviar;
