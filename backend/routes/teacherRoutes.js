const express = require("express");
const router = express.Router();
const teacherController = require("../controller/teacherController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/teachers", teacherController.getAll);
router.get("/teachers/:id/courses", teacherController.getCourses);
router.get("/teachers/:id", teacherController.getById);
router.post("/teachers", authenticate, authorize("admin"), teacherController.create);
router.put("/teachers/:id", authenticate, authorize("admin"), teacherController.update);
router.delete("/teachers/:id", authenticate, authorize("admin"), teacherController.remove);
router.get("/admin/teachers", authenticate, authorize("admin"), teacherController.getAll);

module.exports = router;
