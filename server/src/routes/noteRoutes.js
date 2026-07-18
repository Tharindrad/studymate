import { Router } from "express";
import {
  createNote,
  deleteNote,
  getNotes,
  summarizeNote,
} from "../controllers/noteController.js";

const router = Router();

router.get("/", getNotes);
router.post("/", createNote);
router.delete("/:id", deleteNote);
router.post("/:id/summarize", summarizeNote);

export default router;