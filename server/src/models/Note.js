import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 120,
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "General",
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      maxlength: 20_000,
    },
    summary: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

export const Note = mongoose.model("Note", noteSchema);