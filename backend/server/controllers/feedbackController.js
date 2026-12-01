const Feedback = require("../models/Feedback");
const TeachingAssignment = require("../models/TeachingAssignment");
const analyzeSentiment = require("../services/sentimentService");

// =====================================================
// Submit Feedback
// =====================================================
const createFeedback = async (req, res) => {
  try {
    // Only students can submit feedback.
    if (req.user?.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can submit feedback",
      });
    }

    const {
      teachingAssignment,
      ratings,
      comment,
    } = req.body;

    // Validate teaching assignment
    if (!teachingAssignment) {
      return res.status(400).json({
        success: false,
        message: "Teaching assignment is required",
      });
    }

    const assignment = await TeachingAssignment.findOne({
      _id: teachingAssignment,
      isActive: true,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Teaching assignment not found",
      });
    }

    // Required rating fields
    const requiredRatings = [
      "knowledge",
      "clarity",
      "engagement",
      "punctuality",
      "satisfaction",
    ];

    // Validate ratings
    for (const field of requiredRatings) {
      const value = ratings?.[field];

      if (
        value === undefined ||
        value === null ||
        Number(value) < 1 ||
        Number(value) > 5
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid rating for ${field}`,
        });
      }
    }

    // Validate comment length
    if (comment && String(comment).length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters",
      });
    }

    // Analyze sentiment
    const sentiment = analyzeSentiment(comment);

    /*
      IMPORTANT PRIVACY RULE:

      We intentionally DO NOT store:
      - student ID
      - student email
      - student name
      - user ID

      Therefore feedback remains anonymous.
    */

    const feedback = await Feedback.create({
      teachingAssignment: assignment._id,
      ratings: {
        knowledge: Number(ratings.knowledge),
        clarity: Number(ratings.clarity),
        engagement: Number(ratings.engagement),
        punctuality: Number(ratings.punctuality),
        satisfaction: Number(ratings.satisfaction),
      },
      comment: comment ? String(comment).trim() : "",
      sentiment,
    });

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback: {
        id: feedback._id,
        teachingAssignment: feedback.teachingAssignment,
        ratings: feedback.ratings,
        comment: feedback.comment,
        sentiment: feedback.sentiment,
        submittedAt: feedback.submittedAt,
      },
    });
  } catch (error) {
    console.error("Create feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback",
    });
  }
};


// =====================================================
// Get Feedback
// =====================================================
const getFeedback = async (req, res) => {
  try {
    const role = req.user?.role;

    // Students must never access feedback records.
    if (role === "student") {
      return res.status(403).json({
        success: false,
        message: "Students are not allowed to view feedback",
      });
    }

    // Only admin and faculty can continue.
    if (role !== "admin" && role !== "faculty") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    let feedbackQuery = {};

    /*
      ADMIN:
      Can view institution-wide feedback.

      FACULTY:
      Can view only feedback belonging to their
      own teaching assignments.
    */
    if (role === "faculty") {
      if (!req.user.faculty) {
        return res.status(403).json({
          success: false,
          message: "Faculty account is not linked to a faculty profile",
        });
      }

      const facultyAssignments = await TeachingAssignment.find({
        faculty: req.user.faculty,
      }).select("_id");

      const assignmentIds = facultyAssignments.map(
        (assignment) => assignment._id
      );

      feedbackQuery = {
        teachingAssignment: {
          $in: assignmentIds,
        },
      };
    }

    const feedback = await Feedback.find(feedbackQuery)
      .populate({
        path: "teachingAssignment",
        populate: [
          {
            path: "faculty",
            select: "employeeId name designation",
          },
          {
            path: "subject",
            select: "code name",
          },
          {
            path: "department",
            select: "name code",
          },
        ],
      })
      .sort({ submittedAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    console.error("Get feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch feedback",
    });
  }
};


module.exports = {
  createFeedback,
  getFeedback,
};