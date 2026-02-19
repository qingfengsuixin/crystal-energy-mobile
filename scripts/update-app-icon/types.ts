/**
 * Type definitions for App Icon Update Script
 */

/**
 * Result of image validation
 */
export interface ValidationResult {
  isValid: boolean;
  width: number;
  height: number;
  format: string;
  errors: string[];
}

/**
 * Information about a generated icon file
 */
export interface IconFile {
  path: string;
  size: number;
  scale: string;  // iOS: @1x, @2x, @3x; Android: mdpi, hdpi, etc.
  actualSize: { width: number; height: number };
}

/**
 * Collection of generated icons for both platforms
 */
export interface GeneratedIcons {
  ios: IconFile[];
  android: IconFile[];
}

/**
 * iOS Contents.json structure
 */
export interface ContentsJSON {
  images: ImageEntry[];
  info: {
    author: string;
    version: number;
  };
}

/**
 * Single image entry in iOS Contents.json
 */
export interface ImageEntry {
  filename: string;
  idiom: string;
  scale: string;
  size: string;
}

/**
 * Verification report for icon installation
 */
export interface VerificationReport {
  success: boolean;
  checkedFiles: number;
  missingFiles: string[];
  incorrectSizes: Array<{
    file: string;
    expected: { width: number; height: number };
    actual: { width: number; height: number };
  }>;
  errors: string[];
}

/**
 * Complete operation report
 */
export interface OperationReport {
  timestamp: string;
  success: boolean;
  sourceImage: {
    path: string;
    size: { width: number; height: number };
    format: string;
  };
  generatedIcons: {
    ios: number;
    android: number;
  };
  replacedFiles: {
    ios: string[];
    android: string[];
  };
  verification: {
    ios: VerificationReport;
    android: VerificationReport;
  };
  errors: string[];
  warnings: string[];
}
