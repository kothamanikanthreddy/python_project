// import React, { useState, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { uploadAndGenerate } from "../api/ingest";

// export default function UploadPage() {
//   const [file, setFile] = useState(null);
//   const [topic, setTopic] = useState("");
//   const [num, setNum] = useState(10);
//   const [difficulty, setDifficulty] = useState("medium");
//   const [duration, setDuration] = useState(10);
//   const [busy, setBusy] = useState(false);
//   const [msg, setMsg] = useState("");
//   const fileInputRef = useRef(null);
//   const navigate = useNavigate();

//   const handleFile = (f) => {
//     if (!f) return;
//     const name = f.name.toLowerCase();
//     const ok = name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx");

//     if (!ok) {
//       setMsg("Only .pdf, .doc, or .docx files are supported.");
//       setFile(null);
//       return;
//     }

//     setMsg("");
//     setFile(f);
//   };

//   const handleUpload = async () => {
//     if (!file) {
//       setMsg("Please choose a PDF or DOCX file.");
//       return;
//     }

//     try {
//       setBusy(true);
//       setMsg("⏳ Generating MCQs, please wait…");

//       const res = await uploadAndGenerate(file, { topic, num, difficulty });
//       const batchId = res?.batch_id;
//       const count = res?.count ?? 0;
//       setMsg(`✅ Success: ${count} MCQs saved.`);

//       // Save quiz duration
//       try {
//         window.localStorage.setItem("quiz_duration_minutes", String(duration || 10));
//       } catch {
//         // ignore storage errors
//       }

//       if (batchId) {
//         try {
//           window.localStorage.setItem("latest_batch_id", batchId);
//         } catch {
//           // ignore storage errors
//         }
//         navigate(`/quiz?batch=${encodeURIComponent(batchId)}`);
//       }
//     } catch (e) {
//       setMsg(e?.response?.data?.detail || e.message || "Upload failed");
//     } finally {
//       setBusy(false);
//     }
//   };

//   const scrollToForm = () => {
//     const el = document.getElementById("upload-form");
//     if (el) {
//       el.scrollIntoView({ behavior: "smooth", block: "start" });
//     }
//   };

//   const isError = msg && !msg.startsWith("✅") && !msg.startsWith("⏳");

//   return (
//     <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
//       <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
//         {/* Hero Section */}
//         <section style={{
//           background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
//           borderRadius: 24,
//           padding: "48px 40px",
//           color: "white",
//           boxShadow: "0 20px 50px rgba(37,99,235,0.4)",
//           marginBottom: 32,
//           position: "relative",
//           overflow: "hidden"
//         }}>
//           {/* Decorative elements */}
//           <div style={{
//             position: "absolute",
//             top: -50,
//             right: -50,
//             width: 200,
//             height: 200,
//             borderRadius: "50%",
//             background: "rgba(255,255,255,0.1)",
//             filter: "blur(40px)"
//           }} />
//           <div style={{
//             position: "absolute",
//             bottom: -30,
//             left: -30,
//             width: 150,
//             height: 150,
//             borderRadius: "50%",
//             background: "rgba(255,255,255,0.08)",
//             filter: "blur(30px)"
//           }} />

//           <div style={{ position: "relative", zIndex: 1 }}>
//             <div style={{
//               display: "inline-flex",
//               alignItems: "center",
//               gap: 8,
//               padding: "6px 14px",
//               borderRadius: 999,
//               background: "rgba(255,255,255,0.15)",
//               backdropFilter: "blur(10px)",
//               fontSize: 13,
//               marginBottom: 20,
//               border: "1px solid rgba(255,255,255,0.2)"
//             }}>
//               <span style={{
//                 width: 8,
//                 height: 8,
//                 borderRadius: 999,
//                 background: "#22c55e",
//                 animation: "pulse 2s infinite"
//               }} />
//               AI-Powered Quiz Generator
//             </div>

//             <h1 style={{
//               margin: "0 0 16px",
//               fontSize: 42,
//               lineHeight: 1.2,
//               fontWeight: 800,
//               letterSpacing: "-0.5px"
//             }}>
//               Transform PDFs into Interactive Quizzes
//             </h1>

//             <p style={{
//               margin: "0 0 28px",
//               maxWidth: 600,
//               fontSize: 16,
//               opacity: 0.95,
//               lineHeight: 1.6
//             }}>
//               Upload your study materials and let AI create personalized MCQs and summaries. Study smarter with instant quiz generation tailored to your learning goals.
//             </p>

//             <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
//               <button
//                 onClick={scrollToForm}
//                 disabled={busy}
//                 style={{
//                   padding: "14px 28px",
//                   borderRadius: 999,
//                   border: "none",
//                   cursor: busy ? "not-allowed" : "pointer",
//                   fontWeight: 600,
//                   fontSize: 15,
//                   background: "white",
//                   color: "#1d4ed8",
//                   boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
//                   transition: "all 0.2s"
//                 }}
//               >
//                 {busy ? "⏳ Processing..." : "🚀 Get Started"}
//               </button>

//               <button
//                 onClick={() => navigate("/result")}
//                 style={{
//                   padding: "14px 24px",
//                   borderRadius: 999,
//                   border: "1px solid rgba(255,255,255,0.4)",
//                   background: "rgba(255,255,255,0.1)",
//                   backdropFilter: "blur(10px)",
//                   color: "white",
//                   cursor: "pointer",
//                   fontSize: 15,
//                   fontWeight: 500,
//                   transition: "all 0.2s"
//                 }}
//               >
//                 📊 View Results
//               </button>
//             </div>
//           </div>
//         </section>

//         {/* Upload Form */}
//         <section id="upload-form" style={{
//           background: "white",
//           borderRadius: 20,
//           padding: 32,
//           boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
//           border: "1px solid #e5e7eb",
//           marginBottom: 32
//         }}>
//           <div style={{ marginBottom: 24 }}>
//             <h2 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700 }}>
//               📁 Upload Study Material
//             </h2>
//             <p style={{ margin: 0, fontSize: 14, color: "#475569" }}>
//               Choose your file and customize quiz settings
//             </p>
//           </div>

//           {/* Drop Zone */}
//           <div
//             onClick={() => fileInputRef.current?.click()}
//             onDragOver={(e) => e.preventDefault()}
//             onDrop={(e) => {
//               e.preventDefault();
//               handleFile(e.dataTransfer.files?.[0]);
//             }}
//             style={{
//               border: file ? "2px solid #2563eb" : "2px dashed #cbd5e1",
//               borderRadius: 16,
//               padding: 40,
//               textAlign: "center",
//               background: file ? "#eff6ff" : "#f8fafc",
//               cursor: "pointer",
//               transition: "all 0.2s",
//               marginBottom: 24
//             }}
//           >
//             <div style={{ fontSize: 48, marginBottom: 12 }}>
//               {file ? "✅" : "📤"}
//             </div>
//             <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>
//               {file ? "File Selected!" : "Drag & Drop Your File"}
//             </div>
//             <div style={{ color: "#64748b", fontSize: 14 }}>
//               {file ? (
//                 <>
//                   <strong style={{ color: "#0f172a" }}>{file.name}</strong>
//                   {file.size ? ` • ${(file.size / 1024 / 1024).toFixed(2)} MB` : ""}
//                 </>
//               ) : (
//                 <span style={{ color: "#475569" }}>or click to browse • PDF, DOC, DOCX supported</span>
//               )}
//             </div>
//             <input
//               ref={fileInputRef}
//               type="file"
//               accept=".pdf,.doc,.docx"
//               onChange={(e) => handleFile(e.target.files?.[0] || null)}
//               style={{ display: "none" }}
//               disabled={busy}
//               aria-label="Upload PDF, DOC or DOCX file"
//             />
//           </div>

//           {/* Topic */}
//           <div style={{ marginBottom: 20 }}>
//             <label htmlFor="topic-input" style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
//               📚 Topic / Chapter (Optional)
//             </label>
//             <input
//               id="topic-input"
//               type="text"
//               placeholder="e.g., Unit 2 – Kinematics, Data Structures, Photosynthesis..."
//               value={topic}
//               disabled={busy}
//               onChange={(e) => setTopic(e.target.value)}
//               aria-label="Topic or Chapter"
//               style={{
//                 width: "100%",
//                 height: 44,
//                 borderRadius: 10,
//                 border: "1px solid #e5e7eb",
//                 padding: "0 14px",
//                 fontSize: 14,
//                 boxSizing: "border-box"
//               }}
//             />
//             <div style={{ fontSize: 12, color: "#475569", marginTop: 6 }}>
//               Leave blank to generate questions from entire document
//             </div>
//           </div>

//           {/* Quiz Settings */}
//           <div style={{
//             display: "grid",
//             gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
//             gap: 16,
//             marginBottom: 24
//           }}>
//             <div>
//               <label htmlFor="num-mcqs" style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
//                 🔢 Number of MCQs
//               </label>
//               <input
//                 id="num-mcqs"
//                 type="number"
//                 min={1}
//                 max={25}
//                 value={num}
//                 disabled={busy}
//                 onChange={(e) => setNum(Number(e.target.value))}
//                 aria-label="Number of multiple choice questions"
//                 style={{
//                   width: "100%",
//                   height: 44,
//                   borderRadius: 10,
//                   border: "1px solid #e5e7eb",
//                   padding: "0 14px",
//                   fontSize: 14,
//                   boxSizing: "border-box"
//                 }}
//               />
//             </div>

//             <div>
//               <label htmlFor="difficulty-select" style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
//                 ⚡ Difficulty
//               </label>
//               <select
//                 id="difficulty-select"
//                 value={difficulty}
//                 disabled={busy}
//                 onChange={(e) => setDifficulty(e.target.value)}
//                 aria-label="Quiz difficulty level"
//                 style={{
//                   width: "100%",
//                   height: 44,
//                   borderRadius: 10,
//                   border: "1px solid #e5e7eb",
//                   padding: "0 14px",
//                   fontSize: 14,
//                   boxSizing: "border-box"
//                 }}
//               >
//                 <option value="easy">Easy</option>
//                 <option value="medium">Medium</option>
//                 <option value="hard">Hard</option>
//               </select>
//             </div>

//             <div>
//               <label htmlFor="duration-select" style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
//                 ⏱️ Quiz Duration
//               </label>
//               <select
//                 id="duration-select"
//                 value={duration}
//                 disabled={busy}
//                 onChange={(e) => setDuration(Number(e.target.value))}
//                 aria-label="Quiz duration in minutes"
//                 style={{
//                   width: "100%",
//                   height: 44,
//                   borderRadius: 10,
//                   border: "1px solid #e5e7eb",
//                   padding: "0 14px",
//                   fontSize: 14,
//                   boxSizing: "border-box"
//                 }}
//               >
//                 {[5, 10, 15, 20, 30].map((m) => (
//                   <option key={m} value={m}>{m} minutes</option>
//                 ))}
//               </select>
//             </div>
//           </div>

//           {/* Submit Button */}
//           <button
//             onClick={handleUpload}
//             disabled={busy}
//             style={{
//               width: "100%",
//               padding: "14px 24px",
//               background: busy ? "#93c5fd" : "linear-gradient(135deg, #2563eb, #4f46e5)",
//               color: "white",
//               border: "none",
//               borderRadius: 12,
//               cursor: busy ? "not-allowed" : "pointer",
//               fontWeight: 600,
//               fontSize: 15,
//               boxShadow: busy ? "none" : "0 4px 14px rgba(37,99,235,0.4)",
//               transition: "all 0.2s"
//             }}
//           >
//             {busy ? "⏳ Generating MCQs..." : "✨ Generate MCQs & Start Quiz"}
//           </button>

//           {msg && (
//             <div style={{
//               marginTop: 16,
//               padding: "12px 16px",
//               borderRadius: 10,
//               fontSize: 14,
//               fontWeight: 500,
//               background: isError ? "#fee" : msg.startsWith("✅") ? "#ecfdf5" : "#f0f9ff",
//               color: isError ? "#b91c1c" : msg.startsWith("✅") ? "#15803d" : "#0f172a",
//               border: `1px solid ${isError ? "#fecaca" : msg.startsWith("✅") ? "#bbf7d0" : "#bfdbfe"}`
//             }}>
//               {msg}
//             </div>
//           )}
//         </section>

//         {/* Features Grid */}
//         <section style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
//           gap: 20,
//           marginBottom: 32
//         }}>
//           {[
//             { emoji: "🎯", title: "Smart MCQ Generation", desc: "AI creates relevant questions based on your content with adjustable difficulty" },
//             { emoji: "📝", title: "Instant Summaries", desc: "Get concise notes automatically extracted from your study materials" },
//             { emoji: "📊", title: "Progress Tracking", desc: "Monitor your performance and identify areas for improvement" },
//             { emoji: "⚡", title: "Fast Processing", desc: "Upload and generate quizzes in seconds, not hours" }
//           ].map((feature, i) => (
//             <div key={i} style={{
//               background: "white",
//               borderRadius: 16,
//               padding: 24,
//               border: "1px solid #e5e7eb",
//               boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
//               transition: "transform 0.2s"
//             }}>
//               <div style={{ fontSize: 36, marginBottom: 12 }}>{feature.emoji}</div>
//               <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 700 }}>
//                 {feature.title}
//               </h3>
//               <p style={{ margin: 0, fontSize: 14, color: "#64748b", lineHeight: 1.6 }}>
//                 {feature.desc}
//               </p>
//             </div>
//           ))}
//         </section>

//         {/* How It Works + Recent Activity */}
//         <div style={{
//           display: "grid",
//           gridTemplateColumns: "1.5fr 1fr",
//           gap: 20,
//           marginBottom: 32
//         }}>
//           <div style={{
//             background: "white",
//             borderRadius: 16,
//             padding: 28,
//             border: "1px solid #e5e7eb"
//           }}>
//             <h3 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 700 }}>
//               🔄 How It Works
//             </h3>
//             <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 12, fontSize: 14, lineHeight: 1.6 }}>
//               <li><strong>Upload</strong> your PDF or DOCX study materials</li>
//               <li><strong>Customize</strong> topic, difficulty, and number of questions</li>
//               <li><strong>Generate</strong> and start your quiz immediately</li>
//               <li><strong>Review</strong> results and summaries for better retention</li>
//             </ol>
//           </div>

//           <div style={{
//             background: "white",
//             borderRadius: 16,
//             padding: 28,
//             border: "1px solid #e5e7eb"
//           }}>
//             <h3 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 700 }}>
//               🔥 Trending Topics
//             </h3>
//             <div style={{ display: "grid", gap: 10, fontSize: 13 }}>
//               {["Data Structures", "Thermodynamics", "OS Concepts"].map((topic, i) => (
//                 <div key={i} style={{
//                   padding: 12,
//                   borderRadius: 10,
//                   background: "#f8fafc",
//                   display: "flex",
//                   alignItems: "center",
//                   gap: 8
//                 }}>
//                   <span style={{ fontSize: 18 }}>📚</span>
//                   <strong>{topic}</strong>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Testimonials */}
//         <section style={{
//           background: "white",
//           borderRadius: 16,
//           padding: 32,
//           border: "1px solid #e5e7eb",
//           marginBottom: 32
//         }}>
//           <h3 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 700, textAlign: "center" }}>
//             💬 What Students Say
//           </h3>
//           <div style={{
//             display: "grid",
//             gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
//             gap: 20
//           }}>
//             {[
//               { text: "This tool saved me hours before exams. The AI-generated questions are spot-on!", author: "Sarah K., Computer Science" },
//               { text: "Finally, a quiz generator that actually understands my PDFs. Highly recommend!", author: "Michael T., Engineering" }
//             ].map((testimonial, i) => (
//               <div key={i} style={{
//                 padding: 20,
//                 borderRadius: 12,
//                 background: "#1a94e5ff",
//                 border: "1px solid #bfdbfe"
//               }}>
//                 <p style={{ margin: "0 0 12px", fontSize: 14, fontStyle: "italic", lineHeight: 1.6 }}>
//                   "{testimonial.text}"
//                 </p>
//                 <div style={{ fontSize: 13, fontWeight: 600, color: "#1e40af" }}>
//                   — {testimonial.author}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </section>

//         {/* Footer */}
//         <footer style={{
//           padding: "40px 0 24px",
//           color: "#475569",
//           fontSize: 14,
//           borderTop: "1px solid #6794ecff"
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
//                   background: "#1e84ebff",
//                   border: "1px solid #e5e7eb",
//                   textDecoration: "none",
//                   color: "#1572f6ff",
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

//       <style>{`
//         @keyframes pulse {
//           0%, 100% { opacity: 1; }
//           50% { opacity: 0.5; }
//         }
//       `}</style>
//     </div>
//   );
// }




import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { uploadAndGenerate } from "../api/ingest";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [topic, setTopic] = useState("");
  const [num, setNum] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");
  const [duration, setDuration] = useState(10);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    const name = f.name.toLowerCase();
    const ok =
      name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx");

    if (!ok) {
      setMsg("Only .pdf, .doc, or .docx files are supported.");
      setFile(null);
      return;
    }

    setMsg("");
    setFile(f);
  };

  const handleUpload = async () => {
    if (!file) {
      setMsg("Please choose a PDF or DOCX file.");
      return;
    }

    try {
      setBusy(true);
      setMsg("⏳ Generating MCQs, please wait…");

      const res = await uploadAndGenerate(file, { topic, num, difficulty });
      const batchId = res?.batch_id;
      const count = res?.count ?? 0;

      setMsg(`✅ Success: ${count} MCQs saved.`);

      // Save quiz duration
      try {
        window.localStorage.setItem(
          "quiz_duration_minutes",
          String(duration || 10)
        );
      } catch {
        // ignore storage errors
      }

      if (batchId) {
        try {
          window.localStorage.setItem("latest_batch_id", batchId);
        } catch {
          // ignore storage errors
        }
        navigate(`/quiz?batch=${encodeURIComponent(batchId)}`);
      }
    } catch (e) {
      setMsg(e?.response?.data?.detail || e.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById("upload-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isError = msg && !msg.startsWith("✅") && !msg.startsWith("⏳");

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* Hero Section */}
        <section
          style={{
            background:
              "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
            borderRadius: 24,
            padding: "48px 40px",
            color: "white",
            boxShadow: "0 20px 50px rgba(37,99,235,0.4)",
            marginBottom: 32,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Decorative elements */}
          <div
            style={{
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.1)",
              filter: "blur(40px)",
            }}
            aria-hidden="true"
          />
          <div
            style={{
              position: "absolute",
              bottom: -30,
              left: -30,
              width: 150,
              height: 150,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              filter: "blur(30px)",
            }}
            aria-hidden="true"
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
                fontSize: 13,
                marginBottom: 20,
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: "#22c55e",
                  animation: "pulse 2s infinite",
                }}
                aria-hidden="true"
              />
              AI-Powered Quiz Generator
            </div>

            <h1
              style={{
                margin: "0 0 16px",
                fontSize: 42,
                lineHeight: 1.2,
                fontWeight: 800,
                letterSpacing: "-0.5px",
              }}
            >
              Transform PDFs into Interactive Quizzes
            </h1>

            <p
              style={{
                margin: "0 0 28px",
                maxWidth: 600,
                fontSize: 16,
                opacity: 0.95,
                lineHeight: 1.6,
              }}
            >
              Upload your study materials and let AI create personalized MCQs
              and summaries. Study smarter with instant quiz generation tailored
              to your learning goals.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <button
                onClick={scrollToForm}
                disabled={busy}
                style={{
                  padding: "14px 28px",
                  borderRadius: 999,
                  border: "none",
                  cursor: busy ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  fontSize: 15,
                  background: "white",
                  color: "#1d4ed8",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                  transition: "all 0.2s",
                }}
              >
                {busy ? "⏳ Processing..." : "🚀 Get Started"}
              </button>

              <button
                onClick={() => navigate("/result")}
                style={{
                  padding: "14px 24px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.6)",
                  background: "rgba(255,255,255,0.15)",
                  backdropFilter: "blur(10px)",
                  color: "white",
                  cursor: "pointer",
                  fontSize: 15,
                  fontWeight: 600,
                  transition: "all 0.2s",
                }}
              >
                📊 View Results
              </button>
            </div>
          </div>
        </section>

        {/* Upload Form */}
        <section
          id="upload-form"
          style={{
            background: "white",
            borderRadius: 20,
            padding: 32,
            boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
            border: "1px solid #e5e7eb",
            marginBottom: 32,
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 24,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              📁 Upload Study Material
            </h2>
            <p style={{ margin: 0, fontSize: 14, color: "#475569" }}>
              Choose your file and customize quiz settings
            </p>
          </div>

          {/* Drop Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            style={{
              border: file ? "2px solid #2563eb" : "2px dashed #cbd5e1",
              borderRadius: 16,
              padding: 40,
              textAlign: "center",
              background: file ? "#eff6ff" : "#f8fafc",
              cursor: "pointer",
              transition: "all 0.2s",
              marginBottom: 24,
            }}
            aria-label="File upload area - click to select file or drag and drop"
          >
            <div style={{ fontSize: 48, marginBottom: 12 }} aria-hidden="true">
              {file ? "✅" : "📤"}
            </div>
            <div
              style={{
                fontWeight: 600,
                fontSize: 16,
                marginBottom: 8,
                color: "#0f172a",
              }}
            >
              {file ? "File Selected!" : "Drag & Drop Your File"}
            </div>
            <div style={{ color: "#475569", fontSize: 14 }}>
              {file ? (
                <>
                  <strong style={{ color: "#0f172a" }}>{file.name}</strong>
                  {file.size
                    ? ` • ${(file.size / 1024 / 1024).toFixed(2)} MB`
                    : ""}
                </>
              ) : (
                <span>or click to browse • PDF, DOC, DOCX supported</span>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
              style={{ display: "none" }}
              disabled={busy}
              aria-label="Upload PDF, DOC or DOCX file"
            />
          </div>

          {/* Topic */}
          <div style={{ marginBottom: 20 }}>
            <label
              htmlFor="topic-input"
              style={{
                display: "block",
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 8,
                color: "#0f172a",
              }}
            >
              📚 Topic / Chapter (Optional)
            </label>
            <input
              id="topic-input"
              type="text"
              placeholder="e.g., Unit 2 – Kinematics, Data Structures, Photosynthesis..."
              value={topic}
              disabled={busy}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Topic or Chapter"
              style={{
                width: "100%",
                height: 44,
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                padding: "0 14px",
                fontSize: 14,
                boxSizing: "border-box",
                color: "#0f172a",
              }}
            />
            <div
              style={{
                fontSize: 12,
                color: "#64748b",
                marginTop: 6,
              }}
            >
              Leave blank to generate questions from entire document
            </div>
          </div>

          {/* Quiz Settings */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 16,
              marginBottom: 24,
            }}
          >
            <div>
              <label
                htmlFor="num-mcqs"
                style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#0f172a",
                }}
              >
                🔢 Number of MCQs
              </label>
              <input
                id="num-mcqs"
                type="number"
                min={1}
                max={25}
                value={num}
                disabled={busy}
                onChange={(e) => setNum(Number(e.target.value))}
                aria-label="Number of multiple choice questions"
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  padding: "0 14px",
                  fontSize: 14,
                  boxSizing: "border-box",
                  color: "#0f172a",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="difficulty-select"
                style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#0f172a",
                }}
              >
                ⚡ Difficulty
              </label>
              <select
                id="difficulty-select"
                value={difficulty}
                disabled={busy}
                onChange={(e) => setDifficulty(e.target.value)}
                aria-label="Quiz difficulty level"
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  padding: "0 14px",
                  fontSize: 14,
                  boxSizing: "border-box",
                  color: "#0f172a",
                }}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="duration-select"
                style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#0f172a",
                }}
              >
                ⏱️ Quiz Duration
              </label>
              <select
                id="duration-select"
                value={duration}
                disabled={busy}
                onChange={(e) => setDuration(Number(e.target.value))}
                aria-label="Quiz duration in minutes"
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  padding: "0 14px",
                  fontSize: 14,
                  boxSizing: "border-box",
                  color: "#0f172a",
                }}
              >
                {[5, 10, 15, 20, 30].map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleUpload}
            disabled={busy}
            style={{
              width: "100%",
              padding: "14px 24px",
              background: busy
                ? "#93c5fd"
                : "linear-gradient(135deg, #2563eb, #4f46e5)",
              color: "white",
              border: "none",
              borderRadius: 12,
              cursor: busy ? "not-allowed" : "pointer",
              fontWeight: 600,
              fontSize: 15,
              boxShadow: busy
                ? "none"
                : "0 4px 14px rgba(37,99,235,0.4)",
              transition: "all 0.2s",
            }}
          >
            {busy ? "⏳ Generating MCQs..." : "✨ Generate MCQs & Start Quiz"}
          </button>

          {msg && (
            <div
              style={{
                marginTop: 16,
                padding: "12px 16px",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 500,
                background: isError
                  ? "#fee"
                  : msg.startsWith("✅")
                  ? "#ecfdf5"
                  : "#f0f9ff",
                color: isError
                  ? "#991b1b"
                  : msg.startsWith("✅")
                  ? "#065f46"
                  : "#1e3a8a",
                border: `1px solid ${
                  isError
                    ? "#fecaca"
                    : msg.startsWith("✅")
                    ? "#bbf7d0"
                    : "#bfdbfe"
                }`,
              }}
            >
              {msg}
            </div>
          )}
        </section>

        {/* Features Grid */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
            marginBottom: 32,
          }}
        >
          {[
            {
              emoji: "🎯",
              title: "Smart MCQ Generation",
              desc: "AI creates relevant questions based on your content with adjustable difficulty",
            },
            {
              emoji: "📝",
              title: "Instant Summaries",
              desc: "Get concise notes automatically extracted from your study materials",
            },
            {
              emoji: "📊",
              title: "Progress Tracking",
              desc: "Monitor your performance and identify areas for improvement",
            },
            {
              emoji: "⚡",
              title: "Fast Processing",
              desc: "Upload and generate quizzes in seconds, not hours",
            },
          ].map((feature, i) => (
            <article
              key={i}
              style={{
                background: "white",
                borderRadius: 16,
                padding: 24,
                border: "1px solid #e5e7eb",
                boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                transition: "transform 0.2s",
              }}
            >
              <div
                style={{ fontSize: 36, marginBottom: 12 }}
                aria-hidden="true"
              >
                {feature.emoji}
              </div>
              <h3
                style={{
                  margin: "0 0 8px",
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: "#475569",
                  lineHeight: 1.6,
                }}
              >
                {feature.desc}
              </p>
            </article>
          ))}
        </section>

        {/* How It Works + Trending Topics */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.5fr 1fr",
            gap: 20,
            marginBottom: 32,
          }}
        >
          <section
            style={{
              background: "white",
              borderRadius: 16,
              padding: 28,
              border: "1px solid #e5e7eb",
            }}
          >
            <h2
              style={{
                margin: "0 0 16px",
                fontSize: 20,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              🔄 How It Works
            </h2>
            <ol
              style={{
                margin: 0,
                paddingLeft: 20,
                display: "grid",
                gap: 12,
                fontSize: 14,
                lineHeight: 1.6,
                color: "#0f172a",
              }}
            >
              <li>
                <strong>Upload</strong> your PDF or DOCX study materials
              </li>
              <li>
                <strong>Customize</strong> topic, difficulty, and number of
                questions
              </li>
              <li>
                <strong>Generate</strong> and start your quiz immediately
              </li>
              <li>
                <strong>Review</strong> results and summaries for better
                retention
              </li>
            </ol>
          </section>

          <aside
            style={{
              background: "white",
              borderRadius: 16,
              padding: 28,
              border: "1px solid #e5e7eb",
            }}
          >
            <h2
              style={{
                margin: "0 0 16px",
                fontSize: 20,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              🔥 Trending Topics
            </h2>
            <div style={{ display: "grid", gap: 10, fontSize: 13 }}>
              {["Data Structures", "Thermodynamics", "OS Concepts"].map(
                (topic, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: "#f8fafc",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 18 }} aria-hidden="true">
                      📚
                    </span>
                    <strong style={{ color: "#0f172a" }}>{topic}</strong>
                  </div>
                )
              )}
            </div>
          </aside>
        </div>

        {/* Testimonials */}
        <section
          style={{
            background: "white",
            borderRadius: 16,
            padding: 32,
            border: "1px solid #e5e7eb",
            marginBottom: 32,
          }}
        >
          <h2
            style={{
              margin: "0 0 20px",
              fontSize: 20,
              fontWeight: 700,
              textAlign: "center",
              color: "#0f172a",
            }}
          >
            💬 What Students Say
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {[
              {
                text: "This tool saved me hours before exams. The AI-generated questions are spot-on!",
                author: "Sarah K., Computer Science",
              },
              {
                text: "Finally, a quiz generator that actually understands my PDFs. Highly recommend!",
                author: "Michael T., Engineering",
              },
            ].map((testimonial, i) => (
              <blockquote
                key={i}
                style={{
                  padding: 20,
                  borderRadius: 12,
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  margin: 0,
                }}
              >
                <p
                  style={{
                    margin: "0 0 12px",
                    fontSize: 14,
                    fontStyle: "italic",
                    lineHeight: 1.6,
                    color: "#1e3a8a",
                  }}
                >
                  "{testimonial.text}"
                </p>
                <footer
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#1e40af",
                  }}
                >
                  — {testimonial.author}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer
          style={{
            padding: "40px 0 24px",
            color: "#475569",
            fontSize: 14,
            borderTop: "1px solid #e5e7eb",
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
              { icon: "📧", label: "Email", url: "mailto:contact@smartquiz.ai" },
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
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
