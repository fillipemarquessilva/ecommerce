const router = require("express").Router();
const stripeRawBody = require("../middlewares/stripeRawBody");
const { handleStripeWebhook } = require("../controllers/webhook.controller");

router.post("/webhook/stripe", stripeRawBody, handleStripeWebhook);

module.exports = router;
