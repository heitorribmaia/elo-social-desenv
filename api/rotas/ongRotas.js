const express = require("express");
const { listar, buscar, criar } = require("../controlador/ongControl");

const router = express.Router();
router.get("/", listar);
router.get("/:id", buscar);
router.post("/", criar);

module.exports = router;
