window.onload = async function () {

    let id = pegarIdDaUrl();
    let ong = null;

    try {
        ong = await chamarApi("GET", "/ongs/" + encodeURIComponent(id));
    } catch (erro) {
        ong = null;
    }

    if (ong === null) {
        document.getElementById("pagina-ong").style.display = "none";
        document.getElementById("nao-encontrada").style.display = "block";
        return;
    }

    document.title = "EloSocial - " + ong.nome;

    document.getElementById("ong-nome").textContent = ong.nome;
    document.getElementById("ong-area").textContent = ong.area;
    document.getElementById("ong-bairro").textContent = ong.bairro;
    document.getElementById("ong-descricao").textContent = ong.descricao;
    document.getElementById("ong-contato").textContent = "Contato: " + ong.contato;

    let listaProjetos = document.getElementById("ong-projetos");
    if (ong.projetos.length === 0) {
        let vazio = document.createElement("li");
        vazio.textContent = "Nenhum projeto cadastrado ainda.";
        listaProjetos.appendChild(vazio);
    }
    ong.projetos.forEach(function (projeto) {
        let item = document.createElement("li");
        item.textContent = projeto.nome;
        listaProjetos.appendChild(item);
    });
};
