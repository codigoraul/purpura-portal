import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { app, configured } from "@/lib/firebase";

export async function subirImagenPropiedad(
  propiedadId: string,
  archivo: File
): Promise<string> {
  if (!configured || !app) {
    throw new Error("Firebase no está configurado.");
  }

  const storage = getStorage(app);
  const extension = archivo.name.split(".").pop();
  const nombreArchivo = `${Date.now()}.${extension}`;
  const rutaArchivo = `propiedades/${propiedadId}/${nombreArchivo}`;

  const storageRef = ref(storage, rutaArchivo);
  await uploadBytes(storageRef, archivo);
  const url = await getDownloadURL(storageRef);
  return url;
}

export async function eliminarImagenStorage(url: string): Promise<void> {
  if (!configured || !app) return;

  try {
    const storage = getStorage(app);
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch (err) {
    // Si la imagen no existe en storage, ignorar el error
    console.warn("No se pudo eliminar imagen de storage:", err);
  }
}
