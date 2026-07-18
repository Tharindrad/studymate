import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import OpenAI from "openai";

const app = express();
const port = Number(process.env.PORT || 5000);

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      trim: true,
      default: "General",
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const Note = mongoose.model("Note", noteSchema);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "StudyMate API is running",
  });
});

app.get("/api/notes", async (req, res, next) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    next(error);
  }
});

app.post("/api/notes", async (req, res, next) => {
  try {
    const title = req.body.title?.trim();
    const subject = req.body.subject?.trim();
    const content = req.body.content?.trim();

    if (!title || !content) {
      return res.status(400).json({
        error: "Title and content are required",
      });
    }

    const note = await Note.create({
      title,
      subject: subject || "General",
      content,
    });

    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/notes/:id", async (req, res, next) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({
        error: "Note not found",
      });
    }

    res.json({
      message: "Note deleted",
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/notes/:id/summarize", async (req, res, next) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "OPENAI_API_KEY is not configured",
      });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        error: "Note not found",
      });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      max_output_tokens: 350,
      input: `
Summarize this study note using exactly 3 bullet points.
Then provide exactly 1 quiz question.

Title: ${note.title}
Subject: ${note.subject}
Content: ${note.content}
`,
    });

    const summary = response.output_text?.trim();

    if (!summary) {
      throw new Error("AI returned an empty response");
    }

    note.summary = summary;
    await note.save();

    res.json({
      summary,
      note,
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    error: error.message,
  });
});

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  app.listen(port, () => {
    console.log(`StudyMate API running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});