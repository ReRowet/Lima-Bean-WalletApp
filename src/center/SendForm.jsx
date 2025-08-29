import React, { useState, useEffect } from 'react';
import useSecureWallet from '../hooks/useSecureWallet.js';
import { fetchWalletNonce, submitTransaction, fetchPendingTxs, fetchWalletBalance } from '../hooks/useApi.js';
import { signTransaction } from '../hooks/useSigning.js';
import './SendForm.css';

const SendForm = () => {
    const [sendData, setSendData] = useState({
        recipient: '',
        amount: '',
        gassFee: '0.00002',
    });
    const [nonce, setNonce] = useState(null);
    const [status, setStatus] = useState(null);
    const [error, setError] = useState('');
    const [balance, setBalance] = useState(0);
    
    const { recipient, amount, gassFee } = sendData;
    const { wallet, getPrivateKey } = useSecureWallet();

    useEffect(() => {
        const fetchData = async () => {
            if (wallet?.address) {
                try {
                    const balanceData = await fetchWalletBalance(wallet.address);
                    setBalance(balanceData);
                    
                    const [confirmed, pending] = await Promise.all([
                        fetchWalletNonce(wallet.address),
                        fetchPendingTxs(wallet.address),
                    ]);
                    const pendingCount = Array.isArray(pending) ? pending.length : 0;
                    setNonce(confirmed + pendingCount);
                } catch (err) {
                    setError({ type: 'error', message: `Failed to load data: ${err.message}` });
                };
            };
        };
        
        fetchData();
    }, [wallet]);

    const handleChange = (e) => {
        setSendData(prevData => ({
            ...prevData,
            [e.target.name]: e.target.value
        }));
        
        if (error) setError('');
    };

    const validateForm = () => {
        const trimmedRecipient = recipient.trim();
        const amountNum = Number(amount);
        const gasFeeNum = Number(gassFee);

        if (!trimmedRecipient.startsWith("BEANX:0x") || trimmedRecipient.length !== 48) {
            return { valid: false, message: 'Invalid recipient address! Must start with "BEANX:0x" and be 48 characters long.' };
        };

        if (!amount || isNaN(amountNum) || amountNum <= 0) {
            return { valid: false, message: 'Amount must be a positive number.' };
        };

        if (amountNum < 0.000001) {
            return { valid: false, message: 'Amount must be ≥ 0.000001 BEAN.' };
        };

        if (!/^\d+(\.\d{1,6})?$/.test(amount)) {
            return { valid: false, message: 'Amount can have maximum 6 decimal places.' };
        };

        if (amountNum > balance) {
            return { valid: false, message: `Insufficient balance. You have ${balance} BEAN.` };
        };

        if (!gassFee || isNaN(gasFeeNum) || gasFeeNum <= 0) {
            return { valid: false, message: 'Gas fee must be a positive number.' };
        };

        if (gasFeeNum < 0.000001) {
            return { valid: false, message: 'Gas fee must be ≥ 0.000001 BEAN.' };
        };

        if (!/^\d+(\.\d{1,6})?$/.test(gassFee)) {
            return { valid: false, message: 'Gas fee can have maximum 6 decimal places.' };
        };

        const totalCost = amountNum + gasFeeNum;
        if (totalCost > balance) {
            return { valid: false, message: `Total cost (amount + gas fee) exceeds your balance. You need ${totalCost} BEAN but have ${balance} BEAN.` };
        };

        return { valid: true };
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const validation = validateForm();
        if (!validation.valid) {
            setError(validation.message);
            return;
        };

        if (nonce === null) {
            setError('Nonce not loaded. Please wait...');
            return;
        };

        try {
            setStatus('Processing transaction...');

            const txData = {
                from: wallet.address,
                to: recipient.trim(),
                amount: Number(amount),
                gasFee: Math.round(Number(gassFee) * 1_000_000),
                publicKeyHex: wallet.publicKey,
                type: 'transfer',
                meta: null,
            };

            console.log('Transaction data:', txData);
            
            const privateKey = await getPrivateKey();
            const signing = await signTransaction(txData, privateKey, nonce);
            const response = await submitTransaction(signing.txHash, signing.signedTx);

            console.log('Transaction response:', signing, response);
            
            setStatus('Transaction submitted successfully!');
            
            setSendData({
                recipient: '',
                amount: '',
                gassFee: '0.00002',
            });

        } catch (err) {
            console.error('Transaction error:', err);
            setError(`Transaction failed: ${err.message}`);
            setStatus(null);
        };
    };

    return (
        <div className="sendform-container">
            <div className="sendform-card">
                <div className="sendform-title">
                    Send Bean
                </div>

                <form onSubmit={handleSubmit} className="sendform-input">
                    <div className="input-group">
                        <label className="input-label">Recipient Address</label>
                        <input
                            onChange={handleChange}
                            value={recipient}
                            name="recipient"
                            type="text"
                            className="recipient"
                            placeholder='BEANX:0x...'
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Amount (BEAN)</label>
                        <input
                            onChange={handleChange}
                            value={amount}
                            name="amount"
                            type="text"
                            className="amount"
                            placeholder='0.000000'
                            required
                        />
                        <div className="input-hint">Minimum: 0.000001 BEAN</div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Gas Fee (BEAN)</label>
                        <input
                            onChange={handleChange}
                            value={gassFee}
                            name="gassFee"
                            type="text"
                            className="gassFee"
                            placeholder='0.00002'
                            required
                        />
                        <div className="input-hint">Minimum: 0.000001 BEAN</div>
                    </div>

                    {status && (
                        <div className={`status-message ${status.includes('success') ? 'success' : 'info'}`}>
                            {status}
                        </div>
                    )}
                    
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <button 
                        type="submit" 
                        className="submit-button"
                        disabled={!wallet?.address || nonce === null}
                    >
                        {!wallet?.address ? 'Wallet not loaded' : 
                         nonce === null ? 'Loading...' : 'Send BEAN'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SendForm;