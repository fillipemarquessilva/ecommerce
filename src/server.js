const app = require("./app");
const connectDB = require("./config/db");

const port = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(port, () => console.log(`✅ Rodando em ${process.env.APP_URL || "http://localhost:"+port}`));
  })
  .catch((e) => {
    console.error("❌ Erro ao iniciar:", e);
    process.exit(1);
  });
