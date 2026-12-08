const { supabase } = require("../config/database");

// POST /auth/login  { email, senha }  ->  { access_token }
async function login(req, res) {
    try {
        const { email, senha } = req.body;
        if (!email || !senha) {
            return res.status(400).json({ erro: "Informe e-mail e senha." });
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: senha
        });
        if (error) {
            return res.status(401).json({ erro: "E-mail ou senha incorretos." });
        }

        res.json({ access_token: data.session.access_token });
    } catch (erro) {
        console.error(erro.message);
        res.status(500).json({ erro: "Erro interno." });
    }
}

module.exports = { login };
