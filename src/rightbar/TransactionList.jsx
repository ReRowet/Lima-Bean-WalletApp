import React, { useEffect, useState, useCallback, useRef } from 'react';
import useSecureWallet from '../hooks/useSecureWallet';
import { fetchFailedTxs, fetchPendingTxs, fetchConfirmedTxs, fetchReceivedTxs } from '../hooks/useApi';
import { FaArrowUp, FaArrowDown, FaClock, FaCheckCircle, FaTimesCircle, FaExclamationCircle, FaChevronLeft, FaChevronRight, FaTimes, FaSync } from 'react-icons/fa';
import './TransactionList.css';

const TransactionList = () => {
    const { wallet } = useSecureWallet();
    const [txDataList, setDataTxList] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [lastFetchTime, setLastFetchTime] = useState(() => {
        const saved = localStorage.getItem('txLastFetchTime');
        return saved ? parseInt(saved) : 0;
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const intervalRef = useRef(null);

    const fetchTransactions = useCallback(async (force = false) => {
        try {
            if (!wallet?.address) return;

            const currentTime = Date.now();
            if (!force && (isLoading || (currentTime - lastFetchTime < 3600000))) {
                console.log('Skipping fetch - not yet 60 minutes since last fetch');
                return;
            };

            setIsLoading(true);
            setError(null);

            console.log('Fetching transactions...');
            const [pending, confirmed, received, failed] = await Promise.all([
                fetchPendingTxs(wallet.address),
                fetchConfirmedTxs(wallet.address),
                fetchReceivedTxs(wallet.address),
                fetchFailedTxs(wallet.address),
            ]);

            const allTransactions = [...pending, ...confirmed, ...received, ...failed];

            const formattedData = allTransactions
                .sort((a, b) => b.timeStamp - a.timeStamp)
                .map(tx => ({
                    from: tx.from,
                    to: tx.to,
                    timeStamp: tx.timeStamp,
                    txHash: tx.txHash,
                    status: tx.status,
                    type: tx.type,
                    time: new Date(tx.timeStamp).toLocaleString(),
                    transactionType: tx.from.toLowerCase() === wallet.address.toLowerCase() ? 'Send' : 'Received',
                    amount: tx.amount, 
                    currency: tx.currency || 'BEAN'
                }));

            setDataTxList(formattedData);

            const newFetchTime = Date.now();
            setLastFetchTime(newFetchTime);
            localStorage.setItem('txLastFetchTime', newFetchTime.toString());

            console.log('Transactions fetched successfully. Next fetch in 60 minutes.');

        } catch (error) {
            console.error('Error fetching transactions:', error);
            setError('Failed to fetch transactions. Please try again.');

            const newFetchTime = Date.now();
            setLastFetchTime(newFetchTime);
            localStorage.setItem('txLastFetchTime', newFetchTime.toString());
        } finally {
            setIsLoading(false);
        };
    }, [wallet, isLoading, lastFetchTime]);

    useEffect(() => {
        const currentTime = Date.now();
        if (currentTime - lastFetchTime >= 3600000) {
            fetchTransactions();
        };

        intervalRef.current = setInterval(() => {
            fetchTransactions();
        }, 3600000); // 1 hour

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [fetchTransactions, lastFetchTime]);

    const forceRefresh = useCallback(() => {
        fetchTransactions(true);
    }, [fetchTransactions]);


    const getStatusIconAndColor = (status) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return { icon: <FaClock className="status-icon" />, className: 'status-pending' };
            case 'completed':
            case 'confirmed':
                return { icon: <FaCheckCircle className="status-icon" />, className: 'status-confirmed' };
            case 'failed':
            case 'rejected':
                return { icon: <FaTimesCircle className="status-icon" />, className: 'status-failed' };
            default:
                return { icon: <FaExclamationCircle className="status-icon" />, className: 'status-other' };
        };
    };

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = txDataList.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(txDataList.length / itemsPerPage);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        };
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        };
    };

    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        };
    };

    const getDisplayAddress = (transaction) => {
        if (transaction.transactionType === 'Send') {
            return `To: ${transaction.to.substring(0, 6)}...${transaction.to.substring(transaction.to.length - 4)}`;
        } else {
            return `From: ${transaction.from.substring(0, 6)}...${transaction.from.substring(transaction.from.length - 4)}`;
        };
    };

    const handleTransactionClick = (transaction) => {
        setSelectedTransaction(transaction);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedTransaction(null);
    };

    const renderPageNumbers = () => {
        const pageNumbers = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            };
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) {
                    pageNumbers.push(i);
                };
                pageNumbers.push('...');
                pageNumbers.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pageNumbers.push(1);
                pageNumbers.push('...');
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    pageNumbers.push(i);
                };
            } else {
                pageNumbers.push(1);
                pageNumbers.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pageNumbers.push(i);
                };
                pageNumbers.push('...');
                pageNumbers.push(totalPages);
            };
        };

        return pageNumbers.map((number, index) => {
            if (number === '...') {
                return (
                    <span key={index} className="pagination-ellipsis">
                        ...
                    </span>
                );
            };

            return (
                <button
                    key={index}
                    className={`pagination-number ${currentPage === number ? 'active' : ''}`}
                    onClick={() => goToPage(number)}
                    disabled={currentPage === number}
                >
                    {number}
                </button>
            );
        });
    };

    const formatAmount = (amount, currency) => {
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount)) return '0 ' + currency;

        return `${numAmount.toFixed(6)} ${currency}`;
    };

    return (
        <>
            <div className="transaction-list-container">
                <div className="transaction-list-header">
                    <h2 className="transaction-list-title">Transaction History</h2>
                    <div className="header-controls">
                        {lastFetchTime > 0 && (
                            <div className="fetch-info">
                                <span className="last-update">
                                    Last update: {new Date(lastFetchTime).toLocaleTimeString()}
                                </span>
                            </div>
                        )}
                        <button
                            onClick={forceRefresh}
                            className="refresh-button"
                            disabled={isLoading}
                            title="Force refresh transactions"
                        >
                            <FaSync className={isLoading ? 'spinning' : ''} />
                            {isLoading ? 'Refreshing...' : 'Refresh Now'}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <div className="transaction-list-content">
                    {isLoading && txDataList.length === 0 ? ( 
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading transactions...</p>
                        </div>
                    ) : txDataList.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon"></div>
                            <p className="transaction-list-empty">No transactions found</p>
                            <p className="empty-message">
                                Last checked: {lastFetchTime ? new Date(lastFetchTime).toLocaleString() : 'Never'}
                            </p>
                            <button onClick={forceRefresh} className="retry-button" disabled={isLoading}>
                                {isLoading ? 'Checking...' : 'Check Now'}
                            </button>
                        </div>
                    ) : (
                        <div className="transaction-list">
                            {currentItems.map((tx, index) => {
                                const { icon: statusIcon, className: statusClass } = getStatusIconAndColor(tx.status);
                                const isSend = tx.transactionType === 'Send';

                                return (
                                    <div
                                        key={`${tx.txHash}-${index}-${tx.timeStamp}`}
                                        className="transaction-item"
                                        onClick={() => handleTransactionClick(tx)}
                                    >
                                        <div className={`transaction-icon-container ${isSend ? 'transaction-icon-send' : 'transaction-icon-receive'}`}>
                                            {isSend ?
                                                <FaArrowUp className="transaction-icon" /> :
                                                <FaArrowDown className="transaction-icon" />
                                            }
                                        </div>

                                        <div className="transaction-details">
                                            <div className="transaction-header">
                                                <span className="transaction-type">
                                                    {tx.transactionType}
                                                </span>
                                                <span className="transaction-amount">
                                                    {formatAmount(tx.amount, tx.currency)}
                                                </span>
                                            </div>

                                            <div className="transaction-meta">
                                                <div className="transaction-address">
                                                    {getDisplayAddress(tx)}
                                                </div>

                                                <div className={`transaction-status ${statusClass}`}>
                                                    {statusIcon}
                                                    <span>
                                                        {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="transaction-time">
                                                {tx.time}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {txDataList.length > 0 && (
                    <div className="transaction-pagination">
                        <button
                            className="pagination-button"
                            onClick={prevPage}
                            disabled={currentPage === 1 || isLoading}
                        >
                            <FaChevronLeft />
                        </button>

                        <div className="pagination-numbers">
                            {renderPageNumbers()}
                        </div>

                        <button
                            className="pagination-button"
                            onClick={nextPage}
                            disabled={currentPage === totalPages || totalPages === 0 || isLoading}
                        >
                            <FaChevronRight />
                        </button>

                        <span className="pagination-info">
                            Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, txDataList.length)} of {txDataList.length} transactions
                        </span>
                    </div>
                )}
            </div>

            {showModal && selectedTransaction && (
                <div className="transaction-modal-overlay" onClick={closeModal}>
                    <div className="transaction-modal" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={closeModal}>
                            <FaTimes />
                        </button>

                        <h3 className="modal-title">Transaction Details</h3>

                        <div className="modal-transaction-list">
                            <div className="modal-transaction-item">
                                <div className="modal-transaction-header">
                                    <span className="modal-transaction-type">
                                        {selectedTransaction.transactionType}
                                    </span>
                                    <span className="modal-transaction-amount">
                                        {formatAmount(selectedTransaction.amount, selectedTransaction.currency)}
                                    </span>
                                </div>

                                <div className="modal-transaction-details">
                                    <div className="modal-detail-row">
                                        <span className="modal-detail-label">From:</span>
                                        <span className="modal-detail-value">{selectedTransaction.from}</span>
                                    </div>

                                    <div className="modal-detail-row">
                                        <span className="modal-detail-label">To:</span>
                                        <span className="modal-detail-value">{selectedTransaction.to}</span>
                                    </div>

                                    <div className="modal-detail-row">
                                        <span className="modal-detail-label">Hash:</span>
                                        <span className="modal-detail-value transaction-hash">{selectedTransaction.txHash}</span>
                                    </div>

                                    <div className="modal-detail-row">
                                        <span className="modal-detail-label">Type:</span>
                                        <span className="modal-detail-value">{selectedTransaction.type}</span>
                                    </div>

                                    <div className="modal-detail-row">
                                        <span className="modal-detail-label">Status:</span>
                                        <span className={`modal-detail-value ${getStatusIconAndColor(selectedTransaction.status).className}`}>
                                            {getStatusIconAndColor(selectedTransaction.status).icon}
                                            {selectedTransaction.status.charAt(0).toUpperCase() + selectedTransaction.status.slice(1)}
                                        </span>
                                    </div>
                                </div>

                                <div className="modal-timestamp">
                                    <span className="modal-detail-label">Timestamp:</span>
                                    <span className="modal-detail-value">{selectedTransaction.time}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TransactionList;