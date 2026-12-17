const express = require("express");
const router = express.Router();
const lessonController = require("../controller/lessonController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/lessons/course/:courseId", lessonController.getByCourse);
router.post("/lessons", authenticate, authorize("admin", "teacher"), lessonController.create);
router.put("/lessons/:id", authenticate, authorize("admin", "teacher"), lessonController.update);
router.delete("/lessons/:id", authenticate, authorize("admin"), lessonController.remove);

module.exports = router;
