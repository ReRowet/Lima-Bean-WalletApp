import { useCallback } from 'react';
import * as secp from '@noble/secp256k1';
import { sha256 } from '@noble/hashes/sha256';
import { ripemd160 } from '@noble/hashes/ripemd160';

export const useWalletUtils = () => {
  const hexToBytes = useCallback((hex) => {
    if (hex.length % 2 !== 0) throw new Error("Invalid hex string");
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return bytes;
  }, []);

  const toHex = useCallback((bytes) => { 
    return Array.from(bytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }, []);

  const generatePublicKey = useCallback(async (privateKeyHex) => {
    try {
      const privateKeyBytes = hexToBytes(privateKeyHex);
      const publicKeyBytes = secp.getPublicKey(privateKeyBytes, false);
      const publicKeyHexStr = toHex(publicKeyBytes);
      return publicKeyHexStr;
    } catch (err) {
      console.error("generatePublicKey failed:", err);
      throw new Error('Invalid private key: ' + err.message);
    };
  }, [hexToBytes, toHex]);

  const generateAddress = useCallback((publicKeyHex) => {
    if (!publicKeyHex || publicKeyHex.length !== 130 || !publicKeyHex.startsWith("04")) {
      throw new Error("Invalid public key format.");
    };

    const publicKeyBytes = hexToBytes(publicKeyHex);
    const shaHash = sha256(publicKeyBytes);
    const ripemdHash = ripemd160(shaHash);
    const address = toHex(ripemdHash);

    return `BEANX:0x${address}`;
  }, [hexToBytes, toHex]);

  const isValidPrivateKey = useCallback((privateKey) => {
    try {
      const cleanedKey = privateKey.trim().toLowerCase();
      
      if (cleanedKey.length !== 64) {
        return false;
      }
      
      if (!cleanedKey.match(/^[0-9a-f]+$/)) {
        return false;
      }
      
      return true;
    } catch (error) {
      return false;
    };
  }, []);

  const debugPrivateKey = useCallback(async (privateKey) => {
    try {
      await generatePublicKey(privateKey);
      return true;
    } catch (error) {
      console.log('Private key validation failed:', error.message);
      return false;
    };
  }, [generatePublicKey]);

  return {
    hexToBytes,
    toHex,
    generatePublicKey,
    generateAddress,
    isValidPrivateKey,
    debugPrivateKey
  };
};