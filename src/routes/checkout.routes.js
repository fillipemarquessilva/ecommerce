const router = require("express").Router();
const { requireAuth } = require("../middlewares/auth");
const { createCheckout } = require("../controllers/checkout.controller");

router.post("/checkout", requireAuth, createCheckout);

module.exports = router;
