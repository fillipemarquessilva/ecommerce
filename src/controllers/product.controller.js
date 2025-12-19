const Product = require("../models/Product");

function readCart(req) {
  try { return JSON.parse(req.cookies.cart || "[]"); } catch { return []; }
}
function writeCart(res, cart) {
  res.cookie("cart", JSON.stringify(cart), { httpOnly: true, sameSite: "lax" });
}

exports.listProducts = async (req, res) => {
  const products = await Product.find({ active: true }).sort({ createdAt: -1 }).lean();
  res.render("shop/index", { title: "Loja", products });
};

exports.productPage = async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product || !product.active) return res.status(404).send("Produto não encontrado");
  res.render("shop/product", { title: product.title, product });
};

exports.cartPage = async (req, res) => {
  const cart = readCart(req);
  const totalCents = cart.reduce((s, i) => s + i.unitPriceCents * i.qty, 0);
  res.render("shop/cart", { title: "Carrinho", cart, total: (totalCents / 100).toFixed(2) });
};

exports.addToCart = async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product || !product.active) return res.status(404).send("Produto não encontrado");

  const cart = readCart(req);
  const idx = cart.findIndex(i => i.productId === String(product._id));
  if (idx >= 0) cart[idx].qty += 1;
  else cart.push({
    productId: String(product._id),
    title: product.title,
    unitPriceCents: product.priceCents,
    qty: 1,
    image: product.images?.[0] || null
  });

  writeCart(res, cart);
  res.redirect("/cart");
};

exports.removeFromCart = async (req, res) => {
  const cart = readCart(req).filter(i => i.productId !== String(req.params.id));
  writeCart(res, cart);
  res.redirect("/cart");
};
