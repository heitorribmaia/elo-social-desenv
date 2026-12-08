// Conexão com o Supabase.
require("dotenv").config({ quiet: true });
const { createClient } = require("@supabase/supabase-js");

const url = process.env.SUPABASE_URL;
const chave = process.env.SUPABASE_ANON_KEY;

if (!url || !chave) {
    console.error("Preencha SUPABASE_URL e SUPABASE_ANON_KEY no arquivo .env");
    process.exit(1);
}

// Cliente comum (chave pública): leituras públicas e login.
const supabase = createClient(url, chave);

// Cliente com o token da pessoa logada: o RLS do banco passa a valer para ela.
function clienteDoUsuario(token) {
    return createClient(url, chave, {
        global: { headers: { Authorization: "Bearer " + token } }
    });
}

module.exports = { supabase, clienteDoUsuario };
