"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes(".env.local")) {
        setError("Firebase no configurado aún. Crea el archivo .env.local con las credenciales.");
      } else {
        setError("Credenciales incorrectas. Verifique su correo y contraseña.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      background: "var(--fondo-oscuro)",
    }}>
      {/* Panel izquierdo — decorativo */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "3rem",
        background: "linear-gradient(135deg, #3b1d6e 0%, #0e0e12 100%)",
        position: "relative",
        overflow: "hidden",
      }} className="hidden-mobile">
        {/* Decoración SVG */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }} viewBox="0 0 500 500">
          <path d="M 50 250 Q 250 50 450 250" fill="none" stroke="#7b45c4" strokeWidth="2"/>
          <path d="M 50 250 Q 250 450 450 250" fill="none" stroke="#9b72cf" strokeWidth="2"/>
          <circle cx="250" cy="250" r="80" fill="none" stroke="#c9a8f0" strokeWidth="1"/>
          <circle cx="250" cy="250" r="160" fill="none" stroke="#7b45c4" strokeWidth="0.8"/>
          <circle cx="250" cy="250" r="240" fill="none" stroke="#3b1d6e" strokeWidth="0.5"/>
        </svg>

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
          <svg width="72" height="72" viewBox="0 0 100 100">
            <path d="M 15 50 Q 50 5 85 50" fill="none" stroke="#3b1d6e" strokeWidth="7" strokeLinecap="round"/>
            <path d="M 15 50 Q 50 95 85 50" fill="none" stroke="#7b45c4" strokeWidth="7" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="6" fill="#3b1d6e"/>
            <circle cx="50" cy="50" r="3" fill="#c9a8f0"/>
          </svg>
          <h1 style={{ fontFamily: "var(--font-titulo)", fontSize: "2rem", color: "#fff", marginTop: "1rem", fontWeight: 600 }}>
            Grupo Púrpura
          </h1>
          <p style={{ fontFamily: "var(--font-cuerpo)", fontSize: "0.7rem", letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)", marginTop: "0.3rem" }}>
            Portal Institucional
          </p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", marginTop: "3rem", lineHeight: 1.7, maxWidth: "280px" }}>
            Acceso exclusivo para instituciones asociadas a Grupo Púrpura Inversiones.
          </p>
        </div>
      </div>

      {/* Panel derecho — formulario */}
      <div style={{
        width: "100%",
        maxWidth: "480px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "3rem 3rem",
        background: "#fff",
      }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <p style={{ fontSize: "0.72rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--purpura-medio)", marginBottom: "0.5rem" }}>
            Bienvenido
          </p>
          <h2 style={{ fontFamily: "var(--font-titulo)", fontSize: "2.2rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>
            Iniciar sesión
          </h2>
          <p style={{ fontSize: "0.85rem", color: "#777", marginTop: "0.5rem" }}>
            Ingrese sus credenciales para acceder al portal.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
              Correo electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="institución@ejemplo.cl"
              required
              style={{
                padding: "0.8rem 1rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontFamily: "var(--font-cuerpo)",
                fontSize: "0.9rem",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "var(--purpura-medio)"}
              onBlur={(e) => e.target.style.borderColor = "#ddd"}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                padding: "0.8rem 1rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontFamily: "var(--font-cuerpo)",
                fontSize: "0.9rem",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "var(--purpura-medio)"}
              onBlur={(e) => e.target.style.borderColor = "#ddd"}
            />
          </div>

          {error && (
            <div style={{
              padding: "0.75rem 1rem",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "4px",
              fontSize: "0.83rem",
              color: "#dc2626",
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.5rem",
              padding: "0.9rem",
              background: loading ? "#9b72cf" : "var(--purpura-medio)",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              fontFamily: "var(--font-cuerpo)",
              fontSize: "0.8rem",
              fontWeight: 400,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
          >
            {loading ? "Ingresando..." : "Ingresar al portal"}
          </button>
        </form>

        <p style={{ marginTop: "2rem", fontSize: "0.78rem", color: "#aaa", textAlign: "center" }}>
          ¿Problemas para ingresar? Contacte a{" "}
          <a href="mailto:contacto@inversionespurpura.cl" style={{ color: "var(--purpura-medio)" }}>
            contacto@inversionespurpura.cl
          </a>
        </p>
      </div>
    </div>
  );
}
