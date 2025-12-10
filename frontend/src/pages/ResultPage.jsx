// frontend/src/pages/ResultPage.jsx
import React, { useEffect, useMemo, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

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

  // Ref for PDF capture
  const cardRef = useRef(null);

  useEffect(() => {
    let current = location.state?.result || null;
    if (!current) {
      try {
        const stored = window.localStorage.getItem("latest_result");
        if (stored) current = JSON.parse(stored);
      } catch {}
    }
    setResult(current || null);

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

  const filteredAttempts = useMemo(() => {
    if (!attempts.length) return [];

    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    return attempts.filter((a) => {
      const dt = parseDateSafe(a.created_at || a.date || a.timestamp);

      if (filter === "today") return dt >= todayStart && dt <= now;
      if (filter === "week") return dt >= weekStart && dt <= now;
      if (filter === "month") return dt >= monthStart && dt <= now;
      return true;
    });
  }, [attempts, filter]);

  const handleRetake = () => {
    try {
      const bid = window.localStorage.getItem("latest_batch_id");
      if (bid) {
        navigate(`/quiz?batch=${encodeURIComponent(bid)}`);
        return;
      }
    } catch {}
    navigate("/upload");
  };

  // Download PDF function
  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;

    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(imgData);
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("smartquiz-results.pdf");
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Unable to generate PDF right now. Please try again.");
    }
  };

  if (!result) {
    return (
      <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
          <div style={{
            background: "white",
            borderRadius: 20,
            padding: 48,
            textAlign: "center",
            boxShadow: "0 10px 40px rgba(15,23,42,0.08)"
          }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📊</div>
            <h2 style={{ margin: "0 0 12px", fontSize: 24 }}>No Results Found</h2>
            <p style={{ color: "#64748b", marginBottom: 24 }}>Take a quiz first to see your results here.</p>
            <button
              onClick={() => navigate("/upload")}
              style={{
                padding: "14px 28px",
                borderRadius: 999,
                border: "none",
                background: "linear-gradient(135deg, #2563eb, #4f46e5)",
                color: "white",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 15,
                boxShadow: "0 4px 14px rgba(37,99,235,0.4)"
              }}
            >
              Start a Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", paddingBottom: 48 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* Hero Section */}
        <div style={{
          background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
          borderRadius: 20,
          padding: 32,
          color: "white",
          marginBottom: 32,
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(37,99,235,0.4)"
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
          <h1 style={{ margin: "0 0 8px", fontSize: 32, fontWeight: 800 }}>
            Quiz Completed!
          </h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.95 }}>
            Here's how you performed
          </p>
        </div>

        {/* Main Results Grid */}
        <div ref={cardRef} style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)",
          gap: 24,
          marginBottom: 32
        }}>
          {/* Left: Score Card */}
          <div style={{
            background: "white",
            borderRadius: 20,
            padding: 32,
            boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
            border: "1px solid #e5e7eb"
          }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{
                display: "inline-block",
                background: accuracy >= 70 ? "#dcfce7" : accuracy >= 50 ? "#fef3c7" : "#fee2e2",
                color: accuracy >= 70 ? "#15803d" : accuracy >= 50 ? "#a16207" : "#b91c1c",
                padding: "6px 14px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 16
              }}>
                {accuracy >= 70 ? "🎉 Excellent!" : accuracy >= 50 ? "👍 Good Job!" : "📚 Keep Practicing!"}
              </div>
              
              <div style={{
                fontSize: 64,
                fontWeight: 800,
                background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                marginBottom: 8
              }}>
                {accuracy}%
              </div>
              
              <div style={{
                fontSize: 18,
                color: "#475569",
                marginBottom: 4
              }}>
                Your Score: <strong style={{ color: "#0f172a" }}>{correct} / {totalQuestions}</strong>
              </div>
            </div>

            {/* Score Breakdown */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              marginBottom: 24
            }}>
              <div style={{
                background: "#dcfce7",
                border: "1px solid #22c55e",
                borderRadius: 12,
                padding: 16,
                textAlign: "center"
              }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: "#15803d" }}>
                  {correct}
                </div>
                <div style={{ fontSize: 13, color: "#166534", fontWeight: 500 }}>
                  ✅ Correct
                </div>
              </div>
              
              <div style={{
                background: "#fee2e2",
                border: "1px solid #ef4444",
                borderRadius: 12,
                padding: 16,
                textAlign: "center"
              }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: "#b91c1c" }}>
                  {wrong}
                </div>
                <div style={{ fontSize: 13, color: "#991b1b", fontWeight: 500 }}>
                  ❌ Wrong
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap"
            }}>
              <button
                onClick={handleRetake}
                style={{
                  flex: 1,
                  minWidth: 140,
                  padding: "14px 20px",
                  borderRadius: 999,
                  border: "none",
                  background: "linear-gradient(135deg, #16a34a, #15803d)",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: "0 4px 14px rgba(22,163,74,0.4)"
                }}
              >
                🔄 Retake Quiz
              </button>
              <button
                onClick={() => navigate("/upload")}
                style={{
                  flex: 1,
                  minWidth: 140,
                  padding: "14px 20px",
                  borderRadius: 999,
                  border: "none",
                  background: "linear-gradient(135deg, #2563eb, #4f46e5)",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: "0 4px 14px rgba(37,99,235,0.4)"
                }}
              >
                📁 New Quiz
              </button>
              <button
                onClick={handleDownloadPdf}
                style={{
                  flex: 1,
                  minWidth: 140,
                  padding: "14px 20px",
                  borderRadius: 999,
                  border: "none",
                  background: "linear-gradient(135deg, #111827, #374151)",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: "0 4px 14px rgba(17,24,39,0.4)"
                }}
              >
                📥 Download PDF
              </button>
            </div>
          </div>

          {/* Right: Pie Chart */}
          <div style={{
            background: "white",
            borderRadius: 20,
            padding: 32,
            boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
            border: "1px solid #e5e7eb",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <div style={{
              width: 180,
              height: 180,
              borderRadius: "50%",
              background: totalQuestions
                ? `conic-gradient(#22c55e 0 ${correctPercent}%, #ef4444 ${correctPercent}% 100%)`
                : "#e5e7eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 30px rgba(15,23,42,0.15)",
              marginBottom: 20
            }}>
              <div style={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column"
              }}>
                <div style={{ fontSize: 24, fontWeight: 700 }}>
                  {accuracy}%
                </div>
                <div style={{ fontSize: 11, color: "#64748b" }}>
                  Accuracy
                </div>
              </div>
            </div>

            <div style={{
              display: "flex",
              gap: 20,
              fontSize: 13
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: "#22c55e"
                }} />
                <span style={{ fontWeight: 500 }}>Correct</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: "#ef4444"
                }} />
                <span style={{ fontWeight: 500 }}>Wrong</span>
              </div>
            </div>
          </div>
        </div>

        {/* History Section */}
        <div style={{
          background: "white",
          borderRadius: 20,
          padding: 32,
          boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
          border: "1px solid #e5e7eb"
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20
          }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
              📈 Your Recent Attempts
            </h3>
            <div style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap"
            }}>
              {[
                { key: "all", label: "All" },
                { key: "today", label: "Today" },
                { key: "week", label: "Week" },
                { key: "month", label: "Month" }
              ].map((btn) => (
                <button
                  key={btn.key}
                  onClick={() => setFilter(btn.key)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    border: filter === btn.key ? "1px solid #2563eb" : "1px solid #e5e7eb",
                    background: filter === btn.key ? "#eff6ff" : "white",
                    color: filter === btn.key ? "#1e40af" : "#64748b",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{
            maxHeight: 300,
            overflowY: "auto",
            borderRadius: 12,
            border: "1px solid #e5e7eb"
          }}>
            {historyError && (
              <div style={{
                padding: 16,
                fontSize: 13,
                color: "#b91c1c",
                background: "#fee2e2"
              }}>
                {historyError}
              </div>
            )}

            {!historyError && !filteredAttempts.length && (
              <div style={{
                padding: 32,
                textAlign: "center",
                fontSize: 14,
                color: "#64748b"
              }}>
                No attempts found for this filter.
              </div>
            )}

            {filteredAttempts.map((a, idx) => {
              const dt = parseDateSafe(a.created_at || a.date || a.timestamp);
              const label = dt.toLocaleString();
              const isLatest = idx === 0;

              return (
                <div
                  key={idx}
                  style={{
                    padding: "14px 16px",
                    borderBottom: idx < filteredAttempts.length - 1 ? "1px solid #f1f5f9" : "none",
                    background: isLatest ? "#eff6ff" : "white",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 13
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, color: "#0f172a", marginBottom: 2 }}>
                      {isLatest && "🌟 "}{label}
                    </div>
                  </div>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12
                  }}>
                    <span style={{
                      background: a.accuracy_percent >= 70 ? "#dcfce7" : "#fee2e2",
                      color: a.accuracy_percent >= 70 ? "#15803d" : "#b91c1c",
                      padding: "4px 10px",
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 600
                    }}>
                      {a.accuracy_percent}%
                    </span>
                    <span style={{ fontWeight: 600, color: "#475569" }}>
                      {a.score}/{a.total_questions}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* Footer */}
        <footer style={{
          padding: "40px 0 24px",
          color: "#475569",
          fontSize: 14,
          borderTop: "1px solid #e5e7eb",
          marginTop: 48
        }}>
          {/* Team Section */}
          <div style={{
            textAlign: "center",
            marginBottom: 24
          }}>
            <div style={{ 
              fontSize: 16, 
              fontWeight: 600, 
              color: "#0f172a",
              marginBottom: 16
            }}>
              Developed By
            </div>
            <div style={{
              display: "flex",
              justifyContent: "center",
              gap: 32,
              flexWrap: "wrap"
            }}>
              {[
                { name: "Kalyani", role: "Developer" },
                { name: "Vamsi", role: "Developer" },
                { name: "Manikanth", role: "Developer" }
              ].map((member, i) => (
                <div key={i} style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8
                }}>
                  <div style={{ fontWeight: 600, color: "#0f172a" }}>
                    {member.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {member.role}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links */}
          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: 16,
            marginBottom: 20
          }}>
            {[
              { icon: "🔗", label: "LinkedIn", url: "#" },
              { icon: "💻", label: "GitHub", url: "#" },
              { icon: "📧", label: "Email", url: "mailto:contact@smartquiz.ai" }
            ].map((social, i) => (
              <a
                key={i}
                href={social.url}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 8,
                  background: "#f8fafc",
                  border: "1px solid #e5e7eb",
                  textDecoration: "none",
                  color: "#475569",
                  fontSize: 13,
                  fontWeight: 500,
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#eff6ff";
                  e.currentTarget.style.borderColor = "#2563eb";
                  e.currentTarget.style.color = "#1e40af";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#f8fafc";
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.color = "#475569";
                }}
              >
                <span>{social.icon}</span>
                <span>{social.label}</span>
              </a>
            ))}
          </div>

          {/* Copyright */}
          <div style={{ textAlign: "center" }}>
            <div style={{ marginBottom: 8 }}>
              <strong style={{ color: "#0f172a" }}>SmartQuiz AI</strong> · Empowering students worldwide
            </div>
            <div style={{ color: "#64748b" }}>
              © {new Date().getFullYear()} All rights reserved
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}