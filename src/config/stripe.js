const Stripe = require("stripe");

const key = process.env.STRIPE_SECRET_KEY;
if (!key) throw new Error("STRIPE_SECRET_KEY não definido no .env");

const stripe = new Stripe(key);

module.exports = stripe;
