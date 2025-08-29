import React, { useState, useEffect } from 'react'
import { useSecureWallet } from '../hooks/useSecureWallet.js'
import { fetchMyTokens, fetchLayer2Nonce, submitTransaction } from '../hooks/useApi.js'
import { signTransaction } from '../hooks/useSigning.js'
import './MyToken.css'

const MyToken = () => {
    const { wallet, getPrivateKey } = useSecureWallet();
    const [myTokens, setMyTokens] = useState([]);
    const [filteredTokens, setFilteredTokens] = useState([]);
    const [status, setStatus] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedToken, setSelectedToken] = useState(null);
    const [tokenHolders, setTokenHolders] = useState([]);
    const [activeTab, setActiveTab] = useState('');
    const [sendData, setSendData] = useState({ 
        recipient: '', 
        amount: '', 
        gasFee: '0.00002' 
    });
    const [burnData, setBurnData] = useState({ 
        amount: '', 
        gasFee: '0.00002' 
    });
    const [isLoading, setIsLoading] = useState(false);
    const [showGasFeeForm, setShowGasFeeForm] = useState(false);
    const [customGasFee, setCustomGasFee] = useState('0.00002');
    const [isLoadingHolders, setIsLoadingHolders] = useState(false);

    const getCookie = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    };

    const setCookie = (name, value, minutes) => {
        const date = new Date();
        date.setTime(date.getTime() + (minutes * 60 * 1000));
        const expires = `expires=${date.toUTCString()}`;
        document.cookie = `${name}=${value};${expires};path=/`;
    };

    useEffect(() => {
        const loadTokens = async () => {
            if (!wallet?.address) return; 

            try {
                const data = await fetchMyTokens(wallet.address);
                console.log(data)
                if (Array.isArray(data)) {
                    setMyTokens(data);
                    setFilteredTokens(data);
                    setCookie('lastTokenUpdate', Date.now().toString(), 10);
                } else {
                    setStatus({ type: 'error', message: 'Failed to load tokens' });
                };
            } catch (err) {
                console.error('Error loading tokens:', err);
                setStatus({ type: 'error', message: 'Server error while fetching tokens' });
            };
        };

        const lastUpdate = getCookie('lastTokenUpdate');
        const tenMinutes = 10 * 60 * 1000;
        
        if (!lastUpdate || (Date.now() - parseInt(lastUpdate)) > tenMinutes) {
            loadTokens();
        };

        const intervalId = setInterval(loadTokens, tenMinutes);

        return () => clearInterval(intervalId);
    }, [wallet]);

    useEffect(() => {
        const loadTokenHolders = async () => {
            if (!selectedToken?.tokenHash) return;

            setIsLoadingHolders(true);
            try {
                const response = await fetch(`https://limabean.xyz/api/${selectedToken.tokenHash}/holders`);
                
                if (response.ok) {
                    const holdersData = await response.json();
                    setTokenHolders(Array.isArray(holdersData) ? holdersData : []);
                } else {
                    setTokenHolders([]);
                    console.warn('Failed to fetch token holders');
                };
            } catch (err) {
                console.error('Error fetching token holders:', err);
                setTokenHolders([]);
            } finally {
                setIsLoadingHolders(false);
            };
        };

        loadTokenHolders();
    }, [selectedToken]);

    const handleSearch = (e) => {
        e.preventDefault();
        const query = searchQuery.toLowerCase().trim();

        if (!query) {
            setFilteredTokens(myTokens);
            setStatus(null);
            return;
        };

        const filtered = myTokens.filter(token =>
            token.token.toLowerCase().includes(query) ||
            token.symbol.toLowerCase().includes(query) ||
            (token.tokenHash && token.tokenHash.toLowerCase().includes(query))
        );

        setFilteredTokens(filtered);
        
        if (filtered.length === 0) {
            setStatus({ type: 'error', message: 'No tokens found matching your search' });
        } else {
            setStatus(null);
        };
    };

    const handleTokenSelect = async (token) => {
        setSelectedToken(token);
        setActiveTab('');
        setSendData({ recipient: '', amount: '', gasFee: '0.00002' });
        setBurnData({ amount: '', gasFee: '0.00002' });
        setShowGasFeeForm(false);
        setCustomGasFee('0.00002');
        setTokenHolders([]);
    };

    const handleGasFeeChange = (e, isSend = true) => {
        const value = e.target.value;
        setCustomGasFee(value);
        
        if (isSend) {
            setSendData(prev => ({ ...prev, gasFee: value }));
        } else {
            setBurnData(prev => ({ ...prev, gasFee: value }));
        };
    };

    const applyCustomGasFee = (isSend = true) => {
        if (isSend) {
            setSendData(prev => ({ ...prev, gasFee: customGasFee }));
        } else {
            setBurnData(prev => ({ ...prev, gasFee: customGasFee }));
        };

        setShowGasFeeForm(false);
    };

    const handleSend = async () => {
        if (!sendData.recipient || !sendData.amount || !sendData.gasFee) {
            setStatus({ type: 'error', message: 'Please fill out all fields.' });
            return;
        };

        if (!validateAddress(sendData.recipient)) {
            setStatus({ type: 'error', message: 'Invalid recipient address format.' });
            return;
        };

        if (parseFloat(sendData.amount) > parseFloat(selectedToken.balance)) {
            setStatus({ type: 'error', message: 'Insufficient token balance.' });
            return;
        };

        setIsLoading(true);
        setStatus(null);

        try {
            const privateKey = await getPrivateKey();
            let layer2Nonce = 0;
            
            try {
                const fetchedNonce = await fetchLayer2Nonce(wallet.address);
                if (typeof fetchedNonce === 'number' && fetchedNonce >= 0) {
                    layer2Nonce = fetchedNonce;
                }
            } catch (err) {
                console.warn('⚠️ Failed to fetch Layer2 nonce, using 0 as fallback.');
            };

            const txData = {
                from: wallet.address,
                to: sendData.recipient,
                amount: parseFloat(sendData.amount),
                gasFee: Math.round(parseFloat(sendData.gasFee) * 1000000),
                publicKeyHex: wallet.publicKey,
                type: 'token',
                meta: JSON.stringify({
                    tokenHash: selectedToken.tokenHash,
                    amount: parseFloat(sendData.amount),
                }),
            };

            const { txHash, signedTx } = await signTransaction(txData, privateKey, layer2Nonce);

            try {
                const response = await submitTransaction(txHash, signedTx);
                
                if (response && response.success) {
                    setStatus({ 
                        type: 'success', 
                        message: `Successfully sent ${sendData.amount} ${selectedToken.symbol} to ${sendData.recipient}` 
                    });
                } else {
                    throw new Error(response?.message || 'Transaction failed');
                };
            } catch (submitError) {
                throw new Error(submitError.message || 'Failed to submit transaction');
            };

            setSendData({ recipient: '', amount: '', gasFee: '0.00002' });
            setActiveTab('');
            setCustomGasFee('0.00002');

        } catch (err) {
            console.error('Send error:', err);
            setStatus({ 
                type: 'error', 
                message: err.message || 'Failed to send tokens. Please try again.' 
            });
        } finally {
            setIsLoading(false);
        };
    };

    const handleBurn = async () => {
        if (!burnData.amount || !burnData.gasFee) {
            setStatus({ type: 'error', message: 'Please fill out all fields.' });
            return;
        };

        if (parseFloat(burnData.amount) > parseFloat(selectedToken.balance)) {
            setStatus({ type: 'error', message: 'Insufficient token balance.' });
            return;
        };

        setIsLoading(true);
        setStatus(null);

        try {
            const privateKey = await getPrivateKey();
            let layer2Nonce = 0;
            
            try {
                const fetchedNonce = await fetchLayer2Nonce(wallet.address);
                if (typeof fetchedNonce === 'number' && fetchedNonce >= 0) {
                    layer2Nonce = fetchedNonce;
                };
            } catch (err) {
                console.warn('⚠️ Failed to fetch Layer2 nonce, using 0 as fallback.');
            };

            const txData = {
                from: wallet.address,
                to: "BEANX:0xBURNTOKEN",
                amount: parseFloat(burnData.amount),
                gasFee: Math.round(parseFloat(burnData.gasFee) * 1000000),
                publicKeyHex: wallet.publicKey,
                type: 'token',
                meta: JSON.stringify({
                    tokenHash: selectedToken.tokenHash,
                    amount: parseFloat(burnData.amount),
                    execute: 'burn',
                }),
            };

            const { txHash, signedTx } = await signTransaction(txData, privateKey, layer2Nonce);

            try {
                const response = await submitTransaction(txHash, signedTx);
                
                if (response && response.success) {
                    setStatus({ 
                        type: 'success', 
                        message: `Successfully burned ${burnData.amount} ${selectedToken.symbol}` 
                    });
                } else {
                    throw new Error(response?.message || 'Transaction failed');
                }
            } catch (submitError) {
                throw new Error(submitError.message || 'Failed to submit transaction');
            };

            setBurnData({ amount: '', gasFee: '0.00002' });
            setActiveTab('');
            setCustomGasFee('0.00002');

        } catch (err) {
            console.error('Burn error:', err);
            setStatus({ 
                type: 'error', 
                message: err.message || 'Failed to burn tokens. Please try again.' 
            });
        } finally {
            setIsLoading(false);
        };
    };

    const closeForm = () => {
        setActiveTab('');
        setSendData({ recipient: '', amount: '', gasFee: '0.00002' });
        setBurnData({ amount: '', gasFee: '0.00002' });
        setShowGasFeeForm(false);
        setCustomGasFee('0.00002');
    };

    const validateAddress = (address) => {
        return address.startsWith("BEANX:0x") && address.length === 48;
    };

    const formatAddress = (address) => {
        if (!address) return '';
        return `${address.substring(0, 8)}...${address.substring(address.length - 6)}`;
    };

    return (
        <div className="my-token-container">
            <div className="my-token-title">
                My Tokens
            </div>

            <div className="search-section">
                <form onSubmit={handleSearch} className="search-form">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name, symbol, or hash..."
                        className="search-input"
                    />
                    <button type="submit" className="search-button">
                        Search
                    </button>
                </form>
                <div className="search-hint">
                    {myTokens.length} token(s) found in your wallet
                </div>
            </div>

            {status && (
                <div className={`status-message status-${status.type}`}>
                    {status.message}
                </div>
            )}

            {selectedToken && (
                <div className="selected-token-info">
                    <div className="info-header">
                        <h3>Token Information</h3>
                        <button className="info-close" onClick={() => setSelectedToken(null)}>×</button>
                    </div>
                    
                    <div className="info-grid">
                        <div className="info-item">
                            <span className="info-label">Token Name:</span>
                            <span className="info-value">{selectedToken.token}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Symbol:</span>
                            <span className="info-value">{selectedToken.symbol}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Supply:</span>
                            <span className="info-value">
                                {selectedToken.supply ? parseInt(selectedToken.supply).toLocaleString() : 'N/A'} Tokens
                            </span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Capped Supply:</span>
                            <span className="info-value">{selectedToken.capped ? 'Yes' : 'No'}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Open Minting:</span>
                            <span className="info-value">{selectedToken.openMint ? 'Yes' : 'No'}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Minter:</span>
                            <span className="info-value">{formatAddress(selectedToken.minter)}</span>
                        </div>
                        {selectedToken.tokenHash && (
                            <div className="info-item">
                                <span className="info-label">Token Hash:</span>
                                <span className="info-value hash-value">
                                    {selectedToken.tokenHash.slice(0, 12)}...{selectedToken.tokenHash.slice(-6)}
                                </span>
                            </div>
                        )}
                        <div className="info-item">
                            <span className="info-label">Your Balance:</span>
                            <span className="info-value balance-value">
                                {selectedToken.balance} {selectedToken.symbol}
                            </span>
                        </div>
                    </div>

                    <div className="holders-section">
                        <h4>Token Holders</h4>
                        {isLoadingHolders ? (
                            <div className="loading-holders">
                                <span className="loading-spinner"></span>
                                Loading holders...
                            </div>
                        ) : tokenHolders.length > 0 ? (
                            <div className="holders-list">
                                {tokenHolders.slice(0, 5).map((holder, index) => (
                                    <div key={index} className="holder-item">
                                        <span className="holder-address">{formatAddress(holder.address)}</span>
                                        <span className="holder-balance">{holder.balance} {selectedToken.symbol}</span>
                                    </div>
                                ))}
                                {tokenHolders.length > 5 && (
                                    <div className="holders-more">
                                        + {tokenHolders.length - 5} more holders
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="no-holders">
                                No holders found for this token
                            </div>
                        )}
                    </div>

                    <div className="action-tabs">
                        <button 
                            className={`action-tab ${activeTab === 'send' ? 'send active' : 'send'}`}
                            onClick={() => setActiveTab('send')}
                        >
                            Send
                        </button>
                        <button 
                            className={`action-tab ${activeTab === 'burn' ? 'burn active' : 'burn'}`}
                            onClick={() => setActiveTab('burn')}
                        >
                            Burn
                        </button>
                    </div>

                    {activeTab === 'send' && (
                        <div className="transaction-form">
                            <div className="form-header">
                                <h3 className="form-title">Send {selectedToken.symbol}</h3>
                                <button className="form-close" onClick={closeForm}>×</button>
                            </div>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">
                                        Recipient Address <span className="required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={sendData.recipient}
                                        onChange={(e) => setSendData({...sendData, recipient: e.target.value})}
                                        placeholder="BEANX:0x..."
                                        className="form-input"
                                        disabled={isLoading}
                                    />
                                    <div className="input-hint">
                                        {sendData.recipient && !validateAddress(sendData.recipient) && 
                                            <span style={{color: 'var(--bean-error)'}}>Invalid address format</span>
                                        }
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        Amount <span className="required">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={sendData.amount}
                                        onChange={(e) => setSendData({...sendData, amount: e.target.value})}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.000001"
                                        className="form-input"
                                        disabled={isLoading}
                                    />
                                    <div className="input-hint">
                                        Available: {selectedToken.balance} {selectedToken.symbol}
                                    </div>
                                </div>
                            </div>

                            <div className="gas-fee-section">
                                <div className="gas-fee-header">
                                    <span className="gas-fee-title">Gas Fee</span>
                                    <div className="gas-fee-controls">
                                        <span className="gas-fee-amount">{sendData.gasFee} BEAN</span>
                                        <button 
                                            type="button"
                                            className="gas-fee-edit"
                                            onClick={() => setShowGasFeeForm(!showGasFeeForm)}
                                            disabled={isLoading}
                                        >
                                            {showGasFeeForm ? 'Cancel' : 'Edit'}
                                        </button>
                                    </div>
                                </div>
                                
                                {showGasFeeForm && (
                                    <div className="gas-fee-form">
                                        <div className="form-group">
                                            <label className="form-label">Custom Gas Fee (BEAN)</label>
                                            <input
                                                type="number"
                                                value={customGasFee}
                                                onChange={(e) => handleGasFeeChange(e, true)}
                                                placeholder="0.00002"
                                                min="0.000001"
                                                step="0.000001"
                                                className="form-input"
                                                disabled={isLoading}
                                            />
                                            <div className="input-hint">
                                                Minimum: 0.000001 BEAN
                                            </div>
                                        </div>
                                        <button 
                                            type="button"
                                            className="apply-gas-fee-button"
                                            onClick={() => applyCustomGasFee(true)}
                                            disabled={isLoading}
                                        >
                                            Apply Gas Fee
                                        </button>
                                    </div>
                                )}
                                
                                <div className="gas-fee-details">
                                    Estimated network fee for this transaction
                                </div>
                            </div>

                            <div className="transaction-summary">
                                <div className="summary-title">Transaction Summary</div>
                                <div className="summary-grid">
                                    <div className="summary-item">
                                        <span className="summary-label">Token</span>
                                        <span className="summary-value">{selectedToken.symbol}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Amount</span>
                                        <span className="summary-value">{sendData.amount || '0'}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Gas Fee</span>
                                        <span className="summary-value">{sendData.gasFee} BEAN</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Total Cost</span>
                                        <span className="summary-value">
                                            {sendData.amount ? (
                                                `${(parseFloat(sendData.amount) + parseFloat(sendData.gasFee)).toFixed(6)} BEAN`
                                            ) : (
                                                `${sendData.gasFee} BEAN`
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button className="cancel-button" onClick={closeForm} disabled={isLoading}>
                                    Cancel
                                </button>
                                <button 
                                    className="submit-button send"
                                    onClick={handleSend}
                                    disabled={isLoading || !sendData.recipient || !sendData.amount || !validateAddress(sendData.recipient)}
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="loading-spinner"></span>
                                            Sending...
                                        </>
                                    ) : (
                                        'Send Tokens'
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'burn' && (
                        <div className="transaction-form">
                            <div className="form-header">
                                <h3 className="form-title">Burn {selectedToken.symbol}</h3>
                                <button className="form-close" onClick={closeForm}>×</button>
                            </div>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">
                                        Amount to Burn <span className="required">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={burnData.amount}
                                        onChange={(e) => setBurnData({...burnData, amount: e.target.value})}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.000001"
                                        className="form-input"
                                        disabled={isLoading}
                                    />
                                    <div className="input-hint">
                                        Available: {selectedToken.balance} {selectedToken.symbol}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Gas Fee</label>
                                    <div className="gas-fee-controls">
                                        <input
                                            type="text"
                                            value={burnData.gasFee}
                                            onChange={(e) => setBurnData({...burnData, gasFee: e.target.value})}
                                            className="form-input"
                                            disabled={isLoading}
                                        />
                                        <div className="input-hint">
                                            Network transaction fee
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="gas-fee-section">
                                <div className="gas-fee-header">
                                    <span className="gas-fee-title">Total Cost</span>
                                    <span className="gas-fee-amount">
                                        {burnData.amount ? (
                                            `${(parseFloat(burnData.amount) + parseFloat(burnData.gasFee)).toFixed(6)} BEAN`
                                        ) : (
                                            `${burnData.gasFee} BEAN`
                                        )}
                                    </span>
                                </div>
                                <div className="gas-fee-details">
                                    Includes {burnData.gasFee} BEAN gas fee
                                </div>
                            </div>

                            <div className="transaction-summary">
                                <div className="summary-title">Burn Confirmation</div>
                                <div className="summary-grid">
                                    <div className="summary-item">
                                        <span className="summary-label">Token</span>
                                        <span className="summary-value">{selectedToken.symbol}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Amount</span>
                                        <span className="summary-value">{burnData.amount || '0'}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Action</span>
                                        <span className="summary-value">Permanent Burn</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Irreversible</span>
                                        <span className="summary-value">Yes</span>
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button className="cancel-button" onClick={closeForm} disabled={isLoading}>
                                    Cancel
                                </button>
                                <button 
                                    className="submit-button burn"
                                    onClick={handleBurn}
                                    disabled={isLoading || !burnData.amount}
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="loading-spinner"></span>
                                            Burning...
                                        </>
                                    ) : (
                                        'Burn Tokens'
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {!selectedToken && (
                <>
                    {filteredTokens.length === 0 ? (
                        <div className="empty-state">
                            <p>No tokens found in this wallet.</p>
                        </div>
                    ) : (
                        <div className="token-grid">
                            {filteredTokens.map((token, idx) => (
                                <div
                                    key={idx}
                                    className="token-card"
                                    onClick={() => handleTokenSelect(token)}
                                >
                                    <div className="token-name">
                                        {token.token}
                                        <span className="token-symbol">{token.symbol}</span>
                                    </div>
                                    <div className="token-balance">
                                        Balance: {token.balance}
                                    </div>
                                    <div className="token-flags">
                                        {token.capped && <span className="flag capped">Capped</span>}
                                        {token.openMint && <span className="flag open">Open Mint</span>}
                                    </div>
                                    {token.tokenHash && (
                                        <div className="token-hash">
                                            Hash: {token.tokenHash.slice(0, 12)}...
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default MyToken;