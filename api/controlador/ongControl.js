const { supabase } = require("../config/database");
const { cnpjValido } = require("../utilitarios/cnpj");

const AREAS = ["Educação", "Assistência social", "Meio ambiente", "Saúde", "Cultura"];

// GET /ongs  ->  ONGs aprovadas
async function listar(req, res) {
    try {
        const { data, error } = await supabase
            .from("ongs")
            .select("id, nome, bairro, area, lat, lon")
            .eq("status", "aprovada")
            .order("nome");
        if (error) throw error;
        res.json(data);
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

// GET /ongs/:id  ->  uma ONG com seus projetos
async function buscar(req, res) {
    try {
        const { data, error } = await supabase
            .from("ongs")
            .select("id, nome, bairro, area, descricao, contato, projetos(id, nome)")
            .eq("id", req.params.id)
            .eq("status", "aprovada")
            .maybeSingle();
        if (error) throw error;
        if (!data) {
            return res.status(404).json({ erro: "ONG não encontrada." });
        }
        res.json(data);
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

// POST /ongs  ->  pedido de cadastro (fica "pendente" até a equipe aprovar)
async function criar(req, res) {
    try {
        const { nome, cnpj, bairro, area, descricao, contato } = req.body;

        if (!nome || !bairro || !descricao || !contato) {
            return res.status(400).json({ erro: "Preencha todos os campos." });
        }
        if (!cnpjValido(cnpj || "")) {
            return res.status(400).json({ erro: "CNPJ inválido." });
        }
        if (!AREAS.includes(area)) {
            return res.status(400).json({ erro: "Área de atuação inválida." });
        }
        if (descricao.length < 20) {
            return res.status(400).json({ erro: "A descrição precisa ter pelo menos 20 caracteres." });
        }

        const { error } = await supabase.from("ongs").insert({
            nome: nome,
            cnpj: cnpj.replace(/[^0-9]/g, ""),
            bairro: bairro,
            area: area,
            descricao: descricao,
            contato: contato
        });
        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({ erro: "Já existe um cadastro com esse CNPJ." });
            }
            throw error;
        }
        res.status(201).json({ mensagem: "Cadastro enviado! Aguarde a aprovação da equipe." });
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

module.exports = { listar, buscar, criar };
