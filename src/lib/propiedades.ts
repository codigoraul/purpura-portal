import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { Propiedad } from "@/types";

const COL = "propiedades";

// Leer todas (una vez)
export async function getPropiedades(): Promise<Propiedad[]> {
  if (!db) return [];
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Propiedad));
}

// Suscripción en tiempo real
export function suscribirPropiedades(
  callback: (props: Propiedad[]) => void
) {
  if (!db) return () => {};
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Propiedad)));
  });
}

// Crear
export async function crearPropiedad(
  data: Omit<Propiedad, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  if (!db) throw new Error("Firestore no disponible");
  const now = new Date().toISOString();
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

// Actualizar
export async function actualizarPropiedad(
  id: string,
  data: Partial<Omit<Propiedad, "id" | "createdAt">>
): Promise<void> {
  if (!db) throw new Error("Firestore no disponible");
  await updateDoc(doc(db, COL, id), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

// Eliminar
export async function eliminarPropiedad(id: string): Promise<void> {
  if (!db) throw new Error("Firestore no disponible");
  await deleteDoc(doc(db, COL, id));
}
