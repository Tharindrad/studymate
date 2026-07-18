export default function NoteCard({
  note,
  onDelete,
  onSummarize,
  isSummarizing,
}) {
  const createdDate = new Date(note.createdAt).toLocaleDateString();

  return (
    <article className="note-card">
      <div className="note-top">
        <span className="subject">{note.subject || "General"}</span>

        <button
          type="button"
          className="delete-button"
          onClick={() => onDelete(note._id)}
        >
          Delete
        </button>
      </div>

      <h3>{note.title}</h3>
      <p className="content">{note.content}</p>

      {note.summary && (
        <div className="summary">
          <strong>AI Study Guide</strong>
          <pre>{note.summary}</pre>
        </div>
      )}

      <div className="note-footer">
        <span>{createdDate}</span>

        <button
          type="button"
          className="summary-button"
          onClick={() => onSummarize(note._id)}
          disabled={isSummarizing}
        >
          {isSummarizing ? "Summarizing..." : "✨ Summarize"}
        </button>
      </div>
    </article>
  );
}
