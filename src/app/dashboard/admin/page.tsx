"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Propiedad } from "@/types";
import {
  suscribirPropiedades,
  crearPropiedad,
  actualizarPropiedad,
  eliminarPropiedad,
} from "@/lib/propiedades";
import { subirImagenPropiedad } from "@/lib/storage";

const VACIO: Omit<Propiedad, "id" | "createdAt" | "updatedAt"> = {
  nombre: "",
  ubicacion: "",
  comuna: "",
  tipo: "venta",
  estado: "disponible",
  precio: 0,
  m2: 0,
  dormitorios: undefined,
  banos: undefined,
  descripcion: "",
  descripcionCompleta: "",
  tag: "Comercial",
  imagenes: [],
};

export default function AdminPage() {
  const { user, loading, perfil } = useAuth();
  const router = useRouter();
  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [form, setForm] = useState({ ...VACIO });
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);

  // Estados para imágenes
  const [archivosSeleccionados, setArchivosSeleccionados] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [subiendoImagenes, setSubiendoImagenes] = useState(false);
  const [progresoImagenes, setProgresoImagenes] = useState(0);
  const inputImagenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    if (!loading && user && perfil && perfil.rol !== "admin") router.push("/dashboard");
  }, [user, loading, router, perfil]);

  useEffect(() => {
    const unsub = suscribirPropiedades(setPropiedades);
    return () => unsub();
  }, []);

  // Limpiar previews al desmontar o resetear
  const limpiarPreviews = () => {
    previews.forEach((url) => URL.revokeObjectURL(url));
    setPreviews([]);
    setArchivosSeleccionados([]);
  };

  const resetForm = () => {
    setForm({ ...VACIO });
    setEditandoId(null);
    setMostrarForm(false);
    setMensaje("");
    limpiarPreviews();
  };

  const handleEditar = (p: Propiedad) => {
    setForm({
      nombre: p.nombre,
      ubicacion: p.ubicacion,
      comuna: p.comuna,
      tipo: p.tipo,
      estado: p.estado,
      precio: p.precio,
      m2: p.m2,
      dormitorios: p.dormitorios,
      banos: p.banos,
      descripcion: p.descripcion,
      descripcionCompleta: p.descripcionCompleta,
      tag: p.tag,
      imagenes: p.imagenes ?? [],
    });
    setEditandoId(p.id);
    setMostrarForm(true);
    limpiarPreviews();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEliminar = async (id: string, nombre: string) => {
    if (!confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)) return;
    await eliminarPropiedad(id);
    setMensaje(`"${nombre}" eliminada correctamente.`);
    setTimeout(() => setMensaje(""), 3000);
  };

  const handleSeleccionarArchivos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    // Máximo 10 imágenes en total
    const totalExistentes = form.imagenes.length;
    const espacioDisponible = 10 - totalExistentes;
    const archivosPermitidos = files.slice(0, espacioDisponible);

    setArchivosSeleccionados(archivosPermitidos);
    const urls = archivosPermitidos.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
  };

  const handleEliminarImagenExistente = (index: number) => {
    setForm((f) => ({
      ...f,
      imagenes: f.imagenes.filter((_, i) => i !== index),
    }));
  };

  const handleEliminarPreview = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setPreviews((prev) => prev.filter((_, i) => i !== index));
    setArchivosSeleccionados((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje("");

    try {
      let imagenesFinales = [...form.imagenes];

      // Subir nuevas imágenes si hay
      if (archivosSeleccionados.length > 0) {
        setSubiendoImagenes(true);
        // Necesitamos el ID para la ruta en storage
        // Si es nueva propiedad, creamos primero con ID temporal
        const idParaStorage = editandoId ?? `prop_${Date.now()}`;

        const urlsNuevas: string[] = [];
        for (let i = 0; i < archivosSeleccionados.length; i++) {
          const url = await subirImagenPropiedad(idParaStorage, archivosSeleccionados[i]);
          urlsNuevas.push(url);
          setProgresoImagenes(Math.round(((i + 1) / archivosSeleccionados.length) * 100));
        }
        imagenesFinales = [...imagenesFinales, ...urlsNuevas];
        setSubiendoImagenes(false);
        setProgresoImagenes(0);
      }

      const datosAGuardar = { ...form, imagenes: imagenesFinales };

      if (editandoId) {
        await actualizarPropiedad(editandoId, datosAGuardar);
      } else {
        await crearPropiedad(datosAGuardar);
      }

      setGuardando(false);
      setForm({ ...VACIO });
      setEditandoId(null);
      setMostrarForm(false);
      limpiarPreviews();
      setMensaje(editandoId ? "Propiedad actualizada." : "Propiedad creada correctamente.");
      setTimeout(() => setMensaje(""), 4000);
    } catch (err: unknown) {
      console.error(err);
      setSubiendoImagenes(false);
      setMensaje("Error al guardar: " + (err instanceof Error ? err.message : "Intente nuevamente."));
    } finally {
      setGuardando(false);
    }
  };

  const campo = (
    label: string,
    key: keyof typeof form,
    type = "text",
    placeholder = ""
  ) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
        {label}
      </label>
      <input
        type={type}
        value={(form[key] as string | number) ?? ""}
        onChange={(e) =>
          setForm((f) => ({
            ...f,
            [key]: type === "number" ? Number(e.target.value) : e.target.value,
          }))
        }
        placeholder={placeholder}
        style={{ padding: "0.75rem 1rem", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "var(--font-cuerpo)", fontSize: "0.875rem", outline: "none" }}
        onFocus={(e) => (e.target.style.borderColor = "var(--purpura-medio)")}
        onBlur={(e) => (e.target.style.borderColor = "#ddd")}
      />
    </div>
  );

  if (loading) return <div style={{ padding: "3rem" }}>Cargando...</div>;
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
            Gestión de propiedades
          </h1>
        </div>
        <button
          onClick={() => { setMostrarForm(!mostrarForm); if (mostrarForm) resetForm(); }}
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
          {mostrarForm ? "Cancelar" : "+ Nueva propiedad"}
        </button>
      </div>

      {/* Mensaje de éxito/error */}
      {mensaje && (
        <div style={{
          padding: "0.85rem 1.25rem",
          background: mensaje.includes("Error") ? "#fef2f2" : "#f0fdf4",
          border: `1px solid ${mensaje.includes("Error") ? "#fecaca" : "#bbf7d0"}`,
          borderRadius: "4px",
          fontSize: "0.85rem",
          color: mensaje.includes("Error") ? "#dc2626" : "#16a34a",
          marginBottom: "1.5rem",
        }}>
          {mensaje}
        </div>
      )}

      {/* Formulario */}
      {mostrarForm && (
        <form onSubmit={handleSubmit} style={{
          background: "#fff",
          border: "1px solid rgba(123,69,196,0.15)",
          borderRadius: "8px",
          padding: "2rem",
          marginBottom: "2.5rem",
          boxShadow: "0 4px 20px rgba(59,29,110,0.06)",
        }}>
          <h2 style={{ fontFamily: "var(--font-titulo)", fontSize: "1.5rem", color: "var(--purpura-oscuro)", marginBottom: "1.5rem" }}>
            {editandoId ? "Editar propiedad" : "Nueva propiedad"}
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            {campo("Nombre", "nombre", "text", "Torre Vitacura 7440")}
            {campo("Ubicación", "ubicacion", "text", "Av. Kennedy 7440, Vitacura")}
            {campo("Comuna", "comuna", "text", "Vitacura")}
            {campo("Tag", "tag", "text", "Comercial / Residencial / Oficinas")}
            {campo("Precio (UF)", "precio", "number", "12500")}
            {campo("Superficie (m²)", "m2", "number", "180")}
            {campo("Dormitorios", "dormitorios", "number", "0")}
            {campo("Baños", "banos", "number", "2")}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
                Tipo
              </label>
              <select
                value={form.tipo}
                onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value as "venta" | "arriendo" }))}
                style={{ padding: "0.75rem 1rem", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "var(--font-cuerpo)", fontSize: "0.875rem", outline: "none" }}
              >
                <option value="venta">Venta</option>
                <option value="arriendo">Arriendo</option>
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
                Estado
              </label>
              <select
                value={form.estado}
                onChange={(e) => setForm((f) => ({ ...f, estado: e.target.value as "disponible" | "reservada" | "cerrada" }))}
                style={{ padding: "0.75rem 1rem", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "var(--font-cuerpo)", fontSize: "0.875rem", outline: "none" }}
              >
                <option value="disponible">Disponible</option>
                <option value="reservada">Reservada</option>
                <option value="cerrada">Cerrada</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginBottom: "1rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
              Descripción corta (para la web pública)
            </label>
            <textarea
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              rows={2}
              placeholder="Oficinas de primer nivel con vista panorámica."
              style={{ padding: "0.75rem 1rem", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "var(--font-cuerpo)", fontSize: "0.875rem", outline: "none", resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginBottom: "1.5rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)" }}>
              Descripción completa (solo para el portal)
            </label>
            <textarea
              value={form.descripcionCompleta}
              onChange={(e) => setForm((f) => ({ ...f, descripcionCompleta: e.target.value }))}
              rows={4}
              placeholder="Descripción detallada con todas las características..."
              style={{ padding: "0.75rem 1rem", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "var(--font-cuerpo)", fontSize: "0.875rem", outline: "none", resize: "vertical" }}
            />
          </div>

          {/* ─── SECCIÓN IMÁGENES ─── */}
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 400, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--purpura-oscuro)", display: "block", marginBottom: "0.75rem" }}>
              Galería de imágenes
              <span style={{ fontWeight: 300, textTransform: "none", letterSpacing: "0", color: "#aaa", marginLeft: "0.5rem" }}>
                (máx. 10 fotos · JPG, PNG, WEBP)
              </span>
            </label>

            {/* Imágenes ya guardadas */}
            {form.imagenes.length > 0 && (
              <div style={{ marginBottom: "1rem" }}>
                <p style={{ fontSize: "0.72rem", color: "#888", marginBottom: "0.5rem" }}>Imágenes guardadas:</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                  {form.imagenes.map((url, i) => (
                    <div key={i} style={{ position: "relative", width: 100, height: 75 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Imagen ${i + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "4px", border: "1px solid #eee" }}
                      />
                      <button
                        type="button"
                        onClick={() => handleEliminarImagenExistente(i)}
                        title="Quitar imagen"
                        style={{
                          position: "absolute", top: -6, right: -6,
                          width: 20, height: 20,
                          background: "#dc2626", color: "#fff",
                          border: "none", borderRadius: "50%",
                          fontSize: "0.7rem", cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          lineHeight: 1,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Previews de archivos nuevos seleccionados */}
            {previews.length > 0 && (
              <div style={{ marginBottom: "1rem" }}>
                <p style={{ fontSize: "0.72rem", color: "#888", marginBottom: "0.5rem" }}>Por subir:</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                  {previews.map((url, i) => (
                    <div key={i} style={{ position: "relative", width: 100, height: 75 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Preview ${i + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "4px", border: "2px dashed var(--purpura-medio)", opacity: 0.85 }}
                      />
                      <button
                        type="button"
                        onClick={() => handleEliminarPreview(i)}
                        title="Quitar"
                        style={{
                          position: "absolute", top: -6, right: -6,
                          width: 20, height: 20,
                          background: "#888", color: "#fff",
                          border: "none", borderRadius: "50%",
                          fontSize: "0.7rem", cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          lineHeight: 1,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Botón para seleccionar archivos */}
            {form.imagenes.length + archivosSeleccionados.length < 10 && (
              <>
                <input
                  ref={inputImagenRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleSeleccionarArchivos}
                  style={{ display: "none" }}
                />
                <button
                  type="button"
                  onClick={() => inputImagenRef.current?.click()}
                  style={{
                    padding: "0.65rem 1.25rem",
                    border: "1.5px dashed var(--purpura-medio)",
                    borderRadius: "4px",
                    background: "rgba(123,69,196,0.04)",
                    color: "var(--purpura-medio)",
                    fontFamily: "var(--font-cuerpo)",
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <polyline points="21 15 16 10 5 21"/>
                  </svg>
                  Seleccionar fotos
                </button>
              </>
            )}

            {/* Barra de progreso mientras sube */}
            {subiendoImagenes && (
              <div style={{ marginTop: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#666", marginBottom: "0.3rem" }}>
                  <span>Subiendo imágenes...</span>
                  <span>{progresoImagenes}%</span>
                </div>
                <div style={{ height: 4, background: "#f0e6ff", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progresoImagenes}%`, background: "var(--purpura-medio)", borderRadius: 4, transition: "width 0.3s" }} />
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button type="submit" disabled={guardando || subiendoImagenes} style={{
              padding: "0.85rem 2rem",
              background: guardando ? "#9b72cf" : "var(--purpura-medio)",
              color: "#fff", border: "none", borderRadius: "4px",
              fontFamily: "var(--font-cuerpo)", fontSize: "0.78rem",
              letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer",
              opacity: guardando || subiendoImagenes ? 0.7 : 1,
            }}>
              {subiendoImagenes ? "Subiendo imágenes..." : guardando ? "Guardando..." : editandoId ? "Actualizar" : "Crear propiedad"}
            </button>
            <button type="button" onClick={resetForm} style={{
              padding: "0.85rem 2rem",
              background: "transparent", color: "#888",
              border: "1px solid #ddd", borderRadius: "4px",
              fontFamily: "var(--font-cuerpo)", fontSize: "0.78rem",
              letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer",
            }}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Lista de propiedades */}
      <div style={{ background: "#fff", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 10px rgba(59,29,110,0.05)", border: "1px solid rgba(123,69,196,0.08)" }}>
        {propiedades.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#aaa" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🏢</div>
            <p>No hay propiedades aún. Crea la primera con el botón de arriba.</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--fondo-claro)", borderBottom: "1px solid var(--fondo-claro)" }}>
                {["Propiedad", "Tipo", "Precio", "m²", "Fotos", "Estado", "Acciones"].map((h) => (
                  <th key={h} style={{ padding: "0.9rem 1.25rem", textAlign: "left", fontSize: "0.68rem", fontWeight: 400, letterSpacing: "0.12em", textTransform: "uppercase", color: "#888" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {propiedades.map((p) => (
                <tr key={p.id} style={{ borderBottom: "1px solid var(--fondo-claro)" }}>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      {/* Miniatura si tiene imágenes */}
                      {p.imagenes && p.imagenes.length > 0 ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.imagenes[0]}
                          alt=""
                          style={{ width: 48, height: 36, objectFit: "cover", borderRadius: "3px", flexShrink: 0, border: "1px solid #eee" }}
                        />
                      ) : (
                        <div style={{ width: 48, height: 36, background: "var(--fondo-claro)", borderRadius: "3px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                            <rect x="3" y="3" width="18" height="18" rx="2"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                        </div>
                      )}
                      <div>
                        <div style={{ fontFamily: "var(--font-titulo)", fontSize: "1rem", color: "var(--purpura-oscuro)", fontWeight: 600 }}>{p.nombre}</div>
                        <div style={{ fontSize: "0.75rem", color: "#999" }}>{p.comuna} · {p.tag}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <span style={{
                      padding: "0.25rem 0.75rem", borderRadius: "3px", fontSize: "0.68rem",
                      textTransform: "uppercase", letterSpacing: "0.08em",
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
                  <td style={{ padding: "1rem 1.25rem", fontSize: "0.83rem", color: p.imagenes?.length ? "var(--purpura-medio)" : "#ccc" }}>
                    {p.imagenes?.length ?? 0} foto{(p.imagenes?.length ?? 0) !== 1 ? "s" : ""}
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <span style={{
                      fontSize: "0.72rem", display: "inline-flex", alignItems: "center", gap: "0.3rem",
                      color: p.estado === "disponible" ? "#16a34a" : p.estado === "reservada" ? "#d97706" : "#dc2626",
                    }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "currentColor", display: "inline-block" }}/>
                      {p.estado.charAt(0).toUpperCase() + p.estado.slice(1)}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button onClick={() => handleEditar(p)} style={{
                        padding: "0.4rem 0.9rem", background: "var(--fondo-claro)",
                        border: "1px solid rgba(123,69,196,0.2)", borderRadius: "4px",
                        fontSize: "0.72rem", color: "var(--purpura-oscuro)", cursor: "pointer",
                        fontFamily: "var(--font-cuerpo)",
                      }}>
                        Editar
                      </button>
                      <button onClick={() => handleEliminar(p.id, p.nombre)} style={{
                        padding: "0.4rem 0.9rem", background: "#fff",
                        border: "1px solid #fecaca", borderRadius: "4px",
                        fontSize: "0.72rem", color: "#dc2626", cursor: "pointer",
                        fontFamily: "var(--font-cuerpo)",
                      }}>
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
    </div>
  );
}
