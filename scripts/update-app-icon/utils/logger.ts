/**
 * Logger utility for App Icon Update Script
 * Provides colored console output for different log levels
 */

export enum LogLevel {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

/**
 * Simple logger class for console output
 */
export class Logger {
  private verbose: boolean;

  constructor(verbose: boolean = false) {
    this.verbose = verbose;
  }

  /**
   * Log an informational message
   */
  info(message: string): void {
    console.log(`ℹ️  ${message}`);
  }

  /**
   * Log a success message
   */
  success(message: string): void {
    console.log(`✅ ${message}`);
  }

  /**
   * Log a warning message
   */
  warn(message: string): void {
    console.warn(`⚠️  ${message}`);
  }

  /**
   * Log an error message
   */
  error(message: string): void {
    console.error(`❌ ${message}`);
  }

  /**
   * Log a debug message (only if verbose mode is enabled)
   */
  debug(message: string): void {
    if (this.verbose) {
      console.log(`🔍 [DEBUG] ${message}`);
    }
  }

  /**
   * Log a section header
   */
  section(title: string): void {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`  ${title}`);
    console.log(`${'='.repeat(60)}\n`);
  }

  /**
   * Log a progress message
   */
  progress(message: string): void {
    console.log(`⏳ ${message}...`);
  }
}

/**
 * Default logger instance
 */
export const logger = new Logger();
