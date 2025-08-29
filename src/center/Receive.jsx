import React, { useState, useRef } from 'react';
import useSecureWallet from '../hooks/useSecureWallet';
import { QRCodeSVG } from 'qrcode.react';
import { toPng } from 'html-to-image';
import { FaCopy, FaCheck, FaDownload } from 'react-icons/fa';
import GhostBean from '../assets/GhostBean.png'; 
import './Receive.css';

const Receive = () => {
    const { wallet } = useSecureWallet();
    const [copied, setCopied] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const qrRef = useRef();

    const copyToClipboard = () => {
        if (wallet?.address) {
            navigator.clipboard.writeText(wallet.address);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        };
    };

    const downloadQRCode = async () => {
        if (qrRef.current && !isDownloading) {
            setIsDownloading(true);
            try {
                const dataUrl = await toPng(qrRef.current, {
                    backgroundColor: '#ffffff',
                    quality: 1.0,
                    pixelRatio: 3 
                });
                
                const link = document.createElement('a');
                link.href = dataUrl;
                link.download = `bean-wallet-address-${wallet.address.substring(0, 8)}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } catch (error) {
                console.error('Error downloading QR code:', error);
            } finally {
                setIsDownloading(false);
            };
        };
    };

    if (!wallet?.address) {
        return (
            <div className="receive-container">
                <div className="receive-card">
                    <div className="receive-error">
                        <h3>Wallet Not Connected</h3>
                        <p>Please connect your wallet to view receive address</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="receive-container">
            <div className="receive-card">
                <div className="receive-header">
                    <h2 className="receive-title">Receive BEAN</h2>
                    <p className="receive-subtitle">Scan QR code or copy address below</p>
                </div>

                <div className="qr-code-container">
                    <div className="qr-code-wrapper" ref={qrRef}>
                        <QRCodeSVG
                            value={wallet.address}
                            size={200}
                            level="H"
                            includeMargin={true}
                            className="qr-code"
                        />
                        <div className="qr-overlay">
                            <img 
                                src={GhostBean} 
                                alt="LimaBean Wallet" 
                                className="qr-logo-image"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="address-container">
                    <div className="address-display">
                        <code className="wallet-address">
                            {wallet.address}
                        </code>
                    </div>
                    
                    <div className="address-actions">
                        <button
                            onClick={copyToClipboard}
                            className="copy-button"
                            disabled={copied}
                        >
                            {copied ? <FaCheck /> : <FaCopy />}
                            {copied ? 'Copied!' : 'Copy Address'}
                        </button>
                        
                        <button
                            onClick={downloadQRCode}
                            className="download-button"
                            disabled={isDownloading}
                        >
                            <FaDownload />
                            {isDownloading ? 'Downloading...' : 'Download QR'}
                        </button>
                    </div>
                </div>

                <div className="receive-info">
                    <div className="info-item">
                        <h4>⚠️ Important</h4>
                        <ul>
                            <li>Only send BEAN tokens to this address</li>
                            <li>Ensure you're on the correct network (GhostNet)</li>
                            <li>Double-check the address before sending</li>
                            <li>This address is for receiving only</li>
                        </ul>
                    </div>
                </div>
            </div>

            {isDownloading && (
                <div className="download-feedback">
                    Preparing download...
                </div>
            )}
        </div>
    );
};

export default Receive;