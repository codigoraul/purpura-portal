"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Propiedad } from "@/types";
import { suscribirPropiedades } from "@/lib/propiedades";

const PROPIEDADES_DEMO: Propiedad[] = [
  {
    id: "1",
    nombre: "Torre Vitacura 7440",
    ubicacion: "Av. Pdte. Kennedy 7440, Vitacura",
    comuna: "Vitacura",
    tipo: "venta",
    estado: "disponible",
    precio: 12500,
    m2: 180,
    dormitorios: undefined,
    banos: 3,
    descripcion: "Oficinas de primer nivel con vista panorámica.",
    descripcionCompleta: "Oficinas corporativas de primer nivel ubicadas en el corazón de Vitacura. Cuenta con vista panorámica a la cordillera, sistemas de climatización centralizada, sala de reuniones, recepción y 4 estacionamientos incluidos. Edificio categoría A con certificación LEED.",
    tag: "Comercial",
    imagenes: [],
    createdAt: "2026-01-10",
    updatedAt: "2026-05-01",
  },
  {
    id: "2",
    nombre: "Edificio Las Condes Centro",
    ubicacion: "Apoquindo 4800, Las Condes",
    comuna: "Las Condes",
    tipo: "arriendo",
    estado: "disponible",
    precio: 45,
    m2: 95,
    dormitorios: undefined,
    banos: 2,
    descripcion: "Espacio corporativo moderno en corredor financiero.",
    descripcionCompleta: "Oficina de 95 m² en edificio corporativo de alto estándar, ubicado en el corredor financiero de Las Condes. Incluye 2 estacionamientos, bodegas y acceso a sala de reuniones compartida. Disponibilidad inmediata.",
    tag: "Oficinas",
    imagenes: [],
    createdAt: "2026-02-15",
    updatedAt: "2026-04-20",
  },
  {
    id: "3",
    nombre: "Proyecto Providencia Norte",
    ubicacion: "Av. Providencia 1650, Providencia",
    comuna: "Providencia",
    tipo: "venta",
    estado: "disponible",
    precio: 8900,
    m2: 120,
    dormitorios: 3,
    banos: 2,
    descripcion: "Unidades residenciales de alta gama.",
    descripcionCompleta: "Departamento de 120 m² en edificio boutique de 12 pisos, ubicado en el sector más consolidado de Providencia. Terminaciones de primera línea: cocina Miele, pisos de madera de roble, baños en mármol. Vista despejada, orientación norte. Incluye bodega y 2 estacionamientos.",
    tag: "Residencial",
    imagenes: [],
    createdAt: "2026-03-01",
    updatedAt: "2026-05-10",
  },
];

// ─── Galería con navegación ────────────────────────────────────────────────
function GaleriaPropiedad({ propiedad }: { propiedad: Propiedad }) {
  const [indice, setIndice] = useState(0);
  const imagenes = propiedad.imagenes ?? [];

  if (imagenes.length === 0) {
    return (
      <div style={{ background: "linear-gradient(135deg, #3b1d6e, #0e0e12)", padding: "2rem", position: "relative" }}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
          <path d="M 20 100 Q 200 20 380 100" fill="none" stroke="#7b45c4" strokeWidth="1.5"/>
          <path d="M 20 100 Q 200 180 380 100" fill="none" stroke="#9b72cf" strokeWidth="1.5"/>
          <circle cx="200" cy="100" r="40" fill="none" stroke="#c9a8f0" strokeWidth="1"/>
        </svg>
        <div style={{ position: "relative" }}>
          <span style={{ fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--lila)", background: "rgba(123,69,196,0.3)", padding: "0.25rem 0.6rem", borderRadius: "3px" }}>
            {propiedad.tag}
          </span>
          <h2 style={{ fontFamily: "var(--font-titulo)", fontSize: "1.5rem", color: "#fff", fontWeight: 600, marginTop: "0.75rem", lineHeight: 1.2 }}>
            {propiedad.nombre}
          </h2>
          <p style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.5)", marginTop: "0.4rem" }}>
            {propiedad.ubicacion}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Imagen principal */}
      <div style={{ position: "relative", height: 220, overflow: "hidden", background: "#0e0e12" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imagenes[indice]}
          alt={`${propiedad.nombre} - foto ${indice + 1}`}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
        {/* Overlay con info */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "1rem 1.25rem", background: "linear-gradient(transparent, rgba(14,14,18,0.85))" }}>
          <span style={{ fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--lila)", background: "rgba(123,69,196,0.4)", padding: "0.2rem 0.5rem", borderRadius: "3px" }}>
            {propiedad.tag}
          </span>
          <h2 style={{ fontFamily: "var(--font-titulo)", fontSize: "1.4rem", color: "#fff", fontWeight: 600, marginTop: "0.4rem", lineHeight: 1.2 }}>
            {propiedad.nombre}
          </h2>
          <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", marginTop: "0.2rem" }}>
            {propiedad.ubicacion}
          </p>
        </div>
        {/* Flechas de navegación */}
        {imagenes.length > 1 && (
          <>
            <button
              onClick={() => setIndice((i) => (i - 1 + imagenes.length) % imagenes.length)}
              style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", border: "none", color: "#fff", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center" }}
            >‹</button>
            <button
              onClick={() => setIndice((i) => (i + 1) % imagenes.length)}
              style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", border: "none", color: "#fff", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center" }}
            >›</button>
            <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.5)", color: "#fff", fontSize: "0.68rem", padding: "0.2rem 0.5rem", borderRadius: "10px" }}>
              {indice + 1} / {imagenes.length}
            </div>
          </>
        )}
      </div>
      {/* Miniaturas */}
      {imagenes.length > 1 && (
        <div style={{ display: "flex", gap: "4px", padding: "6px", background: "#0e0e12", overflowX: "auto" }}>
          {imagenes.map((url, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={url}
              alt=""
              onClick={() => setIndice(i)}
              style={{
                width: 54, height: 40, objectFit: "cover", borderRadius: "2px", cursor: "pointer",
                flexShrink: 0,
                border: i === indice ? "2px solid var(--purpura-medio)" : "2px solid transparent",
                opacity: i === indice ? 1 : 0.6,
                transition: "opacity 0.2s",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
export default function PropiedadesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const [filtroTipo, setFiltroTipo] = useState<"todos" | "venta" | "arriendo">("todos");
  const [seleccionada, setSeleccionada] = useState<Propiedad | null>(null);
  const [propiedades, setPropiedades] = useState<Propiedad[]>(PROPIEDADES_DEMO);

  useEffect(() => {
    const unsub = suscribirPropiedades((data) => {
      setPropiedades(data.length > 0 ? data : PROPIEDADES_DEMO);
    });
    return () => unsub();
  }, []);

  if (loading) return <div style={{ padding: "3rem", color: "#888" }}>Cargando...</div>;
  if (!user) return null;

  const filtradas = propiedades.filter((p) =>
    filtroTipo === "todos" ? true : p.tipo === filtroTipo
  );

  return (
    <div style={{ padding: "2.5rem 3rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <p style={{ fontSize: "0.72rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--purpura-medio)", marginBottom: "0.4rem" }}>
          Portafolio
        </p>
        <h1 style={{ fontFamily: "var(--font-titulo)", fontSize: "2.2rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>
          Propiedades disponibles
        </h1>
      </div>

      {/* Filtros */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "2rem" }}>
        {(["todos", "venta", "arriendo"] as const).map((f) => (
          <button key={f} onClick={() => setFiltroTipo(f)} style={{
            padding: "0.45rem 1.25rem",
            borderRadius: "30px",
            border: "1px solid",
            borderColor: filtroTipo === f ? "var(--purpura-oscuro)" : "#ddd",
            background: filtroTipo === f ? "var(--purpura-oscuro)" : "#fff",
            color: filtroTipo === f ? "#fff" : "#666",
            fontFamily: "var(--font-cuerpo)",
            fontSize: "0.75rem",
            letterSpacing: "0.06em",
            textTransform: "capitalize",
            cursor: "pointer",
            transition: "all 0.2s",
          }}>
            {f === "todos" ? "Todas" : f === "venta" ? "En venta" : "En arriendo"}
          </button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: "0.78rem", color: "#aaa", alignSelf: "center" }}>
          {filtradas.length} propiedad{filtradas.length !== 1 ? "es" : ""}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: seleccionada ? "1fr 380px" : "1fr", gap: "1.5rem", alignItems: "start" }}>
        {/* Tabla */}
        <div style={{ background: "#fff", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 10px rgba(59,29,110,0.05)", border: "1px solid rgba(123,69,196,0.08)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--fondo-claro)", background: "var(--fondo-claro)" }}>
                {["Propiedad", "Comuna", "Tipo", "Precio", "Superficie", "Estado"].map((h) => (
                  <th key={h} style={{ padding: "0.9rem 1.25rem", textAlign: "left", fontSize: "0.68rem", fontWeight: 400, letterSpacing: "0.12em", textTransform: "uppercase", color: "#888" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtradas.map((p) => (
                <tr key={p.id}
                  onClick={() => setSeleccionada(seleccionada?.id === p.id ? null : p)}
                  style={{
                    borderBottom: "1px solid var(--fondo-claro)",
                    cursor: "pointer",
                    background: seleccionada?.id === p.id ? "rgba(123,69,196,0.05)" : "transparent",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => { if (seleccionada?.id !== p.id) e.currentTarget.style.background = "rgba(244,241,249,0.8)"; }}
                  onMouseLeave={(e) => { if (seleccionada?.id !== p.id) e.currentTarget.style.background = "transparent"; }}
                >
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ fontFamily: "var(--font-titulo)", fontSize: "1rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>{p.nombre}</div>
                    <div style={{ fontSize: "0.75rem", color: "#999", marginTop: "0.1rem" }}>{p.tag}</div>
                  </td>
                  <td style={{ padding: "1rem 1.25rem", fontSize: "0.83rem", color: "#555" }}>{p.comuna}</td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <span style={{
                      padding: "0.25rem 0.75rem",
                      borderRadius: "3px",
                      fontSize: "0.68rem",
                      letterSpacing: "0.08em",
                      fontWeight: 400,
                      textTransform: "uppercase",
                      background: p.tipo === "venta" ? "rgba(59,29,110,0.08)" : "rgba(123,69,196,0.1)",
                      color: p.tipo === "venta" ? "var(--purpura-oscuro)" : "var(--purpura-medio)",
                    }}>
                      {p.tipo}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 1.25rem", fontFamily: "var(--font-titulo)", fontSize: "1rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>
                    UF {p.precio.toLocaleString("es-CL")}{p.tipo === "arriendo" ? "/mes" : ""}
                  </td>
                  <td style={{ padding: "1rem 1.25rem", fontSize: "0.83rem", color: "#555" }}>{p.m2} m²</td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "0.35rem",
                      fontSize: "0.72rem", color: "#16a34a",
                    }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a", display: "inline-block" }}/>
                      Disponible
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel de detalle */}
        {seleccionada && (
          <div style={{
            background: "#fff",
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 4px 20px rgba(59,29,110,0.1)",
            border: "1px solid rgba(123,69,196,0.12)",
            position: "sticky",
            top: "1.5rem",
          }}>
            {/* Imagen / galería */}
            <GaleriaPropiedad propiedad={seleccionada} />

            <div style={{ padding: "1.5rem" }}>
              {/* Precio y superficie */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                <div style={{ background: "var(--fondo-claro)", borderRadius: "6px", padding: "1rem", textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-titulo)", fontSize: "1.5rem", fontWeight: 600, color: "var(--purpura-oscuro)" }}>
                    UF {seleccionada.precio.toLocaleString("es-CL")}
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    {seleccionada.tipo === "arriendo" ? "Por mes" : "Precio venta"}
                  </div>
                </div>
                <div style={{ background: "var(--fondo-claro)", borderRadius: "6px", padding: "1rem", textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-titulo)", fontSize: "1.5rem", fontWeight: 600, color: "var(--purpura-oscuro)" }}>
                    {seleccionada.m2} m²
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "#aaa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    Superficie
                  </div>
                </div>
              </div>

              {/* Descripción completa */}
              <p style={{ fontSize: "0.83rem", color: "#555", lineHeight: 1.7, marginBottom: "1.5rem" }}>
                {seleccionada.descripcionCompleta}
              </p>

              {/* Detalles */}
              {(seleccionada.dormitorios || seleccionada.banos) && (
                <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
                  {seleccionada.dormitorios && (
                    <div style={{ fontSize: "0.78rem", color: "#666", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M2 9V20h20V9"/><path d="M1 9l11-7 11 7"/><path d="M8 20V12h8v8"/>
                      </svg>
                      {seleccionada.dormitorios} dorm.
                    </div>
                  )}
                  {seleccionada.banos && (
                    <div style={{ fontSize: "0.78rem", color: "#666", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M9 6 Q9 3 12 3 Q15 3 15 6"/><rect x="3" y="10" width="18" height="10" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      {seleccionada.banos} baños
                    </div>
                  )}
                </div>
              )}

              {/* CTA */}
              <a href="mailto:contacto@inversionespurpura.cl" style={{
                display: "block",
                width: "100%",
                padding: "0.8rem",
                background: "var(--purpura-medio)",
                color: "#fff",
                borderRadius: "4px",
                textAlign: "center",
                fontFamily: "var(--font-cuerpo)",
                fontSize: "0.75rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                textDecoration: "none",
                transition: "background 0.2s",
              }}>
                Consultar esta propiedad
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
