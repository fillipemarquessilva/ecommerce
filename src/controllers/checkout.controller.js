const stripe = require("../config/stripe");
const Order = require("../models/Order");

function readCart(req) {
  try { return JSON.parse(req.cookies.cart || "[]"); } catch { return []; }
}

exports.createCheckout = async (req, res) => {
  const cart = readCart(req);
  if (!cart.length) return res.redirect("/cart");

  const totalCents = cart.reduce((s, i) => s + i.unitPriceCents * i.qty, 0);

  const order = await Order.create({
    userId: req.user._id,
    items: cart.map(i => ({
      productId: i.productId,
      title: i.title,
      unitPriceCents: i.unitPriceCents,
      qty: i.qty,
      image: i.image
    })),
    totalCents,
    status: "PENDING"
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: cart.map((i) => ({
      quantity: i.qty,
      price_data: {
        currency: "brl",
        unit_amount: i.unitPriceCents,
        product_data: { name: i.title }
      }
    })),
    success_url: `${process.env.APP_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.APP_URL}/cancel`,
    metadata: { orderId: String(order._id) }
  });

  order.stripeSessionId = session.id;
  await order.save();

  res.redirect(303, session.url);
};
