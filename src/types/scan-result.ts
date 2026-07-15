export interface WhatwebResult {
  id: string;
  target: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  technologies: WebTechnology[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  error?: string;
}

export interface WebTechnology {
  id: string;
  name: string;
  category: string;
  version?: string;
  confidence: number;
  description?: string;
  tags?: string[];
  timestamp: Date;
}

export interface WhatwebOptions {
  target: string;
  aggression?: number;
  logLevel?: string;
  userAgent?: string;
  followRedirect?: boolean;
  verbose?: boolean;
}

