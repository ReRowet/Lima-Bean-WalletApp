import React, { useState, useEffect } from 'react';
import { AiFillSun } from 'react-icons/ai';
import { BsMoonStarsFill } from 'react-icons/bs';
import { FaGithub, FaTwitter, FaDiscord, FaTelegramPlane } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme ? 'dark' : 'light');
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    const initialTheme = savedTheme ? savedTheme === 'dark' : systemPrefersDark;
    setIsDark(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme ? 'dark' : 'light');
  }, []);

  return (
    <footer className="footer-card-container">
      <div className="footer-content">
        <button
          className="theme-toggle-button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <AiFillSun /> : <BsMoonStarsFill />}
        </button>

        <div className="herf-link">
          <a href="https://beanchain.io" className="beanchain-io" target="_blank" rel="noopener noreferrer">
            BeanChain.io
          </a>
          <a href="#" className="chain-link" target="_blank" rel="noopener noreferrer">
            Chain Link
          </a>
          <a href="#" className="privacy-policy" target="_blank" rel="noopener noreferrer">
            Privacy & Policy
          </a>
        </div>
        <div className="herf-link">
          <a onClick={()=>{navigate("/dashboard/about")}} className="about-limabean" >
            About LimaBean
          </a>
          <a href="#" className="community-info" target="_blank" rel="noopener noreferrer">
            Community & Info
          </a>
          <a href="#" className="terms-conditions" target="_blank" rel="noopener noreferrer">
            Terms & Conditions
          </a>
        </div>
        <div className="limabean">
          <span className="limaBean-wallet">
            © 2025 LimaBean Wallet | Powered by BeanChain
          </span>
        </div>
        <div className="img-media">
          <a href="https://x.com/theBeanChain" className="twitter" target="_blank" rel="noopener noreferrer">
            <FaTwitter className="twitter-icon" />
          </a>
          <a href="#" className="https://discord.gg/V4zuWNa7PU" target="_blank" rel="noopener noreferrer">
            <FaDiscord className="discord-icon" />
          </a>
          <a href="#" className="telegram" target="_blank" rel="noopener noreferrer">
            <FaTelegramPlane className="telegram-icon" />
          </a>
          <a href="https://github.com/BeanChain-Core" className="github" target="_blank" rel="noopener noreferrer">
            <FaGithub className="github-icon" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;