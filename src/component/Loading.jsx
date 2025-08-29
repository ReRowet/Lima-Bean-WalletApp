import React, { useState, useEffect } from 'react';
import GhostBean from '../assets/GhostBean.png';
import WalletBean from '../assets/WalletBean.png';
import SucessBean from '../assets/SucessBean.png';
import './Loading.css';

const LoadingAutoRefresh = ({ delay = 9000 }) => {
  const [timeLeft, setTimeLeft] = useState(Math.floor(delay / 1000));

  useEffect(() => {
    const countdownTimer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          clearInterval(countdownTimer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    const refreshTimer = setTimeout(() => {
      window.open('/dashboard', '_blank');
    }, delay);

    return () => {
      clearInterval(countdownTimer);
      clearTimeout(refreshTimer);
    };
  }, [delay]);

  return (
    <div className='loading-container'>
        <div className="loading-conten">
            <img src={GhostBean} alt="Ghost Bean" />
            <img src={WalletBean} alt="Wallet Bean" />
            <img src={SucessBean} alt="Success Bean" />
            <div className="countdown">{timeLeft}</div>
        </div>
    </div>
  );
};

export default LoadingAutoRefresh;