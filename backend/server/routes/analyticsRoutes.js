const express = require("express");

const {
  getOverview,
  getFacultyPerformance,
  getSemesterPerformance,
  getSubjectPerformance,
  getFeedbackTrend,
} = require("../controllers/analyticsController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All analytics APIs require authentication
router.use(protect);

// Only Admin and Faculty can access analytics
router.use(authorize("admin", "faculty"));

// Analytics endpoints
router.get("/overview", getOverview);
router.get("/faculty", getFacultyPerformance);
router.get("/trend", getFeedbackTrend);
router.get("/semester", getSemesterPerformance);
router.get("/subject", getSubjectPerformance);

module.exports = router;