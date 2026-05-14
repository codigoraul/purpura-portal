"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, configured } from "@/lib/firebase";

interface PerfilUsuario {
  uid: string;
  email: string;
  nombre: string;
  rol: "admin" | "institucion";
  activo: boolean;
}

interface AuthContextType {
  user: User | null;
  perfil: PerfilUsuario | null;
  loading: boolean;
  esAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!configured || !auth) {
      setLoading(false);
      return () => {};
    }

    const unsub = onAuthStateChanged(auth!, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser && db) {
        try {
          const docRef = doc(db, "usuarios", firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setPerfil(docSnap.data() as PerfilUsuario);
          } else {
            // Sin perfil en Firestore → institucion por defecto
            setPerfil({
              uid: firebaseUser.uid,
              email: firebaseUser.email ?? "",
              nombre: firebaseUser.displayName ?? "",
              rol: "institucion",
              activo: true,
            });
          }
        } catch {
          setPerfil(null);
        }
      } else {
        setPerfil(null);
      }

      setLoading(false);
    });

    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    if (!configured || !auth) {
      throw new Error("Firebase no está configurado.");
    }
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setPerfil(null);
  };

  const esAdmin = perfil?.rol === "admin";

  return (
    <AuthContext.Provider value={{ user, perfil, loading, esAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
