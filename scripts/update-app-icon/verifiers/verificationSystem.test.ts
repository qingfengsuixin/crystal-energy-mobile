/**
 * Unit Tests for VerificationSystem
 * 
 * Tests the verification functionality including:
 * - iOS icon verification (file existence, dimensions, Contents.json)
 * - Android icon verification (file existence, dimensions)
 * - Error detection and reporting
 */

import { VerificationSystem } from './verificationSystem';
import sharp from 'sharp';
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'fs';
import { join } from 'path';
import { IOS_ICON_SIZES, ANDROID_ICON_SIZES, ANDROID_ICON_NAMES, getIOSIconFileName, getIOSIconPixelSize } from '../constants';
import { ContentsJSON } from '../types';

describe('VerificationSystem', () => {
  const verifier = new VerificationSystem();
  const testDir = join(__dirname, '__test_verification__');
  const iosTestDir = join(testDir, 'ios');
  const androidTestDir = join(testDir, 'android');

  // Helper function to create test icon
  const createTestIcon = async (
    filepath: string,
    width: number,
    height: number
  ): Promise<void> => {
    const buffer = await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: { r: 255, g: 0, b: 0, alpha: 1 }
      }
    })
      .png()
      .toBuffer();
    
    writeFileSync(filepath, buffer);
  };

  // Helper function to create Contents.json
  const createContentsJSON = (filepath: string, contents: ContentsJSON): void => {
    writeFileSync(filepath, JSON.stringify(contents, null, 2));
  };

  // Setup test directories
  beforeEach(() => {
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
    mkdirSync(iosTestDir, { recursive: true });
    mkdirSync(androidTestDir, { recursive: true });
  });

  // Cleanup after all tests
  afterAll(() => {
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
  });

  describe('verifyIOSIcons', () => {
    it('should verify all iOS icons exist with correct dimensions', async () => {
      // Create all required iOS icons
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          const filepath = join(iosTestDir, filename);
          await createTestIcon(filepath, pixelSize, pixelSize);
        }
      }

      // Create valid Contents.json
      const contentsJson: ContentsJSON = {
        images: [],
        info: {
          author: 'xcode',
          version: 1
        }
      };

      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          contentsJson.images.push({
            filename,
            idiom: iconSize.idiom,
            scale,
            size: `${iconSize.size}x${iconSize.size}`
          });
        }
      }

      createContentsJSON(join(iosTestDir, 'Contents.json'), contentsJson);

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(true);
      expect(report.missingFiles).toHaveLength(0);
      expect(report.incorrectSizes).toHaveLength(0);
      expect(report.errors).toHaveLength(0);
      expect(report.checkedFiles).toBeGreaterThan(0);
    });

    it('should detect missing iOS icon files', async () => {
      // Create only some icons (missing others)
      const firstIconSize = IOS_ICON_SIZES[0];
      const firstScale = firstIconSize.scales[0];
      const filename = getIOSIconFileName(firstIconSize.size, firstScale);
      const pixelSize = getIOSIconPixelSize(firstIconSize.size, firstScale);
      await createTestIcon(join(iosTestDir, filename), pixelSize, pixelSize);

      // Create minimal Contents.json
      const contentsJson: ContentsJSON = {
        images: [],
        info: { author: 'xcode', version: 1 }
      };
      createContentsJSON(join(iosTestDir, 'Contents.json'), contentsJson);

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(false);
      expect(report.missingFiles.length).toBeGreaterThan(0);
    });

    it('should detect iOS icons with incorrect dimensions', async () => {
      // Create icons with wrong dimensions
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          const filepath = join(iosTestDir, filename);
          // Create with wrong size (10 pixels smaller)
          const wrongSize = Math.max(10, pixelSize - 10);
          await createTestIcon(filepath, wrongSize, wrongSize);
        }
      }

      // Create valid Contents.json
      const contentsJson: ContentsJSON = {
        images: [],
        info: { author: 'xcode', version: 1 }
      };

      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          contentsJson.images.push({
            filename,
            idiom: iconSize.idiom,
            scale,
            size: `${iconSize.size}x${iconSize.size}`
          });
        }
      }

      createContentsJSON(join(iosTestDir, 'Contents.json'), contentsJson);

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(false);
      expect(report.incorrectSizes.length).toBeGreaterThan(0);
      
      // Check that incorrect sizes are properly reported
      const firstIncorrect = report.incorrectSizes[0];
      expect(firstIncorrect.expected.width).toBeGreaterThan(firstIncorrect.actual.width);
    });

    it('should detect missing Contents.json', async () => {
      // Create all icons but no Contents.json
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          const filepath = join(iosTestDir, filename);
          await createTestIcon(filepath, pixelSize, pixelSize);
        }
      }

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(false);
      expect(report.errors).toContain('Contents.json file is missing');
    });

    it('should detect invalid Contents.json format', async () => {
      // Create all icons
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          const filepath = join(iosTestDir, filename);
          await createTestIcon(filepath, pixelSize, pixelSize);
        }
      }

      // Create invalid JSON
      writeFileSync(join(iosTestDir, 'Contents.json'), 'This is not valid JSON');

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(false);
      expect(report.errors.some(e => e.includes('not valid JSON'))).toBe(true);
    });

    it('should detect missing image references in Contents.json', async () => {
      // Create all icons
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          const filepath = join(iosTestDir, filename);
          await createTestIcon(filepath, pixelSize, pixelSize);
        }
      }

      // Create Contents.json with missing references
      const contentsJson: ContentsJSON = {
        images: [
          {
            filename: getIOSIconFileName(IOS_ICON_SIZES[0].size, IOS_ICON_SIZES[0].scales[0]),
            idiom: IOS_ICON_SIZES[0].idiom,
            scale: IOS_ICON_SIZES[0].scales[0],
            size: `${IOS_ICON_SIZES[0].size}x${IOS_ICON_SIZES[0].size}`
          }
        ],
        info: { author: 'xcode', version: 1 }
      };

      createContentsJSON(join(iosTestDir, 'Contents.json'), contentsJson);

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(false);
      expect(report.errors.some(e => e.includes('does not reference'))).toBe(true);
    });

    it('should detect Contents.json entries with missing fields', async () => {
      // Create all icons
      for (const iconSize of IOS_ICON_SIZES) {
        for (const scale of iconSize.scales) {
          const filename = getIOSIconFileName(iconSize.size, scale);
          const pixelSize = getIOSIconPixelSize(iconSize.size, scale);
          const filepath = join(iosTestDir, filename);
          await createTestIcon(filepath, pixelSize, pixelSize);
        }
      }

      // Create Contents.json with incomplete entries
      const contentsJson: any = {
        images: [
          {
            filename: getIOSIconFileName(IOS_ICON_SIZES[0].size, IOS_ICON_SIZES[0].scales[0]),
            // Missing idiom, scale, size
          }
        ],
        info: { author: 'xcode', version: 1 }
      };

      // Add all other entries properly
      for (let i = 1; i < IOS_ICON_SIZES.length; i++) {
        for (const scale of IOS_ICON_SIZES[i].scales) {
          const filename = getIOSIconFileName(IOS_ICON_SIZES[i].size, scale);
          contentsJson.images.push({
            filename,
            idiom: IOS_ICON_SIZES[i].idiom,
            scale,
            size: `${IOS_ICON_SIZES[i].size}x${IOS_ICON_SIZES[i].size}`
          });
        }
      }

      createContentsJSON(join(iosTestDir, 'Contents.json'), contentsJson);

      const report = await verifier.verifyIOSIcons(iosTestDir);

      expect(report.success).toBe(false);
      expect(report.errors.some(e => e.includes('missing required fields'))).toBe(true);
    });

    it('should handle non-existent iOS target directory', async () => {
      const nonExistentDir = join(testDir, 'non-existent-ios');

      const report = await verifier.verifyIOSIcons(nonExistentDir);

      expect(report.success).toBe(false);
      expect(report.errors).toContain(`iOS target directory does not exist: ${nonExistentDir}`);
    });
  });

  describe('verifyAndroidIcons', () => {
    it('should verify all Android icons exist with correct dimensions', async () => {
      // Create all required Android icons
      for (const iconSize of ANDROID_ICON_SIZES) {
        const mipmapDir = join(androidTestDir, iconSize.directory);
        mkdirSync(mipmapDir, { recursive: true });

        for (const iconName of [ANDROID_ICON_NAMES.LAUNCHER, ANDROID_ICON_NAMES.LAUNCHER_ROUND]) {
          const filepath = join(mipmapDir, iconName);
          await createTestIcon(filepath, iconSize.size, iconSize.size);
        }
      }

      const report = await verifier.verifyAndroidIcons(androidTestDir);

      expect(report.success).toBe(true);
      expect(report.missingFiles).toHaveLength(0);
      expect(report.incorrectSizes).toHaveLength(0);
      expect(report.errors).toHaveLength(0);
      expect(report.checkedFiles).toBeGreaterThan(0);
    });

    it('should detect missing Android icon files', async () => {
      // Create only first mipmap directory with icons
      const firstIconSize = ANDROID_ICON_SIZES[0];
      const mipmapDir = join(androidTestDir, firstIconSize.directory);
      mkdirSync(mipmapDir, { recursive: true });

      const filepath = join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER);
      await createTestIcon(filepath, firstIconSize.size, firstIconSize.size);

      const report = await verifier.verifyAndroidIcons(androidTestDir);

      expect(report.success).toBe(false);
      expect(report.missingFiles.length).toBeGreaterThan(0);
    });

    it('should detect Android icons with incorrect dimensions', async () => {
      // Create icons with wrong dimensions
      for (const iconSize of ANDROID_ICON_SIZES) {
        const mipmapDir = join(androidTestDir, iconSize.directory);
        mkdirSync(mipmapDir, { recursive: true });

        for (const iconName of [ANDROID_ICON_NAMES.LAUNCHER, ANDROID_ICON_NAMES.LAUNCHER_ROUND]) {
          const filepath = join(mipmapDir, iconName);
          // Create with wrong size (10 pixels smaller)
          const wrongSize = Math.max(10, iconSize.size - 10);
          await createTestIcon(filepath, wrongSize, wrongSize);
        }
      }

      const report = await verifier.verifyAndroidIcons(androidTestDir);

      expect(report.success).toBe(false);
      expect(report.incorrectSizes.length).toBeGreaterThan(0);
      
      // Check that incorrect sizes are properly reported
      const firstIncorrect = report.incorrectSizes[0];
      expect(firstIncorrect.expected.width).toBeGreaterThan(firstIncorrect.actual.width);
    });

    it('should detect missing mipmap directories', async () => {
      // Create only one mipmap directory
      const firstIconSize = ANDROID_ICON_SIZES[0];
      const mipmapDir = join(androidTestDir, firstIconSize.directory);
      mkdirSync(mipmapDir, { recursive: true });

      for (const iconName of [ANDROID_ICON_NAMES.LAUNCHER, ANDROID_ICON_NAMES.LAUNCHER_ROUND]) {
        const filepath = join(mipmapDir, iconName);
        await createTestIcon(filepath, firstIconSize.size, firstIconSize.size);
      }

      const report = await verifier.verifyAndroidIcons(androidTestDir);

      expect(report.success).toBe(false);
      expect(report.errors.some(e => e.includes('Mipmap directory does not exist'))).toBe(true);
    });

    it('should handle non-existent Android target directory', async () => {
      const nonExistentDir = join(testDir, 'non-existent-android');

      const report = await verifier.verifyAndroidIcons(nonExistentDir);

      expect(report.success).toBe(false);
      expect(report.errors).toContain(`Android target directory does not exist: ${nonExistentDir}`);
    });

    it('should verify both launcher and launcher_round icons', async () => {
      // Create only launcher icons (missing launcher_round)
      for (const iconSize of ANDROID_ICON_SIZES) {
        const mipmapDir = join(androidTestDir, iconSize.directory);
        mkdirSync(mipmapDir, { recursive: true });

        const filepath = join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER);
        await createTestIcon(filepath, iconSize.size, iconSize.size);
      }

      const report = await verifier.verifyAndroidIcons(androidTestDir);

      expect(report.success).toBe(false);
      expect(report.missingFiles.some(f => f.includes('ic_launcher_round.png'))).toBe(true);
    });

    it('should report correct file paths in errors', async () => {
      // Create one mipmap with wrong size
      const firstIconSize = ANDROID_ICON_SIZES[0];
      const mipmapDir = join(androidTestDir, firstIconSize.directory);
      mkdirSync(mipmapDir, { recursive: true });

      const filepath = join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER);
      await createTestIcon(filepath, 10, 10); // Wrong size

      const report = await verifier.verifyAndroidIcons(androidTestDir);

      expect(report.success).toBe(false);
      expect(report.incorrectSizes.length).toBeGreaterThan(0);
      expect(report.incorrectSizes[0].file).toContain(firstIconSize.directory);
      expect(report.incorrectSizes[0].file).toContain(ANDROID_ICON_NAMES.LAUNCHER);
    });
  });
});
