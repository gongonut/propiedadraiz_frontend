import { User } from './user.model';

export interface Geolocation {
  lat: number;
  lon: number;
}

export interface Property {
  _id?: string;
  code: string;
  user: string | User; // User ID or populated User object
  nombreEdificio?: string;
  geolocalizacion: Geolocation;
  direccion: string;
  ciudad: string;
  departamento: string;
  descripcion: string;
  tipoTransaccion: 'Venta' | 'Alquiler' | 'Ambos';
  estado: 'Disponible' | 'Vendido' | 'Arrendado' | 'Inactivo';
  piso?: number;
  area: number;
  habitaciones: number;
  banos: number;
  garajes?: number;
  precio: number;
  telefonoContacto?: string;
  qrCode?: string;
  fotos: string[]; // Array of image URLs
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreatePropertyDto {
  code: string;
  user: string; // Only user ID is sent for creation
  nombreEdificio?: string;
  geolocalizacion: Geolocation;
  direccion: string;
  ciudad: string;
  departamento: string;
  descripcion: string;
  tipoTransaccion: 'Venta' | 'Alquiler' | 'Ambos';
  estado?: 'Disponible' | 'Vendido' | 'Arrendado' | 'Inactivo';
  piso?: number;
  area: number;
  habitaciones: number;
  banos: number;
  garajes?: number;
  precio: number;
  telefonoContacto?: string;
  fotos?: string[]; // Array of image URLs (optional for creation)
}

export interface UpdatePropertyDto {
  code?: string;
  nombreEdificio?: string;
  geolocalizacion?: Geolocation;
  direccion?: string;
  ciudad?: string;
  departamento?: string;
  descripcion?: string;
  tipoTransaccion?: 'Venta' | 'Alquiler' | 'Ambos';
  estado?: 'Disponible' | 'Vendido' | 'Arrendado' | 'Inactivo';
  piso?: number;
  area?: number;
  habitaciones?: number;
  banos?: number;
  garajes?: number;
  precio?: number;
  telefonoContacto?: string;
  fotos?: string[]; // Array of image URLs
}