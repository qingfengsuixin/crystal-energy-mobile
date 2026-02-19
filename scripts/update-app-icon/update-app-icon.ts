#!/usr/bin/env ts-node
/**
 * App Icon Update Script
 * 
 * Main script that orchestrates the complete app icon update workflow:
 * 1. Validate source image
 * 2. Generate iOS and Android icons
 * 3. Replace icon files in target directories
 * 4. Update iOS Contents.json
 * 5. Verify installation
 * 6. Generate operation report
 * 
 * Usage:
 *   npm run update-icon
 *   npm run update-icon -- --source ./path/to/icon.png
 *   npm run update-icon -- --source ./path/to/icon.png --verbose
 * 
 * Requirements: 5.1, 5.2, 5.5
 */

import * as path from 'path';
import * as fs from 'fs/promises';
import { ImageValidator } from './validators/imageValidator';
import { generateIOSIcons } from './generators/iosIconGenerator';
import { generateAndroidIcons } from './generators/androidIconGenerator';
import { FileManager } from './managers/fileManager';
import { ConfigManager } from './managers/configManager';
import { VerificationSystem } from './verifiers/verificationSystem';
import { Logger } from './utils/logger';
import { DEFAULT_CONFIG } from './constants';
import { OperationReport, GeneratedIcons } from './types';

/**
 * Command line options
 */
interface CLIOptions {
  source: string;
  verbose: boolean;
  skipVerification: boolean;
}

/**
 * Parse command line arguments
 */
function parseArguments(): CLIOptions {
  const args = process.argv.slice(2);
  const options: CLIOptions = {
    source: DEFAULT_CONFIG.sourcePath,
    verbose: false,
    skipVerification: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--source' || arg === '-s') {
      options.source = args[++i];
    } else if (arg === '--verbose' || arg === '-v') {
      options.verbose = true;
    } else if (arg === '--skip-verification') {
      options.skipVerification = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }
  }

  return options;
}

/**
 * Print help message
 */
function printHelp(): void {
  console.log(`
App Icon Update Script

Usage:
  npm run update-icon [options]

Options:
  --source, -s <path>      Path to source image (default: ./fengmian.png)
  --verbose, -v            Enable verbose logging
  --skip-verification      Skip verification step (not recommended)
  --help, -h               Show this help message

Examples:
  npm run update-icon
  npm run update-icon -- --source ./my-icon.png
  npm run update-icon -- --source ./my-icon.png --verbose
  `);
}

/**
 * Main execution function
 */
async function main(): Promise<void> {
  const options = parseArguments();
  const logger = new Logger(options.verbose);
  
  // Initialize operation report
  const report: OperationReport = {
    timestamp: new Date().toISOString(),
    success: false,
    sourceImage: {
      path: options.source,
      size: { width: 0, height: 0 },
      format: ''
    },
    generatedIcons: {
      ios: 0,
      android: 0
    },
    replacedFiles: {
      ios: [],
      android: []
    },
    verification: {
      ios: {
        success: false,
        checkedFiles: 0,
        missingFiles: [],
        incorrectSizes: [],
        errors: []
      },
      android: {
        success: false,
        checkedFiles: 0,
        missingFiles: [],
        incorrectSizes: [],
        errors: []
      }
    },
    errors: [],
    warnings: []
  };

  try {
    logger.section('App Icon Update');
    logger.info(`Source image: ${options.source}`);
    logger.info(`Timestamp: ${report.timestamp}`);

    // Step 1: Validate source image
    logger.section('Step 1: Validating Source Image');
    logger.progress('Validating source image');
    
    const validator = new ImageValidator();
    const validationResult = await validator.validateSourceImage(options.source);
    
    if (!validationResult.isValid) {
      logger.error('Source image validation failed:');
      validationResult.errors.forEach(error => logger.error(`  - ${error}`));
      report.errors.push(...validationResult.errors);
      await saveReport(report, logger);
      process.exit(1);
    }
    
    logger.success(`Valid source image: ${validationResult.width}x${validationResult.height} ${validationResult.format.toUpperCase()}`);
    
    // Update report with source image info
    report.sourceImage = {
      path: options.source,
      size: { width: validationResult.width, height: validationResult.height },
      format: validationResult.format
    };

    // Warn if image is not square
    if (validationResult.width !== validationResult.height) {
      const warning = `Source image is not square (${validationResult.width}x${validationResult.height}). Icons will be center-cropped.`;
      logger.warn(warning);
      report.warnings.push(warning);
    }

    // Step 2: Generate icons
    logger.section('Step 2: Generating Icons');
    
    // Create temporary directory for generated icons
    const tempDir = DEFAULT_CONFIG.tempDir;
    await fs.mkdir(tempDir, { recursive: true });
    logger.debug(`Created temporary directory: ${tempDir}`);

    // Generate iOS icons
    logger.progress('Generating iOS icons');
    const iosIconsDir = path.join(tempDir, 'ios');
    const iosIcons = await generateIOSIcons(options.source, iosIconsDir);
    logger.success(`Generated ${iosIcons.length} iOS icons`);
    report.generatedIcons.ios = iosIcons.length;

    // Generate Android icons
    logger.progress('Generating Android icons');
    const androidIconsDir = path.join(tempDir, 'android');
    const androidIcons = await generateAndroidIcons(options.source, androidIconsDir);
    logger.success(`Generated ${androidIcons.length} Android icons`);
    report.generatedIcons.android = androidIcons.length;

    // Step 3: Replace iOS icons
    logger.section('Step 3: Replacing iOS Icons');
    logger.progress('Copying iOS icons to target directory');
    
    const fileManager = new FileManager();
    await fileManager.replaceIOSIcons(iosIcons, DEFAULT_CONFIG.iosTargetDir);
    
    report.replacedFiles.ios = iosIcons.map(icon => path.basename(icon.path));
    logger.success(`Replaced ${iosIcons.length} iOS icon files`);

    // Step 4: Update iOS Contents.json
    logger.progress('Updating iOS Contents.json');
    
    const configManager = new ConfigManager();
    await configManager.updateContentsJSON(DEFAULT_CONFIG.iosTargetDir, iosIcons);
    
    logger.success('Updated iOS Contents.json');

    // Step 5: Replace Android icons
    logger.section('Step 4: Replacing Android Icons');
    logger.progress('Copying Android icons to mipmap directories');
    
    await fileManager.replaceAndroidIcons(androidIcons, DEFAULT_CONFIG.androidTargetDir);
    
    // Android generates 2 files per density (launcher and launcher_round)
    const androidDensities = [...new Set(androidIcons.map(icon => icon.scale))];
    report.replacedFiles.android = androidDensities.flatMap(density => [
      `mipmap-${density}/ic_launcher.png`,
      `mipmap-${density}/ic_launcher_round.png`
    ]);
    logger.success(`Replaced ${report.replacedFiles.android.length} Android icon files`);

    // Step 6: Verify installation
    if (!options.skipVerification) {
      logger.section('Step 5: Verifying Installation');
      
      const verifier = new VerificationSystem();
      
      // Verify iOS icons
      logger.progress('Verifying iOS icons');
      report.verification.ios = await verifier.verifyIOSIcons(DEFAULT_CONFIG.iosTargetDir);
      
      if (report.verification.ios.success) {
        logger.success(`iOS verification passed (${report.verification.ios.checkedFiles} files checked)`);
      } else {
        logger.error('iOS verification failed:');
        if (report.verification.ios.missingFiles.length > 0) {
          logger.error(`  Missing files: ${report.verification.ios.missingFiles.join(', ')}`);
        }
        if (report.verification.ios.incorrectSizes.length > 0) {
          logger.error(`  Incorrect sizes: ${report.verification.ios.incorrectSizes.length} files`);
          report.verification.ios.incorrectSizes.forEach(issue => {
            logger.error(`    ${issue.file}: expected ${issue.expected.width}x${issue.expected.height}, got ${issue.actual.width}x${issue.actual.height}`);
          });
        }
        if (report.verification.ios.errors.length > 0) {
          report.verification.ios.errors.forEach(error => logger.error(`  - ${error}`));
        }
      }
      
      // Verify Android icons
      logger.progress('Verifying Android icons');
      report.verification.android = await verifier.verifyAndroidIcons(DEFAULT_CONFIG.androidTargetDir);
      
      if (report.verification.android.success) {
        logger.success(`Android verification passed (${report.verification.android.checkedFiles} files checked)`);
      } else {
        logger.error('Android verification failed:');
        if (report.verification.android.missingFiles.length > 0) {
          logger.error(`  Missing files: ${report.verification.android.missingFiles.join(', ')}`);
        }
        if (report.verification.android.incorrectSizes.length > 0) {
          logger.error(`  Incorrect sizes: ${report.verification.android.incorrectSizes.length} files`);
          report.verification.android.incorrectSizes.forEach(issue => {
            logger.error(`    ${issue.file}: expected ${issue.expected.width}x${issue.expected.height}, got ${issue.actual.width}x${issue.actual.height}`);
          });
        }
        if (report.verification.android.errors.length > 0) {
          report.verification.android.errors.forEach(error => logger.error(`  - ${error}`));
        }
      }
      
      // Overall verification status
      const verificationSuccess = report.verification.ios.success && report.verification.android.success;
      if (!verificationSuccess) {
        report.errors.push('Verification failed for one or more platforms');
      }
    } else {
      logger.warn('Verification skipped (--skip-verification flag)');
      report.warnings.push('Verification was skipped');
    }

    // Step 7: Clean up temporary directory
    logger.progress('Cleaning up temporary files');
    await fs.rm(tempDir, { recursive: true, force: true });
    logger.debug(`Removed temporary directory: ${tempDir}`);

    // Determine overall success
    report.success = report.errors.length === 0 && 
                     (options.skipVerification || 
                      (report.verification.ios.success && report.verification.android.success));

    // Step 8: Generate operation report
    logger.section('Operation Summary');
    await saveReport(report, logger);

    if (report.success) {
      logger.success('✨ App icon update completed successfully!');
      logger.info(`Generated ${report.generatedIcons.ios} iOS icons and ${report.generatedIcons.android} Android icons`);
      logger.info(`Replaced ${report.replacedFiles.ios.length} iOS files and ${report.replacedFiles.android.length} Android files`);
      
      if (report.warnings.length > 0) {
        logger.warn(`Warnings: ${report.warnings.length}`);
        report.warnings.forEach(warning => logger.warn(`  - ${warning}`));
      }
    } else {
      logger.error('❌ App icon update completed with errors');
      logger.error(`Errors: ${report.errors.length}`);
      report.errors.forEach(error => logger.error(`  - ${error}`));
      process.exit(1);
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`Fatal error: ${errorMessage}`);
    
    if (error instanceof Error && error.stack) {
      logger.debug(error.stack);
    }
    
    report.errors.push(errorMessage);
    report.success = false;
    
    await saveReport(report, logger);
    process.exit(1);
  }
}

/**
 * Save operation report to file
 */
async function saveReport(report: OperationReport, logger: Logger): Promise<void> {
  const reportPath = path.join(process.cwd(), 'icon-update-report.json');
  
  try {
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2), 'utf-8');
    logger.info(`Operation report saved to: ${reportPath}`);
  } catch (error) {
    logger.warn(`Failed to save operation report: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Run main function
if (require.main === module) {
  main().catch(error => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });
}

export { main, parseArguments };
