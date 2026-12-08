require("dotenv").config({ quiet: true });
require("./config/database"); // confere as chaves antes de subir

const path = require("path");
const express = require("express");
const cors = require("cors");

const authRotas = require("./rotas/authRotas");
const ongRotas = require("./rotas/ongRotas");
const painelRotas = require("./rotas/painelRotas");

const app = express();
const porta = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// A própria API entrega o site (pasta ../site).
app.use(express.static(path.join(__dirname, "..", "site")));

app.use("/auth", authRotas);
app.use("/ongs", ongRotas);
app.use("/painel", painelRotas);

app.listen(porta, function () {
    console.log("EloSocial rodando em http://localhost:" + porta);
});
