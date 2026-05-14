export type TipoPropiedad = "venta" | "arriendo";
export type EstadoPropiedad = "disponible" | "reservada" | "cerrada";

export interface Propiedad {
  id: string;
  nombre: string;
  ubicacion: string;
  comuna: string;
  tipo: TipoPropiedad;
  estado: EstadoPropiedad;
  precio: number;       // en UF
  m2: number;
  dormitorios?: number;
  banos?: number;
  descripcion: string;
  descripcionCompleta: string;
  tag: string;          // "Comercial" | "Residencial" | "Oficinas" etc.
  imagenes: string[];   // URLs
  createdAt: string;
  updatedAt: string;
}

export interface Institucion {
  uid: string;
  nombre: string;
  email: string;
  rol: "institucion" | "admin";
  activa: boolean;
  createdAt: string;
}
