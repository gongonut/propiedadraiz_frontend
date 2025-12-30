export interface User {
  _id?: string;
  empresa?: string;
  nombre: string;
  telefono: string;
  whatsapp: string;
  correo: string;
  password?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
