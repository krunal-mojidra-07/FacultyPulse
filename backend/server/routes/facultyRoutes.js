const express = require("express");

const {
  getFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
} = require("../controllers/facultyController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Read faculty
router.get("/", getFaculty);
router.get("/:id", getFacultyById);

// Admin-only management
router.post(
  "/",
  protect,
  authorize("admin"),
  createFaculty
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateFaculty
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteFaculty
);

module.exports = router;