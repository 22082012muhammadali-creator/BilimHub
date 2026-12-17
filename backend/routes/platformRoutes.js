const express = require("express");
const router = express.Router();
const platformController = require("../controller/platformController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

router.get("/stats", platformController.getStats);
router.post("/consultations", platformController.createConsultation);
router.get("/consultations", authenticate, authorize("admin"), platformController.getConsultations);
router.get("/admin/stats", authenticate, authorize("admin"), platformController.getStats);

module.exports = router;
