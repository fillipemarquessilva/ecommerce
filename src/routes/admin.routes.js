const router = require("express").Router();
const upload = require("../middlewares/upload");
const { requireAuth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/roles");
const admin = require("../controllers/admin.controller");

router.use(requireAuth, requireRole("ADMIN"));

router.get("/admin", admin.dashboard);

// atendentes / usuários
router.get("/admin/users", admin.listUsers);
router.post("/admin/users/attendant", admin.createAttendant);
router.post("/admin/users/:id/toggle", admin.toggleUser);

// produtos
router.get("/admin/products", admin.listProducts);
router.get("/admin/products/new", admin.newProductForm);
router.post("/admin/products", upload.array("images", 6), admin.createProduct);

router.get("/admin/products/:id/edit", admin.editProductForm);
router.post("/admin/products/:id", upload.array("images", 6), admin.updateProduct);
router.post("/admin/products/:id/image/:idx/delete", admin.deleteProductImage);

// pedidos
router.get("/admin/orders", admin.listOrders);

module.exports = router;
