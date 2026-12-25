function AnalyzerForm({
  text,
  setText,
  wordCount,
  characterCount,
  error,
  loading,
  trimmedText,
  onAnalyze,
  onClear,
}) {
  return (
    <section aria-label="Article analyzer">
      <div className="editor">
        <div className="toolbar">
          <label htmlFor="article">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 2h10l5 5v15H5zM14 2v6h6M9 12h7m-7 5h5"/>
            </svg>
            Article text
          </label>
          <button type="button" onClick={onClear} disabled={loading}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>
            </svg>
            Clear
          </button>
        </div>
        <textarea
          id="article"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-describedby="guidance"
          placeholder="Paste a news headline or article here..."
          maxLength={100000}
        />
        <div className="input-stats">
          <span>{wordCount.toLocaleString()} {wordCount === 1 ? "word" : "words"}</span>
          <span>{characterCount.toLocaleString()} {characterCount === 1 ? "character" : "characters"}</span>
        </div>
      </div>

      {error && (
        <div role="alert">
          <strong>Analysis unavailable</strong> {error}
        </div>
      )}

      <div className="action-row">
        <p id="guidance" role="status">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.5"/>
          </svg>
          {loading ? "Analyzing article…" : text && !trimmedText
            ? "Enter a headline or article to continue."
            : "Longer articles give the model more context."}
        </p>
        <button className="primary" type="button" onClick={onAnalyze} disabled={loading || !trimmedText}>
          {loading ? "Analyzing…" : "Analyze article"}
          {!loading && <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12h18m-7-7 7 7-7 7"/>
          </svg>}
        </button>
      </div>
    </section>
  );
}

export default AnalyzerForm;
