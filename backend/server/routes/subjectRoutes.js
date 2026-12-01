const express = require("express");

const {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} = require("../controllers/subjectController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Read
router.get("/", getSubjects);
router.get("/:id", getSubjectById);

// Admin management
router.post(
  "/",
  protect,
  authorize("admin"),
  createSubject
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateSubject
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteSubject
);

module.exports = router;