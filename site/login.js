let formLogin = document.forms.login;
let mensagemLogin = document.getElementById("mensagem-login");

async function entrar() {
    let email = formLogin.email.value.trim();
    let senha = formLogin.senha.value;

    if (email === "" || senha === "") {
        mensagemLogin.textContent = "Preencha o e-mail e a senha.";
        return;
    }

    let botao = document.getElementById("botao-entrar");
    botao.disabled = true;
    mensagemLogin.textContent = "";

    try {
        let resposta = await chamarApi("POST", "/auth/login", { email: email, senha: senha });
        guardarToken(resposta.access_token);
        document.location = "painel.html";
    } catch (erro) {
        mensagemLogin.textContent = erro.message;
        botao.disabled = false;
    }
}

document.getElementById("botao-entrar").onclick = entrar;
formLogin.senha.onkeydown = function (e) {
    if (e.key === "Enter") {
        entrar();
    }
};
