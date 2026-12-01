const bcrypt = require("bcryptjs");

const Faculty = require("../models/Faculty");
const User = require("../models/User");


// Get all faculty
const getFaculty = async (req, res) => {
  try {
    const filter =
  req.query.includeInactive === "true"
    ? {}
    : { isActive: true };

const faculty = await Faculty.find(filter)
      .populate("department", "name code")
      .sort({ name: 1 });

    res.json({
      success: true,
      count: faculty.length,
      faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty",
      error: error.message,
    });
  }
};


// Get single faculty
const getFacultyById = async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id)
      .populate("department", "name code");

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    res.json({
      success: true,
      faculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty",
      error: error.message,
    });
  }
};


// Create faculty + faculty login
const createFaculty = async (req, res) => {
  try {
    const {
      employeeId,
      name,
      email,
      department,
      designation,
    } = req.body;

    if (!employeeId || !name || !email || !department) {
      return res.status(400).json({
        success: false,
        message:
          "Employee ID, name, email and department are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check employee ID
    const existingFaculty = await Faculty.findOne({
      employeeId: employeeId.trim(),
    });

    if (existingFaculty) {
      return res.status(400).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    // Check email
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Create faculty
    const faculty = await Faculty.create({
      employeeId: employeeId.trim(),
      name: name.trim(),
      email: normalizedEmail,
      department,
      designation: designation || "Faculty",
    });

    // Default development password
    const hashedPassword = await bcrypt.hash(
      "Faculty@123",
      10
    );

    // Create login account
    await User.create({
      name: faculty.name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "faculty",
      faculty: faculty._id,
    });

    const populatedFaculty = await Faculty.findById(faculty._id)
      .populate("department", "name code");

    res.status(201).json({
      success: true,
      message: "Faculty and login account created successfully",
      faculty: populatedFaculty,
      login: {
        email: normalizedEmail,
        temporaryPassword: "Faculty@123",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create faculty",
      error: error.message,
    });
  }
};


// Update faculty
const updateFaculty = async (req, res) => {
  try {
    const {
      name,
      email,
      department,
      designation,
      isActive,
    } = req.body;

    const faculty = await Faculty.findById(req.params.id);

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    if (name) faculty.name = name.trim();
    if (email) faculty.email = email.toLowerCase().trim();
    if (department) faculty.department = department;
    if (designation) faculty.designation = designation;

    if (isActive !== undefined) {
      faculty.isActive = isActive;
    }

    await faculty.save();

    // Keep faculty login information synchronized
    const user = await User.findOne({
      faculty: faculty._id,
    });

    if (user) {
      if (name) user.name = faculty.name;
      if (email) user.email = faculty.email;
      if (isActive !== undefined) user.isActive = isActive;

      await user.save();
    }

    const updatedFaculty = await Faculty.findById(faculty._id)
      .populate("department", "name code");

    res.json({
      success: true,
      message: "Faculty updated successfully",
      faculty: updatedFaculty,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update faculty",
      error: error.message,
    });
  }
};


// Deactivate faculty
const deleteFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id);

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    faculty.isActive = false;
    await faculty.save();

    // Deactivate faculty login
    await User.findOneAndUpdate(
      { faculty: faculty._id },
      { isActive: false }
    );

    res.json({
      success: true,
      message: "Faculty deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to deactivate faculty",
      error: error.message,
    });
  }
};


module.exports = {
  getFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
};