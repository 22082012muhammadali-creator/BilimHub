const express = require("express");
const router = express.Router();
const authController = require("../controller/authController");
const { authenticate } = require("../middleware/auth");

router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/logout", authenticate, authController.logout);
router.get("/auth/me", authenticate, authController.me);
router.patch("/auth/me", authenticate, authController.updateProfile);
router.get("/students/profile", authenticate, authController.me);
router.put("/students/profile", authenticate, authController.updateProfile);

module.exports = router;
