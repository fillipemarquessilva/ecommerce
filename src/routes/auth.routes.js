const router = require("express").Router();
const { showLogin, login, logout, seedAdmin } = require("../controllers/auth.controller");

router.get("/login", showLogin);
router.post("/login", login);
router.post("/logout", logout);

// opcional: criar admin inicial (remova em produção)
router.post("/seed-admin", seedAdmin);

module.exports = router;
