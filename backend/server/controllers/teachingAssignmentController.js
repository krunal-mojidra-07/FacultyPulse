const TeachingAssignment = require("../models/TeachingAssignment");

// GET all teaching assignments
const getTeachingAssignments = async (req, res) => {
  try {
    const filter =
      req.query.includeInactive === "true"
        ? {}
        : { isActive: true };

    const assignments = await TeachingAssignment.find(filter)
      .populate("faculty", "name employeeId email designation")
      .populate("subject", "name code credits")
      .populate("department", "name code")
      .sort({ academicYear: -1, semester: 1 });

    res.json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch teaching assignments",
      error: error.message,
    });
  }
};

// GET assignments by faculty
const getAssignmentsByFaculty = async (req, res) => {
  try {
    const assignments = await TeachingAssignment.find({
      faculty: req.params.facultyId,
      isActive: true,
    })
      .populate("faculty", "name employeeId email designation")
      .populate("subject", "name code credits")
      .populate("department", "name code")
      .sort({ academicYear: -1, semester: 1 });

    res.json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty assignments",
      error: error.message,
    });
  }
};

// GET single teaching assignment
const getTeachingAssignmentById = async (req, res) => {
  try {
    const assignment = await TeachingAssignment.findById(req.params.id)
      .populate("faculty", "name employeeId email designation")
      .populate("subject", "name code credits")
      .populate("department", "name code");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Teaching assignment not found",
      });
    }

    res.json({
      success: true,
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch teaching assignment",
      error: error.message,
    });
  }
};

// CREATE teaching assignment
const createTeachingAssignment = async (req, res) => {
  try {
    const {
      faculty,
      subject,
      department,
      semester,
      section,
      academicYear,
    } = req.body;

    if (!faculty || !subject || !department || !semester || !academicYear) {
      return res.status(400).json({
        success: false,
        message:
          "Faculty, subject, department, semester and academic year are required",
      });
    }

    const assignment = await TeachingAssignment.create({
      faculty,
      subject,
      department,
      semester,
      section,
      academicYear,
    });

    const populatedAssignment = await TeachingAssignment.findById(
      assignment._id
    )
      .populate("faculty", "name employeeId email designation")
      .populate("subject", "name code credits")
      .populate("department", "name code");

    res.status(201).json({
      success: true,
      message: "Teaching assignment created successfully",
      assignment: populatedAssignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create teaching assignment",
      error: error.message,
    });
  }
};

// UPDATE teaching assignment
const updateTeachingAssignment = async (req, res) => {
  try {
    const assignment = await TeachingAssignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Teaching assignment not found",
      });
    }

    const {
      faculty,
      subject,
      department,
      semester,
      section,
      academicYear,
      isActive,
    } = req.body;

    if (faculty !== undefined) assignment.faculty = faculty;
    if (subject !== undefined) assignment.subject = subject;
    if (department !== undefined) assignment.department = department;
    if (semester !== undefined) assignment.semester = semester;
    if (section !== undefined) assignment.section = section;
    if (academicYear !== undefined) assignment.academicYear = academicYear;
    if (isActive !== undefined) assignment.isActive = isActive;

    await assignment.save();

    const updatedAssignment = await TeachingAssignment.findById(
      assignment._id
    )
      .populate("faculty", "name employeeId email designation")
      .populate("subject", "name code credits")
      .populate("department", "name code");

    res.json({
      success: true,
      message: "Teaching assignment updated successfully",
      assignment: updatedAssignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update teaching assignment",
      error: error.message,
    });
  }
};

// DELETE / DEACTIVATE teaching assignment
const deleteTeachingAssignment = async (req, res) => {
  try {
    const assignment = await TeachingAssignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Teaching assignment not found",
      });
    }

    assignment.isActive = false;
    await assignment.save();

    res.json({
      success: true,
      message: "Teaching assignment deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to deactivate teaching assignment",
      error: error.message,
    });
  }
};

module.exports = {
  getTeachingAssignments,
  getAssignmentsByFaculty,
  getTeachingAssignmentById,
  createTeachingAssignment,
  updateTeachingAssignment,
  deleteTeachingAssignment,
};