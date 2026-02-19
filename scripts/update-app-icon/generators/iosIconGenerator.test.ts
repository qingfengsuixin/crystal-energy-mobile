/**
 * Unit tests for iOS Icon Generator
 */

import { generateIOSIcons, generateSingleIOSIcon } from './iosIconGenerator';
import { IOS_ICON_SIZES, getIOSIconPixelSize } from '../constants';
import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

describe('iOS Icon Generator - Unit Tests', () => {
  let tempDir: string;
  let testImagePath: string;

  beforeAll(async () => {
    // Create a temporary directory for test files
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ios-icon-test-'));
    
    // Create a test source image (1024x1024 PNG)
    testImagePath = path.join(tempDir, 'test-source.png');
    await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 255, g: 0, b: 0, alpha: 1 }
      }
    })
      .png()
      .toFile(testImagePath);
  });

  afterAll(async () => {
    // Clean up temporary directory
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe('generateIOSIcons', () => {
    it('should generate all required iOS icon sizes', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-all');
      const icons = await generateIOSIcons(testImagePath, outputDir);

      // Calculate expected number of icons
      const expectedCount = IOS_ICON_SIZES.reduce(
        (sum, spec) => sum + spec.scales.length,
        0
      );

      expect(icons).toHaveLength(expectedCount);
      expect(icons.length).toBe(9); // 20@2x, 20@3x, 29@2x, 29@3x, 40@2x, 40@3x, 60@2x, 60@3x, 1024@1x
    });

    it('should generate icons with correct pixel dimensions', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-dimensions');
      const icons = await generateIOSIcons(testImagePath, outputDir);

      for (const icon of icons) {
        const expectedPixelSize = getIOSIconPixelSize(icon.size, icon.scale);
        expect(icon.actualSize.width).toBe(expectedPixelSize);
        expect(icon.actualSize.height).toBe(expectedPixelSize);
      }
    });

    it('should generate icons with correct file names', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-names');
      const icons = await generateIOSIcons(testImagePath, outputDir);

      for (const icon of icons) {
        const expectedFileName = `icon-${icon.size}${icon.scale}.png`;
        const actualFileName = path.basename(icon.path);
        expect(actualFileName).toBe(expectedFileName);
      }
    });

    it('should generate PNG format icons', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-format');
      const icons = await generateIOSIcons(testImagePath, outputDir);

      for (const icon of icons) {
        const metadata = await sharp(icon.path).metadata();
        expect(metadata.format).toBe('png');
      }
    });

    it('should create output directory if it does not exist', async () => {
      const outputDir = path.join(tempDir, 'non-existent', 'nested', 'dir');
      await generateIOSIcons(testImagePath, outputDir);

      const dirExists = await fs.access(outputDir)
        .then(() => true)
        .catch(() => false);
      
      expect(dirExists).toBe(true);
    });

    it('should generate square icons from square source image', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-square');
      const icons = await generateIOSIcons(testImagePath, outputDir);

      for (const icon of icons) {
        expect(icon.actualSize.width).toBe(icon.actualSize.height);
      }
    });

    it('should throw error if source image does not exist', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-error');
      const nonExistentPath = path.join(tempDir, 'non-existent.png');

      await expect(
        generateIOSIcons(nonExistentPath, outputDir)
      ).rejects.toThrow();
    });

    it('should generate specific icon sizes correctly', async () => {
      const outputDir = path.join(tempDir, 'ios-icons-specific');
      const icons = await generateIOSIcons(testImagePath, outputDir);

      // Test specific sizes
      const icon20_2x = icons.find(i => i.size === 20 && i.scale === '@2x');
      expect(icon20_2x).toBeDefined();
      expect(icon20_2x?.actualSize.width).toBe(40);
      expect(icon20_2x?.actualSize.height).toBe(40);

      const icon60_3x = icons.find(i => i.size === 60 && i.scale === '@3x');
      expect(icon60_3x).toBeDefined();
      expect(icon60_3x?.actualSize.width).toBe(180);
      expect(icon60_3x?.actualSize.height).toBe(180);

      const icon1024_1x = icons.find(i => i.size === 1024 && i.scale === '@1x');
      expect(icon1024_1x).toBeDefined();
      expect(icon1024_1x?.actualSize.width).toBe(1024);
      expect(icon1024_1x?.actualSize.height).toBe(1024);
    });
  });

  describe('generateSingleIOSIcon', () => {
    it('should generate a single icon with correct size', async () => {
      const outputPath = path.join(tempDir, 'single-icon-20@2x.png');
      const icon = await generateSingleIOSIcon(testImagePath, outputPath, 20, '@2x');

      expect(icon.size).toBe(20);
      expect(icon.scale).toBe('@2x');
      expect(icon.actualSize.width).toBe(40);
      expect(icon.actualSize.height).toBe(40);
    });

    it('should generate a single icon in PNG format', async () => {
      const outputPath = path.join(tempDir, 'single-icon-format.png');
      await generateSingleIOSIcon(testImagePath, outputPath, 29, '@3x');

      const metadata = await sharp(outputPath).metadata();
      expect(metadata.format).toBe('png');
    });

    it('should generate icon at correct path', async () => {
      const outputPath = path.join(tempDir, 'single-icon-path.png');
      const icon = await generateSingleIOSIcon(testImagePath, outputPath, 40, '@2x');

      expect(icon.path).toBe(outputPath);
      
      const fileExists = await fs.access(outputPath)
        .then(() => true)
        .catch(() => false);
      
      expect(fileExists).toBe(true);
    });

    it('should handle @1x scale correctly', async () => {
      const outputPath = path.join(tempDir, 'single-icon-1x.png');
      const icon = await generateSingleIOSIcon(testImagePath, outputPath, 1024, '@1x');

      expect(icon.actualSize.width).toBe(1024);
      expect(icon.actualSize.height).toBe(1024);
    });

    it('should handle @3x scale correctly', async () => {
      const outputPath = path.join(tempDir, 'single-icon-3x.png');
      const icon = await generateSingleIOSIcon(testImagePath, outputPath, 60, '@3x');

      expect(icon.actualSize.width).toBe(180);
      expect(icon.actualSize.height).toBe(180);
    });
  });
});
