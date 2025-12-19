require("dotenv").config();
const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const { engine } = require("express-handlebars");
const { injectUser } = require("./middlewares/auth");

const authRoutes = require("./routes/auth.routes");
const shopRoutes = require("./routes/shop.routes");
const adminRoutes = require("./routes/admin.routes");
const checkoutRoutes = require("./routes/checkout.routes");
const webhookRoutes = require("./routes/webhook.routes");

const app = express();

// webhooks precisam vir ANTES do express.json (rota usa raw body)
app.use(webhookRoutes);

app.engine("hbs", engine({
  extname: ".hbs",
  defaultLayout: "main",
  layoutsDir: path.join(__dirname, "views/layouts"),
  partialsDir: path.join(__dirname, "views/partials"),
  helpers: {
    money: (cents) => (Number(cents || 0) / 100).toFixed(2),
    eq: (a, b) => String(a) === String(b),
    date: (d) => {
      try { return new Date(d).toLocaleString("pt-BR"); } catch { return ""; }
    }
  }
}));
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

app.use("/css", express.static(path.join(__dirname, "public/css")));
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(injectUser);

app.use(authRoutes);
app.use(shopRoutes);
app.use(checkoutRoutes);
app.use(adminRoutes);

app.use((req, res) => res.status(404).send("404"));

module.exports = app;
