const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    teachingAssignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },

    ratings: {
      knowledge: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },

      clarity: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },

      engagement: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },

      punctuality: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },

      satisfaction: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    sentiment: {
      type: String,
      enum: ["positive", "negative", "mixed", "neutral"],
      default: "neutral",
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Feedback", feedbackSchema);