import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
 
function parseDateSafe(value) {
  const d = new Date(value);
  return isNaN(d.getTime()) ? new Date() : d;
}
 
export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
 
  const [result, setResult] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [filter, setFilter] = useState("all");
  const [historyError, setHistoryError] = useState("");
 
  // Load current result + history
  useEffect(() => {
    // Current result from state or localStorage
    let current = location.state?.result || null;
    if (!current) {
      try {
        const stored = window.localStorage.getItem("latest_result");
        if (stored) current = JSON.parse(stored);
      } catch {
        // ignore
      }
    }
    setResult(current || null);
 
    // History
    try {
      const raw = window.localStorage.getItem("quiz_attempts") || "[]";
      const list = JSON.parse(raw);
      setAttempts(Array.isArray(list) ? list : []);
      setHistoryError("");
    } catch (e) {
      console.error(e);
      setHistoryError("Unable to load result history right now.");
      setAttempts([]);
    }
  }, [location.state]);
 
  const totalQuestions = result?.total_questions ?? 0;
  const correct = result?.score ?? 0;
  const wrong = totalQuestions > correct ? totalQuestions - correct : 0;
  const accuracy = result?.accuracy_percent ?? 0;
 
  const correctPercent = totalQuestions ? (correct / totalQuestions) * 100 : 0;
 
  // Filtered attempts
  const filteredAttempts = useMemo(() => {
    if (!attempts.length) return [];
 
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
 
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6); // last 7 days
 
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
 
    return attempts.filter((a) => {
      const dt = parseDateSafe(a.created_at || a.date || a.timestamp);
 
      if (filter === "today") return dt >= todayStart && dt <= now;
      if (filter === "week") return dt >= weekStart && dt <= now;
      if (filter === "month") return dt >= monthStart && dt <= now;
      return true; // all
    });
  }, [attempts, filter]);
 
  const handleRetake = () => {
    try {
      const bid = window.localStorage.getItem("latest_batch_id");
      if (bid) {
        navigate(`/quiz?batch=${encodeURIComponent(bid)}`);
        return;
      }
    } catch {
      // ignore
    }
    navigate("/upload");
  };
 
  if (!result) {
    return (
      <div style={{ maxWidth: 900, margin: "28px auto", padding: "0 16px" }}>
        <div
          style={{
            background: "white",
            borderRadius: 14,
            padding: 24,
            border: "1px solid #e5e7eb",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Your Quiz Results</h2>
          <p>No result data found. Please take a quiz first.</p>
          <button
            onClick={() => navigate("/upload")}
            style={{
              marginTop: 8,
              height: 40,
              padding: "0 18px",
              borderRadius: 9999,
              border: "none",
              background: "#2563eb",
              color: "white",
              cursor: "pointer",
            }}
          >
            Go to Upload
          </button>
        </div>
      </div>
    );
  }
 
  return (
    <div style={{ maxWidth: 1100, margin: "28px auto", padding: "0 16px" }}>
      <h2
        style={{
          margin: "0 0 16px",
          fontSize: 26,
          fontWeight: 700,
          color: "white",
          padding: "10px 16px",
          borderRadius: 12,
          background: "#2563eb",
        }}
      >
        SmartQuiz Results
      </h2>
 
      <div
        style={{
          background: "white",
          borderRadius: 18,
          padding: 32,
          border: "1px solid #e5e7eb",
          boxShadow: "0 16px 40px rgba(15,23,42,0.15)",
          display: "grid",
          gap: 32,
          gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr)",
        }}
      >
        {/* Left side: scores + history */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ margin: 0, fontSize: 26 }}>Your Quiz Results</h1>
            <p style={{ marginTop: 6, fontSize: 18 }}>
              Score:{" "}
              <strong>
                {correct} / {totalQuestions}
              </strong>{" "}
              ({accuracy}%)
            </p>
          </div>
 
          <div style={{ marginTop: 8 }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>
              Your Recent Attempts
            </h3>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginBottom: 8,
                flexWrap: "wrap",
              }}
            >
              {[
                { key: "all", label: "All" },
                { key: "today", label: "Today" },
                { key: "week", label: "This Week" },
                { key: "month", label: "This Month" },
              ].map((btn) => (
                <button
                  key={btn.key}
                  onClick={() => setFilter(btn.key)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 9999,
                    border:
                      filter === btn.key
                        ? "1px solid #2563eb"
                        : "1px solid #e5e7eb",
                    background:
                      filter === btn.key ? "#2563eb" : "transparent",
                    color: filter === btn.key ? "white" : "#0f172a",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
 
            <div
              style={{
                maxHeight: 200,
                overflowY: "auto",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                padding: 10,
                background: "#f9fafb",
              }}
            >
              {historyError && (
                <div
                  style={{
                    fontSize: 13,
                    color: "#b91c1c",
                    marginBottom: 4,
                  }}
                >
                  {historyError}
                </div>
              )}
 
              {!historyError && !filteredAttempts.length && (
                <div style={{ fontSize: 13, color: "#6b7280" }}>
                  No attempts found for this filter yet.
                </div>
              )}
 
              {filteredAttempts.map((a, idx) => {
                const dt = parseDateSafe(
                  a.created_at || a.date || a.timestamp
                );
                const label = dt.toLocaleString();
                return (
                  <div
                    key={idx}
                    style={{
                      padding: "6px 8px",
                      borderRadius: 8,
                      background: idx === 0 ? "#e0f2fe" : "transparent",
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                    }}
                  >
                    <span>{label}</span>
                    <span>
                      {a.score}/{a.total_questions} ({a.accuracy_percent}
                      %)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
 
          {/* Buttons */}
          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 10,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              onClick={handleRetake}
              style={{
                flex: "0 0 auto",
                minWidth: 140,
                height: 40,
                padding: "0 20px",
                borderRadius: 9999,
                border: "none",
                background: "#16a34a",
                color: "white",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Retake Quiz
            </button>
            <button
              onClick={() => navigate("/upload")}
              style={{
                flex: "0 0 auto",
                minWidth: 170,
                height: 40,
                padding: "0 20px",
                borderRadius: 9999,
                border: "none",
                background: "#2563eb",
                color: "white",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Upload Another File
            </button>
          </div>
        </div>
 
        {/* Right: pie chart */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 180,
              height: 180,
              borderRadius: "50%",
              background: totalQuestions
                ? `conic-gradient(#22c55e 0 ${correctPercent}%, #ef4444 ${correctPercent}% 100%)`
                : "#e5e7eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 30px rgba(15,23,42,0.25)",
            }}
          >
            <div
              style={{
                width: 90,
                height: 90,
                borderRadius: "50%",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                fontSize: 14,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {accuracy}%
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>Accuracy</div>
            </div>
          </div>
 
          <div
            style={{
              display: "flex",
              gap: 16,
              fontSize: 13,
              marginTop: 4,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  background: "#22c55e",
                }}
              />
              <span>
                Correct: {correct}/{totalQuestions}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  background: "#ef4444",
                }}
              />
              <span>
                Wrong: {wrong}/{totalQuestions}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}