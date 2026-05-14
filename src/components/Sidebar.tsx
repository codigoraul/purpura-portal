"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const navPublico = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    label: "Propiedades",
    href: "/dashboard/propiedades",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10v11M20 10v11M8 10v11M12 10v11M16 10v11"/>
      </svg>
    ),
  },
  {
    label: "Contacto",
    href: "/dashboard/contacto",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
  },
];

const navAdmin = [
  {
    label: "Admin",
    href: "/dashboard/admin",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    ),
  },
  {
    label: "Usuarios",
    href: "/dashboard/usuarios",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { perfil, esAdmin, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const items = esAdmin ? [...navPublico, ...navAdmin] : navPublico;

  return (
    <aside style={{
      width: "240px",
      minHeight: "100vh",
      background: "var(--fondo-oscuro)",
      display: "flex",
      flexDirection: "column",
      borderRight: "1px solid rgba(123,69,196,0.2)",
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: "1.75rem 1.5rem", borderBottom: "1px solid rgba(123,69,196,0.15)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <svg width="36" height="36" viewBox="0 0 100 100">
            <path d="M 15 50 Q 50 5 85 50" fill="none" stroke="#3b1d6e" strokeWidth="7" strokeLinecap="round"/>
            <path d="M 15 50 Q 50 95 85 50" fill="none" stroke="#7b45c4" strokeWidth="7" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="6" fill="#3b1d6e"/>
            <circle cx="50" cy="50" r="3" fill="#c9a8f0"/>
          </svg>
          <div>
            <div style={{ fontFamily: "var(--font-titulo)", fontSize: "1rem", color: "#fff", fontWeight: 600 }}>
              Grupo Púrpura
            </div>
            <div style={{ fontSize: "0.6rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>
              Portal Institucional
            </div>
          </div>
        </div>
      </div>

      {/* Navegación */}
      <nav style={{ flex: 1, padding: "1.5rem 0" }}>
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem 1.5rem",
              fontSize: "0.82rem",
              fontWeight: 300,
              letterSpacing: "0.05em",
              color: active ? "#fff" : "rgba(255,255,255,0.5)",
              background: active ? "rgba(123,69,196,0.2)" : "transparent",
              borderLeft: active ? "2px solid var(--purpura-medio)" : "2px solid transparent",
              transition: "all 0.2s",
              textDecoration: "none",
            }}>
              <span style={{ color: active ? "var(--lila)" : "rgba(255,255,255,0.4)" }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}

        {/* Separador visual si es admin */}
        {esAdmin && (
          <div style={{ margin: "0.75rem 1.5rem", borderTop: "1px solid rgba(123,69,196,0.15)" }} />
        )}
      </nav>

      {/* Usuario */}
      <div style={{ padding: "1.25rem 1.5rem", borderTop: "1px solid rgba(123,69,196,0.15)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <div style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.6)" }}>
            {perfil?.nombre || perfil?.email || "Institución"}
          </div>
          {esAdmin && (
            <span style={{
              fontSize: "0.55rem", letterSpacing: "0.1em", textTransform: "uppercase",
              background: "rgba(123,69,196,0.4)", color: "var(--lila)",
              padding: "0.15rem 0.45rem", borderRadius: "3px",
            }}>
              Admin
            </span>
          )}
        </div>
        <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.35)", marginBottom: "0.75rem" }}>
          {perfil?.email ?? ""}
        </div>
        <button onClick={handleLogout} style={{
          display: "flex", alignItems: "center", gap: "0.5rem",
          background: "none", border: "none", cursor: "pointer",
          fontSize: "0.75rem", color: "rgba(255,255,255,0.35)",
          letterSpacing: "0.05em", transition: "color 0.2s",
          padding: 0,
        }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#c9a8f0")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
