import React, { createContext, useContext, useRef } from 'react';
import useSecureWallet from '../hooks/useSecureWallet';

const WalletContext = createContext();

export const WalletProvider = ({ children, onWalletEvent }) => {
  const walletHook = useSecureWallet();
  const lastEventRef = useRef(null);

  const enhancedActions = {
    loginWithPrivateKey: async (privateKey, password, rememberMe = false) => {
      const result = await walletHook.loginWithPrivateKey(privateKey, password, rememberMe);
      if (result.success && onWalletEvent) {
        onWalletEvent('login', result, walletHook.wallet);
      };
      return result;
    },

    createWallet: async (privateKey, password) => {
      const result = await walletHook.createWallet(privateKey, password);
      if (result.success && onWalletEvent) {
        onWalletEvent('create', result, walletHook.wallet);
      };
      return result;
    },

    unlockWallet: async (password) => {
      const result = await walletHook.unlockWallet(password);
      if (result.success && onWalletEvent) {
        onWalletEvent('unlock', result, walletHook.wallet);
      }
      return result;
    },

    lockWallet: () => {
      walletHook.lockWallet();
      if (onWalletEvent) onWalletEvent('lock', null, walletHook.wallet);
    },

    clearWallet: () => {
      walletHook.clearWallet();
      if (onWalletEvent) onWalletEvent('clear', null, null);
    }
  };

  const value = {
    wallet: walletHook.wallet,
    loading: walletHook.loading,
    error: walletHook.error,
    hasWallet: walletHook.hasWallet,
    walletInfo: walletHook.walletInfo,
    ...enhancedActions
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};