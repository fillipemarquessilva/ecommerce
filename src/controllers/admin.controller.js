const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

exports.dashboard = async (req, res) => {
  const [users, products, orders] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments()
  ]);
  res.render("admin/dashboard", { title: "Admin", stats: { users, products, orders } });
};

// Usuários
exports.listUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.render("admin/users", { title: "Usuários", users });
};

exports.createAttendant = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).send("Preencha nome, email e senha.");

  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) return res.status(400).send("Email já cadastrado.");

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ name, email, passwordHash, role: "ATTENDANT" });
  res.redirect("/admin/users");
};

exports.toggleUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).send("Usuário não encontrado");
  if (user.role === "ADMIN") return res.status(400).send("Não pode desativar ADMIN.");
  user.active = !user.active;
  await user.save();
  res.redirect("/admin/users");
};

// Produtos
exports.listProducts = async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).lean();
  res.render("admin/products", { title: "Produtos", products });
};

exports.newProductForm = (req, res) => res.render("admin/product-new", { title: "Novo Produto" });

exports.createProduct = async (req, res) => {
  const { title, description, price } = req.body;
  const priceCents = Math.round(Number(price) * 100);
  if (!title || !description || !Number.isFinite(priceCents)) return res.status(400).send("Dados inválidos.");

  const images = (req.files || []).map(f => `/uploads/${f.filename}`);
  await Product.create({ title, description, priceCents, images, active: true });
  res.redirect("/admin/products");
};

exports.editProductForm = async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) return res.status(404).send("Produto não encontrado");
  res.render("admin/product-edit", { title: "Editar Produto", product, price: (product.priceCents/100).toFixed(2) });
};

exports.updateProduct = async (req, res) => {
  const { title, description, price, active } = req.body;
  const updates = {
    title,
    description,
    active: active === "on"
  };
  if (price !== undefined && price !== "") updates.priceCents = Math.round(Number(price) * 100);

  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).send("Produto não encontrado");

  Object.assign(product, updates);

  // anexar novas imagens (mantém antigas)
  const newImgs = (req.files || []).map(f => `/uploads/${f.filename}`);
  if (newImgs.length) product.images = [...(product.images || []), ...newImgs];

  await product.save();
  res.redirect("/admin/products");
};

exports.deleteProductImage = async (req, res) => {
  const { id, idx } = req.params;
  const product = await Product.findById(id);
  if (!product) return res.status(404).send("Produto não encontrado");
  const i = Number(idx);
  if (Number.isNaN(i)) return res.status(400).send("Índice inválido");
  product.images.splice(i, 1);
  await product.save();
  res.redirect(`/admin/products/${id}/edit`);
};

// Pedidos
exports.listOrders = async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate("userId", "name email").lean();
  const fmt = (c) => (c/100).toFixed(2);
  orders.forEach(o => o.totalBRL = fmt(o.totalCents));
  res.render("admin/orders", { title: "Pedidos", orders });
};
