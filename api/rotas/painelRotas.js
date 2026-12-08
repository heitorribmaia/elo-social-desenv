const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { minhaOng, atualizar, adicionarProjeto, removerProjeto } = require("../controlador/painelControl");

const router = express.Router();

router.use(authMiddleware); // tudo daqui exige login

router.get("/", minhaOng);
router.put("/", atualizar);
router.post("/projetos", adicionarProjeto);
router.delete("/projetos/:id", removerProjeto);

module.exports = router;
