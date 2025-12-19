const router = require("express").Router();
const { listProducts, productPage, cartPage, addToCart, removeFromCart } = require("../controllers/product.controller");

router.get("/", listProducts);
router.get("/p/:id", productPage);

router.get("/cart", cartPage);
router.post("/cart/add/:id", addToCart);
router.post("/cart/remove/:id", removeFromCart);

router.get("/success", (req, res) => {
  res.clearCookie("cart");
  res.render("shop/success", { title: "Sucesso" });
});
router.get("/cancel", (req, res) => res.render("shop/cancel", { title: "Cancelado" }));

module.exports = router;
