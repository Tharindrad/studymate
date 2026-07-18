import OpenAI from "openai";
import mongoose from "mongoose";
import { Note } from "../models/Note.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function getNotes(req, res, next) {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      notes,
    });
  } catch (error) {
    next(error);
  }
}

export async function createNote(req, res, next) {
  try {
    const title = req.body.title?.trim();
    const subject = req.body.subject?.trim();
    const content = req.body.content?.trim();

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    const note = await Note.create({
      title,
      subject: subject || "General",
      content,
    });

    res.status(201).json({
      success: true,
      note,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }

    const note = await Note.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    res.json({
      success: true,
      message: "Note deleted",
    });
  } catch (error) {
    next(error);
  }
}

export async function summarizeNote(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    const prompt = `
You are a study assistant.

Read the following study note and return:
- Exactly 3 concise bullet points summarizing the most important ideas
- Exactly 1 quiz question based only on the note

Use this format:

SUMMARY
• point 1
• point 2
• point 3

QUIZ QUESTION
question

Study note:
${note.content}
`;

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      input: prompt,
      max_output_tokens: 350,
    });

    const summary = response.output_text?.trim();

    if (!summary) {
      throw new Error("AI returned an empty response");
    }

    note.summary = summary;
    await note.save();

    res.json({
      success: true,
      summary,
      note,
    });
  } catch (error) {
    next(error);
  }
}
