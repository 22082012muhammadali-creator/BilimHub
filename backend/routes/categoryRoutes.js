const express = require("express");
const router = express.Router();
const categoryController = require("../controller/categoryController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/categories", categoryController.getAll);
router.get("/admin/categories", authenticate, authorize("admin"), categoryController.getAll);
router.post("/admin/categories", authenticate, authorize("admin"), categoryController.create);
router.put("/categories/:id", authenticate, authorize("admin"), categoryController.update);
router.delete("/admin/categories/:id", authenticate, authorize("admin"), categoryController.remove);

module.exports = router;
