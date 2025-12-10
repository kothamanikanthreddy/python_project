// src/components/Navbar.jsx
import React from "react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  const linkStyle = ({ isActive }) => ({
    padding: "8px 16px",
    borderRadius: 9999,
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 500,
    color: isActive ? "#1e40af" : "#64748b",
    backgroundColor: isActive ? "#eff6ff" : "transparent",
    border: isActive ? "1px solid #2563eb" : "1px solid transparent",
    transition: "all 0.2s ease",
  });

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "white",
        borderBottom: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        {/* Logo / Brand */}
        <NavLink
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            textDecoration: "none",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background:
                "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 700,
              fontSize: 18,
              boxShadow: "0 4px 12px rgba(37,99,235,0.3)",
            }}
          >
            SQ
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontWeight: 700, fontSize: 18, color: "#0f172a" }}>
              SmartQuiz
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              AI-Powered Learning
            </div>
          </div>
        </NavLink>

        {/* Navigation Links */}
        <nav style={{ display: "flex", gap: 8 }}>
          <NavLink to="/upload" end style={linkStyle}>
            📁 Upload
          </NavLink>
          <NavLink to="/quiz" style={linkStyle}>
            📝 Quiz
          </NavLink>
          <NavLink to="/summary" style={linkStyle}>
            📄 Summary
          </NavLink>
          <NavLink to="/result" style={linkStyle}>
            📊 Results
          </NavLink>

          {/* ⭐ NEW Donate Link */}
          <NavLink to="/donate" style={linkStyle}>
            💗 Donate
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
