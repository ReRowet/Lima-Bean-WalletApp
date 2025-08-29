import React, { useState } from 'react'
import { FaPlusCircle } from 'react-icons/fa';
import { FaCoins } from 'react-icons/fa';
import { RiTokenSwapLine } from 'react-icons/ri';
import { MdSettings } from 'react-icons/md';
import { BsFillSendArrowDownFill } from 'react-icons/bs';
import { BsFillSendArrowUpFill } from 'react-icons/bs';
import './LeftNavLogin.css';

const LeftNavLogin = () => {
  const [hoveredItem, setHoveredItem] = useState(null);

  const [disabledItems] = useState({
    send: true,
    receive: true,
    swap: true,
    mint: true,
    mytoken: true,
    setting: true
  });

  return (
    <div className="LeftNavLogin-container">
      <div 
        className={`send ${disabledItems.send ? 'disabled' : ''}`}
        onMouseEnter={() => setHoveredItem('send')}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <div>
          <BsFillSendArrowUpFill className="send-button" />
        </div>
        <div className="title-send-button">Send</div>
      </div>
      
      <div 
        className={`receive ${disabledItems.receive ? 'disabled' : ''}`}
        onMouseEnter={() => setHoveredItem('receive')}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <div>
          <BsFillSendArrowDownFill className="receive-button" />
        </div>
        <div className="title-receive-button">Receive</div>
      </div>
      
      <div 
        className={`swap ${disabledItems.swap ? 'disabled' : ''}`}
        onMouseEnter={() => setHoveredItem('swap')}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <div>
          <RiTokenSwapLine className="swap-button" />
        </div>
        <div className="title-swap-button">Swap</div>
      </div>
      
      <div 
        className={`mint ${disabledItems.mint ? 'disabled' : ''}`}
        onMouseEnter={() => setHoveredItem('mint')}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <div>
          <FaPlusCircle className="mint-button" />
        </div>
        <div className="title-mint-button">Mint</div>
      </div>
      
      <div 
        className={`mytoken ${disabledItems.mytoken ? 'disabled' : ''}`}
        onMouseEnter={() => setHoveredItem('mytoken')}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <div>
          <FaCoins className="mytoken-button" />
        </div>
        <div className="title-mytoken-butto">My Token</div>
      </div>
      
      <div 
        className={`setting ${disabledItems.setting ? 'disabled' : ''}`}
        onMouseEnter={() => setHoveredItem('setting')}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <div>
          <MdSettings className="setting-button" />
        </div>
        <div className="title-setting-button">setting</div>
      </div>
    </div>
  );
};

export default LeftNavLogin;