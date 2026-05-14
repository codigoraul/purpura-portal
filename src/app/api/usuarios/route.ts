import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { getApps } from "firebase-admin/app";

function getAdminDb() {
  return getFirestore(getApps()[0]);
}

// GET — listar todos los usuarios
export async function GET() {
  try {
    const auth = getAdminAuth();
    const listResult = await auth.listUsers(100);
    const usuarios = listResult.users.map((u) => ({
      uid: u.uid,
      email: u.email ?? "",
      displayName: u.displayName ?? "",
      disabled: u.disabled,
      createdAt: u.metadata.creationTime,
      lastLogin: u.metadata.lastSignInTime ?? null,
    }));
    return NextResponse.json({ usuarios });
  } catch (err) {
    console.error("Error listando usuarios:", err);
    return NextResponse.json({ error: "Error al obtener usuarios" }, { status: 500 });
  }
}

// POST — crear nuevo usuario (Auth + Firestore)
export async function POST(req: NextRequest) {
  try {
    const { email, password, displayName } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 });
    }

    // 1. Crear en Firebase Auth
    const auth = getAdminAuth();
    const user = await auth.createUser({
      email,
      password,
      displayName: displayName ?? "",
      emailVerified: false,
    });

    // 2. Guardar perfil en Firestore
    const db = getAdminDb();
    await db.collection("usuarios").doc(user.uid).set({
      uid: user.uid,
      email: user.email ?? email,
      nombre: displayName ?? "",
      rol: "institucion",
      activo: true,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    });
  } catch (err: unknown) {
    console.error("Error creando usuario:", err);
    const msg = err instanceof Error ? err.message : "Error al crear usuario";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// PATCH — activar/desactivar usuario (Auth + Firestore)
export async function PATCH(req: NextRequest) {
  try {
    const { uid, disabled } = await req.json();
    if (!uid) return NextResponse.json({ error: "UID requerido" }, { status: 400 });

    const auth = getAdminAuth();
    await auth.updateUser(uid, { disabled });

    // Sincronizar estado en Firestore
    const db = getAdminDb();
    await db.collection("usuarios").doc(uid).set(
      { activo: !disabled },
      { merge: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Error actualizando usuario:", err);
    return NextResponse.json({ error: "Error al actualizar usuario" }, { status: 500 });
  }
}

// DELETE — eliminar usuario (Auth + Firestore)
export async function DELETE(req: NextRequest) {
  try {
    const { uid } = await req.json();
    if (!uid) return NextResponse.json({ error: "UID requerido" }, { status: 400 });

    const auth = getAdminAuth();
    await auth.deleteUser(uid);

    // Eliminar perfil de Firestore
    const db = getAdminDb();
    await db.collection("usuarios").doc(uid).delete();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Error eliminando usuario:", err);
    return NextResponse.json({ error: "Error al eliminar usuario" }, { status: 500 });
  }
}
