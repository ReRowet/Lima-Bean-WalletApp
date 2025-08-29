import React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GhostBean from '../assets/GhostBean.png'
import { MdOutlineVisibility } from 'react-icons/md';
import { MdOutlineVisibilityOff } from 'react-icons/md';
import { useWallet } from '../routers/WalletContext';
import './Login.css'

const Login = ({onLogin}) => {
    const navigate = useNavigate();
    const { unlockWallet, error, loading } = useWallet();
    const [formData, setFormData] = useState({ password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [localError, setLocalError] = useState('');

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (localError) setLocalError('');
        if (error) setLocalError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.password) {
            setLocalError('Password is required');
            return;
        };

        const result = await unlockWallet(formData.password);
        navigate('/dashboard');
        

        if (result.success) {
            console.log('Login successful!');
            console.log('Wallet address:', result.address);
            onLogin(result);
            
        } else {
            setLocalError(result.error || 'Login failed');
        };
    };

    return (
        <div className="container-login">

            <div className="login-contener">

                <div className="login-content">
                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-tile">
                            <div className="login-title">
                                Your wallet is locked
                            </div>

                            <div className="login-sub-title">
                                Please re-enter your password.
                            </div>
                        </div>
                        <div className="input-password">
                            <label className="input-label-password">
                            </label>
                            <div className='input-container-login'>
                                <input
                                    className='input-login'
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="toggle-button-login"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    disabled={loading}
                                >
                                    {showPassword ? <MdOutlineVisibility /> : <MdOutlineVisibilityOff />}
                                </button>
                            </div>
                        </div>

                        {(error || localError) && (
                            <div className="error-message">
                                {error || localError}
                            </div>
                        )}

                        <div className="button-password">
                            <button
                                type='submit'
                                className="login-paswword-btn"
                                disabled={loading || !formData.password}
                            >
                                {loading ? 'Logging in...' : 'Login To Wallet'}
                            </button>
                        </div>
                    </form>
                </div>
                <div className="login-boarder-bottom"></div>
            </div>
        </div>
    );
};

export default Login;