export default function KeyVocabularyEditor({ words, onChange }) {
  const updateRow = (i, field, value) => {
    const next = [...words];
    next[i] = { ...next[i], [field]: value };
    onChange(next);
  };

  const addRow = () => onChange([...words, { word: "", translation: "" }]);
  const removeRow = (i) => onChange(words.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1">
        Key vocabulary (shown in a side panel next to the article)
      </label>
      <p className="text-xs text-secondary mb-2">
        Add words readers might not know, with their translation — helps them without needing to select text.
      </p>
      <div className="flex flex-col gap-2">
        {words.map((w, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={w.word}
              onChange={(e) => updateRow(i, "word", e.target.value)}
              placeholder="Word"
              className="flex-1 border border-sandDark rounded-lg px-3 py-1.5 bg-surface text-sm"
            />
            <input
              value={w.translation}
              onChange={(e) => updateRow(i, "translation", e.target.value)}
              placeholder="Translation"
              className="flex-1 border border-sandDark rounded-lg px-3 py-1.5 bg-surface text-sm"
            />
            <button type="button" onClick={() => removeRow(i)} className="text-red-500 text-sm px-2">✕</button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="mt-2 text-sm text-tealDark underline"
      >
        + Add word
      </button>
    </div>
  );
}
