let idSelecionado = null;

let ongsVisiveis = ongs;

let divLista = document.getElementById("lista");
let campoBusca = document.getElementById("campo-busca");

let mapa = L.map("mapa").setView([-3.7319, -38.5267], 12);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
}).addTo(mapa);

let camadaMarcadores = L.layerGroup().addTo(mapa);

let iconeNormal = L.icon({
    iconUrl: "pino.png",
    iconSize: [34, 34],
    iconAnchor: [17, 34]
});
let iconeAtivo = L.icon({
    iconUrl: "pino-ativo.png",
    iconSize: [46, 46],
    iconAnchor: [23, 46]
});

function ajustarMapa(lista) {
    if (lista.length === 0) {
        return;
    }
    let pontos = lista.map(function (ong) {
        return [ong.lat, ong.lon];
    });
    mapa.fitBounds(pontos, { padding: [50, 50], maxZoom: 14 });
}

function desenhar(lista) {
    camadaMarcadores.clearLayers();
    divLista.textContent = "";

    if (lista.length === 0) {
        let aviso = document.createElement("p");
        aviso.textContent = "Nenhuma ONG encontrada para essa busca.";
        aviso.setAttribute("class", "texto-suave");
        divLista.appendChild(aviso);
        return;
    }

    lista.forEach(function (ong) {

        let ativo = ong.id === idSelecionado;
        let marcador = L.marker([ong.lat, ong.lon], {
            title: ong.nome,
            alt: ong.nome,
            icon: ativo ? iconeAtivo : iconeNormal,
            zIndexOffset: ativo ? 1000 : 0
        });
        marcador.on("click", function () {
            selecionar(ong.id);
        });
        camadaMarcadores.addLayer(marcador);

        let item = document.createElement("div");
        if (ativo) {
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
    mapa.panTo([ong.lat, ong.lon]);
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
    ajustarMapa(encontradas);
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
        ajustarMapa(ongs);
    } catch (erro) {
        let aviso = document.createElement("p");
        aviso.textContent = erro.message;
        aviso.setAttribute("class", "erro");
        divLista.appendChild(aviso);
    }
};
