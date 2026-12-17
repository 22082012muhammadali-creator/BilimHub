const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const { sequelize } = require("./models");
const { setupSwagger } = require("./swagger/swagger");
const { errorHandler } = require("./middleware/errorHandler");
const bootstrapAdmin = require("./config/bootstrapAdmin");

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);

app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/userRoutes"));
app.use("/api", require("./routes/teacherRoutes"));
app.use("/api", require("./routes/categoryRoutes"));
app.use("/api", require("./routes/courseRoutes"));
app.use("/api", require("./routes/lessonRoutes"));
app.use("/api", require("./routes/enrollmentRoutes"));
app.use("/api", require("./routes/quizRoutes"));
app.use("/api", require("./routes/platformRoutes"));

setupSwagger(app);

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint topilmadi" });
});
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await sequelize.authenticate();
  await sequelize.sync();
  await bootstrapAdmin();
  app.listen(PORT, () => {
    console.log(`BilimHub backend is running on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Backend start failed:", error.message);
    process.exit(1);
  });
}

module.exports = app;
