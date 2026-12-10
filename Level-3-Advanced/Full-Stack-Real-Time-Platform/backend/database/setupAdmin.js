require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const { sequelize } = require("../models");
const { User } = require("../models");

async function setupAdmin() {
  try {
    await sequelize.authenticate();
    const adminEmail = process.env.ADMIN_EMAIL || "admin@codveda.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";
    const adminName = process.env.ADMIN_NAME || "System Administrator";

    let admin = await User.findOne({ where: { email: adminEmail } });
    if (admin) {
      if (admin.role !== "admin") {
        admin.role = "admin";
        await admin.save();
      }
      console.log(`Admin account ensured: ${adminEmail} (id=${admin.id})`);
      return;
    }

    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      isActive: true,
    });
    console.log(`Admin account created: ${adminEmail} (id=${admin.id})`);
  } catch (err) {
    console.error("Setup failed:", err.message);
    process.exit(1);
  } finally {
    // Do not close the shared Sequelize connection; the server owns its lifecycle.
  }
}

module.exports = { setupAdmin };
