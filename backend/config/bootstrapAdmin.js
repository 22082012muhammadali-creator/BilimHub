const { fn, col, where } = require("sequelize");
const { sequelize, User } = require("../models");

async function bootstrapAdmin() {
  const username = process.env.ADMIN_USERNAME && process.env.ADMIN_USERNAME.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD must be set in backend .env");
  }

  const existingUser = await User.findOne({
    where: where(fn("LOWER", col("username")), username.toLowerCase()),
  });

  if (existingUser) {
    if (existingUser.role !== "admin" || !existingUser.isActive) {
      throw new Error("Configured admin username exists but is not an active admin; existing data was not changed");
    }
    return { created: false };
  }

  const emailName = username
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");

  if (!emailName) {
    throw new Error("ADMIN_USERNAME must contain at least one letter or number");
  }

  const [admin, created] = await User.findOrCreate({
    where: { username },
    defaults: {
      fullName: "BilimHub Administrator",
      username,
      email: `${emailName}@bilimhub.uz`,
      phone: "",
      password,
      role: "admin",
      isActive: true,
    },
  });

  if (!created && (admin.role !== "admin" || !admin.isActive)) {
    throw new Error("Configured admin username exists but is not an active admin; existing data was not changed");
  }

  return { created };
}

module.exports = bootstrapAdmin;

if (require.main === module) {
  (async () => {
    try {
      await sequelize.authenticate();
      const result = await bootstrapAdmin();
      console.log(result.created ? "Admin account created." : "Admin account already exists; no changes made.");
    } catch (error) {
      console.error("Admin bootstrap failed:", error.message);
      process.exitCode = 1;
    } finally {
      await sequelize.close();
    }
  })();
}
