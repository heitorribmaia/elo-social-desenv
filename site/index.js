let idSelecionado = null;

let ongsVisiveis = ongs;

let divMarcadores = document.getElementById("marcadores");
let divLista = document.getElementById("lista");
let campoBusca = document.getElementById("campo-busca");

function calcularPosicao(ong) {
    let x = (ong.lon - LON_MIN) / (LON_MAX - LON_MIN) * 100;
    let y = (LAT_TOPO - ong.lat) / (LAT_TOPO - LAT_BASE) * 100;
    return { x: x, y: y };
}

function desenhar(lista) {
    divMarcadores.textContent = "";
    divLista.textContent = "";

    if (lista.length === 0) {
        let aviso = document.createElement("p");
        aviso.textContent = "Nenhuma ONG encontrada para essa busca.";
        aviso.setAttribute("class", "texto-suave");
        divLista.appendChild(aviso);
        return;
    }

    lista.forEach(function (ong) {

        let pino = document.createElement("img");
        let pos = calcularPosicao(ong);
        pino.setAttribute("alt", ong.nome);
        pino.setAttribute("title", ong.nome);
        pino.style.left = pos.x + "%";
        pino.style.top = pos.y + "%";

        if (ong.id === idSelecionado) {
            pino.setAttribute("src", "pino-ativo.png");
            pino.setAttribute("class", "marcador marcador-ativo");
        } else {
            pino.setAttribute("src", "pino.png");
            pino.setAttribute("class", "marcador");
        }
        pino.onclick = function () {
            selecionar(ong.id);
        };
        divMarcadores.appendChild(pino);

        let item = document.createElement("div");
        if (ong.id === idSelecionado) {
            item.setAttribute("class", "item-lista selecionado");
        } else {
            item.setAttribute("class", "item-lista");
        }

        let titulo = document.createElement("h3");
        titulo.textContent = ong.nome;
        let detalhe = document.createElement("p");
        detalhe.textContent = ong.bairro + " - " + ong.area;

        item.appendChild(titulo);
        item.appendChild(detalhe);
        item.onclick = function () {
            selecionar(ong.id);
        };
        divLista.appendChild(item);
    });
}

function selecionar(id) {
    idSelecionado = id;
    let ong = buscarOngPorId(id);

    document.getElementById("cartao-nome").textContent = ong.nome;
    document.getElementById("cartao-bairro").textContent = "Bairro: " + ong.bairro;
    document.getElementById("cartao-area").textContent = "Área de atuação: " + ong.area;

    document.getElementById("cartao-link").setAttribute("href", "ong.html?id=" + ong.id);

    document.getElementById("dica").style.display = "none";
    document.getElementById("detalhes").style.display = "block";

    desenhar(ongsVisiveis);
}

function buscar() {
    let termo = campoBusca.value.toLowerCase();
    let encontradas = [];

    for (let i = 0; i < ongs.length; i++) {
        let texto = (ongs[i].nome + " " + ongs[i].bairro + " " + ongs[i].area).toLowerCase();
        if (texto.indexOf(termo) !== -1) {
            encontradas.push(ongs[i]);
        }
    }
    ongsVisiveis = encontradas;

    let aindaVisivel = false;
    for (let i = 0; i < encontradas.length; i++) {
        if (encontradas[i].id === idSelecionado) {
            aindaVisivel = true;
        }
    }
    if (aindaVisivel === false) {
        idSelecionado = null;
        document.getElementById("dica").style.display = "block";
        document.getElementById("detalhes").style.display = "none";
    }

    desenhar(encontradas);
}

document.getElementById("botao-buscar").onclick = buscar;

campoBusca.onkeydown = function (e) {
    if (e.key === "Enter") {
        buscar();
    }
};

document.getElementById("botao-limpar").onclick = function () {
    campoBusca.value = "";
    buscar();
};

window.onload = async function () {
    try {
        ongs = await chamarApi("GET", "/ongs");
        ongsVisiveis = ongs;
        desenhar(ongs);
    } catch (erro) {
        let aviso = document.createElement("p");
        aviso.textContent = erro.message;
        aviso.setAttribute("class", "erro");
        divLista.appendChild(aviso);
    }
};