/**
 * Unit tests for Android Icon Generator
 */

import { generateAndroidIcons, generateSingleAndroidIcon } from './androidIconGenerator';
import { ANDROID_ICON_SIZES, ANDROID_ICON_NAMES } from '../constants';
import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

describe('Android Icon Generator - Unit Tests', () => {
  let tempDir: string;
  let testImagePath: string;

  beforeAll(async () => {
    // Create a temporary directory for test files
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'android-icon-test-'));
    
    // Create a test source image (1024x1024 PNG)
    testImagePath = path.join(tempDir, 'test-source.png');
    await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 0, g: 255, b: 0, alpha: 1 }
      }
    })
      .png()
      .toFile(testImagePath);
  });

  afterAll(async () => {
    // Clean up temporary directory
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe('generateAndroidIcons', () => {
    it('should generate all required Android icon sizes', async () => {
      const outputDir = path.join(tempDir, 'android-icons-all');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      // Each density gets 2 icons (ic_launcher.png and ic_launcher_round.png)
      const expectedCount = ANDROID_ICON_SIZES.length * 2;

      expect(icons).toHaveLength(expectedCount);
      expect(icons.length).toBe(10); // 5 densities × 2 icon types
    });

    it('should generate icons with correct pixel dimensions', async () => {
      const outputDir = path.join(tempDir, 'android-icons-dimensions');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      for (const icon of icons) {
        expect(icon.actualSize.width).toBe(icon.size);
        expect(icon.actualSize.height).toBe(icon.size);
      }
    });

    it('should generate icons in correct density directories', async () => {
      const outputDir = path.join(tempDir, 'android-icons-dirs');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      // Check that each density directory was created
      for (const densitySpec of ANDROID_ICON_SIZES) {
        const densityDir = path.join(outputDir, densitySpec.directory);
        const dirExists = await fs.access(densityDir)
          .then(() => true)
          .catch(() => false);
        
        expect(dirExists).toBe(true);
      }
    });

    it('should generate both ic_launcher.png and ic_launcher_round.png for each density', async () => {
      const outputDir = path.join(tempDir, 'android-icons-both');
      await generateAndroidIcons(testImagePath, outputDir);

      for (const densitySpec of ANDROID_ICON_SIZES) {
        const densityDir = path.join(outputDir, densitySpec.directory);
        
        // Check ic_launcher.png exists
        const launcherPath = path.join(densityDir, ANDROID_ICON_NAMES.LAUNCHER);
        const launcherExists = await fs.access(launcherPath)
          .then(() => true)
          .catch(() => false);
        expect(launcherExists).toBe(true);

        // Check ic_launcher_round.png exists
        const roundPath = path.join(densityDir, ANDROID_ICON_NAMES.LAUNCHER_ROUND);
        const roundExists = await fs.access(roundPath)
          .then(() => true)
          .catch(() => false);
        expect(roundExists).toBe(true);
      }
    });

    it('should generate PNG format icons', async () => {
      const outputDir = path.join(tempDir, 'android-icons-format');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      for (const icon of icons) {
        const metadata = await sharp(icon.path).metadata();
        expect(metadata.format).toBe('png');
      }
    });

    it('should create density directories if they do not exist', async () => {
      const outputDir = path.join(tempDir, 'non-existent', 'nested', 'res');
      await generateAndroidIcons(testImagePath, outputDir);

      // Check that all density directories were created
      for (const densitySpec of ANDROID_ICON_SIZES) {
        const densityDir = path.join(outputDir, densitySpec.directory);
        const dirExists = await fs.access(densityDir)
          .then(() => true)
          .catch(() => false);
        
        expect(dirExists).toBe(true);
      }
    });

    it('should generate square icons from square source image', async () => {
      const outputDir = path.join(tempDir, 'android-icons-square');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      for (const icon of icons) {
        expect(icon.actualSize.width).toBe(icon.actualSize.height);
      }
    });

    it('should throw error if source image does not exist', async () => {
      const outputDir = path.join(tempDir, 'android-icons-error');
      const nonExistentPath = path.join(tempDir, 'non-existent.png');

      await expect(
        generateAndroidIcons(nonExistentPath, outputDir)
      ).rejects.toThrow();
    });

    it('should generate specific density sizes correctly', async () => {
      const outputDir = path.join(tempDir, 'android-icons-specific');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      // Test mdpi (48x48)
      const mdpiIcons = icons.filter(i => i.scale === 'mdpi');
      expect(mdpiIcons).toHaveLength(2);
      mdpiIcons.forEach(icon => {
        expect(icon.size).toBe(48);
        expect(icon.actualSize.width).toBe(48);
        expect(icon.actualSize.height).toBe(48);
      });

      // Test hdpi (72x72)
      const hdpiIcons = icons.filter(i => i.scale === 'hdpi');
      expect(hdpiIcons).toHaveLength(2);
      hdpiIcons.forEach(icon => {
        expect(icon.size).toBe(72);
        expect(icon.actualSize.width).toBe(72);
        expect(icon.actualSize.height).toBe(72);
      });

      // Test xhdpi (96x96)
      const xhdpiIcons = icons.filter(i => i.scale === 'xhdpi');
      expect(xhdpiIcons).toHaveLength(2);
      xhdpiIcons.forEach(icon => {
        expect(icon.size).toBe(96);
        expect(icon.actualSize.width).toBe(96);
        expect(icon.actualSize.height).toBe(96);
      });

      // Test xxhdpi (144x144)
      const xxhdpiIcons = icons.filter(i => i.scale === 'xxhdpi');
      expect(xxhdpiIcons).toHaveLength(2);
      xxhdpiIcons.forEach(icon => {
        expect(icon.size).toBe(144);
        expect(icon.actualSize.width).toBe(144);
        expect(icon.actualSize.height).toBe(144);
      });

      // Test xxxhdpi (192x192)
      const xxxhdpiIcons = icons.filter(i => i.scale === 'xxxhdpi');
      expect(xxxhdpiIcons).toHaveLength(2);
      xxxhdpiIcons.forEach(icon => {
        expect(icon.size).toBe(192);
        expect(icon.actualSize.width).toBe(192);
        expect(icon.actualSize.height).toBe(192);
      });
    });

    it('should use correct file names for each density', async () => {
      const outputDir = path.join(tempDir, 'android-icons-filenames');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      for (const icon of icons) {
        const fileName = path.basename(icon.path);
        expect([
          ANDROID_ICON_NAMES.LAUNCHER,
          ANDROID_ICON_NAMES.LAUNCHER_ROUND
        ]).toContain(fileName);
      }
    });

    it('should store icons in correct density scale property', async () => {
      const outputDir = path.join(tempDir, 'android-icons-scale');
      const icons = await generateAndroidIcons(testImagePath, outputDir);

      const densities = ANDROID_ICON_SIZES.map(spec => spec.density);
      
      for (const icon of icons) {
        expect(densities).toContain(icon.scale);
      }
    });
  });

  describe('generateSingleAndroidIcon', () => {
    it('should generate a single icon with correct size', async () => {
      const outputPath = path.join(tempDir, 'single-android-icon-mdpi.png');
      const icon = await generateSingleAndroidIcon(testImagePath, outputPath, 48, 'mdpi');

      expect(icon.size).toBe(48);
      expect(icon.scale).toBe('mdpi');
      expect(icon.actualSize.width).toBe(48);
      expect(icon.actualSize.height).toBe(48);
    });

    it('should generate a single icon in PNG format', async () => {
      const outputPath = path.join(tempDir, 'single-android-icon-format.png');
      await generateSingleAndroidIcon(testImagePath, outputPath, 72, 'hdpi');

      const metadata = await sharp(outputPath).metadata();
      expect(metadata.format).toBe('png');
    });

    it('should generate icon at correct path', async () => {
      const outputPath = path.join(tempDir, 'single-android-icon-path.png');
      const icon = await generateSingleAndroidIcon(testImagePath, outputPath, 96, 'xhdpi');

      expect(icon.path).toBe(outputPath);
      
      const fileExists = await fs.access(outputPath)
        .then(() => true)
        .catch(() => false);
      
      expect(fileExists).toBe(true);
    });

    it('should handle different density sizes correctly', async () => {
      // Test xxhdpi (144x144)
      const xxhdpiPath = path.join(tempDir, 'single-android-xxhdpi.png');
      const xxhdpiIcon = await generateSingleAndroidIcon(testImagePath, xxhdpiPath, 144, 'xxhdpi');
      expect(xxhdpiIcon.actualSize.width).toBe(144);
      expect(xxhdpiIcon.actualSize.height).toBe(144);

      // Test xxxhdpi (192x192)
      const xxxhdpiPath = path.join(tempDir, 'single-android-xxxhdpi.png');
      const xxxhdpiIcon = await generateSingleAndroidIcon(testImagePath, xxxhdpiPath, 192, 'xxxhdpi');
      expect(xxxhdpiIcon.actualSize.width).toBe(192);
      expect(xxxhdpiIcon.actualSize.height).toBe(192);
    });

    it('should generate square icon from square source', async () => {
      const outputPath = path.join(tempDir, 'single-android-square.png');
      const icon = await generateSingleAndroidIcon(testImagePath, outputPath, 96, 'xhdpi');

      expect(icon.actualSize.width).toBe(icon.actualSize.height);
    });
  });
});
