const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");
const TeachingAssignment = require("../models/TeachingAssignment");

// ==========================================================
// COMMON PARAMETERS
// ==========================================================

const PARAMETERS = [
  "knowledge",
  "clarity",
  "engagement",
  "punctuality",
  "satisfaction",
];


// ==========================================================
// OVERALL DASHBOARD ANALYTICS
// ==========================================================

const getOverview = async (req, res) => {
  try {
    let feedbackFilter = {};

    // Faculty can only see their own feedback
    if (req.user.role === "faculty") {
      if (!req.user.faculty) {
        return res.status(403).json({
          success: false,
          message:
            "Faculty account is not linked to a faculty profile",
        });
      }

      const assignments =
        await TeachingAssignment.find({
          faculty: req.user.faculty,
        }).select("_id");

      feedbackFilter = {
        teachingAssignment: {
          $in: assignments.map(
            (assignment) => assignment._id
          ),
        },
      };
    }

    // Admin can see everything
    else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const feedback = await Feedback.find(
      feedbackFilter
    ).lean();

    const totalFeedback = feedback.length;

    // ------------------------------------------------------
    // No feedback
    // ------------------------------------------------------

    if (totalFeedback === 0) {
      return res.json({
        success: true,
        analytics: {
          totalFeedback: 0,
          averageRating: 0,

          sentiment: {
            positive: 0,
            negative: 0,
            mixed: 0,
            neutral: 0,
          },

          parameters: {
            knowledge: 0,
            clarity: 0,
            engagement: 0,
            punctuality: 0,
            satisfaction: 0,
          },
        },
      });
    }

    // ------------------------------------------------------
    // Parameter averages
    // ------------------------------------------------------

    const parameterAverages = {};

    PARAMETERS.forEach((parameter) => {
      const total = feedback.reduce(
        (sum, item) =>
          sum + Number(item.ratings?.[parameter] || 0),
        0
      );

      parameterAverages[parameter] = Number(
        (total / totalFeedback).toFixed(2)
      );
    });

    // ------------------------------------------------------
    // Overall average
    // ------------------------------------------------------

    const allRatings = feedback.flatMap((item) =>
      PARAMETERS.map(
        (parameter) =>
          Number(item.ratings?.[parameter] || 0)
      )
    );

    const averageRating = Number(
      (
        allRatings.reduce(
          (sum, rating) => sum + rating,
          0
        ) / allRatings.length
      ).toFixed(2)
    );

    // ------------------------------------------------------
    // Sentiment
    // ------------------------------------------------------

    const sentiment = {
      positive: feedback.filter(
        (f) => f.sentiment === "positive"
      ).length,

      negative: feedback.filter(
        (f) => f.sentiment === "negative"
      ).length,

      mixed: feedback.filter(
        (f) => f.sentiment === "mixed"
      ).length,

      neutral: feedback.filter(
        (f) => f.sentiment === "neutral"
      ).length,
    };

    // ------------------------------------------------------
    // Response
    // ------------------------------------------------------

    return res.json({
      success: true,

      analytics: {
        totalFeedback,
        averageRating,
        sentiment,
        parameters: parameterAverages,
      },
    });

  } catch (error) {
    console.error(
      "Overview analytics error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to generate analytics",
    });
  }
};


// ==========================================================
// FACULTY-WISE PERFORMANCE
// ==========================================================

const getFacultyPerformance = async (req, res) => {
  try {
    let matchStage = {};

    // ------------------------------------------------------
    // Faculty can only see their own performance
    // ------------------------------------------------------

    if (req.user.role === "faculty") {
      if (!req.user.faculty) {
        return res.status(403).json({
          success: false,
          message:
            "Faculty account is not linked to a faculty profile",
        });
      }

      matchStage = {
        "assignment.faculty":
          new mongoose.Types.ObjectId(
            req.user.faculty
          ),
      };
    }

    // Only admin and faculty
    else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ------------------------------------------------------
    // Aggregation
    // ------------------------------------------------------

    const performance =
      await Feedback.aggregate([
        // Feedback → TeachingAssignment
        {
          $lookup: {
            from: "teachingassignments",
            localField: "teachingAssignment",
            foreignField: "_id",
            as: "assignment",
          },
        },

        {
          $unwind: "$assignment",
        },

        // Apply faculty filter
        {
          $match: matchStage,
        },

        // TeachingAssignment → Faculty
        {
          $lookup: {
            from: "faculties",
            localField: "assignment.faculty",
            foreignField: "_id",
            as: "faculty",
          },
        },

        {
          $unwind: "$faculty",
        },

        // --------------------------------------------------
        // Group by faculty
        // --------------------------------------------------

        {
          $group: {
            _id: "$faculty._id",

            facultyName: {
              $first: "$faculty.name",
            },

            employeeId: {
              $first: "$faculty.employeeId",
            },

            totalFeedback: {
              $sum: 1,
            },

            knowledge: {
              $avg: "$ratings.knowledge",
            },

            clarity: {
              $avg: "$ratings.clarity",
            },

            engagement: {
              $avg: "$ratings.engagement",
            },

            punctuality: {
              $avg: "$ratings.punctuality",
            },

            satisfaction: {
              $avg: "$ratings.satisfaction",
            },
          },
        },

        // --------------------------------------------------
        // Calculate overall average
        // --------------------------------------------------

        {
          $addFields: {
            averageRating: {
              $avg: [
                "$knowledge",
                "$clarity",
                "$engagement",
                "$punctuality",
                "$satisfaction",
              ],
            },
          },
        },

        // --------------------------------------------------
        // Format output
        // --------------------------------------------------

        {
          $project: {
            _id: 0,

            facultyId: "$_id",

            facultyName: 1,

            employeeId: 1,

            totalFeedback: 1,

            averageRating: {
              $round: [
                "$averageRating",
                2,
              ],
            },

            knowledge: {
              $round: [
                "$knowledge",
                2,
              ],
            },

            clarity: {
              $round: [
                "$clarity",
                2,
              ],
            },

            engagement: {
              $round: [
                "$engagement",
                2,
              ],
            },

            punctuality: {
              $round: [
                "$punctuality",
                2,
              ],
            },

            satisfaction: {
              $round: [
                "$satisfaction",
                2,
              ],
            },
          },
        },

        {
          $sort: {
            averageRating: -1,
          },
        },
      ]);

    return res.json({
      success: true,
      count: performance.length,
      performance,
    });

  } catch (error) {
    console.error(
      "Faculty analytics error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate faculty performance",
    });
  }
};


// ==========================================================
// SEMESTER-WISE ANALYTICS
// ==========================================================

// ==========================================================
// SEMESTER-WISE ANALYTICS
// ==========================================================

const getSemesterPerformance = async (req, res) => {
  try {
    let matchStage = {};

    // ------------------------------------------------------
    // Faculty can only see semesters for their own
    // teaching assignments
    // ------------------------------------------------------

    if (req.user.role === "faculty") {
      if (!req.user.faculty) {
        return res.status(403).json({
          success: false,
          message:
            "Faculty account is not linked to a faculty profile",
        });
      }

      matchStage = {
        "assignment.faculty": new mongoose.Types.ObjectId(
          req.user.faculty
        ),
      };
    }

    // ------------------------------------------------------
    // Only admin and faculty
    // ------------------------------------------------------

    else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ------------------------------------------------------
    // Aggregation
    // ------------------------------------------------------

    const performance =
      await Feedback.aggregate([
        // Feedback → TeachingAssignment
        {
          $lookup: {
            from: "teachingassignments",
            localField: "teachingAssignment",
            foreignField: "_id",
            as: "assignment",
          },
        },

        {
          $unwind: "$assignment",
        },

        // Apply faculty privacy filter
        {
          $match: matchStage,
        },

        // Group by semester
        {
          $group: {
            _id: "$assignment.semester",

            totalFeedback: {
              $sum: 1,
            },

            knowledge: {
              $avg: "$ratings.knowledge",
            },

            clarity: {
              $avg: "$ratings.clarity",
            },

            engagement: {
              $avg: "$ratings.engagement",
            },

            punctuality: {
              $avg: "$ratings.punctuality",
            },

            satisfaction: {
              $avg: "$ratings.satisfaction",
            },
          },
        },

        // Calculate overall average
        {
          $addFields: {
            averageRating: {
              $avg: [
                "$knowledge",
                "$clarity",
                "$engagement",
                "$punctuality",
                "$satisfaction",
              ],
            },
          },
        },

        // Format output
        {
          $project: {
            _id: 0,

            semester: "$_id",

            totalFeedback: 1,

            averageRating: {
              $round: [
                "$averageRating",
                2,
              ],
            },

            knowledge: {
              $round: [
                "$knowledge",
                2,
              ],
            },

            clarity: {
              $round: [
                "$clarity",
                2,
              ],
            },

            engagement: {
              $round: [
                "$engagement",
                2,
              ],
            },

            punctuality: {
              $round: [
                "$punctuality",
                2,
              ],
            },

            satisfaction: {
              $round: [
                "$satisfaction",
                2,
              ],
            },
          },
        },

        {
          $sort: {
            semester: 1,
          },
        },
      ]);

    return res.json({
      success: true,
      count: performance.length,
      performance,
    });

  } catch (error) {
    console.error(
      "Semester analytics error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate semester performance",
    });
  }
};


// ==========================================================
// SUBJECT-WISE ANALYTICS
// ==========================================================

const getSubjectPerformance = async (req, res) => {
  try {
    const performance =
      await Feedback.aggregate([
        {
          $lookup: {
            from: "teachingassignments",
            localField: "teachingAssignment",
            foreignField: "_id",
            as: "assignment",
          },
        },

        {
          $unwind: "$assignment",
        },

        {
          $lookup: {
            from: "subjects",
            localField: "assignment.subject",
            foreignField: "_id",
            as: "subject",
          },
        },

        {
          $unwind: "$subject",
        },

        {
          $group: {
            _id: "$subject._id",

            subjectCode: {
              $first: "$subject.code",
            },

            subjectName: {
              $first: "$subject.name",
            },

            totalFeedback: {
              $sum: 1,
            },

            knowledge: {
              $avg: "$ratings.knowledge",
            },

            clarity: {
              $avg: "$ratings.clarity",
            },

            engagement: {
              $avg: "$ratings.engagement",
            },

            punctuality: {
              $avg: "$ratings.punctuality",
            },

            satisfaction: {
              $avg: "$ratings.satisfaction",
            },
          },
        },

        {
          $addFields: {
            averageRating: {
              $avg: [
                "$knowledge",
                "$clarity",
                "$engagement",
                "$punctuality",
                "$satisfaction",
              ],
            },
          },
        },

        {
          $project: {
            _id: 0,

            subjectId: "$_id",

            subjectCode: 1,

            subjectName: 1,

            totalFeedback: 1,

            averageRating: {
              $round: [
                "$averageRating",
                2,
              ],
            },

            knowledge: {
              $round: [
                "$knowledge",
                2,
              ],
            },

            clarity: {
              $round: [
                "$clarity",
                2,
              ],
            },

            engagement: {
              $round: [
                "$engagement",
                2,
              ],
            },

            punctuality: {
              $round: [
                "$punctuality",
                2,
              ],
            },

            satisfaction: {
              $round: [
                "$satisfaction",
                2,
              ],
            },
          },
        },

        {
          $sort: {
            averageRating: -1,
          },
        },
      ]);

    return res.json({
      success: true,
      count: performance.length,
      performance,
    });

  } catch (error) {
    console.error(
      "Subject analytics error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate subject performance",
    });
  }
};

// ==========================================================
// FEEDBACK TREND ANALYTICS
// ==========================================================

const getFeedbackTrend = async (req, res) => {
  try {
    let feedbackFilter = {};

    // ------------------------------------------------------
    // Faculty can only see their own feedback
    // ------------------------------------------------------

    if (req.user.role === "faculty") {
      if (!req.user.faculty) {
        return res.status(403).json({
          success: false,
          message:
            "Faculty account is not linked to a faculty profile",
        });
      }

      const assignments =
        await TeachingAssignment.find({
          faculty: req.user.faculty,
        }).select("_id");

      feedbackFilter = {
        teachingAssignment: {
          $in: assignments.map(
            (assignment) => assignment._id
          ),
        },
      };
    }

    // ------------------------------------------------------
    // Only admin and faculty can view analytics
    // ------------------------------------------------------

    else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ------------------------------------------------------
    // Get feedback
    // ------------------------------------------------------

    const feedback = await Feedback.find(
      feedbackFilter
    )
      .select(
        "ratings submittedAt"
      )
      .sort({
        submittedAt: 1,
      })
      .lean();

    // ------------------------------------------------------
    // Group feedback by date
    // ------------------------------------------------------

    const dailyData = {};

    feedback.forEach((item) => {
      const date = new Date(
        item.submittedAt
      )
        .toISOString()
        .split("T")[0];

      if (!dailyData[date]) {
        dailyData[date] = {
          total: 0,
          ratingTotal: 0,
        };
      }

      const ratings = [
        item.ratings?.knowledge || 0,
        item.ratings?.clarity || 0,
        item.ratings?.engagement || 0,
        item.ratings?.punctuality || 0,
        item.ratings?.satisfaction || 0,
      ];

      const average =
        ratings.reduce(
          (sum, rating) =>
            sum + Number(rating),
          0
        ) / ratings.length;

      dailyData[date].total += 1;
      dailyData[date].ratingTotal += average;
    });

    // ------------------------------------------------------
    // Format chart data
    // ------------------------------------------------------

    const trend = Object.entries(
      dailyData
    ).map(([date, data]) => ({
      date,

      responses: data.total,

      averageRating: Number(
        (
          data.ratingTotal /
          data.total
        ).toFixed(2)
      ),
    }));

    // ------------------------------------------------------
    // Response
    // ------------------------------------------------------

    return res.json({
      success: true,
      count: trend.length,
      trend,
    });

  } catch (error) {
    console.error(
      "Feedback trend error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate feedback trend",
    });
  }
};


// ==========================================================
// EXPORT
// ==========================================================

module.exports = {
  getOverview,
  getFacultyPerformance,
  getSemesterPerformance,
  getSubjectPerformance,
  getFeedbackTrend,
};