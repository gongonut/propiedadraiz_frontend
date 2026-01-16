import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { AppConstants } from '../../constants';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private secretKey = AppConstants.ENCRYPTION_KEY;

  constructor() { }

  public setItemSecure(key: string, value: string): void {
    const encrypted = CryptoJS.AES.encrypt(value, this.secretKey).toString();
    localStorage.setItem(key, encrypted);
  }

  public getItemSecure(key: string): string | null {
    const encrypted = localStorage.getItem(key);
    if (!encrypted) {
      return null;
    }
    try {
      const decrypted = CryptoJS.AES.decrypt(encrypted, this.secretKey);
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      console.error('Error decrypting data', e);
      return null;
    }
  }

  public removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  public clear(): void {
    localStorage.clear();
  }
}
