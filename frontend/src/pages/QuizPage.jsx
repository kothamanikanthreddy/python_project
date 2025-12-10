// // frontend/src/pages/QuizPage.jsx
// import React, { useEffect, useState, useMemo } from "react";
// import { useSearchParams, useNavigate } from "react-router-dom";
// import { getQuizByBatch, submitQuiz } from "../api/quiz";

// const PAGE_SIZE = 3; // MCQs per page

// export default function QuizPage() {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();
//   const batchId = searchParams.get("batch");

//   const [questions, setQuestions] = useState([]);
//   const [answers, setAnswers] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [msg, setMsg] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   const [timeLeft, setTimeLeft] = useState(0);
//   const [currentPage, setCurrentPage] = useState(0);
//   const [submittedResult, setSubmittedResult] = useState(null);

//   // Load quiz
//   useEffect(() => {
//     const loadQuiz = async () => {
//       if (!batchId) {
//         setMsg("No batch id provided. Please upload a PDF first.");
//         setLoading(false);
//         return;
//       }
//       try {
//         setLoading(true);
//         const data = await getQuizByBatch(batchId);

//         const list = data.questions || data.items || data || [];
//         setQuestions(Array.isArray(list) ? list : []);

//         let minutes = 10;
//         try {
//           const stored = window.localStorage.getItem("quiz_duration_minutes");
//           if (stored) minutes = Number(stored) || 10;
//         } catch {}
//         setTimeLeft(minutes * 60);
//       } catch (e) {
//         setMsg(e?.response?.data?.detail || e.message || "Failed to load quiz questions.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadQuiz();
//   }, [batchId]);

//   // Timer
//   useEffect(() => {
//     if (!timeLeft || submittedResult) return;
//     const id = setInterval(() => {
//       setTimeLeft((t) => {
//         if (t <= 1) {
//           clearInterval(id);
//           handleSubmit(true);
//           return 0;
//         }
//         return t - 1;
//       });
//     }, 1000);
//     return () => clearInterval(id);
//   }, [timeLeft, submittedResult]);

//   const totalPages = useMemo(() => Math.ceil(questions.length / PAGE_SIZE), [questions.length]);

//   const currentQuestions = useMemo(() => {
//     const start = currentPage * PAGE_SIZE;
//     const end = start + PAGE_SIZE;
//     return questions.slice(start, end);
//   }, [questions, currentPage]);

//   const handleChangeAnswer = (qid, option) => {
//     if (submittedResult) return;
//     setAnswers((prev) => ({ ...prev, [qid]: option }));
//   };

//   const answeredCount = Object.keys(answers).length;

//   const formatTime = (s) => {
//     const m = Math.floor(s / 60);
//     const sec = s % 60;
//     return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
//   };

//   const answerDetailsMap = useMemo(() => {
//     if (!submittedResult || !submittedResult.details) return {};
//     const map = {};
//     submittedResult.details.forEach((d) => {
//       const id = d.id || d._id;
//       if (id) map[id] = d;
//     });
//     return map;
//   }, [submittedResult]);

//   const handleSubmit = async (auto = false) => {
//     if (!batchId || !questions.length) return;

//     if (!auto && !submittedResult) {
//       const unansweredIds = questions
//         .map((q, idx) => q._id || q.id || String(idx))
//         .filter((id) => !answers[id]);

//       if (unansweredIds.length > 0) {
//         const word = unansweredIds.length === 1 ? "question" : "questions";
//         setMsg(`Please answer all questions before submitting. You still have ${unansweredIds.length} ${word} left.`);
//         return;
//       }
//     }

//     if (!auto && submittedResult) return;
//     if (!auto && !window.confirm("Submit quiz?")) return;

//     try {
//       setSubmitting(true);
//       const payload = { batch_id: batchId, answers };
//       const res = await submitQuiz(batchId, payload);

//       const attempt = {
//         ...res,
//         batch_id: batchId,
//         created_at: new Date().toISOString(),
//       };

//       try {
//         window.localStorage.setItem("latest_result", JSON.stringify(attempt));
//         const rawHistory = window.localStorage.getItem("quiz_attempts") || "[]";
//         const history = JSON.parse(rawHistory);
//         history.unshift(attempt);
//         window.localStorage.setItem("quiz_attempts", JSON.stringify(history.slice(0, 50)));
//       } catch {}

//       setSubmittedResult(attempt);
//       setMsg("");
//     } catch (e) {
//       setMsg(e?.response?.data?.detail || e.message || "Failed to submit the quiz.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleViewResult = () => {
//     if (submittedResult) {
//       navigate("/result", { state: { result: submittedResult } });
//     } else {
//       navigate("/result");
//     }
//   };

//   if (loading) {
//     return (
//       <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
//         <div style={{
//           background: "white",
//           borderRadius: 20,
//           padding: 48,
//           textAlign: "center",
//           boxShadow: "0 10px 40px rgba(15,23,42,0.08)"
//         }}>
//           <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
//           <div style={{ fontSize: 18, fontWeight: 600 }}>Loading quiz…</div>
//         </div>
//       </div>
//     );
//   }

//   if (!batchId) {
//     return (
//       <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
//         <div style={{
//           background: "white",
//           borderRadius: 20,
//           padding: 48,
//           textAlign: "center",
//           boxShadow: "0 10px 40px rgba(15,23,42,0.08)"
//         }}>
//           <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
//           <h2 style={{ margin: "0 0 12px", fontSize: 24 }}>No Quiz Found</h2>
//           <p style={{ color: "#64748b", marginBottom: 24 }}>Please upload a PDF first to start a quiz.</p>
//           <button
//             onClick={() => navigate("/upload")}
//             style={{
//               padding: "12px 24px",
//               borderRadius: 999,
//               border: "none",
//               background: "linear-gradient(135deg, #2563eb, #4f46e5)",
//               color: "white",
//               cursor: "pointer",
//               fontWeight: 600,
//               fontSize: 15
//             }}
//           >
//             Go to Upload
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const totalQuestions = questions.length;
//   const score = submittedResult?.score ?? 0;
//   const timeWarning = timeLeft < 60 && timeLeft > 0;

//   return (
//     <div style={{ background: "#f8fafc", minHeight: "100vh", paddingBottom: 32 }}>
//       <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
//         {/* Header Card */}
//         <div style={{
//           background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
//           borderRadius: 20,
//           padding: 24,
//           marginBottom: 24,
//           color: "white",
//           boxShadow: "0 10px 30px rgba(37,99,235,0.3)"
//         }}>
//           <div style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             flexWrap: "wrap",
//             gap: 16
//           }}>
//             <div>
//               <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 800 }}>
//                 📝 Quiz in Progress
//               </h1>
//               <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>
//                 Answer all questions and submit to see your score
//               </p>
//             </div>
            
//             <div style={{
//               display: "flex",
//               gap: 20,
//               alignItems: "center",
//               fontSize: 14
//             }}>
//               <div style={{
//                 background: timeWarning ? "#ef4444" : "rgba(255,255,255,0.2)",
//                 padding: "8px 16px",
//                 borderRadius: 999,
//                 backdropFilter: "blur(10px)",
//                 border: "1px solid rgba(255,255,255,0.3)"
//               }}>
//                 ⏱️ <strong>{formatTime(timeLeft)}</strong>
//               </div>
//               <div style={{
//                 background: "rgba(255,255,255,0.2)",
//                 padding: "8px 16px",
//                 borderRadius: 999,
//                 backdropFilter: "blur(10px)",
//                 border: "1px solid rgba(255,255,255,0.3)"
//               }}>
//                 ✅ <strong>{answeredCount}/{totalQuestions}</strong>
//               </div>
//               {submittedResult && (
//                 <div style={{
//                   background: "rgba(34,197,94,0.9)",
//                   padding: "8px 16px",
//                   borderRadius: 999,
//                   border: "1px solid rgba(255,255,255,0.3)"
//                 }}>
//                   🎯 <strong>{score}/{totalQuestions}</strong>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Error Message */}
//         {msg && (
//           <div style={{
//             marginBottom: 24,
//             padding: "14px 18px",
//             borderRadius: 12,
//             background: "#fee2e2",
//             color: "#991b1b",
//             fontSize: 14,
//             fontWeight: 500,
//             border: "1px solid #fecaca"
//           }}>
//             ⚠️ {msg}
//           </div>
//         )}

//         {/* Questions Container */}
//         <div style={{ display: "grid", gap: 20, marginBottom: 24 }}>
//           {currentQuestions.map((q, idx) => {
//             const globalIndex = currentPage * PAGE_SIZE + idx;
//             const qid = q._id || q.id || String(globalIndex);
//             const difficulty = (q.difficulty || q.level || "medium").toString().toLowerCase();

//             const detail = answerDetailsMap[qid];
//             const isCorrect = detail?.is_correct === true;
//             const chosen = detail?.chosen ?? answers[qid];
//             const correctAnswer = detail?.correct;

//             return (
//               <div
//                 key={qid}
//                 style={{
//                   background: "white",
//                   borderRadius: 16,
//                   padding: 24,
//                   border: "1px solid #e5e7eb",
//                   boxShadow: "0 4px 12px rgba(0,0,0,0.04)"
//                 }}
//               >
//                 {/* Question Header */}
//                 <div style={{
//                   display: "flex",
//                   justifyContent: "space-between",
//                   alignItems: "flex-start",
//                   marginBottom: 16
//                 }}>
//                   <div style={{ flex: 1 }}>
//                     <span style={{
//                       display: "inline-block",
//                       background: "#eff6ff",
//                       color: "#1e40af",
//                       padding: "4px 10px",
//                       borderRadius: 6,
//                       fontSize: 12,
//                       fontWeight: 600,
//                       marginBottom: 8
//                     }}>
//                       Question {globalIndex + 1} of {totalQuestions}
//                     </span>
//                     <div style={{
//                       fontSize: 16,
//                       fontWeight: 600,
//                       lineHeight: 1.5,
//                       color: "#0f172a"
//                     }}>
//                       {q.question}
//                     </div>
//                   </div>
//                   <span style={{
//                     padding: "4px 10px",
//                     borderRadius: 6,
//                     fontSize: 12,
//                     fontWeight: 600,
//                     textTransform: "capitalize",
//                     background: difficulty === "easy" ? "#dcfce7" : difficulty === "hard" ? "#fee2e2" : "#fef3c7",
//                     color: difficulty === "easy" ? "#16a34a" : difficulty === "hard" ? "#b91c1c" : "#a16207"
//                   }}>
//                     {difficulty}
//                   </span>
//                 </div>

//                 {/* Options */}
//                 <div style={{ display: "grid", gap: 10 }}>
//                   {q.options?.map((opt, i) => {
//                     let bg = "transparent";
//                     let border = "1px solid #e5e7eb";
//                     let textColor = "#0f172a";

//                     if (submittedResult) {
//                       if (opt === correctAnswer) {
//                         bg = "#dcfce7";
//                         border = "1px solid #16a34a";
//                         textColor = "#15803d";
//                       }
//                       if (opt === chosen && !isCorrect) {
//                         bg = "#fee2e2";
//                         border = "1px solid #ef4444";
//                         textColor = "#b91c1c";
//                       }
//                     } else if (answers[qid] === opt) {
//                       bg = "#eff6ff";
//                       border = "1px solid #2563eb";
//                       textColor = "#1e40af";
//                     }

//                     return (
//                       <label
//                         key={i}
//                         style={{
//                           display: "flex",
//                           alignItems: "center",
//                           gap: 12,
//                           padding: "12px 14px",
//                           borderRadius: 10,
//                           border,
//                           cursor: submittedResult ? "default" : "pointer",
//                           background: bg,
//                           color: textColor,
//                           fontWeight: answers[qid] === opt ? 500 : 400,
//                           transition: "all 0.2s"
//                         }}
//                       >
//                         <input
//                           type="radio"
//                           name={qid}
//                           value={opt}
//                           disabled={!!submittedResult}
//                           checked={answers[qid] === opt}
//                           onChange={() => handleChangeAnswer(qid, opt)}
//                           style={{ width: 16, height: 16 }}
//                         />
//                         <span>{opt}</span>
//                       </label>
//                     );
//                   })}
//                 </div>

//                 {/* Explanation */}
//                 {submittedResult && detail && (
//                   <div style={{
//                     marginTop: 16,
//                     padding: 14,
//                     borderRadius: 10,
//                     background: isCorrect ? "#ecfdf5" : "#fef2f2",
//                     border: isCorrect ? "1px solid #22c55e" : "1px solid #ef4444",
//                     fontSize: 14
//                   }}>
//                     <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 15 }}>
//                       {isCorrect ? "✅ Correct!" : "❌ Incorrect"}{" "}
//                       {correctAnswer && !isCorrect && (
//                         <span style={{ color: "#16a34a" }}>
//                           • Correct answer: <strong>{correctAnswer}</strong>
//                         </span>
//                       )}
//                     </div>
//                     {detail.explanation && (
//                       <div style={{ color: "#475569" }}>
//                         <span style={{ fontWeight: 600 }}>Explanation: </span>
//                         {detail.explanation}
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>

//         {/* Pagination */}
//         {totalPages > 1 && (
//           <div style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             marginBottom: 24,
//             padding: "16px 20px",
//             background: "white",
//             borderRadius: 12,
//             border: "1px solid #e5e7eb"
//           }}>
//             <button
//               onClick={() => setCurrentPage((p) => Math.max(p - 1, 0))}
//               disabled={currentPage === 0}
//               style={{
//                 padding: "8px 16px",
//                 borderRadius: 999,
//                 border: "1px solid #e5e7eb",
//                 background: currentPage === 0 ? "#f8fafc" : "white",
//                 cursor: currentPage === 0 ? "not-allowed" : "pointer",
//                 fontWeight: 500,
//                 fontSize: 14,
//                 color: currentPage === 0 ? "#94a3b8" : "#0f172a"
//               }}
//             >
//               ← Previous
//             </button>

//             <div style={{ fontWeight: 600, fontSize: 14 }}>
//               Page {currentPage + 1} of {totalPages}
//             </div>

//             <button
//               onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages - 1))}
//               disabled={currentPage >= totalPages - 1}
//               style={{
//                 padding: "8px 16px",
//                 borderRadius: 999,
//                 border: "1px solid #e5e7eb",
//                 background: currentPage >= totalPages - 1 ? "#f8fafc" : "white",
//                 cursor: currentPage >= totalPages - 1 ? "not-allowed" : "pointer",
//                 fontWeight: 500,
//                 fontSize: 14,
//                 color: currentPage >= totalPages - 1 ? "#94a3b8" : "#0f172a"
//               }}
//             >
//               Next →
//             </button>
//           </div>
//         )}

//         {/* Action Buttons */}
//         <div style={{
//           display: "flex",
//           gap: 12,
//           flexWrap: "wrap"
//         }}>
//           <button
//             onClick={() => handleSubmit(false)}
//             disabled={submitting || !!submittedResult}
//             style={{
//               padding: "14px 28px",
//               background: submitting || submittedResult ? "#93c5fd" : "linear-gradient(135deg, #16a34a, #15803d)",
//               color: "white",
//               border: "none",
//               borderRadius: 999,
//               cursor: submitting || submittedResult ? "not-allowed" : "pointer",
//               fontWeight: 600,
//               fontSize: 15,
//               boxShadow: submitting || submittedResult ? "none" : "0 4px 14px rgba(22,163,74,0.4)"
//             }}
//           >
//             {submittedResult ? "✅ Submitted" : submitting ? "⏳ Submitting…" : "Submit Quiz"}
//           </button>

//           {submittedResult && (
//             <button
//               onClick={handleViewResult}
//               style={{
//                 padding: "14px 28px",
//                 background: "linear-gradient(135deg, #2563eb, #4f46e5)",
//                 color: "white",
//                 border: "none",
//                 borderRadius: 999,
//                 cursor: "pointer",
//                 fontWeight: 600,
//                 fontSize: 15,
//                 boxShadow: "0 4px 14px rgba(37,99,235,0.4)"
//               }}
//             >
//               📊 View Detailed Results
//             </button>
//           )}
//         </div>

//         {/* Footer */}
//         <footer style={{
//           padding: "40px 0 24px",
//           color: "#475569",
//           fontSize: 14,
//           borderTop: "1px solid #e5e7eb",
//           marginTop: 48
//         }}>
//           {/* Team Section */}
//           <div style={{
//             textAlign: "center",
//             marginBottom: 24
//           }}>
//             <div style={{ 
//               fontSize: 16, 
//               fontWeight: 600, 
//               color: "#0f172a",
//               marginBottom: 16
//             }}>
//               Developed By
//             </div>
//             <div style={{
//               display: "flex",
//               justifyContent: "center",
//               gap: 32,
//               flexWrap: "wrap"
//             }}>
//               {[
//                 { name: "Kalyani", role: "Developer" },
//                 { name: "Vamsi", role: "Developer" },
//                 { name: "Manikanth", role: "Developer" }
//               ].map((member, i) => (
//                 <div key={i} style={{
//                   display: "flex",
//                   flexDirection: "column",
//                   alignItems: "center",
//                   gap: 8
//                 }}>
//                   <div style={{ fontWeight: 600, color: "#0f172a" }}>
//                     {member.name}
//                   </div>
//                   <div style={{ fontSize: 12, color: "#64748b" }}>
//                     {member.role}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Social Links */}
//           <div style={{
//             display: "flex",
//             justifyContent: "center",
//             gap: 16,
//             marginBottom: 20
//           }}>
//             {[
//               { icon: "🔗", label: "LinkedIn", url: "#" },
//               { icon: "💻", label: "GitHub", url: "#" },
//               { icon: "📧", label: "Email", url: "mailto:contact@smartquiz.ai" }
//             ].map((social, i) => (
//               <a
//                 key={i}
//                 href={social.url}
//                 style={{
//                   display: "flex",
//                   alignItems: "center",
//                   gap: 6,
//                   padding: "8px 14px",
//                   borderRadius: 8,
//                   background: "#f8fafc",
//                   border: "1px solid #e5e7eb",
//                   textDecoration: "none",
//                   color: "#475569",
//                   fontSize: 13,
//                   fontWeight: 500,
//                   transition: "all 0.2s"
//                 }}
//                 onMouseEnter={(e) => {
//                   e.currentTarget.style.background = "#eff6ff";
//                   e.currentTarget.style.borderColor = "#2563eb";
//                   e.currentTarget.style.color = "#1e40af";
//                 }}
//                 onMouseLeave={(e) => {
//                   e.currentTarget.style.background = "#f8fafc";
//                   e.currentTarget.style.borderColor = "#e5e7eb";
//                   e.currentTarget.style.color = "#475569";
//                 }}
//               >
//                 <span>{social.icon}</span>
//                 <span>{social.label}</span>
//               </a>
//             ))}
//           </div>

//           {/* Copyright */}
//           <div style={{ textAlign: "center" }}>
//             <div style={{ marginBottom: 8 }}>
//               <strong style={{ color: "#0f172a" }}>SmartQuiz AI</strong> · Empowering students worldwide
//             </div>
//             <div style={{ color: "#64748b" }}>
//               © {new Date().getFullYear()} All rights reserved
//             </div>
//           </div>
//         </footer>
//       </div>
//     </div>
//   );
// }


// frontend/src/pages/QuizPage.jsx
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

  const [timeLeft, setTimeLeft] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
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

        let minutes = 10;
        try {
          const stored = window.localStorage.getItem("quiz_duration_minutes");
          if (stored) minutes = Number(stored) || 10;
        } catch {
          // ignore storage errors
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

  // Submit handler (declared here so timer effect can call it)
  const handleSubmit = async (auto = false) => {
    if (!batchId || !questions.length) return;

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

    if (!auto && submittedResult) return;
    if (!auto && !window.confirm("Submit quiz?")) return;

    try {
      setSubmitting(true);
      const payload = { batch_id: batchId, answers };
      const res = await submitQuiz(batchId, payload);

      const attempt = {
        ...res,
        batch_id: batchId,
        created_at: new Date().toISOString(),
      };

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
        // ignore localStorage errors
      }

      setSubmittedResult(attempt);
      setMsg("");
    } catch (e) {
      setMsg(
        e?.response?.data?.detail ||
          e.message ||
          "Failed to submit the quiz."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Timer
  useEffect(() => {
    if (!timeLeft || submittedResult) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timeLeft, submittedResult, handleSubmit]);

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
    if (submittedResult) return;
    setAnswers((prev) => ({ ...prev, [qid]: option }));
  };

  const answeredCount = Object.keys(answers).length;

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const answerDetailsMap = useMemo(() => {
    if (!submittedResult || !submittedResult.details) return {};
    const map = {};
    submittedResult.details.forEach((d) => {
      const id = d.id || d._id;
      if (id) map[id] = d;
    });
    return map;
  }, [submittedResult]);

  const handleViewResult = () => {
    if (submittedResult) {
      navigate("/result", { state: { result: submittedResult } });
    } else {
      navigate("/result");
    }
  };

  if (loading) {
    return (
      <div
        style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}
      >
        <div
          style={{
            background: "white",
            borderRadius: 20,
            padding: 48,
            textAlign: "center",
            boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }} aria-hidden="true">
            ⏳
          </div>
          <div
            style={{ fontSize: 18, fontWeight: 600, color: "#0f172a" }}
          >
            Loading quiz…
          </div>
        </div>
      </div>
    );
  }

  if (!batchId) {
    return (
      <div
        style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}
      >
        <div
          style={{
            background: "white",
            borderRadius: 20,
            padding: 48,
            textAlign: "center",
            boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }} aria-hidden="true">
            📝
          </div>
          <h2
            style={{
              margin: "0 0 12px",
              fontSize: 24,
              color: "#0f172a",
            }}
          >
            No Quiz Found
          </h2>
          <p style={{ color: "#475569", marginBottom: 24 }}>
            Please upload a PDF first to start a quiz.
          </p>
          <button
            onClick={() => navigate("/upload")}
            style={{
              padding: "12px 24px",
              borderRadius: 999,
              border: "none",
              background: "linear-gradient(135deg, #2563eb, #4f46e5)",
              color: "white",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Go to Upload
          </button>
        </div>
      </div>
    );
  }

  const totalQuestions = questions.length;
  const score = submittedResult?.score ?? 0;
  const timeWarning = timeLeft < 60 && timeLeft > 0;

  return (
    <div
      style={{
        background: "#f8fafc",
        minHeight: "100vh",
        paddingBottom: 32,
      }}
    >
      <div
        style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}
      >
        {/* Header Card */}
        <header
          style={{
            background:
              "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
            borderRadius: 20,
            padding: 24,
            marginBottom: 24,
            color: "white",
            boxShadow: "0 10px 30px rgba(37,99,235,0.3)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <h1
                style={{
                  margin: "0 0 8px",
                  fontSize: 28,
                  fontWeight: 800,
                }}
              >
                📝 Quiz in Progress
              </h1>
              <p style={{ margin: 0, opacity: 0.95, fontSize: 14 }}>
                Answer all questions and submit to see your score
              </p>
            </div>

            <div
              style={{
                display: "flex",
                gap: 20,
                alignItems: "center",
                fontSize: 14,
              }}
            >
              <div
                style={{
                  background: timeWarning
                    ? "#ef4444"
                    : "rgba(255,255,255,0.25)",
                  padding: "8px 16px",
                  borderRadius: 999,
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.4)",
                  fontWeight: 600,
                }}
                aria-live="polite"
                aria-label={`Time remaining: ${formatTime(timeLeft)}`}
              >
                <span aria-hidden="true">⏱️</span>{" "}
                <strong>{formatTime(timeLeft)}</strong>
              </div>
              <div
                style={{
                  background: "rgba(255,255,255,0.25)",
                  padding: "8px 16px",
                  borderRadius: 999,
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.4)",
                  fontWeight: 600,
                }}
                aria-label={`Questions answered: ${answeredCount} of ${totalQuestions}`}
              >
                <span aria-hidden="true">✅</span>{" "}
                <strong>
                  {answeredCount}/{totalQuestions}
                </strong>
              </div>
              {submittedResult && (
                <div
                  style={{
                    background: "rgba(34,197,94,0.9)",
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.4)",
                    fontWeight: 600,
                  }}
                  aria-label={`Your score: ${score} out of ${totalQuestions}`}
                >
                  <span aria-hidden="true">🎯</span>{" "}
                  <strong>
                    {score}/{totalQuestions}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Error Message */}
        {msg && (
          <div
            role="alert"
            style={{
              marginBottom: 24,
              padding: "14px 18px",
              borderRadius: 12,
              background: "#fee2e2",
              color: "#991b1b",
              fontSize: 14,
              fontWeight: 500,
              border: "1px solid #fecaca",
            }}
          >
            <span aria-hidden="true">⚠️</span> {msg}
          </div>
        )}

        {/* Questions Container */}
        <main style={{ display: "grid", gap: 20, marginBottom: 24 }}>
          {currentQuestions.map((q, idx) => {
            const globalIndex = currentPage * PAGE_SIZE + idx;
            const qid = q._id || q.id || String(globalIndex);
            const difficulty = (
              q.difficulty || q.level || "medium"
            )
              .toString()
              .toLowerCase();

            const detail = answerDetailsMap[qid];
            const isCorrect = detail?.is_correct === true;
            const chosen = detail?.chosen ?? answers[qid];
            const correctAnswer = detail?.correct;

            return (
              <article
                key={qid}
                style={{
                  background: "white",
                  borderRadius: 16,
                  padding: 24,
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                }}
              >
                {/* Question Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 16,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <span
                      style={{
                        display: "inline-block",
                        background: "#eff6ff",
                        color: "#1e40af",
                        padding: "4px 10px",
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        marginBottom: 8,
                      }}
                    >
                      Question {globalIndex + 1} of {totalQuestions}
                    </span>
                    <h3
                      style={{
                        fontSize: 16,
                        fontWeight: 600,
                        lineHeight: 1.5,
                        color: "#0f172a",
                        margin: "8px 0 0",
                      }}
                    >
                      {q.question}
                    </h3>
                  </div>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: "capitalize",
                      background:
                        difficulty === "easy"
                          ? "#dcfce7"
                          : difficulty === "hard"
                          ? "#fee2e2"
                          : "#fef3c7",
                      color:
                        difficulty === "easy"
                          ? "#15803d"
                          : difficulty === "hard"
                          ? "#991b1b"
                          : "#92400e",
                    }}
                    aria-label={`Difficulty: ${difficulty}`}
                  >
                    {difficulty}
                  </span>
                </div>

                {/* Options */}
                <fieldset
                  style={{
                    border: "none",
                    padding: 0,
                    margin: 0,
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <legend className="sr-only">
                    Answer options for question {globalIndex + 1}
                  </legend>
                  {q.options?.map((opt, i) => {
                    let bg = "transparent";
                    let border = "1px solid #e5e7eb";
                    let textColor = "#0f172a";

                    if (submittedResult) {
                      if (opt === correctAnswer) {
                        bg = "#dcfce7";
                        border = "2px solid #16a34a";
                        textColor = "#15803d";
                      }
                      if (opt === chosen && !isCorrect) {
                        bg = "#fee2e2";
                        border = "2px solid #ef4444";
                        textColor = "#991b1b";
                      }
                    } else if (answers[qid] === opt) {
                      bg = "#eff6ff";
                      border = "2px solid #2563eb";
                      textColor = "#1e40af";
                    }

                    return (
                      <label
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "12px 14px",
                          borderRadius: 10,
                          border,
                          cursor: submittedResult ? "default" : "pointer",
                          background: bg,
                          color: textColor,
                          fontWeight: answers[qid] === opt ? 600 : 400,
                          transition: "all 0.2s",
                        }}
                      >
                        <input
                          type="radio"
                          name={`question-${qid}`}
                          value={opt}
                          disabled={!!submittedResult}
                          checked={answers[qid] === opt}
                          onChange={() => handleChangeAnswer(qid, opt)}
                          style={{
                            width: 18,
                            height: 18,
                            cursor: submittedResult ? "default" : "pointer",
                          }}
                          aria-label={`Option: ${opt}`}
                        />
                        <span style={{ flex: 1 }}>{opt}</span>
                      </label>
                    );
                  })}
                </fieldset>

                {/* Explanation */}
                {submittedResult && detail && (
                  <div
                    style={{
                      marginTop: 16,
                      padding: 14,
                      borderRadius: 10,
                      background: isCorrect ? "#ecfdf5" : "#fef2f2",
                      border: isCorrect
                        ? "1px solid #22c55e"
                        : "1px solid #ef4444",
                      fontSize: 14,
                    }}
                    role="status"
                    aria-live="polite"
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        marginBottom: 6,
                        fontSize: 15,
                        color: isCorrect ? "#15803d" : "#991b1b",
                      }}
                    >
                      {isCorrect ? "✅ Correct!" : "❌ Incorrect"}{" "}
                      {correctAnswer && !isCorrect && (
                        <span style={{ color: "#15803d" }}>
                          • Correct answer:{" "}
                          <strong>{correctAnswer}</strong>
                        </span>
                      )}
                    </div>
                    {detail.explanation && (
                      <div style={{ color: "#0f172a" }}>
                        <span style={{ fontWeight: 600 }}>
                          Explanation:{" "}
                        </span>
                        {detail.explanation}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </main>

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Quiz pagination"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
              padding: "16px 20px",
              background: "white",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
            }}
          >
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 0))}
              disabled={currentPage === 0}
              aria-label="Previous page"
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                background: currentPage === 0 ? "#f8fafc" : "white",
                cursor: currentPage === 0 ? "not-allowed" : "pointer",
                fontWeight: 500,
                fontSize: 14,
                color:
                  currentPage === 0 ? "#94a3b8" : "#0f172a",
              }}
            >
              ← Previous
            </button>

            <div
              style={{
                fontWeight: 600,
                fontSize: 14,
                color: "#0f172a",
              }}
              aria-current="page"
            >
              Page {currentPage + 1} of {totalPages}
            </div>

            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(p + 1, totalPages - 1))
              }
              disabled={currentPage >= totalPages - 1}
              aria-label="Next page"
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                background:
                  currentPage >= totalPages - 1 ? "#f8fafc" : "white",
                cursor:
                  currentPage >= totalPages - 1
                    ? "not-allowed"
                    : "pointer",
                fontWeight: 500,
                fontSize: 14,
                color:
                  currentPage >= totalPages - 1
                    ? "#94a3b8"
                    : "#0f172a",
              }}
            >
              Next →
            </button>
          </nav>
        )}

        {/* Action Buttons */}
        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting || !!submittedResult}
            style={{
              padding: "14px 28px",
              background:
                submitting || submittedResult
                  ? "#93c5fd"
                  : "linear-gradient(135deg, #16a34a, #15803d)",
              color: "white",
              border: "none",
              borderRadius: 999,
              cursor:
                submitting || submittedResult
                  ? "not-allowed"
                  : "pointer",
              fontWeight: 600,
              fontSize: 15,
              boxShadow:
                submitting || submittedResult
                  ? "none"
                  : "0 4px 14px rgba(22,163,74,0.4)",
            }}
          >
            {submittedResult
              ? "✅ Submitted"
              : submitting
              ? "⏳ Submitting…"
              : "Submit Quiz"}
          </button>

          {submittedResult && (
            <button
              onClick={handleViewResult}
              style={{
                padding: "14px 28px",
                background:
                  "linear-gradient(135deg, #2563eb, #4f46e5)",
                color: "white",
                border: "none",
                borderRadius: 999,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 15,
                boxShadow:
                  "0 4px 14px rgba(37,99,235,0.4)",
              }}
            >
              📊 View Detailed Results
            </button>
          )}
        </div>

        {/* Footer */}
        <footer
          style={{
            padding: "40px 0 24px",
            color: "#475569",
            fontSize: 14,
            borderTop: "1px solid #e5e7eb",
            marginTop: 48,
          }}
        >
          {/* Team Section */}
          <div
            style={{
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#0f172a",
                marginBottom: 16,
              }}
            >
              Developed By
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 32,
                flexWrap: "wrap",
              }}
            >
              {[
                { name: "Kalyani", role: "Developer" },
                { name: "Vamsi", role: "Developer" },
                { name: "Manikanth", role: "Developer" },
              ].map((member, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 600,
                      color: "#0f172a",
                    }}
                  >
                    {member.name}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "#64748b",
                    }}
                  >
                    {member.role}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links */}
          <nav
            aria-label="Social media links"
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 16,
              marginBottom: 20,
            }}
          >
            {[
              { icon: "🔗", label: "LinkedIn", url: "#" },
              { icon: "💻", label: "GitHub", url: "#" },
              {
                icon: "📧",
                label: "Email",
                url: "mailto:contact@smartquiz.ai",
              },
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
                  color: "#0f172a",
                  fontSize: 13,
                  fontWeight: 500,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#eff6ff";
                  e.currentTarget.style.borderColor = "#2563eb";
                  e.currentTarget.style.color = "#1e40af";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#f8fafc";
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.color = "#0f172a";
                }}
              >
                <span aria-hidden="true">{social.icon}</span>
                <span>{social.label}</span>
              </a>
            ))}
          </nav>

          {/* Copyright */}
          <div style={{ textAlign: "center" }}>
            <div style={{ marginBottom: 8, color: "#0f172a" }}>
              <strong>SmartQuiz AI</strong> · Empowering students worldwide
            </div>
            <div style={{ color: "#64748b" }}>
              © {new Date().getFullYear()} All rights reserved
            </div>
          </div>
        </footer>
      </div>

      <style>{`
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border-width: 0;
        }
      `}</style>
    </div>
  );
}
