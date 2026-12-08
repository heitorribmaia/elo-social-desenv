const { clienteDoUsuario } = require("../config/database");

// GET /painel  ->  a ONG de quem está logado
async function minhaOng(req, res) {
    try {
        const cliente = clienteDoUsuario(req.token);
        const { data, error } = await cliente
            .from("ongs")
            .select("id, nome, bairro, area, descricao, contato, status, projetos(id, nome)")
            .eq("user_id", req.user.id)
            .maybeSingle();
        if (error) throw error;
        if (!data) {
            return res.status(404).json({ erro: "Nenhuma ONG ligada a esta conta." });
        }
        res.json(data);
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

// PUT /painel  { nome, bairro, area, descricao, contato }
async function atualizar(req, res) {
    try {
        const { nome, bairro, area, descricao, contato } = req.body;
        if (!nome || !bairro || !area || !descricao || !contato) {
            return res.status(400).json({ erro: "Preencha todos os campos." });
        }

        const cliente = clienteDoUsuario(req.token);
        const { data, error } = await cliente
            .from("ongs")
            .update({ nome, bairro, area, descricao, contato })
            .eq("user_id", req.user.id)
            .select("id, nome, bairro, area")
            .maybeSingle();
        if (error) throw error;
        if (!data) {
            return res.status(404).json({ erro: "ONG não encontrada ou ainda não aprovada." });
        }
        res.json(data);
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

// POST /painel/projetos  { nome }
async function adicionarProjeto(req, res) {
    try {
        const { nome } = req.body;
        if (!nome) {
            return res.status(400).json({ erro: "Informe o nome do projeto." });
        }

        const cliente = clienteDoUsuario(req.token);
        const { data: ong } = await cliente
            .from("ongs").select("id").eq("user_id", req.user.id).maybeSingle();
        if (!ong) {
            return res.status(404).json({ erro: "ONG não encontrada." });
        }

        const { data, error } = await cliente
            .from("projetos")
            .insert({ ong_id: ong.id, nome: nome })
            .select("id, nome")
            .single();
        if (error) throw error;
        res.status(201).json(data);
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

// DELETE /painel/projetos/:id
async function removerProjeto(req, res) {
    try {
        const cliente = clienteDoUsuario(req.token);
        const { data, error } = await cliente
            .from("projetos").delete().eq("id", req.params.id).select("id");
        if (error) throw error;
        if (data.length === 0) {
            return res.status(404).json({ erro: "Projeto não encontrado." });
        }
        res.json({ mensagem: "Projeto removido." });
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

module.exports = { minhaOng, atualizar, adicionarProjeto, removerProjeto };
