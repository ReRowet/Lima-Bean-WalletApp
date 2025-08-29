import { useCallback } from 'react';
import { useEncryptionService } from './useEncryptionService';

export const useWalletStorage = () => {
  const { encryptData, decryptData } = useEncryptionService();
  const failedAttemptsKey = 'beanx_wallet_failed_attempts';
  const maxFailedAttempts = 5;
  const lockoutDuration = 15 * 60 * 1000;
  
  const LOGIN_DATA_KEY = 'beanx_wallet_login_data';
  const WALLET_INFO_KEY = 'beanx_wallet_info';
  const SESSION_KEY = 'beanx_wallet_session';

  const getFailedAttempts = useCallback(() => {
    try {
      const attempts = localStorage.getItem(failedAttemptsKey);
      return attempts ? JSON.parse(attempts) : { count: 0, lastAttempt: 0 };
    } catch {
      return { count: 0, lastAttempt: 0 };
    }
  }, []);

  const resetFailedAttempts = useCallback(() => {
    localStorage.removeItem(failedAttemptsKey);
  }, []);

  const recordFailedAttempt = useCallback(() => {
    const attempts = getFailedAttempts();
    const newAttempts = {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    };
    localStorage.setItem(failedAttemptsKey, JSON.stringify(newAttempts));
  }, [getFailedAttempts]);

  const checkLockout = useCallback(() => {
    const attempts = getFailedAttempts();
    
    if (attempts.count >= maxFailedAttempts) {
      const timeSinceLastAttempt = Date.now() - attempts.lastAttempt;
      if (timeSinceLastAttempt < lockoutDuration) {
        const remainingTime = Math.ceil((lockoutDuration - timeSinceLastAttempt) / 1000 / 60);
        throw new Error(`Too many failed attempts. Try again in ${remainingTime} minutes.`);
      } else {
        resetFailedAttempts();
      };
    };
  }, [getFailedAttempts, resetFailedAttempts]);

  const saveWallet = useCallback(async (privateKey, password, address) => {
    try {
      if (!privateKey || !password) {
        throw new Error('Private key and password are required');
      };

      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      };

      const encryptedData = await encryptData(privateKey, password);
      
      const walletData = {
        vault: encryptedData,
        timestamp: Date.now(),
        version: '1.0'
      };

      localStorage.setItem(LOGIN_DATA_KEY, JSON.stringify(walletData));
      
      if (address) {
        const walletInfo = {
          address: address,
          timestamp: Date.now(),
          version: '1.0'
        };
        localStorage.setItem(WALLET_INFO_KEY, JSON.stringify(walletInfo));
      };
      
      return true;
    } catch (error) {
      console.error('Error saving wallet:', error);
      throw error;
    };
  }, [encryptData]);

  const loadWallet = useCallback(async (password) => {
    try {
      checkLockout(); 
      const storedData = localStorage.getItem(LOGIN_DATA_KEY);
      if (!storedData) {
        throw new Error('No wallet found');
      };

      const walletData = JSON.parse(storedData);
      const privateKey = await decryptData(walletData.vault, password);
      
      resetFailedAttempts(); 
      return privateKey;
    } catch (error) {
      if (error.message.includes('Invalid password') || error.message.includes('decrypt')) {
        recordFailedAttempt();
      };
      throw error;
    };
  }, [decryptData, checkLockout, recordFailedAttempt, resetFailedAttempts]);

  const saveSession = useCallback((privateKey, address) => {
    try {
      const sessionData = {
        vault: btoa(unescape(encodeURIComponent(privateKey))),
        address: address,
        expiry: Date.now() + (30 * 60 * 1000)
      };
      
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      return true;
    } catch (error) {
      console.error('Error saving session:', error);
      return false;
    };
  }, []);

  const loadSession = useCallback(() => {
    try {
      const sessionData = sessionStorage.getItem(SESSION_KEY);
      if (!sessionData) return null;

      const parsed = JSON.parse(sessionData);
      
      if (Date.now() > parsed.expiry) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      };

      const privateKey = decodeURIComponent(escape(atob(parsed.vault)));
      
      return { privateKey, address: parsed.address };
    } catch (error) {
      console.error('Error loading session:', error);
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
  }, []);

  const hasWallet = useCallback(() => {
    return localStorage.getItem(LOGIN_DATA_KEY) !== null;
  }, []);

  const getWalletInfo = useCallback(() => {
    try {
      const storedInfo = localStorage.getItem(WALLET_INFO_KEY);
      return storedInfo ? JSON.parse(storedInfo) : null;
    } catch (error) {
      console.error('Error getting wallet info:', error);
      return null;
    };
  }, []);

  const clearWallet = useCallback(() => {
    localStorage.removeItem(LOGIN_DATA_KEY);
    localStorage.removeItem(WALLET_INFO_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    resetFailedAttempts();
  }, [resetFailedAttempts]);

  return {
    saveWallet,
    loadWallet,
    saveSession,
    loadSession,
    clearSession,
    hasWallet,
    getWalletInfo,
    clearWallet
  };
};