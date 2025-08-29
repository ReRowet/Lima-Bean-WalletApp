import React, { useState } from 'react';
import { FaPlusCircle, FaCoins } from 'react-icons/fa';
import { RiTokenSwapLine } from 'react-icons/ri';
import { MdSettings } from 'react-icons/md';
import { BsFillSendArrowDownFill, BsFillSendArrowUpFill } from 'react-icons/bs';
import { useNavigate, useLocation } from 'react-router-dom';
import './LeftCardNav.css';

const LeftCardNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Mendapatkan activeButton dari URL path
  const getActiveButtonFromPath = () => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1] || 'dashboard';
  };

  const [activeButton, setActiveButton] = useState(getActiveButtonFromPath());

  const handleButtonClick = (buttonName) => {
    setActiveButton(buttonName);
    if (buttonName === 'send') {
      navigate('/dashboard');
    } else {
      navigate(`/dashboard/${buttonName}`);
    }
  };

  // Array untuk mapping button agar code lebih clean
  const navItems = [
    {
      key: 'send',
      icon: <BsFillSendArrowUpFill className="send-button" />,
      title: 'Send',
      className: 'send'
    },
    {
      key: 'receive',
      icon: <BsFillSendArrowDownFill className="receive-button" />,
      title: 'Receive',
      className: 'receive'
    },
    {
      key: 'swap',
      icon: <RiTokenSwapLine className="swap-button" />,
      title: 'Swap',
      className: 'swap'
    },
    {
      key: 'mint',
      icon: <FaPlusCircle className="mint-button" />,
      title: 'Mint',
      className: 'mint'
    },
    {
      key: 'mytoken',
      icon: <FaCoins className="mytoken-button" />,
      title: 'My Token',
      className: 'mytoken'
    },
    {
      key: 'setting',
      icon: <MdSettings className="setting-button" />,
      title: 'Setting',
      className: 'setting'
    }
  ];

  return (
    <div className="leftcardnav-container">
      {navItems.map((item) => (
        <div
          key={item.key}
          className={`${item.className} ${activeButton === item.key ? 'active' : ''}`}
          onClick={() => handleButtonClick(item.key)}
        >
          <div>{item.icon}</div>
          <div className={`title-${item.className}-button`}>{item.title}</div>
        </div>
      ))}
    </div>
  );
};

export default LeftCardNav;