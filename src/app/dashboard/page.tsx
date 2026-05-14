"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const { perfil } = useAuth();

  if (loading) return <div style={{ padding: "3rem", color: "#888" }}>Cargando...</div>;
  if (!user) return null;

  const stats = [
    { label: "Propiedades disponibles", valor: "3", sub: "2 en venta · 1 en arriendo" },
    { label: "Nuevas este mes", valor: "1", sub: "Actualizado hoy" },
    { label: "Consultas enviadas", valor: "0", sub: "Ninguna pendiente" },
  ];

  return (
    <div style={{ padding: "2.5rem 3rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <p style={{ fontSize: "0.72rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--purpura-medio)", marginBottom: "0.4rem" }}>
          Panel principal
        </p>
        <h1 style={{ fontFamily: "var(--font-titulo)", fontSize: "2.2rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>
          Bienvenido{perfil?.nombre ? `, ${perfil.nombre}` : ""}
        </h1>
        <p style={{ color: "#777", fontSize: "0.9rem", marginTop: "0.3rem" }}>
          Aquí puede ver el portafolio completo de propiedades disponibles para su institución.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem", marginBottom: "3rem" }}>
        {stats.map((s) => (
          <div key={s.label} style={{
            background: "#fff",
            border: "1px solid rgba(123,69,196,0.1)",
            borderRadius: "8px",
            padding: "1.5rem",
            boxShadow: "0 2px 10px rgba(59,29,110,0.05)",
          }}>
            <div style={{ fontFamily: "var(--font-titulo)", fontSize: "2.5rem", fontWeight: 600, color: "var(--purpura-oscuro)", lineHeight: 1 }}>
              {s.valor}
            </div>
            <div style={{ fontSize: "0.85rem", color: "#444", marginTop: "0.4rem", fontWeight: 400 }}>{s.label}</div>
            <div style={{ fontSize: "0.75rem", color: "#aaa", marginTop: "0.2rem" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div style={{
        background: "var(--purpura-oscuro)",
        borderRadius: "8px",
        padding: "2rem 2.5rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "1rem",
        flexWrap: "wrap",
      }}>
        <div>
          <h2 style={{ fontFamily: "var(--font-titulo)", fontSize: "1.5rem", color: "#fff", fontWeight: 600, marginBottom: "0.3rem" }}>
            Ver portafolio completo
          </h2>
          <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.55)" }}>
            Acceda a fichas técnicas detalladas, precios, superficies y ubicaciones.
          </p>
        </div>
        <Link href="/dashboard/propiedades" style={{
          padding: "0.75rem 2rem",
          background: "var(--purpura-medio)",
          color: "#fff",
          borderRadius: "4px",
          fontFamily: "var(--font-cuerpo)",
          fontSize: "0.78rem",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          textDecoration: "none",
          whiteSpace: "nowrap",
          transition: "background 0.2s",
        }}>
          Ver propiedades →
        </Link>
      </div>
    </div>
  );
}
