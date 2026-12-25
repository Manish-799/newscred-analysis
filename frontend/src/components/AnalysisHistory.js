function AnalysisHistory({
  recentAnalyses,
  onClearHistory,
  onOpenHistoryItem,
  getHistoryExcerpt,
  getVerdictClass,
  formatVerdict,
  formatPercentage,
}) {
  return (
    <section id="history">
      <div className="history-heading">
        <h2>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v6l4 2"/>
          </svg>
          Recent analyses
        </h2>

        {recentAnalyses.length > 0 && (
          <button
            type="button"
            className="text-button"
            onClick={onClearHistory}
          >
            Clear history
          </button>
        )}
      </div>

      <p>History is saved only in this browser.</p>
      {recentAnalyses.length === 0 ? (
        <div className="empty-history">
          Your recent analyses will appear here.
        </div>
      ) : (
        <div className="history-list">
          {recentAnalyses.map((item) => (
            <button
              className="history-item"
              type="button"
              key={item.id}
              onClick={() =>
                onOpenHistoryItem(item)
              }
            >
              <div className="history-copy">
                <strong>
                  {getHistoryExcerpt(item.text)}
                </strong>

                <span>
                  {new Date(
                    item.createdAt
                  ).toLocaleString()}
                </span>
              </div>

              <div className="history-result">
                <span
                  className={`history-verdict ${getVerdictClass(
                    item.verdict
                  )}`}
                >
                  {formatVerdict(
                    item.verdict
                  )}
                </span>

                <strong>
                  {formatPercentage(
                    item.probability
                  )}
                </strong>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default AnalysisHistory;
