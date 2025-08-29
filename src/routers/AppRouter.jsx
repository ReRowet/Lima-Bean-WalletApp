import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigationType, useLocation } from 'react-router-dom';
import { useWallet } from './WalletContext';
import Header from '../component/Header.jsx';
import Footer from '../component/Footer.jsx';
import Dashboard from '../component/Dashboard.jsx';
import Loading from '../component/Loading.jsx';
import FaucetDrip from '../content/FaucetDrip.jsx';

import Login from '../login/Login.jsx';
import LeftNavLogin from '../login/LeftNavLogin.jsx'
import CenterLogin from '../login/CenterLogin.jsx';
import RightLogin from '../login/RightLogin.jsx'

import Welcome from '../content/Welcome.jsx';
import CreateWallet from '../content/CreateWallet.jsx';
import ImportExitingWallet from '../content/ImportExistingWallet.jsx'

import SettingsCard from '../center/SettingsCard.jsx';
import SendForm from '../center/SendForm.jsx';
import Receive from '../center/Receive.jsx';
import TokenMintForm from '../center/TokenMintForm.jsx';
import MyToken from '../center/MyToken.jsx';

import LeftCardNav from '../leftbar/LeftCardNav.jsx';
import LeftCardBar from '../leftbar/LeftCardBar.jsx';

import BackupWallet from '../rightbar/BackupWallet.jsx';
import ChangePassword from '../rightbar/ChangePassword.jsx';
import RightCardBar from '../rightbar/RightCardBar.jsx';
import AboutWallet from '../rightbar/AboutWallet.jsx';
import TransactionList from '../rightbar/TransactionList.jsx'

import CommingSoon from '../commingsoon/CommingSoon.jsx'
import ErrorPage from '../error/ErrorPage.jsx'

const Layout = ({ children }) => {
    return (
        <div>
            <div className="header-layout">
                <Header />
            </div>
            <div className="conten-layout">
                {children}
            </div>
            <div className="footer-layout">
                <Footer />
            </div>
        </div>
    );
};

const ProtectedRoute = ({ children }) => {
    const { wallet } = useWallet();
    return (wallet && !wallet.isLocked) ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children, allowedWhenHasWallet = true }) => {
    const { hasWallet } = useWallet();

    if (allowedWhenHasWallet && !hasWallet) {
        return <Navigate to="/welcome" replace />;
    }

    if (!allowedWhenHasWallet && hasWallet) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const AppRouter = ({
    onLogin,
    onCreate,
    onImport
}) => {
    const { wallet, hasWallet } = useWallet();

    return (
        <Routes>
            <Route path='/login' element={<PublicRoute allowedWhenHasWallet={true}><Dashboard header={<Header />} leftPanel={<><Login onLogin={onLogin} /><LeftNavLogin /></>} centerPanel={<CenterLogin />} rightPanel={<RightLogin />} footer={<Footer />} /></PublicRoute>} />
            <Route path='/welcome' element={<PublicRoute allowedWhenHasWallet={false}><Layout><Welcome /></Layout></PublicRoute>} />
            <Route path='/loading' element={<Layout><Loading /></Layout>} />
            <Route path='/faucet' element={<Layout><FaucetDrip /></Layout>} />
            <Route path='/create-wallet' element={<PublicRoute allowedWhenHasWallet={false}><Layout><CreateWallet onCreate={onCreate} /></Layout></PublicRoute>} />
            <Route path='/import-wallet' element={<PublicRoute allowedWhenHasWallet={false}><Layout><ImportExitingWallet onImport={onImport} /></Layout></PublicRoute>} />
            <Route path='/dashboard' element={<ProtectedRoute><Dashboard header={<Header />}leftPanel={<><LeftCardBar /><LeftCardNav /></>}centerPanel={<SendForm />}rightPanel={<><TransactionList /></>}footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/mint' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<TokenMintForm />} rightPanel={<><TransactionList /></>} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/mytoken' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<MyToken />} rightPanel={<><TransactionList /></>} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/swap' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<CommingSoon />} rightPanel={<><TransactionList /></>} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/receive' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<Receive />} rightPanel={<TransactionList />} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/about' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<AboutWallet />} rightPanel={<></>} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/setting' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<SettingsCard />} rightPanel={<RightCardBar />} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/setting/backup-wallet' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<SettingsCard />} rightPanel={<BackupWallet />} footer={<Footer />} /></ProtectedRoute>} />
            <Route path='/dashboard/setting/change-password' element={<ProtectedRoute><Dashboard header={<Header />} leftPanel={<><LeftCardBar /><LeftCardNav /></>} centerPanel={<SettingsCard />} rightPanel={<ChangePassword />} footer={<Footer />} /></ProtectedRoute>} />
            <Route path="/" element={<Navigate to={wallet && !wallet.isLocked ? "/dashboard" : hasWallet ? "/login" : "/welcome"} replace />} />
            <Route path="*" element={<ErrorPage />} />
        </Routes>
    );
};

export default AppRouter;