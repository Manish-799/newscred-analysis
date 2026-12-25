import news from "./news.svg";
import React, {
  useEffect,
  useState,
} from "react";

import "./App.css";

import AnalysisHistory
  from "./components/AnalysisHistory";

import AnalyzerForm
  from "./components/AnalyzerForm";

import ModelInformation
  from "./components/ModelInformation";

import PredictionResult
  from "./components/PredictionResult";

import {
  analyzeArticle,
  getModelInfo,
} from "./services/api";

const HISTORY_KEY = "news-analysis-history";

const MAX_HISTORY_ITEMS = 6;

function App() {
  const [text, setText] = useState("");

  const [result, setResult] = useState(null);

  const [modelInfo, setModelInfo] = useState(null);

  const [loading, setLoading] = useState(false);

  const [
    modelInfoLoading,
    setModelInfoLoading,
  ] = useState(true);

  const [error, setError] = useState("");

  const [
    recentAnalyses,
    setRecentAnalyses,
  ] = useState([]);

  useEffect(() => {
    const loadInitialData = async () => {
      setModelInfoLoading(true);

      try {
        const data = await getModelInfo();

        setModelInfo(data);
      } catch (requestError) {
        console.error(
          "Model information error:",
          requestError
        );
      } finally {
        setModelInfoLoading(false);
      }
    };

    loadInitialData();

    try {
      const savedHistory =
        localStorage.getItem(HISTORY_KEY);

      if (savedHistory) {
        const parsedHistory =
          JSON.parse(savedHistory);

        if (Array.isArray(parsedHistory)) {
          setRecentAnalyses(parsedHistory);
        }
      }
    } catch (storageError) {
      console.error(
        "Unable to load analysis history:",
        storageError
      );

      localStorage.removeItem(HISTORY_KEY);
    }
  }, []);

  const saveAnalysis = (
    articleText,
    analysisResult
  ) => {
    const historyItem = {
      id: Date.now(),
      text: articleText,
      verdict: analysisResult.verdict,
      probability:
        analysisResult.model_probability,
      createdAt: new Date().toISOString(),
    };

    setRecentAnalyses((currentHistory) => {
      const updatedHistory = [
        historyItem,
        ...currentHistory,
      ].slice(
        0,
        MAX_HISTORY_ITEMS
      );

      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(updatedHistory)
      );

      return updatedHistory;
    });
  };

  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);

    setRecentAnalyses([]);
  };

  const trimmedText = text.trim();

  const wordCount = trimmedText
    ? trimmedText.split(/\s+/).length
    : 0;

  const characterCount = text.length;

  const handleAnalyze = async () => {
    if (!trimmedText) {
      setError(
        "Enter a headline or news article before analysing."
      );

      return;
    }

    setLoading(true);

    setError("");

    setResult(null);

    try {
      const data = await analyzeArticle(
        trimmedText
      );

      setResult(data);

      saveAnalysis(
        trimmedText,
        data
      );
    } catch (requestError) {
      console.error(
        "Analysis request failed:",
        requestError
      );

      setError(
        requestError.message ||
          "Unable to analyse the article."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearAnalysis = () => {
    setText("");

    setResult(null);

    setError("");
  };

  const openHistoryItem = (item) => {
    setText(item.text);

    setResult(null);

    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatVerdict = (verdict) => {
    return verdict
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(
        /\b\w/g,
        (character) =>
          character.toUpperCase()
      );
  };

  const getVerdictClass = (verdict) => {
    if (verdict === "LIKELY_REAL") {
      return "verdict-real";
    }

    if (verdict === "LIKELY_FAKE") {
      return "verdict-fake";
    }

    return "verdict-uncertain";
  };

  const getHistoryExcerpt = (
    articleText
  ) => {
    if (articleText.length <= 105) {
      return articleText;
    }

    return `${articleText.slice(
      0,
      105
    )}...`;
  };

  return (
    <div className="app-shell">
      <header id="analysis">
        <div className="masthead">
          <a className="brand" href="#analysis">
            <img src={process.env.PUBLIC_URL + "/mark.svg"} alt="" width="38" height="38" />
            NewsCred
          </a>
          <nav aria-label="Main">
            <a href="#analysis">Analyzer</a>
            <a href="#history">History</a>
            <a href="#model">Model info</a>
          </nav>
          <span className="status" role="status">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1 12h6l3-9 4 18 3-9h6" fill="none" stroke="currentColor" strokeWidth="2"/>
            </svg>
            {modelInfoLoading ? "Loading model" : modelInfo ? "Model online" : "Model info unavailable"}
          </span>
        </div>
      </header>

      <main>
        <div className="intro">
          <div>
            <h1>News credibility analysis</h1>
            <p>Paste a headline or article to see how the model classifies it and which words influence the prediction.</p>
          </div>
          <img src={news} alt="" />
        </div>

        <AnalyzerForm
          text={text}
          setText={setText}
          wordCount={wordCount}
          characterCount={characterCount}
          error={error}
          loading={loading}
          trimmedText={trimmedText}
          onAnalyze={handleAnalyze}
          onClear={clearAnalysis}
        />

        <div role="status" className="sr-only">
          {result && `${formatVerdict(result.verdict)}, ${formatPercentage(result.model_probability)} confidence`}
        </div>
        {result && (
          <PredictionResult
            result={result}
            formatPercentage={
              formatPercentage
            }
            formatVerdict={formatVerdict}
            getVerdictClass={
              getVerdictClass
            }
          />
        )}

        <AnalysisHistory
          recentAnalyses={recentAnalyses}
          onClearHistory={clearHistory}
          onOpenHistoryItem={
            openHistoryItem
          }
          getHistoryExcerpt={
            getHistoryExcerpt
          }
          getVerdictClass={
            getVerdictClass
          }
          formatVerdict={formatVerdict}
          formatPercentage={
            formatPercentage
          }
        />

        <ModelInformation
          loading={modelInfoLoading}
          modelInfo={modelInfo}
          formatPercentage={
            formatPercentage
          }
        />

        <section className="limitation-note">
          <h3>Model limitations</h3>
          <p>NewsCred classifies text using language patterns learned from labeled data.
            It does not verify claims, check external sources or perform real-time fact-checking.</p>
        </section>
      </main>
      <footer>
        <strong>NewsCred</strong>
        <span>TF-IDF &middot; Logistic Regression &middot; FastAPI &middot; React</span>
      </footer>
    </div>
  );
}

export default App;
