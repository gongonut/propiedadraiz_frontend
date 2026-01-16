export interface Bot {
  _id: string;
  name: string;
  sessionId: string;
  status: 'active' | 'inactive' | 'pairing' | 'error';
  empresa?: string;
  qr?: string;
  phoneNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBotDto {
  name: string;
  empresaId?: string;
}

export interface UpdateBotDto {
  name?: string;
  empresaId?: string;
}
