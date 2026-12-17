const express = require("express");
const router = express.Router();
const courseController = require("../controller/courseController");
const reviewController = require("../controller/reviewController");
const lessonController = require("../controller/lessonController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/courses", courseController.getAll);
router.get("/courses/search", courseController.getAll);
router.get("/courses/:id", courseController.getById);
router.post("/courses", authenticate, authorize("admin"), courseController.create);
router.put("/courses/:id", authenticate, authorize("admin"), courseController.update);
router.delete("/courses/:id", authenticate, authorize("admin"), courseController.remove);
router.get("/admin/courses", authenticate, authorize("admin"), courseController.getAll);

router.get("/courses/:courseId/reviews", reviewController.getByCourse);
router.post("/courses/:courseId/reviews", authenticate, authorize("student"), reviewController.create);
router.get("/courses/:courseId/lessons", lessonController.getByCourse);

module.exports = router;
