import React, { useState } from 'react';
import { GoCopy } from 'react-icons/go';
import { MdOutlineVisibility, MdOutlineVisibilityOff } from 'react-icons/md';
import useSecureWallet from '../hooks/useSecureWallet.js';
import './BackupWallet.css'; 

const BackupWallet = () => {
    const { unlockWallet, getPrivateKey, loading } = useSecureWallet();
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    });
    const [privateKey, setPrivateKey] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConPassword, setShowConPassword] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const toggleConPasswordVisibility = () => {
        setShowConPassword(!showConPassword);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        };

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        };

        if (loading) return;
        
        try {
            const result = unlockWallet(formData.password);

            if (result.success) {
                console.log('Unlock success!');
            } else {
                console.error('Unlock failed:', result.error);
            };

            const privateKey = getPrivateKey();
            console.log('Private key for backup:', privateKey.substring(0, 10) + '...');
            setPrivateKey(privateKey)
        } catch (error) {
            alert('Cannot access private key: ' + error.message);
        };
    };

    const copyToClipboard = () => {
        if (!privateKey) return;

        navigator.clipboard.writeText(privateKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="backup-wallet">
            <div className="backup-wallet__container">
                <h1 className="backup-wallet__title">Backup Wallet</h1>

                <p className="backup-wallet__description">
                    Please enter your password to reveal your private key. Keep this key secure and never share it with anyone.
                </p>

                {privateKey ? (
                    <div className="backup-wallet__key-section">
                        <div className="backup-wallet__key-display" onClick={copyToClipboard}>
                            <div className="backup-wallet__key-text">
                                {privateKey}
                            </div>
                            <div className="backup-wallet__copy-container">
                                <GoCopy className="backup-wallet__copy-icon" />
                                <span className="backup-wallet__copy-tooltip">
                                    {copied ? 'Copied!' : 'Copy to clipboard'}
                                </span>
                            </div>
                        </div>

                        {copied && (
                            <div className="backup-wallet__copy-feedback">
                                Private key copied to clipboard!
                            </div>
                        )}

                        <div className="backup-wallet__warning">
                            <strong>Warning:</strong> Never disclose this private key. Anyone with your private key can access your funds.
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="backup-wallet__form">
                        <div className="backup-wallet__input-group">
                            <label className="backup-wallet__label">Enter your password</label>
                            <div className="backup-wallet__input-container">
                                <input
                                    className="backup-wallet__input"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="backup-wallet__toggle-btn"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <MdOutlineVisibility /> : <MdOutlineVisibilityOff />}
                                </button>
                            </div>
                        </div>

                        <div className="backup-wallet__input-group">
                            <label className="backup-wallet__label">Confirm Password</label>
                            <div className="backup-wallet__input-container">
                                <input
                                    className="backup-wallet__input"
                                    type={showConPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={toggleConPasswordVisibility}
                                    className="backup-wallet__toggle-btn"
                                    aria-label={showConPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showConPassword ? <MdOutlineVisibility /> : <MdOutlineVisibilityOff />}
                                </button>
                            </div>
                        </div>

                        {error && <div className="backup-wallet__error">{error}</div>}

                        <button type="submit" className="backup-wallet__submit-btn">
                            Reveal Private Key
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default BackupWallet;