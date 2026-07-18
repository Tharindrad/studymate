import { useState } from "react";

const initialForm = {
  title: "",
  subject: "",
  content: "",
};

export default function NoteForm({ onAddNote }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim() || !form.content.trim()) {
      setError("Title and content are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await onAddNote(form);
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="note-form" onSubmit={handleSubmit}>
      <div>
        <span className="eyebrow">NEW NOTE</span>
        <h2>Add Study Note</h2>
      </div>

      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="React Hooks"
          maxLength="120"
        />
      </label>

      <label>
        Subject
        <input
          name="subject"
          value={form.subject}
          onChange={handleChange}
          placeholder="Web Development"
          maxLength="80"
        />
      </label>

      <label>
        Content
        <textarea
          name="content"
          value={form.content}
          onChange={handleChange}
          placeholder="Write your study note..."
          rows="9"
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? "Saving..." : "Add Note"}
      </button>
    </form>
  );
}
