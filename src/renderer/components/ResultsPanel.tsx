import React from 'react';
import './ResultsPanel.css';

interface ResultsPanelProps {
  result: any;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="results-panel glass-panel">
        <h2 className="panel-title">Scan Results</h2>
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No Results Yet</h3>
          <p>Start a WhatWeb scan to identify web technologies.</p>
        </div>
      </div>
    );
  }

  const techsByCategory = result.technologies?.reduce((acc: any, t: any) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {}) || {};

  return (
    <div className="results-panel glass-panel">
      <h2 className="panel-title">Scan Results</h2>
      <div className="results-summary">
        <div className="summary-item">
          <strong>Status:</strong> <span className={`status-${result.status}`}>{result.status}</span>
        </div>
        {result.duration && (
          <div className="summary-item">
            <strong>Duration:</strong> {result.duration} seconds
          </div>
        )}
        {result.technologies && (
          <div className="summary-item">
            <strong>Technologies Found:</strong> {result.technologies.length}
          </div>
        )}
        {Object.keys(techsByCategory).length > 0 && (
          <div className="summary-item">
            <strong>By Category:</strong>
            {Object.entries(techsByCategory).map(([cat, count]: [string, any]) => (
              <span key={cat} className="status-badge" style={{ marginLeft: '10px' }}>
                {cat}: {count}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="results-content">
        {result.technologies && result.technologies.length > 0 ? (
          <div className="technologies-section">
            <h3 style={{ color: '#00ffff', marginBottom: '15px' }}>Detected Technologies</h3>
            <div className="technologies-list" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {result.technologies.map((tech: any, index: number) => (
                <div key={index} className="tech-card glass-card">
                  <div className="tech-header">
                    <div className="tech-name">{tech.name} {tech.version || ''}</div>
                    <div className="tech-confidence">{tech.confidence}%</div>
                  </div>
                  <div className="tech-details">
                    <div className="detail-row">
                      <span className="detail-label">Category:</span>
                      <span className="detail-value">{tech.category}</span>
                    </div>
                    {tech.description && (
                      <div className="detail-row">
                        <span className="detail-label">Description:</span>
                        <span className="detail-value">{tech.description}</span>
                      </div>
                    )}
                    {tech.tags && tech.tags.length > 0 && (
                      <div className="detail-row">
                        <span className="detail-label">Tags:</span>
                        <span className="detail-value">{tech.tags.join(', ')}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">Timestamp:</span>
                      <span className="detail-value">{new Date(tech.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🔧</div>
            <h3>No Technologies Detected</h3>
            <p>No web technologies were identified on the target.</p>
          </div>
        )}
      </div>
    </div>
  );
};
