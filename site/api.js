let ENDERECO_API = "";
if (location.port !== "3000") {
    ENDERECO_API = "http://localhost:3000";
}

// Posição do mapa (limites da imagem mapa.png)
let LON_MIN = -38.65;
let LON_MAX = -38.40;
let LAT_TOPO = -3.68;
let LAT_BASE = -3.90;

let ongs = [];

function guardarToken(token) {
    sessionStorage.setItem("elosocial-token", token);
}

function pegarToken() {
    return sessionStorage.getItem("elosocial-token");
}

function sairDaConta() {
    sessionStorage.removeItem("elosocial-token");
}

// Chama a API. Devolve o JSON da resposta ou lança um Error com .status.
async function chamarApi(metodo, caminho, corpo) {
    let opcoes = { method: metodo, headers: {} };
    let token = pegarToken();

    if (token !== null) {
        opcoes.headers["Authorization"] = "Bearer " + token;
    }
    if (corpo !== undefined) {
        opcoes.headers["Content-Type"] = "application/json";
        opcoes.body = JSON.stringify(corpo);
    }

    let resposta;
    try {
        resposta = await fetch(ENDERECO_API + caminho, opcoes);
    } catch (erro) {
        let falha = new Error("Não foi possível falar com a API. Ela está ligada? (npm start)");
        falha.status = 0;
        throw falha;
    }

    let dados = null;
    try {
        dados = await resposta.json();
    } catch (erro) {
        dados = null;
    }

    if (!resposta.ok) {
        let mensagem = "Algo deu errado. Tente novamente.";
        if (dados !== null && dados.erro) {
            mensagem = dados.erro;
        }
        let falha = new Error(mensagem);
        falha.status = resposta.status;
        throw falha;
    }
    return dados;
}

function buscarOngPorId(id) {
    for (let i = 0; i < ongs.length; i++) {
        if (ongs[i].id == id) {
            return ongs[i];
        }
    }
    return null;
}

function pegarIdDaUrl() {
    let partes = document.URL.split("?id=");
    if (partes.length < 2) {
        return null;
    }
    return partes[1];
}

// Confere os 14 números e os dois dígitos verificadores do CNPJ.
// (A API confere de novo: o servidor é quem manda.)
function somenteDigitos(texto) {
    let resultado = "";
    for (let i = 0; i < texto.length; i++) {
        let letra = texto.charAt(i);
        if (letra >= "0" && letra <= "9") {
            resultado = resultado + letra;
        }
    }
    return resultado;
}

function calcularDigitoCnpj(base) {
    let pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let inicio = pesos.length - base.length;
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
        soma = soma + Number(base.charAt(i)) * pesos[inicio + i];
    }
    let resto = soma % 11;
    if (resto < 2) {
        return 0;
    }
    return 11 - resto;
}

function cnpjValido(texto) {
    let cnpj = somenteDigitos(texto);
    if (cnpj.length !== 14) {
        return false;
    }
    let todosIguais = true;
    for (let i = 1; i < 14; i++) {
        if (cnpj.charAt(i) !== cnpj.charAt(0)) {
            todosIguais = false;
        }
    }
    if (todosIguais) {
        return false;
    }
    let digito1 = calcularDigitoCnpj(cnpj.substring(0, 12));
    let digito2 = calcularDigitoCnpj(cnpj.substring(0, 12) + digito1);
    return cnpj.charAt(12) == digito1 && cnpj.charAt(13) == digito2;
}
