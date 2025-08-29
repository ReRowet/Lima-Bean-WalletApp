import React, { useState, useEffect } from 'react';
import { utils } from '@noble/secp256k1';
import { bytesToHex } from '@noble/hashes/utils';
import { GoCopy } from 'react-icons/go';
import { MdOutlineVisibility } from 'react-icons/md';
import { MdOutlineVisibilityOff } from 'react-icons/md';
import { useWallet } from '../routers/WalletContext';
import { useNavigate } from 'react-router-dom';
import './CreateWallet.css';

const CreateWallet = ({ onCreate }) => {
    const navigate = useNavigate();
    const { createWallet, loading } = useWallet();
    const [formData, setFormData] = useState({
        privateKey: '',
        password: '',
        confirmPassword: ''
    });

    const [error, setError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [confirmPasswordError, setConfirmPasswordError] = useState('');
    const [passwordStrength, setPasswordStrength] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConPassword, setShowConPassword] = useState(false);
    const [copied, setCopied] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const toggleConPasswordVisibility = () => {
        setShowConPassword(!showConPassword);
    };

    const validatePassword = (password) => {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        return password.length >= minLength &&
            hasUpperCase &&
            hasLowerCase &&
            hasNumbers &&
            hasSpecial;
    };

    const checkPasswordStrength = (password) => {
        if (password.length === 0) return '';

        let strength = 0;

        if (password.length >= 8) strength++;

        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;

        if (/\d/.test(password)) strength++;

        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

        if (strength <= 2) return 'Weak';
        if (strength === 3) return 'Average';
        return 'Strong';
    };

    useEffect(() => {
        const generatePrivateKey = () => {
            const raw = utils.randomPrivateKey();
            const hex = bytesToHex(raw);
            setFormData(prev => ({ ...prev, privateKey: hex }));
        };
        generatePrivateKey();
    }, []);

    useEffect(() => {
        if (formData.password.length > 0) {
            if (formData.password.length < 8) {
                setPasswordError('Password must have at least 8 characters');
            } else {
                setPasswordError('');
            }

            const strength = checkPasswordStrength(formData.password);
            setPasswordStrength(strength);
        } else {
            setPasswordError('');
            setPasswordStrength('');
        }

        if (formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword) {
            setConfirmPasswordError('Passwords do not match');
        } else {
            setConfirmPasswordError('');
        }
    }, [formData.password, formData.confirmPassword]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validatePassword(formData.password)) {
            setError('Password must have one unique character');
            return;
        };

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        };

        if (!formData.password) {
            setError("Password is required");
            return;
        };

        if (loading) return;

        const result = await createWallet(formData.privateKey, formData.password);
        
        navigate('/loading');

        if (result.success) {

            console.log('Wallet created! Address:', result.address);
        };

        setError('');
        try {
            const { getPublicKey } = await import('@noble/secp256k1');
            const pubKeyHex = bytesToHex(getPublicKey(formData.privateKey));
            const walletAddress = `BEANX:${pubKeyHex.slice(0, 40)}`;

            await fetch(`https://limabean.xyz/api/nonce/${walletAddress}`);

            if (onCreate) {
                onCreate(formData, true);
            };



        } catch (error) {
            console.error('Wallet creation error:', error);
            setError('Failed to create wallet. Please try again.');
        };

    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(formData.privateKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getStrengthClass = () => {
        switch (passwordStrength) {
            case 'Weak': return 'password-strength-weak';
            case 'Average': return 'password-strength-average';
            case 'Strong': return 'password-strength-strong';
            default: return '';
        }
    };
    return (
        <div className='generate-form-card-container'>
            <form onSubmit={handleSubmit} className='generate-form-card'>
                <h2 className='form-title'>Create New Wallet</h2>

                <div className='private-key-section'>
                    <label className='private-key-label'>This is your Private Key</label>
                    <p className='private-key-description'>
                        Save this key securely. It cannot be recovered if lost.
                    </p>
                    <div className='private-key-display' onClick={copyToClipboard}>
                        <div className='private-key-text'>
                            {formData.privateKey}
                        </div>
                        <div className='copy-button-container'>
                            <GoCopy className='copy-button' />
                            <span className='copy-tooltip'>{copied ? 'Copied!' : 'Copy'}</span>
                        </div>
                    </div>
                    {copied && <div className='copy-feedback'>Private key copied to clipboard!</div>}
                </div>

                <div className='form-divider'></div>

                <div className='password-section'>
                    <div className='input-group'>
                        <label className='input-label'>Create a new password</label>
                        <div className='input-container'>
                            <input
                                className='input-form'
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter a strong password"
                                required
                            />
                            <button
                                type="button"
                                onClick={togglePasswordVisibility}
                                className="toggle-button"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <MdOutlineVisibility /> : <MdOutlineVisibilityOff />}
                            </button>
                        </div>
                        {passwordError && <div className='error-message'>{passwordError}</div>}
                        {passwordStrength && (
                            <div className={`password-strength ${getStrengthClass()}`}>
                                Password strength: {passwordStrength}
                            </div>
                        )}
                    </div>

                    <div className='input-group'>
                        <label className='input-label'>Confirm Password</label>
                        <div className='input-container'>
                            <input
                                className='input-form'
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
                                className="toggle-button"
                                aria-label={showConPassword ? 'Hide password' : 'Show password'}
                            >
                                {showConPassword ? <MdOutlineVisibility /> : <MdOutlineVisibilityOff />}
                            </button>
                        </div>
                        {confirmPasswordError && <div className='error-message'>{confirmPasswordError}</div>}
                    </div>
                </div>

                {error && <div className='error-message'>{error}</div>}
                <div className='form-divider'></div>

                <button disabled={loading} type="submit" className='submit-button'>Create Wallet</button>
            </form>
        </div>
    );
};

export default CreateWallet;