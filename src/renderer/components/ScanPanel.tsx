import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onScanStart: (options: any) => void;
  onScanStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onScanStart, onScanStop, isScanning, progress }) => {
  const [target, setTarget] = useState('https://example.com');
  const [aggression, setAggression] = useState(1);
  const [logLevel, setLogLevel] = useState('info');
  const [userAgent, setUserAgent] = useState('');
  const [followRedirect, setFollowRedirect] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onScanStop();
    } else {
      onScanStart({
        target,
        aggression: aggression > 0 ? aggression : undefined,
        logLevel: logLevel !== 'info' ? logLevel : undefined,
        userAgent: userAgent || undefined,
        followRedirect
      });
    }
  };

  return (
    <div className="scan-panel glass-panel">
      <h2 className="panel-title">WhatWeb Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Target URL</label>
          <input type="text" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="https://example.com" className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Aggression Level: {aggression}</label>
          <input type="range" min="1" max="4" value={aggression} onChange={(e) => setAggression(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
          <div className="form-hint">1=Stealthy, 2=Normal, 3=Aggressive, 4=Heavy</div>
        </div>
        <div className="form-group">
          <label className="form-label">Log Level</label>
          <select value={logLevel} onChange={(e) => setLogLevel(e.target.value)} className="glass-input neon-input" disabled={isScanning}>
            <option value="info">Info</option>
            <option value="verbose">Verbose</option>
            <option value="debug">Debug</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Custom User Agent (optional)</label>
          <input type="text" value={userAgent} onChange={(e) => setUserAgent(e.target.value)} placeholder="Mozilla/5.0..." className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group checkbox-group">
          <label className="checkbox-label">
            <input type="checkbox" checked={followRedirect} onChange={(e) => setFollowRedirect(e.target.checked)} disabled={isScanning} className="neon-checkbox" />
            <span>Follow Redirects</span>
          </label>
        </div>
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button type="submit" className={`scan-button neon-button ${isScanning ? 'pulsing' : ''}`}>
          {isScanning ? 'Stop Scan' : 'Start WhatWeb Scan'}
        </button>
      </form>
    </div>
  );
};
