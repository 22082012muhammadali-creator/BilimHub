const express = require("express");
const router = express.Router();
const enrollmentController = require("../controller/enrollmentController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/enrollments", authenticate, authorize("admin"), enrollmentController.getAll);
router.get("/enrollments/my", authenticate, authorize("student"), enrollmentController.getMy);
router.get("/enrollments/my-courses", authenticate, authorize("student"), enrollmentController.getMy);
router.get("/students/my-courses", authenticate, authorize("student"), enrollmentController.getMy);
router.get("/students/history", authenticate, authorize("student"), enrollmentController.getMy);
router.post("/enrollments", authenticate, authorize("student"), enrollmentController.create);
router.patch("/enrollments/:id", authenticate, authorize("admin"), enrollmentController.update);
router.get("/admin/enrollments", authenticate, authorize("admin"), enrollmentController.getAll);

module.exports = router;
