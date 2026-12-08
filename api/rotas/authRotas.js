const express = require("express");
const { login } = require("../controlador/authControl");

const router = express.Router();
router.post("/login", login);

module.exports = router;
