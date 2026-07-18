import { useEffect, useMemo, useState } from "react";
import NoteForm from "./components/NoteForm.jsx";
import NoteCard from "./components/NoteCard.jsx";

const API_URL = "http://localhost:5000/api";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summarizingId, setSummarizingId] = useState("");

  async function fetchNotes() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/notes`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load notes");
      }

      setNotes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  async function addNote(formData) {
    const response = await fetch(`${API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create note");
    }

    setNotes((currentNotes) => [data, ...currentNotes]);
  }

  async function deleteNote(id) {
    if (!window.confirm("Delete this note?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/notes/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete note");
      }

      setNotes((currentNotes) =>
        currentNotes.filter((note) => note._id !== id),
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function summarizeNote(id) {
    try {
      setError("");
      setSummarizingId(id);

      const response = await fetch(`${API_URL}/notes/${id}/summarize`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to summarize note");
      }

      setNotes((currentNotes) =>
        currentNotes.map((note) =>
          note._id === id
            ? {
                ...note,
                summary: data.summary,
              }
            : note,
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSummarizingId("");
    }
  }

  const filteredNotes = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return notes;
    }

    return notes.filter((note) =>
      `${note.title} ${note.subject}`.toLowerCase().includes(term),
    );
  }, [notes, search]);

  return (
    <div className="app">
      <header className="header">
        <div>
          <span className="eyebrow">AI STUDY NOTES</span>
          <h1>StudyMate</h1>
          <p>Save notes, create AI summaries, and revise smarter.</p>
        </div>

        <div className="note-count">
          <strong>{notes.length}</strong>
          <span>{notes.length === 1 ? "Note" : "Notes"}</span>
        </div>
      </header>

      <main className="dashboard">
        <NoteForm onAddNote={addNote} />

        <section className="notes-section">
          <div className="toolbar">
            <div>
              <h2>Your Notes</h2>
              <p>Search by title or subject.</p>
            </div>

            <input
              type="search"
              placeholder="Search notes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {error && <div className="error">{error}</div>}

          {loading ? (
            <div className="status">Loading notes...</div>
          ) : filteredNotes.length === 0 ? (
            <div className="status">
              {notes.length === 0
                ? "No notes yet — add your first one!"
                : "No matching notes found."}
            </div>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onDelete={deleteNote}
                  onSummarize={summarizeNote}
                  isSummarizing={summarizingId === note._id}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}