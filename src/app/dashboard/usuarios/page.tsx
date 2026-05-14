"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

interface Usuario {
  uid: string;
  email: string;
  displayName: string;
  disabled: boolean;
  createdAt: string;
  lastLogin: string | null;
}

const VACIO = { displayName: "", email: "", password: "" };

export default function UsuariosPage() {
  const { user, loading, perfil } = useAuth();
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({ ...VACIO });
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    if (!loading && user && perfil && perfil.rol !== "admin") router.push("/dashboard");
  }, [user, loading, router, perfil]);

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const res = await fetch("/api/usuarios");
      const data = await res.json();
      setUsuarios(data.usuarios ?? []);
    } catch {
      mostrarMensaje("Error al cargar usuarios", "error");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (user) cargarUsuarios();
  }, [user, cargarUsuarios]);

  function mostrarMensaje(texto: string, tipo: "ok" | "error") {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: "", tipo: "" }), 4000);
  }

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    setGuardando(true);
    try {
      const res = await fetch("/api/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      mostrarMensaje(`Usuario ${form.email} creado correctamente.`, "ok");
      setForm({ ...VACIO });
      setMostrarForm(false);
      cargarUsuarios();
    } catch (err: unknown) {
      mostrarMensaje(err instanceof Error ? err.message : "Error al crear usuario", "error");
    } finally {
      setGuardando(false);
    }
  };

  const handleToggle = async (uid: string, disabled: boolean, email: string) => {
    const accion = disabled ? "activar" : "desactivar";
    if (!confirm(`¿${accion.charAt(0).toUpperCase() + accion.slice(1)} a ${email}?`)) return;
    try {
      await fetch("/api/usuarios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, disabled: !disabled }),
      });
      mostrarMensaje(`Usuario ${disabled ? "activado" : "desactivado"}.`, "ok");
      cargarUsuarios();
    } catch {
      mostrarMensaje("Error al actualizar usuario", "error");
    }
  };

  const handleEliminar = async (uid: string, email: string) => {
    if (!confirm(`¿Eliminar permanentemente a ${email}? Esta acción no se puede deshacer.`)) return;
    try {
      await fetch("/api/usuarios", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid }),
      });
      mostrarMensaje(`Usuario ${email} eliminado.`, "ok");
      cargarUsuarios();
    } catch {
      mostrarMensaje("Error al eliminar usuario", "error");
    }
  };

  function formatFecha(iso: string | null) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });
  }

  if (loading) return <div style={{ padding: "3rem", color: "#888" }}>Cargando...</div>;
  if (!user) return null;

  return (
    <div style={{ padding: "2.5rem 3rem" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <p style={{ fontSize: "0.72rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--purpura-medio)", marginBottom: "0.4rem" }}>
            Administración
          </p>
          <h1 style={{ fontFamily: "var(--font-titulo)", fontSize: "2.2rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>
            Usuarios institucionales
          </h1>
        </div>
        <button
          onClick={() => { setMostrarForm(!mostrarForm); setForm({ ...VACIO }); }}
          style={{
            padding: "0.75rem 1.5rem",
            background: mostrarForm ? "#fff" : "var(--purpura-medio)",
            color: mostrarForm ? "var(--purpura-medio)" : "#fff",
            border: "1px solid var(--purpura-medio)",
            borderRadius: "4px",
            fontFamily: "var(--font-cuerpo)",
            fontSize: "0.78rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          {mostrarForm ? "Cancelar" : "+ Nuevo usuario"}
        </button>
      </div>

      {/* Mensaje */}
      {mensaje.texto && (
        <div style={{
          padding: "0.85rem 1.25rem",
          background: mensaje.tipo === "ok" ? "#f0fdf4" : "#fef2f2",
          border: `1px solid ${mensaje.tipo === "ok" ? "#bbf7d0" : "#fecaca"}`,
          borderRadius: "4px",
          fontSize: "0.85rem",
          color: mensaje.tipo === "ok" ? "#16a34a" : "#dc2626",
          marginBottom: "1.5rem",
        }}>
          {mensaje.texto}
        </div>
      )}

      {/* Formulario nuevo usuario */}
      {mostrarForm && (
        <form onSubmit={handleCrear} style={{
          background: "#fff",
          border: "1px solid rgba(123,69,196,0.15)",
          borderRadius: "8px",
          padding: "2rem",
          marginBottom: "2rem",
          boxShadow: "0 4px 20px rgba(59,29,110,0.06)",
        }}>
          <h2 style={{ fontFamily: "var(--font-titulo)", fontSize: "1.4rem", color: "var(--purpura-oscuro)", marginBottom: "1.5rem" }}>
            Nueva cuenta institucional
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
            {[
              { label: "Nombre institución", key: "displayName", type: "text", placeholder: "Fondo Inversión X" },
              { label: "Correo electrónico", key: "email", type: "email", placeholder: "contacto@fondo.cl" },
              { label: "Contraseña temporal", key: "password", type: "password", placeholder: "Mín. 8 caracteres" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <label style={{ fontSize: "0.72rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
                  {label}
                </label>
                <input
                  type={type}
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  required={key !== "displayName"}
                  style={{ padding: "0.75rem 1rem", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "var(--font-cuerpo)", fontSize: "0.875rem", outline: "none" }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--purpura-medio)")}
                  onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <button type="submit" disabled={guardando} style={{
              padding: "0.85rem 2rem",
              background: "var(--purpura-medio)", color: "#fff",
              border: "none", borderRadius: "4px",
              fontFamily: "var(--font-cuerpo)", fontSize: "0.78rem",
              letterSpacing: "0.1em", textTransform: "uppercase",
              cursor: "pointer", opacity: guardando ? 0.7 : 1,
            }}>
              {guardando ? "Creando..." : "Crear cuenta"}
            </button>
            <p style={{ fontSize: "0.75rem", color: "#aaa" }}>
              El usuario deberá cambiar su contraseña al primer ingreso.
            </p>
          </div>
        </form>
      )}

      {/* Tabla de usuarios */}
      <div style={{ background: "#fff", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 10px rgba(59,29,110,0.05)", border: "1px solid rgba(123,69,196,0.08)" }}>
        {cargando ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#aaa" }}>Cargando usuarios...</div>
        ) : usuarios.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#aaa" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>👥</div>
            <p>No hay usuarios aún. Crea el primero con el botón de arriba.</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--fondo-claro)", borderBottom: "1px solid var(--fondo-claro)" }}>
                {["Institución / Email", "Estado", "Creado", "Último acceso", "Acciones"].map(h => (
                  <th key={h} style={{ padding: "0.9rem 1.25rem", textAlign: "left", fontSize: "0.68rem", fontWeight: 400, letterSpacing: "0.12em", textTransform: "uppercase", color: "#888" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.uid} style={{ borderBottom: "1px solid var(--fondo-claro)" }}>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: "50%",
                        background: "linear-gradient(135deg, var(--purpura-oscuro), var(--purpura-medio))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#fff", fontSize: "0.85rem", fontWeight: 600, flexShrink: 0,
                        fontFamily: "var(--font-titulo)",
                      }}>
                        {(u.displayName || u.email).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        {u.displayName && (
                          <div style={{ fontFamily: "var(--font-titulo)", fontSize: "0.95rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>
                            {u.displayName}
                          </div>
                        )}
                        <div style={{ fontSize: "0.78rem", color: "#999" }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "0.35rem",
                      fontSize: "0.72rem",
                      color: u.disabled ? "#d97706" : "#16a34a",
                    }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "currentColor", display: "inline-block" }} />
                      {u.disabled ? "Desactivado" : "Activo"}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 1.25rem", fontSize: "0.8rem", color: "#777" }}>
                    {formatFecha(u.createdAt)}
                  </td>
                  <td style={{ padding: "1rem 1.25rem", fontSize: "0.8rem", color: "#777" }}>
                    {formatFecha(u.lastLogin)}
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        onClick={() => handleToggle(u.uid, u.disabled, u.email)}
                        style={{
                          padding: "0.4rem 0.9rem",
                          background: "var(--fondo-claro)",
                          border: `1px solid ${u.disabled ? "#bbf7d0" : "rgba(123,69,196,0.2)"}`,
                          borderRadius: "4px", fontSize: "0.72rem",
                          color: u.disabled ? "#16a34a" : "var(--purpura-oscuro)",
                          cursor: "pointer", fontFamily: "var(--font-cuerpo)",
                        }}
                      >
                        {u.disabled ? "Activar" : "Desactivar"}
                      </button>
                      <button
                        onClick={() => handleEliminar(u.uid, u.email)}
                        style={{
                          padding: "0.4rem 0.9rem", background: "#fff",
                          border: "1px solid #fecaca", borderRadius: "4px",
                          fontSize: "0.72rem", color: "#dc2626",
                          cursor: "pointer", fontFamily: "var(--font-cuerpo)",
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Resumen */}
      {!cargando && usuarios.length > 0 && (
        <div style={{ marginTop: "1rem", fontSize: "0.75rem", color: "#aaa", textAlign: "right" }}>
          {usuarios.filter(u => !u.disabled).length} activos · {usuarios.filter(u => u.disabled).length} desactivados · {usuarios.length} total
        </div>
      )}
    </div>
  );
}
