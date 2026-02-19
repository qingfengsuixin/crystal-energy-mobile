/**
 * Integration test for the complete app icon update workflow
 * 
 * This test verifies the end-to-end functionality:
 * 1. Validates source image
 * 2. Generates iOS and Android icons
 * 3. Replaces icon files
 * 4. Updates iOS Contents.json
 * 5. Verifies installation
 * 6. Generates operation report
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';
import { ImageValidator } from './validators/imageValidator';
import { generateIOSIcons } from './generators/iosIconGenerator';
import { generateAndroidIcons } from './generators/androidIconGenerator';
import { FileManager } from './managers/fileManager';
import { ConfigManager } from './managers/configManager';
import { VerificationSystem } from './verifiers/verificationSystem';
import { IOS_ICON_SIZES, ANDROID_ICON_SIZES, getIOSIconPixelSize } from './constants';

describe('Integration: Complete App Icon Update Workflow', () => {
  const testDir = path.join(__dirname, 'test-output-integration');
  const testSourceImage = path.join(testDir, 'test-source.png');
  const iosTargetDir = path.join(testDir, 'ios', 'AppIcon.appiconset');
  const androidTargetDir = path.join(testDir, 'android', 'res');
  const tempDir = path.join(testDir, 'temp');

  beforeAll(async () => {
    // Create test directory
    await fs.mkdir(testDir, { recursive: true });

    // Create a test source image (1024x1024 PNG)
    await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 100, g: 150, b: 200, alpha: 1 }
      }
    })
      .png()
      .toFile(testSourceImage);
  });

  afterAll(async () => {
    // Clean up test directory
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should complete the full workflow successfully', async () => {
    // Step 1: Validate source image
    const validator = new ImageValidator();
    const validationResult = await validator.validateSourceImage(testSourceImage);
    
    expect(validationResult.isValid).toBe(true);
    expect(validationResult.width).toBe(1024);
    expect(validationResult.height).toBe(1024);
    expect(validationResult.format).toBe('png');
    expect(validationResult.errors).toHaveLength(0);

    // Step 2: Generate iOS icons
    const iosIconsDir = path.join(tempDir, 'ios');
    const iosIcons = await generateIOSIcons(testSourceImage, iosIconsDir);
    
    // Verify iOS icons were generated
    const expectedIOSIconCount = IOS_ICON_SIZES.reduce((sum, spec) => sum + spec.scales.length, 0);
    expect(iosIcons).toHaveLength(expectedIOSIconCount);
    
    // Verify each iOS icon exists and has correct dimensions
    for (const icon of iosIcons) {
      const exists = await fs.access(icon.path).then(() => true).catch(() => false);
      expect(exists).toBe(true);
      
      const expectedPixelSize = getIOSIconPixelSize(icon.size, icon.scale);
      expect(icon.actualSize.width).toBe(expectedPixelSize);
      expect(icon.actualSize.height).toBe(expectedPixelSize);
    }

    // Step 3: Generate Android icons
    const androidIconsDir = path.join(tempDir, 'android');
    const androidIcons = await generateAndroidIcons(testSourceImage, androidIconsDir);
    
    // Verify Android icons were generated (2 files per density: launcher and launcher_round)
    const expectedAndroidIconCount = ANDROID_ICON_SIZES.length * 2;
    expect(androidIcons).toHaveLength(expectedAndroidIconCount);
    
    // Verify each Android icon exists and has correct dimensions
    for (const icon of androidIcons) {
      const exists = await fs.access(icon.path).then(() => true).catch(() => false);
      expect(exists).toBe(true);
      
      expect(icon.actualSize.width).toBe(icon.size);
      expect(icon.actualSize.height).toBe(icon.size);
    }

    // Step 4: Replace iOS icons
    const fileManager = new FileManager();
    await fileManager.replaceIOSIcons(iosIcons, iosTargetDir);
    
    // Verify iOS icons were copied to target directory
    for (const icon of iosIcons) {
      const fileName = path.basename(icon.path);
      const targetPath = path.join(iosTargetDir, fileName);
      const exists = await fs.access(targetPath).then(() => true).catch(() => false);
      expect(exists).toBe(true);
    }

    // Step 5: Update iOS Contents.json
    const configManager = new ConfigManager();
    await configManager.updateContentsJSON(iosTargetDir, iosIcons);
    
    // Verify Contents.json was created
    const contentsJsonPath = path.join(iosTargetDir, 'Contents.json');
    const contentsJsonExists = await fs.access(contentsJsonPath).then(() => true).catch(() => false);
    expect(contentsJsonExists).toBe(true);
    
    // Verify Contents.json is valid JSON
    const contentsJsonContent = await fs.readFile(contentsJsonPath, 'utf-8');
    const contentsJson = JSON.parse(contentsJsonContent);
    expect(contentsJson.images).toBeDefined();
    expect(Array.isArray(contentsJson.images)).toBe(true);
    expect(contentsJson.images).toHaveLength(iosIcons.length);

    // Step 6: Replace Android icons
    await fileManager.replaceAndroidIcons(androidIcons, androidTargetDir);
    
    // Verify Android icons were copied to mipmap directories
    for (const densityConfig of ANDROID_ICON_SIZES) {
      const mipmapDir = path.join(androidTargetDir, densityConfig.directory);
      const launcherPath = path.join(mipmapDir, 'ic_launcher.png');
      const launcherRoundPath = path.join(mipmapDir, 'ic_launcher_round.png');
      
      const launcherExists = await fs.access(launcherPath).then(() => true).catch(() => false);
      const launcherRoundExists = await fs.access(launcherRoundPath).then(() => true).catch(() => false);
      
      expect(launcherExists).toBe(true);
      expect(launcherRoundExists).toBe(true);
    }

    // Step 7: Verify iOS installation
    const verifier = new VerificationSystem();
    const iosVerification = await verifier.verifyIOSIcons(iosTargetDir);
    
    expect(iosVerification.success).toBe(true);
    expect(iosVerification.missingFiles).toHaveLength(0);
    expect(iosVerification.incorrectSizes).toHaveLength(0);
    expect(iosVerification.errors).toHaveLength(0);

    // Step 8: Verify Android installation
    const androidVerification = await verifier.verifyAndroidIcons(androidTargetDir);
    
    expect(androidVerification.success).toBe(true);
    expect(androidVerification.missingFiles).toHaveLength(0);
    expect(androidVerification.incorrectSizes).toHaveLength(0);
    expect(androidVerification.errors).toHaveLength(0);
  }, 30000); // 30 second timeout for this comprehensive test

  it('should handle non-square source images correctly', async () => {
    // Create a non-square test image (1200x1024) - both dimensions must be >= 1024
    const nonSquareImage = path.join(testDir, 'non-square.png');
    await sharp({
      create: {
        width: 1200,
        height: 1024,
        channels: 4,
        background: { r: 200, g: 100, b: 150, alpha: 1 }
      }
    })
      .png()
      .toFile(nonSquareImage);

    // Validate - should still be valid (meets minimum size)
    const validator = new ImageValidator();
    const validationResult = await validator.validateSourceImage(nonSquareImage);
    
    expect(validationResult.isValid).toBe(true);
    expect(validationResult.width).toBe(1200);
    expect(validationResult.height).toBe(1024);

    // Generate icons - should work with center cropping
    const iosIconsDir = path.join(tempDir, 'ios-non-square');
    const iosIcons = await generateIOSIcons(nonSquareImage, iosIconsDir);
    
    // All generated icons should be square
    for (const icon of iosIcons) {
      expect(icon.actualSize.width).toBe(icon.actualSize.height);
    }
  }, 30000);

  it('should reject invalid source images', async () => {
    // Create a too-small image (512x512)
    const tooSmallImage = path.join(testDir, 'too-small.png');
    await sharp({
      create: {
        width: 512,
        height: 512,
        channels: 4,
        background: { r: 255, g: 0, b: 0, alpha: 1 }
      }
    })
      .png()
      .toFile(tooSmallImage);

    const validator = new ImageValidator();
    const validationResult = await validator.validateSourceImage(tooSmallImage);
    
    expect(validationResult.isValid).toBe(false);
    expect(validationResult.errors.length).toBeGreaterThan(0);
    expect(validationResult.errors.some(e => e.includes('width'))).toBe(true);
    expect(validationResult.errors.some(e => e.includes('height'))).toBe(true);
  });

  it('should reject non-PNG images', async () => {
    // Create a JPEG image
    const jpegImage = path.join(testDir, 'test.jpg');
    await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 3,
        background: { r: 100, g: 150, b: 200 }
      }
    })
      .jpeg()
      .toFile(jpegImage);

    const validator = new ImageValidator();
    const validationResult = await validator.validateSourceImage(jpegImage);
    
    expect(validationResult.isValid).toBe(false);
    expect(validationResult.errors.length).toBeGreaterThan(0);
    expect(validationResult.errors.some(e => e.includes('format'))).toBe(true);
  });

  it('should handle missing source image', async () => {
    const missingImage = path.join(testDir, 'does-not-exist.png');

    const validator = new ImageValidator();
    const validationResult = await validator.validateSourceImage(missingImage);
    
    expect(validationResult.isValid).toBe(false);
    expect(validationResult.errors.length).toBeGreaterThan(0);
    expect(validationResult.errors.some(e => e.includes('does not exist'))).toBe(true);
  });
});
