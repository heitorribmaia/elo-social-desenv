let corpoTabela = document.getElementById("corpo-tabela");
let campoBuscaCatalogo = document.getElementById("busca-catalogo");
let seletorArea = document.getElementById("filtro-area");

function criarLinha(ong) {
    let linha = document.createElement("tr");

    function criarCelula(texto) {
        let celula = document.createElement("td");
        celula.textContent = texto;
        return celula;
    }

    linha.appendChild(criarCelula(ong.nome));
    linha.appendChild(criarCelula(ong.bairro));
    linha.appendChild(criarCelula(ong.area));

    let celulaLink = document.createElement("td");
    let link = document.createElement("a");
    link.textContent = "Ver página";
    link.setAttribute("href", "ong.html?id=" + ong.id);
    celulaLink.appendChild(link);
    linha.appendChild(celulaLink);

    return linha;
}

function filtrar() {
    let termo = campoBuscaCatalogo.value.toLowerCase();
    let areaEscolhida = seletorArea.value;

    corpoTabela.textContent = "";
    let contagem = 0;

    for (let i = 0; i < ongs.length; i++) {
        let ong = ongs[i];
        let texto = (ong.nome + " " + ong.bairro).toLowerCase();

        let passaTexto = texto.indexOf(termo) !== -1;
        let passaArea = (areaEscolhida === "" || ong.area === areaEscolhida);

        if (passaTexto && passaArea) {
            corpoTabela.appendChild(criarLinha(ong));
            contagem = contagem + 1;
        }
    }

    document.getElementById("contador").textContent =
        "Mostrando " + contagem + " de " + ongs.length + " ONGs";
}

document.getElementById("botao-filtrar").onclick = filtrar;
seletorArea.onchange = filtrar;
campoBuscaCatalogo.onkeydown = function (e) {
    if (e.key === "Enter") {
        filtrar();
    }
};

window.onload = async function () {
    try {
        ongs = await chamarApi("GET", "/ongs");
        filtrar();
    } catch (erro) {
        document.getElementById("contador").textContent = erro.message;
        document.getElementById("contador").setAttribute("class", "erro");
    }
};
