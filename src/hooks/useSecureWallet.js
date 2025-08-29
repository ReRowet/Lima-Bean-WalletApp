import { useState, useCallback, useEffect, useRef } from 'react';
import { useWalletStorage } from './useWalletStorage';
import { useWalletUtils } from './useWalletUtils';

export const useSecureWallet = () => {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const autoLockTimer = useRef(null);
  const privateKeyRef = useRef(null);
  const sessionValidRef = useRef(false);

  const {
    saveWallet,
    loadWallet,
    saveSession,
    loadSession,
    clearSession,
    hasWallet,
    getWalletInfo,
    clearWallet: clearWalletStorage
  } = useWalletStorage();

  const {
    generatePublicKey,
    generateAddress,
    isValidPrivateKey,
    debugPrivateKey
  } = useWalletUtils();

  useEffect(() => {
    const setupAutoLock = () => {
      if (autoLockTimer.current) {
        clearTimeout(autoLockTimer.current);
      };

      if (wallet && !wallet.isLocked && privateKeyRef.current) {
        autoLockTimer.current = setTimeout(() => {
          console.log('🔒 Auto-locking wallet due to inactivity');
          handleLockWallet();
        }, 30 * 60 * 1000); 
      };
    };

    const resetTimer = () => {
      if (autoLockTimer.current && privateKeyRef.current) {
        clearTimeout(autoLockTimer.current);
        setupAutoLock();
      };
    };

    setupAutoLock();

    window.addEventListener('mousedown', resetTimer);
    window.addEventListener('keypress', resetTimer);
    window.addEventListener('scroll', resetTimer);
    window.addEventListener('touchstart', resetTimer);

    return () => {
      if (autoLockTimer.current) {
        clearTimeout(autoLockTimer.current);
      };
      window.removeEventListener('mousedown', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      window.removeEventListener('scroll', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [wallet]);

  useEffect(() => {
    const initFromSession = async () => {
      const session = loadSession();
      if (session) {
        try {
          const publicKey = await generatePublicKey(session.privateKey);
          const address = generateAddress(publicKey);

          if (address === session.address) {
            privateKeyRef.current = session.privateKey;
            sessionValidRef.current = true;

            setWallet({
              publicKey,
              address: session.address,
              isLocked: false,
              isTemporary: false,
              fromSession: true
            });
          } else {
            console.warn('Address mismatch, clearing invalid session');
            clearSession();
            privateKeyRef.current = null;
          };
        } catch (error) {
          console.warn('Invalid session, clearing:', error);
          clearSession();
          privateKeyRef.current = null;
        };
      };
    };

    initFromSession();
  }, [loadSession, clearSession, generatePublicKey, generateAddress]);

  useEffect(() => {
    return () => {
      privateKeyRef.current = null;
      sessionValidRef.current = false;
    };
  }, []);

  const getPrivateKey = useCallback(() => {
    if (!privateKeyRef.current) {
      throw new Error('Private key not available. Wallet may be locked or not initialized.');
    };
    
    if (!sessionValidRef.current) {
      throw new Error('Session expired. Please login again.');
    };

    return privateKeyRef.current;
  }, []);

  const hasPrivateKeyAccess = useCallback(() => {
    return !!privateKeyRef.current && sessionValidRef.current;
  }, []);

  const loginWithPrivateKey = useCallback(async (privateKey, password, rememberMe = false) => {
    setLoading(true);
    setError(null);

    try {
      const cleanedKey = privateKey.trim().toLowerCase();

      const isValid = await debugPrivateKey(cleanedKey);
      if (!isValid) {
        throw new Error('Invalid private key format. Must be 64 hex characters (0-9, a-f)');
      };

      const publicKey = await generatePublicKey(cleanedKey);
      const address = generateAddress(publicKey);

      if (rememberMe) {
        await saveWallet(cleanedKey, password, address);
      };

      saveSession(cleanedKey, address);

      privateKeyRef.current = cleanedKey;
      sessionValidRef.current = true;

      setWallet({
        publicKey,
        address,
        isLocked: false,
        isTemporary: !rememberMe,
        fromSession: false
      });

      return { success: true, address };
    } catch (err) {
      privateKeyRef.current = null;
      sessionValidRef.current = false;
      
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    };
  }, [debugPrivateKey, generatePublicKey, generateAddress, saveWallet, saveSession]);

  const createWallet = useCallback(async (privateKey, password) => {
    return loginWithPrivateKey(privateKey, password, true);
  }, [loginWithPrivateKey]);

  const unlockWallet = useCallback(async (password) => {
    setLoading(true);
    setError(null);

    try {
      const privateKey = await loadWallet(password);
      const cleanedKey = privateKey.trim().toLowerCase();

      const publicKey = await generatePublicKey(cleanedKey);
      const address = generateAddress(publicKey);

      saveSession(cleanedKey, address);

      privateKeyRef.current = cleanedKey;
      sessionValidRef.current = true;

      setWallet({
        publicKey,
        address,
        isLocked: false,
        isTemporary: false,
        fromSession: false
      });

      return { success: true, address };
    } catch (err) {
      privateKeyRef.current = null;
      sessionValidRef.current = false;
      
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, [loadWallet, generatePublicKey, generateAddress, saveSession]);

  const handleLockWallet = useCallback(() => {
    privateKeyRef.current = null;
    sessionValidRef.current = false;
    
    clearSession();
    setWallet(prev => prev ? { 
      ...prev, 
      isLocked: true
    } : null);
    setError(null);
  }, [clearSession]);

  const handleClearWallet = useCallback(() => {
    privateKeyRef.current = null;
    sessionValidRef.current = false;
    
    clearWalletStorage();
    setWallet(null);
    setError(null);
  }, [clearWalletStorage]);

  const getWalletData = useCallback(() => {
    if (!wallet) {
      return { 
        isLocked: true, 
        exists: false,
        hasPrivateKeyAccess: false
      };
    };

    const hasAccess = hasPrivateKeyAccess();

    return {
      ...(hasAccess ? { hasPrivateKey: true } : { hasPrivateKey: false }),
      publicKey: wallet.publicKey,
      address: wallet.address,
      isLocked: !hasAccess,
      isTemporary: wallet.isTemporary, 
      fromSession: wallet.fromSession,
      hasPrivateKeyAccess: hasAccess
    };
  }, [wallet, hasPrivateKeyAccess]);

  return {
    wallet: getWalletData(),
    getPrivateKey,
    hasPrivateKeyAccess,
    loading,
    error,
    hasWallet: hasWallet(),
    walletInfo: getWalletInfo(),
    loginWithPrivateKey,
    createWallet,
    unlockWallet,
    lockWallet: handleLockWallet,
    clearWallet: handleClearWallet
  };
};

export default useSecureWallet;