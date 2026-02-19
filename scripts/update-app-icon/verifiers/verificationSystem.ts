/**
 * Verification System
 * 
 * Verifies that icon files are correctly generated and placed in the target directories.
 * Checks file existence, dimensions, and iOS Contents.json validity.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';
import { VerificationReport, ContentsJSON, ImageEntry } from '../types';
import { IOS_ICON_SIZES, ANDROID_ICON_SIZES, ANDROID_ICON_NAMES, getIOSIconFileName, getIOSIconPixelSize } from '../constants';

export class VerificationSystem {
  /**
   * Verify iOS icons installation
   * Checks:
   * - All required icon files exist
   * - Each file has the correct dimensions
   * - Contents.json is valid and complete
   */
  async verifyIOSIcons(targetDir: string): Promise<VerificationReport> {
    const report: VerificationReport = {
      success: true,
      checkedFiles: 0,
      missingFiles: [],
      incorrectSizes: [],
      errors: []
    };

    try {
      // Check if target directory exists
      try {
        await fs.access(targetDir);
      } catch {
        report.success = false;
        report.errors.push(`iOS target directory does not exist: ${targetDir}`);
        return report;
      }

      // Build list of expected files
      const expectedFiles: Array<{ filename: string; expectedWidth: number; expectedHeight: number }> = [];
      
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          expectedFiles.push({
            filename,
            expectedWidth: pixelSize,
            expectedHeight: pixelSize
          });
        }
      }

      // Check each file
      for (const { filename, expectedWidth, expectedHeight } of expectedFiles) {
        report.checkedFiles++;
        const filePath = path.join(targetDir, filename);

        // Check if file exists
        try {
          await fs.access(filePath);
        } catch {
          report.success = false;
          report.missingFiles.push(filename);
          continue;
        }

        // Verify dimensions using Sharp
        try {
          const metadata = await sharp(filePath).metadata();
          const actualWidth = metadata.width || 0;
          const actualHeight = metadata.height || 0;

          if (actualWidth !== expectedWidth || actualHeight !== expectedHeight) {
            report.success = false;
            report.incorrectSizes.push({
              file: filename,
              expected: { width: expectedWidth, height: expectedHeight },
              actual: { width: actualWidth, height: actualHeight }
            });
          }
        } catch (error) {
          report.success = false;
          report.errors.push(`Failed to read dimensions for ${filename}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }

      // Verify Contents.json
      const contentsJsonPath = path.join(targetDir, 'Contents.json');
      try {
        await fs.access(contentsJsonPath);
        
        // Read and parse Contents.json
        const contentsJsonContent = await fs.readFile(contentsJsonPath, 'utf-8');
        let contentsJson: ContentsJSON;
        
        try {
          contentsJson = JSON.parse(contentsJsonContent);
        } catch (error) {
          report.success = false;
          report.errors.push(`Contents.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
          return report;
        }

        // Verify structure
        if (!contentsJson.images || !Array.isArray(contentsJson.images)) {
          report.success = false;
          report.errors.push('Contents.json does not have a valid "images" array');
          return report;
        }

        // Verify all icon files are referenced
        const referencedFiles = new Set(contentsJson.images.map(img => img.filename));
        const expectedFilenames = expectedFiles.map(f => f.filename);
        
        for (const expectedFilename of expectedFilenames) {
          if (!referencedFiles.has(expectedFilename)) {
            report.success = false;
            report.errors.push(`Contents.json does not reference ${expectedFilename}`);
          }
        }

        // Verify each entry has required fields
        for (const entry of contentsJson.images) {
          if (!entry.filename || !entry.idiom || !entry.scale || !entry.size) {
            report.success = false;
            report.errors.push(`Contents.json entry missing required fields: ${JSON.stringify(entry)}`);
          }
        }

      } catch {
        report.success = false;
        report.errors.push('Contents.json file is missing');
      }

    } catch (error) {
      report.success = false;
      report.errors.push(`Verification failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    return report;
  }

  /**
   * Verify Android icons installation
   * Checks:
   * - All required icon files exist in correct mipmap directories
   * - Each file has the correct dimensions
   */
  async verifyAndroidIcons(targetDir: string): Promise<VerificationReport> {
    const report: VerificationReport = {
      success: true,
      checkedFiles: 0,
      missingFiles: [],
      incorrectSizes: [],
      errors: []
    };

    try {
      // Check if target directory exists
      try {
        await fs.access(targetDir);
      } catch {
        report.success = false;
        report.errors.push(`Android target directory does not exist: ${targetDir}`);
        return report;
      }

      // Check each density bucket
      for (const iconSize of ANDROID_ICON_SIZES) {
        const mipmapDir = path.join(targetDir, iconSize.directory);

        // Check if mipmap directory exists
        try {
          await fs.access(mipmapDir);
        } catch {
          report.success = false;
          report.errors.push(`Mipmap directory does not exist: ${iconSize.directory}`);
          continue;
        }

        // Check both launcher icons
        for (const iconName of [ANDROID_ICON_NAMES.LAUNCHER, ANDROID_ICON_NAMES.LAUNCHER_ROUND]) {
          report.checkedFiles++;
          const filePath = path.join(mipmapDir, iconName);
          const relativeFilePath = `${iconSize.directory}/${iconName}`;

          // Check if file exists
          try {
            await fs.access(filePath);
          } catch {
            report.success = false;
            report.missingFiles.push(relativeFilePath);
            continue;
          }

          // Verify dimensions using Sharp
          try {
            const metadata = await sharp(filePath).metadata();
            const actualWidth = metadata.width || 0;
            const actualHeight = metadata.height || 0;
            const expectedSize = iconSize.size;

            if (actualWidth !== expectedSize || actualHeight !== expectedSize) {
              report.success = false;
              report.incorrectSizes.push({
                file: relativeFilePath,
                expected: { width: expectedSize, height: expectedSize },
                actual: { width: actualWidth, height: actualHeight }
              });
            }
          } catch (error) {
            report.success = false;
            report.errors.push(`Failed to read dimensions for ${relativeFilePath}: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
      }

    } catch (error) {
      report.success = false;
      report.errors.push(`Verification failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    return report;
  }
}
