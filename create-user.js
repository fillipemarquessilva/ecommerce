require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/User");

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const passwordHash = await bcrypt.hash("123456", 10);

    const user = await User.create({
      name: "Cliente Teste",
      email: "cliente@teste.com",
      passwordHash,
      role: "CUSTOMER"
    });

    console.log("Usuário criado:", user.email);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
