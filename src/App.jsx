import React, { useState, useEffect } from 'react';
import AppRouter from './routers/AppRouter.jsx';
import { WalletProvider } from './routers/WalletContext.jsx';
import { BrowserRouter } from 'react-router-dom';
import './App.css'


function App() {
  const [authState, setAuthState] = useState({
    isLogin: null,
    isCreate: null,
    isImport: null
  });

  const handleWalletEvent = (eventType, result, walletData) => {
    console.log('Wallet Event:', eventType, result, walletData);

    switch (eventType) {
      case 'login':
        console.log('User logged in successfully');
        break;
      case 'create':
        console.log('New wallet created');
        break;
      case 'unlock':
        console.log('Wallet unlocked');
        break;
      case 'lock':
        console.log('Wallet locked');
        break;
      case 'clear':
        console.log('Wallet cleared');
        break;
      default:
        break;
    }
  };

  const onLogin = (result) => {
    console.log(result);
    setAuthState(prevState => ({
      ...prevState,
      isLogin: result
    }));
  };

  const onCreate = (formData) => {
    console.log(formData);
    setAuthState(prevState => ({
      ...prevState,
      isCreate: formData
    }));
  };

  const onImport = (importData) => {
    console.log(importData);
    setAuthState(prevState => ({
      ...prevState,
      isImport: importData
    }));
  };

  return (
    <WalletProvider
      handleWalletEvent={handleWalletEvent}
    >
      <BrowserRouter>
        <div className="app">
          <AppRouter
            onLogin={onLogin}
            onCreate={onCreate}
            onImport={onImport}
            authState={authState}
          />
        </div>
      </BrowserRouter>
    </WalletProvider>
  )
};

export default App; 