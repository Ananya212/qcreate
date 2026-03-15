import "./PromptForm.css";

export default function PromptForm({ questions, answers, onAnswersChange }) {
  const handleChange = (id, value) => {
    onAnswersChange((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <div className="prompt-form">
      <h3 className="prompt-form-title">Answer a few questions (we’ll turn this into a great prompt)</h3>
      {questions.map((q) => (
        <div key={q.id} className="prompt-field">
          <label htmlFor={q.id} className="prompt-label">
            {q.label}
          </label>
          <textarea
            id={q.id}
            className="prompt-input"
            placeholder={q.placeholder}
            value={answers[q.id] || ""}
            onChange={(e) => handleChange(q.id, e.target.value)}
            rows={2}
          />
        </div>
      ))}
    </div>
  );
}
