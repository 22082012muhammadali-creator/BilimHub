const express = require("express");
const router = express.Router();
const quizController = require("../controller/quizController");
const { authenticate, authenticateOptional } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/quizzes", quizController.getAll);
router.post("/quizzes/:id/submit", authenticateOptional, quizController.submit);
router.get("/quizzes/results", authenticate, authorize("admin"), quizController.getAllResults);
router.get("/quizzes/results/my", authenticate, quizController.getMyResults);

module.exports = router;
