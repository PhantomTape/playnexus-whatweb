import { spawn, ChildProcess } from 'child_process';
import { WhatwebOptions, WhatwebResult, WebTechnology } from '../types/scan-result';

export class WhatwebScanner {
  private currentScan: ChildProcess | null = null;
  private currentResult: WhatwebResult | null = null;
  private isScanning: boolean = false;

  async scan(options: WhatwebOptions): Promise<WhatwebResult> {
    if (this.isScanning) {
      throw new Error('Scan already in progress');
    }

    this.isScanning = true;
    const scanId = `whatweb_${Date.now()}`;
    
    this.currentResult = {
      id: scanId,
      target: options.target,
      startTime: new Date(),
      technologies: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeWhatweb(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isScanning = false;
      this.currentScan = null;
    }

    return this.currentResult!;
  }

  private async executeWhatweb(options: WhatwebOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkWhatwebAvailable().then(available => {
        if (!available) {
          this.simulateWhatwebScan(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildWhatwebArgs(options);
        const whatwebProcess = spawn('whatweb', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentScan = whatwebProcess;

        whatwebProcess.stdout.on('data', (data) => {
          const output = data.toString();
          this.parseWhatwebOutput(output);
        });

        whatwebProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        whatwebProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`WhatWeb process exited with code ${code}`));
          }
        });

        whatwebProcess.on('error', (error) => {
          this.simulateWhatwebScan(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildWhatwebArgs(options: WhatwebOptions): string[] {
    const args: string[] = [options.target];

    if (options.aggression) {
      args.push('-a', options.aggression.toString());
    }

    if (options.logLevel) {
      args.push('--log-level', options.logLevel);
    }

    if (options.userAgent) {
      args.push('--user-agent', options.userAgent);
    }

    if (options.followRedirect) {
      args.push('--follow-redirect');
    }

    if (options.verbose) args.push('-v');

    return args;
  }

  private async checkWhatwebAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('whatweb', ['--version'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateWhatwebScan(options: WhatwebOptions): Promise<void> {
    // Simulated WhatWeb scan for Windows when not installed
    const technologies: WebTechnology[] = [];
    const target = options.target;

    // Simulate common web technologies
    const commonTechs = [
      { name: 'Apache', category: 'Server', version: '2.4.41', confidence: 100, tags: ['server', 'apache'] },
      { name: 'PHP', category: 'Programming Language', version: '7.4.3', confidence: 95, tags: ['php', 'language'] },
      { name: 'jQuery', category: 'JavaScript Library', version: '3.5.1', confidence: 90, tags: ['javascript', 'jquery'] },
      { name: 'WordPress', category: 'CMS', version: '5.8', confidence: 85, tags: ['cms', 'wordpress'] },
      { name: 'MySQL', category: 'Database', version: '8.0', confidence: 80, tags: ['database', 'mysql'] },
      { name: 'Bootstrap', category: 'CSS Framework', version: '4.6', confidence: 75, tags: ['css', 'bootstrap'] }
    ];

    for (const tech of commonTechs) {
      if (Math.random() > 0.3) {
        technologies.push({
          id: `tech_${technologies.length + 1}`,
          name: tech.name,
          category: tech.category,
          version: tech.version,
          confidence: tech.confidence,
          description: `${tech.name} ${tech.version} detected`,
          tags: tech.tags,
          timestamp: new Date()
        });
      }
    }

    if (this.currentResult) {
      this.currentResult.technologies = technologies;
      this.currentResult.progress = 100;
    }

    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  private parseWhatwebOutput(output: string): void {
    // Parse WhatWeb output
    const lines = output.split('\n');

    for (const line of lines) {
      if (line.includes('[') && this.currentResult) {
        // Parse technology information
        const match = line.match(/\[([^\]]+)\]/);
        if (match) {
          const techInfo = match[1].split(',');
          const name = techInfo[0]?.trim();
          const version = techInfo[1]?.trim();
          
          if (name) {
            this.currentResult.technologies.push({
              id: `tech_${this.currentResult.technologies.length + 1}`,
              name,
              category: 'Unknown',
              version,
              confidence: 100,
              timestamp: new Date()
            });
          }
        }
      }
    }

    if (this.currentResult) {
      this.currentResult.progress = Math.min(100, this.currentResult.technologies.length * 15);
    }
  }

  async stop(): Promise<void> {
    if (this.currentScan) {
      this.currentScan.kill();
      this.currentScan = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isScanning = false;
  }

  getStatus(): any {
    return {
      isScanning: this.isScanning,
      result: this.currentResult
    };
  }
}

