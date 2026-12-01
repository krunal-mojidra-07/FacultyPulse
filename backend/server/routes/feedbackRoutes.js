const express = require("express");

const {
  createFeedback,
  getFeedback,
} = require("../controllers/feedbackController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Students can submit feedback
router.post(
  "/",
  protect,
  authorize("student"),
  createFeedback
);

// Only admin and faculty can view feedback
router.get(
  "/",
  protect,
  authorize("admin", "faculty"),
  getFeedback
);

module.exports = router;