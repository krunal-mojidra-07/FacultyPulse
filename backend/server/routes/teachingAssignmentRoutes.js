const express = require("express");

const {
  getTeachingAssignments,
  getAssignmentsByFaculty,
  getTeachingAssignmentById,
  createTeachingAssignment,
  updateTeachingAssignment,
  deleteTeachingAssignment,
} = require("../controllers/teachingAssignmentController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Read
router.get("/", getTeachingAssignments);

router.get(
  "/faculty/:facultyId",
  getAssignmentsByFaculty
);

router.get("/:id", getTeachingAssignmentById);

// Admin management
router.post(
  "/",
  protect,
  authorize("admin"),
  createTeachingAssignment
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateTeachingAssignment
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteTeachingAssignment
);

module.exports = router;