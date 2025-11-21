import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getQuizByBatch, submitQuiz } from "../api/quiz";
 
const PAGE_SIZE = 3; // MCQs per page
 
export default function QuizPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const batchId = searchParams.get("batch");
 
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
 
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [currentPage, setCurrentPage] = useState(0);
 
  // store graded result and flag that quiz is submitted
  const [submittedResult, setSubmittedResult] = useState(null);
 
  // Load quiz
  useEffect(() => {
    const loadQuiz = async () => {
      if (!batchId) {
        setMsg("No batch id provided. Please upload a PDF first.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await getQuizByBatch(batchId);
 
        const list = data.questions || data.items || data || [];
        setQuestions(Array.isArray(list) ? list : []);
 
        // timer from localStorage
        let minutes = 10;
        try {
          const stored = window.localStorage.getItem("quiz_duration_minutes");
          if (stored) minutes = Number(stored) || 10;
        } catch {
      
        }
        setTimeLeft(minutes * 60);
      } catch (e) {
        setMsg(
          e?.response?.data?.detail ||
            e.message ||
            "Failed to load quiz questions."
        );
      } finally {
        setLoading(false);
      }
    };
 
    loadQuiz();
  }, [batchId]);
 
  // Timer
  useEffect(() => {
    if (!timeLeft || submittedResult) return; // stop timer after submit
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          // auto submit when time over
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
   
  }, [timeLeft, submittedResult]);
 
  const totalPages = useMemo(
    () => Math.ceil(questions.length / PAGE_SIZE),
    [questions.length]
  );
 
  const currentQuestions = useMemo(() => {
    const start = currentPage * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return questions.slice(start, end);
  }, [questions, currentPage]);
 
  const handleChangeAnswer = (qid, option) => {
    // prevent changes after grading
    if (submittedResult) return;
    setAnswers((prev) => ({ ...prev, [qid]: option }));
  };
 
  const answeredCount = Object.keys(answers).length;
 
  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };
 
  // Build a lookup map for graded details after submit
  const answerDetailsMap = useMemo(() => {
    if (!submittedResult || !submittedResult.details) return {};
    const map = {};
    submittedResult.details.forEach((d) => {
      const id = d.id || d._id;
      if (id) map[id] = d;
    });
    return map;
  }, [submittedResult]);
 
  const handleSubmit = async (auto = false) => {
    if (!batchId || !questions.length) return;
 
    // Validation: for manual submit require all questions answered
    if (!auto && !submittedResult) {
      const unansweredIds = questions
        .map((q, idx) => q._id || q.id || String(idx))
        .filter((id) => !answers[id]);
 
      if (unansweredIds.length > 0) {
        const word = unansweredIds.length === 1 ? "question" : "questions";
        setMsg(
          `Please answer all questions before submitting. You still have ${unansweredIds.length} ${word} left.`
        );
        return;
      }
    }
 
    if (!auto && submittedResult) return; // already submitted
 
    if (!auto && !window.confirm("Submit quiz?")) return;
 
    try {
      setSubmitting(true);
      const payload = {
        batch_id: batchId,
        answers,
      };
      const res = await submitQuiz(batchId, payload);
 
      const attempt = {
        ...res,
        batch_id: batchId,
        created_at: new Date().toISOString(),
      };
 
      // Save latest result + history in localStorage
      try {
        window.localStorage.setItem("latest_result", JSON.stringify(attempt));
 
        const rawHistory =
          window.localStorage.getItem("quiz_attempts") || "[]";
        const history = JSON.parse(rawHistory);
        history.unshift(attempt);
        window.localStorage.setItem(
          "quiz_attempts",
          JSON.stringify(history.slice(0, 50))
        );
      } catch {
      
      }
 
      // keep result on this page instead of navigating
      setSubmittedResult(attempt);
      setMsg("");
    } catch (e) {
      setMsg(
        e?.response?.data?.detail || e.message || "Failed to submit the quiz."
      );
    } finally {
      setSubmitting(false);
    }
  };
 
  const handleViewResult = () => {
    // Navigate to Result page with current result
    if (submittedResult) {
      navigate("/result", { state: { result: submittedResult } });
    } else {
      navigate("/result");
    }
  };
 
  if (loading) {
    return (
      <div style={{ maxWidth: 900, margin: "32px auto", padding: "0 16px" }}>
        <div>Loading quiz…</div>
      </div>
    );
  }
 
  if (!batchId) {
    return (
      <div style={{ maxWidth: 900, margin: "32px auto", padding: "0 16px" }}>
        <h2>Quiz</h2>
        <p>Please upload a PDF first to start a quiz.</p>
      </div>
    );
  }
 
  const totalQuestions = questions.length;
  const score = submittedResult?.score ?? 0;
 
  return (
    <div style={{ maxWidth: 900, margin: "32px auto", padding: "0 16px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Quiz</h2>
        <div style={{ fontSize: 14, color: "#4b5563" }}>
          Time left:{" "}
          <span style={{ fontWeight: 600, color: "#2563eb" }}>
            {formatTime(timeLeft)}
          </span>{" "}
          &nbsp;|&nbsp; Answered: {answeredCount}/{questions.length}
          {submittedResult && (
            <>
              {" "}
              &nbsp;|&nbsp; Score:{" "}
              <strong>
                {score}/{totalQuestions}
              </strong>
            </>
          )}
        </div>
      </div>
 
      {msg && (
        <div
          style={{
            marginBottom: 12,
            padding: 10,
            borderRadius: 8,
            background: "#fee2e2",
            color: "#991b1b",
            fontSize: 14,
          }}
        >
          {msg}
        </div>
      )}
 
      {/* Questions list (paginated) */}
      {currentQuestions.map((q, idx) => {
        const globalIndex = currentPage * PAGE_SIZE + idx;
        const qid = q._id || q.id || String(globalIndex);
        const difficulty =
          (q.difficulty || q.level || "medium").toString().toLowerCase();
 
        const detail = answerDetailsMap[qid];
        const isCorrect = detail?.is_correct === true;
        const chosen = detail?.chosen ?? answers[qid];
        const correctAnswer = detail?.correct;
 
        return (
          <div
            key={qid}
            style={{
              marginBottom: 18,
              padding: 18,
              background: "white",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ marginBottom: 8, fontWeight: 600 }}>
              Q{globalIndex + 1}/{questions.length}: {q.question}{" "}
              <span
                style={{
                  fontSize: 12,
                  marginLeft: 6,
                  textTransform: "capitalize",
                  color:
                    difficulty === "easy"
                      ? "#16a34a"
                      : difficulty === "hard"
                      ? "#b91c1c"
                      : "#6b7280",
                }}
              >
                ({difficulty})
              </span>
            </div>
 
            <div style={{ display: "grid", gap: 8 }}>
              {q.options?.map((opt, i) => {
                // styling after submit
                let bg = "transparent";
                let border = "1px solid #e5e7eb";
 
                if (submittedResult) {
                  if (opt === correctAnswer) {
                    bg = "#dcfce7"; // green
                    border = "1px solid #16a34a";
                  }
                  if (opt === chosen && !isCorrect) {
                    // wrong choice by user
                    bg = "#fee2e2";
                    border = "1px solid #ef4444";
                  }
                } else if (answers[qid] === opt) {
                  bg = "#eff6ff";
                  border = "1px solid #2563eb";
                }
 
                return (
                  <label
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "8px 10px",
                      borderRadius: 8,
                      border,
                      cursor: submittedResult ? "default" : "pointer",
                      background: bg,
                    }}
                  >
                    <input
                      type="radio"
                      name={qid}
                      value={opt}
                      disabled={!!submittedResult}
                      checked={answers[qid] === opt}
                      onChange={() => handleChangeAnswer(qid, opt)}
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
 
            {/* Explanation after submit */}
            {submittedResult && detail && (
              <div
                style={{
                  marginTop: 10,
                  padding: 10,
                  borderRadius: 8,
                  background: isCorrect ? "#ecfdf3" : "#fef2f2",
                  border: isCorrect
                    ? "1px solid #22c55e"
                    : "1px solid #ef4444",
                  fontSize: 13,
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                  {isCorrect ? "✅ Correct!" : "❌ Wrong."}{" "}
                  {correctAnswer && !isCorrect && (
                    <span>
                      Correct answer: <strong>{correctAnswer}</strong>
                    </span>
                  )}
                </div>
                {detail.explanation && (
                  <div>
                    <span style={{ fontWeight: 500 }}>Explanation: </span>
                    <span>{detail.explanation}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
 
      {/* Pagination controls */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 8,
            marginBottom: 16,
            fontSize: 14,
          }}
        >
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 0))}
            disabled={currentPage === 0}
            style={{
              padding: "6px 12px",
              borderRadius: 9999,
              border: "1px solid #d1d5db",
              background: currentPage === 0 ? "#e5e7eb" : "white",
              cursor: currentPage === 0 ? "not-allowed" : "pointer",
            }}
          >
            ◀ Previous
          </button>
 
          <div>
            Page {currentPage + 1} of {totalPages}
          </div>
 
          <button
            onClick={() =>
              setCurrentPage((p) => Math.min(p + 1, totalPages - 1))
            }
            disabled={currentPage >= totalPages - 1}
            style={{
              padding: "6px 12px",
              borderRadius: 9999,
              border: "1px solid #d1d5db",
              background:
                currentPage >= totalPages - 1 ? "#e5e7eb" : "white",
              cursor:
                currentPage >= totalPages - 1 ? "not-allowed" : "pointer",
            }}
          >
            Next ▶
          </button>
        </div>
      )}
 
      {/* Submit + View Result buttons */}
      <div
        style={{
          display: "flex",
          gap: 12,
          marginTop: 4,
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => handleSubmit(false)}
          disabled={submitting || !!submittedResult}
          style={{
            height: 44,
            background:
              submitting || submittedResult ? "#9ca3af" : "#16a34a",
            color: "white",
            border: "none",
            borderRadius: 9999,
            cursor:
              submitting || submittedResult ? "not-allowed" : "pointer",
            fontWeight: 600,
            padding: "0 24px",
          }}
        >
          {submittedResult
            ? "Submitted"
            : submitting
            ? "Submitting…"
            : "Submit Quiz"}
        </button>
 
        {submittedResult && (
          <button
            onClick={handleViewResult}
            style={{
              height: 44,
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: 9999,
              cursor: "pointer",
              fontWeight: 600,
              padding: "0 24px",
            }}
          >
            View Result
          </button>
        )}
      </div>
    </div>
  );
}