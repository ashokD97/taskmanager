import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LocalstorageService {
  constructor() {}

  // Set data in localStorage (encode both key and value)
  setItem(key: string, value: any): void {
    // Encode the key and value using base64 encoding
    const encodedKey = btoa(key);
    const encodedValue = btoa(JSON.stringify(value));
    localStorage.setItem(encodedKey, encodedValue);
  }

  // Get data from localStorage (decode both key and value)
  getItem<T>(key: string): T | null {
    // Encode the key before retrieving the value
    const encodedKey = btoa(key);
    const encodedValue = localStorage.getItem(encodedKey);
    try {
      if (encodedValue) {
        // Decode the value and return it
        const decodedValue = JSON.parse(atob(encodedValue));
        return decodedValue as T;
      }
    } catch {
      return null;
    }
    return null;
  }

  // Remove item from localStorage (encode the key before removal)
  removeItem(key: string): void {
    const encodedKey = btoa(key);
    localStorage.removeItem(encodedKey);
  }

  // Clear all items from localStorage
  clear(): void {
    localStorage.clear();
  }
}
