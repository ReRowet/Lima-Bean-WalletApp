import React from 'react';
import './Dashboard.css';

const Dashboard = ({ 
  header, 
  leftPanel, 
  centerPanel, 
  rightPanel,
  footer,
  className = '' 
}) => {
  return (
    <div className={`modular-wrapper ${className}`}>

      {header && (
        <header className="modular-header">
          <div className="panel-content">
            {header}
          </div>
        </header>
      )}

      {leftPanel && (
        <aside className="modular-left-panel">
          <div className="panel-content">
            {leftPanel}
          </div>
        </aside>
      )}

      <main className="modular-center-panel">
        <div className="panel-content">
          {centerPanel}
        </div>
      </main>

      {rightPanel && (
        <aside className="modular-right-panel">
          <div className="panel-content">
            {rightPanel}
          </div>
        </aside>
      )}

      {footer && (
        <footer className="modular-footer">
          <div className="panel-content">
            {footer}
          </div>
        </footer>
      )}
    </div>
  );
};

export default Dashboard;