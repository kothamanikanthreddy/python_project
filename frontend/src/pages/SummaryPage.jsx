// frontend/src/pages/SummaryPage.jsx
import React, { useState, useRef } from "react";
import { uploadAndSummarize } from "../api/ingest";

export default function SummaryPage() {
  const [file, setFile] = useState(null);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState("");
  const [msg, setMsg] = useState("");
  const fileInputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    const ok =
      f.name.toLowerCase().endsWith(".pdf") ||
      f.name.toLowerCase().endsWith(".doc") ||
      f.name.toLowerCase().endsWith(".docx");

    if (!ok) {
      setMsg("Only .pdf, .doc, or .docx files are supported.");
      setFile(null);
      return;
    }

    setMsg("");
    setFile(f);
  };

  const handleGenerateSummary = async () => {
    if (!file) {
      setMsg("Please choose a PDF or DOCX file.");
      return;
    }
    try {
      setBusy(true);
      setMsg("⏳ Generating summary, please wait…");
      setSummary("");

      const res = await uploadAndSummarize(file, { topic });
      setSummary(res?.summary || "");
      setMsg("✅ Summary generated.");
    } catch (e) {
      setMsg(e?.response?.data?.detail || e.message || "Failed to generate summary");
    } finally {
      setBusy(false);
    }
  };

  const isError = msg && !msg.startsWith("✅") && !msg.startsWith("⏳");

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", paddingBottom: 48 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* Hero Section */}
        <section style={{
          background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
          borderRadius: 24,
          padding: "48px 40px",
          color: "white",
          boxShadow: "0 20px 50px rgba(37,99,235,0.4)",
          marginBottom: 32,
          position: "relative",
          overflow: "hidden"
        }}>
          {/* Decorative elements */}
          <div style={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
            filter: "blur(40px)"
          }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(10px)",
              fontSize: 13,
              marginBottom: 20,
              border: "1px solid rgba(255,255,255,0.2)"
            }}>
              <span style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: "#22c55e"
              }} />
              AI-Powered Summarization
            </div>

            <h1 style={{
              margin: "0 0 16px",
              fontSize: 42,
              lineHeight: 1.2,
              fontWeight: 800,
              letterSpacing: "-0.5px"
            }}>
              📄 Generate Smart Summaries
            </h1>

            <p style={{
              margin: 0,
              maxWidth: 600,
              fontSize: 16,
              opacity: 0.95,
              lineHeight: 1.6
            }}>
              Upload your study materials and get concise, AI-generated summaries. Perfect for quick revision and exam preparation.
            </p>
          </div>
        </section>

        {/* Upload Form */}
        <section style={{
          background: "white",
          borderRadius: 20,
          padding: 32,
          boxShadow: "0 10px 40px rgba(15,23,42,0.08)",
          border: "1px solid #e5e7eb",
          marginBottom: 32
        }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700 }}>
              📤 Upload Document
            </h2>
            <p style={{ margin: 0, fontSize: 14, color: "#475569" }}>
              Choose your file and optionally specify a topic for focused summarization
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
            style={{
              border: file ? "2px solid #2563eb" : "2px dashed #cbd5e1",
              borderRadius: 16,
              padding: 40,
              textAlign: "center",
              background: file ? "#eff6ff" : "#f8fafc",
              cursor: "pointer",
              transition: "all 0.2s",
              marginBottom: 24
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 12 }}>
              {file ? "✅" : "📤"}
            </div>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>
              {file ? "File Selected!" : "Drag & Drop Your File"}
            </div>
            <div style={{ color: "#475569", fontSize: 14 }}>
              {file ? (
                <>
                  <strong style={{ color: "#0f172a" }}>{file.name}</strong>
                  {file.size ? ` • ${(file.size / 1024 / 1024).toFixed(2)} MB` : ""}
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
              aria-label="Upload PDF, DOC or DOCX file for summarization"
            />
          </div>

          {/* Topic Input */}
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="summary-topic" style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
              🎯 Focus Topic (Optional)
            </label>
            <input
              id="summary-topic"
              type="text"
              placeholder="e.g., Thermodynamics, Cell Biology, Linear Algebra..."
              value={topic}
              disabled={busy}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Optional topic to focus the summary"
              style={{
                width: "100%",
                height: 44,
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                padding: "0 14px",
                fontSize: 14,
                boxSizing: "border-box"
              }}
            />
            <div style={{ fontSize: 12, color: "#475569", marginTop: 6 }}>
              Specify a topic to get a more focused summary
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateSummary}
            disabled={busy}
            style={{
              width: "100%",
              padding: "14px 24px",
              background: busy ? "#93c5fd" : "linear-gradient(135deg, #2563eb, #4f46e5)",
              color: "white",
              border: "none",
              borderRadius: 12,
              cursor: busy ? "not-allowed" : "pointer",
              fontWeight: 600,
              fontSize: 15,
              boxShadow: busy ? "none" : "0 4px 14px rgba(37,99,235,0.4)",
              transition: "all 0.2s"
            }}
          >
            {busy ? "⏳ Generating Summary..." : "✨ Generate Summary"}
          </button>

          {/* Status Message */}
          {msg && (
            <div style={{
              marginTop: 16,
              padding: "12px 16px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 500,
              background: isError ? "#fee2e2" : msg.startsWith("✅") ? "#dcfce7" : "#f0f9ff",
              color: isError ? "#b91c1c" : msg.startsWith("✅") ? "#15803d" : "#0f172a",
              border: `1px solid ${isError ? "#fecaca" : msg.startsWith("✅") ? "#bbf7d0" : "#bfdbfe"}`
            }}>
              {msg}
            </div>
          )}
        </section>

        {/* Summary Result */}
        {summary && (
          <section style={{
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
                📝 Generated Summary
              </h3>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(summary);
                  alert("Summary copied to clipboard!");
                }}
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: "1px solid #e5e7eb",
                  background: "white",
                  color: "#475569",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  gap: 6
                }}
              >
                📋 Copy
              </button>
            </div>

            <div style={{
              padding: 20,
              background: "#f8fafc",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              whiteSpace: "pre-wrap",
              fontSize: 15,
              lineHeight: 1.8,
              color: "#0f172a"
            }}>
              {summary}
            </div>

            {/* Summary Stats */}
            <div style={{
              marginTop: 20,
              display: "flex",
              gap: 16,
              fontSize: 13,
              color: "#64748b"
            }}>
              <div>
                📊 Word count: <strong>{summary.split(/\s+/).length}</strong>
              </div>
              <div>
                📝 Character count: <strong>{summary.length}</strong>
              </div>
            </div>
          </section>
        )}

        {/* Info Cards */}
        {!summary && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20
          }}>
            {[
              { emoji: "⚡", title: "Fast Generation", desc: "Get summaries in seconds using advanced AI technology" },
              { emoji: "🎯", title: "Topic-Focused", desc: "Specify a topic to get targeted, relevant summaries" },
              { emoji: "📚", title: "Study Smarter", desc: "Perfect for quick revision before exams and tests" }
            ].map((feature, i) => (
              <div key={i} style={{
                background: "white",
                borderRadius: 16,
                padding: 24,
                border: "1px solid #e5e7eb",
                boxShadow: "0 4px 12px rgba(0,0,0,0.04)"
              }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{feature.emoji}</div>
                <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 700 }}>
                  {feature.title}
                </h3>
                <p style={{ margin: 0, fontSize: 14, color: "#64748b", lineHeight: 1.6 }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        )}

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