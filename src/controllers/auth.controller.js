const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { signToken } = require("../middlewares/auth");

exports.showLogin = (req, res) => res.render("auth/login", { title: "Login" });

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !user.active) return res.status(401).render("auth/login", { error: "Credenciais inválidas" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).render("auth/login", { error: "Credenciais inválidas" });

  const token = signToken(user);
  res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
  return res.redirect("/");
};

exports.logout = (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
};

// Rota opcional só para criar o admin inicial. Remova em produção.
exports.seedAdmin = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).send("Informe name, email e password.");

  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) return res.status(400).send("Já existe usuário com esse email.");

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ name, email, passwordHash, role: "ADMIN" });
  res.send("✅ ADMIN criado.");
};
