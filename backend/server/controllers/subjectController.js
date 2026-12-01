const Subject = require("../models/Subject");

// Get all subjects
const getSubjects = async (req, res) => {
  try {
    const filter =
      req.query.includeInactive === "true"
        ? {}
        : { isActive: true };

    const subjects = await Subject.find(filter)
      .populate("department", "name code")
      .sort({ name: 1 });

    res.json({
      success: true,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subjects",
      error: error.message,
    });
  }
};


// Get single subject
const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate("department", "name code");

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    res.json({
      success: true,
      subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch subject",
      error: error.message,
    });
  }
};


// Create subject
const createSubject = async (req, res) => {
  try {
    const {
      code,
      name,
      department,
      credits,
    } = req.body;

    if (!code || !name || !department) {
      return res.status(400).json({
        success: false,
        message: "Code, name and department are required",
      });
    }

    const existingSubject = await Subject.findOne({
      code: code.trim().toUpperCase(),
    });

    if (existingSubject) {
      return res.status(400).json({
        success: false,
        message: "Subject code already exists",
      });
    }

    const subject = await Subject.create({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      department,
      credits: credits || 0,
    });

    const populatedSubject = await Subject.findById(subject._id)
      .populate("department", "name code");

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      subject: populatedSubject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create subject",
      error: error.message,
    });
  }
};


// Update subject
const updateSubject = async (req, res) => {
  try {
    const {
      name,
      department,
      credits,
      isActive,
    } = req.body;

    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    if (name) subject.name = name.trim();
    if (department) subject.department = department;
    if (credits !== undefined) subject.credits = credits;

    // Used for Activate / Deactivate
    if (isActive !== undefined) {
      subject.isActive = isActive;
    }

    await subject.save();

    const updatedSubject = await Subject.findById(subject._id)
      .populate("department", "name code");

    res.json({
      success: true,
      message: "Subject updated successfully",
      subject: updatedSubject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update subject",
      error: error.message,
    });
  }
};


// Deactivate subject
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    subject.isActive = false;
    await subject.save();

    res.json({
      success: true,
      message: "Subject deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to deactivate subject",
      error: error.message,
    });
  }
};


module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
};