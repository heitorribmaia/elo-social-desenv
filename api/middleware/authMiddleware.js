const { supabase } = require("../config/database");

// Protege rotas: exige "Authorization: Bearer <token>" válido.
async function authMiddleware(req, res, next) {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
        return res.status(401).json({ erro: "Token não informado. Faça login." });
    }
    const token = cabecalho.slice(7).trim();

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
        return res.status(401).json({ erro: "Token inválido ou expirado." });
    }

    req.user = data.user;
    req.token = token;
    next();
}

module.exports = authMiddleware;
