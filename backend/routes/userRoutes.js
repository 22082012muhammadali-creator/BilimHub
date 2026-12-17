const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/users", authenticate, authorize("admin"), userController.getUsers);
router.get("/admin/students", authenticate, authorize("admin"), userController.getStudents);
router.delete("/users/:id", authenticate, authorize("admin"), userController.deleteUser);

module.exports = router;
