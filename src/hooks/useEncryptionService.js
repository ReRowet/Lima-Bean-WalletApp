import { useCallback } from 'react';

const encodeBase64 = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const decodeBase64 = (base64) => Uint8Array.from(atob(base64), c => c.charCodeAt(0));

export const useEncryptionService = () => {
  const deriveKeyFromPassword = useCallback(async (password, salt) => {
    const encoder = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits', 'deriveKey']
    );

    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }, []);

  const encryptData = useCallback(async (privateKey, password) => {
    try {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      
      const key = await deriveKeyFromPassword(password, salt);
      
      const encoder = new TextEncoder();
      const encodedData = encoder.encode(privateKey);
      
      const encryptedData = await window.crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        key,
        encodedData
      );

      const combined = new Uint8Array(salt.length + iv.length + encryptedData.byteLength);
      combined.set(salt, 0);
      combined.set(iv, salt.length);
      combined.set(new Uint8Array(encryptedData), salt.length + iv.length);

      return encodeBase64(combined);
    } catch (error) {
      console.error('Encryption error:', error);
      throw error;
    }
  }, [deriveKeyFromPassword]);

  const decryptData = useCallback(async (encryptedData, password) => {
    try {
      const combined = decodeBase64(encryptedData);

      const salt = combined.slice(0, 16);
      const iv = combined.slice(16, 28);
      const data = combined.slice(28);

      const key = await deriveKeyFromPassword(password, salt);

      const decryptedData = await window.crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        key,
        data
      );

      const decoder = new TextDecoder();
      return decoder.decode(decryptedData);
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Invalid password or corrupted data');
    }
  }, [deriveKeyFromPassword]);

  return {
    encryptData,
    decryptData
  };
};