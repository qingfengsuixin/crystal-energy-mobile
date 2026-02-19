/**
 * Property-Based Tests for Icon Generators
 * 
 * Feature: app-icon-update
 * 
 * This file contains property-based tests using fast-check to verify
 * universal properties of the icon generation system across many inputs.
 */

import * as fc from 'fast-check';
import { generateIOSIcons } from './iosIconGenerator';
import { generateAndroidIcons } from './androidIconGenerator';
import sharp from 'sharp';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { IOS_ICON_SIZES, ANDROID_ICON_SIZES, getIOSIconPixelSize } from '../constants';

describe('Icon Generators - Property-Based Tests', () => {
  const testDir = join(__dirname, '__test_pbt_icons__');
  const sourceDir = join(testDir, 'source');
  const outputDir = join(testDir, 'output');

  // Ensure test directories exist
  beforeAll(() => {
    if (!existsSync(sourceDir)) {
      mkdirSync(sourceDir, { recursive: true });
    }
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }
  });

  // Cleanup test files after all tests
  afterAll(async () => {
    // Wait a bit to ensure all file handles are closed
    await new Promise(resolve => setTimeout(resolve, 100));
    
    if (existsSync(testDir)) {
      const fs = require('fs');
      try {
        fs.rmSync(testDir, { recursive: true, force: true });
      } catch (error) {
        // Ignore cleanup errors on Windows (file locks)
        console.warn('Could not clean up test directory:', error);
      }
    }
  });

  /**
   * Helper function to create a test source image
   */
  const createTestSourceImage = async (
    filename: string,
    width: number,
    height: number
  ): Promise<string> => {
    const filepath = join(sourceDir, filename);

    const buffer = await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: { r: 100, g: 150, b: 200, alpha: 1 }
      }
    })
      .png()
      .toBuffer();

    writeFileSync(filepath, buffer);
    return filepath;
  };

  /**
   * Property 2: Icon generation completeness
   * 
   * **Validates: Requirements 1.2, 1.3**
   * 
   * For any valid source image, the generated icon set should contain all
   * required sizes:
   * - iOS: 20@2x, 20@3x, 29@2x, 29@3x, 40@2x, 40@3x, 60@2x, 60@3x, 1024@1x
   * - Android: 48 (mdpi), 72 (hdpi), 96 (xhdpi), 144 (xxhdpi), 192 (xxxhdpi)
   * 
   * Each generated icon file's actual size should exactly match the expected size.
   * 
   * Feature: app-icon-update, Property 2: Icon generation completeness
   */
  describe('Property 2: Icon generation completeness', () => {
    it('should generate all required iOS icon sizes for any valid source image', async () => {
      // Arbitrary for valid source images (1024x1024 or larger)
      const validSourceArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1024, max: 4096 })
      });

      await fc.assert(
        fc.asyncProperty(validSourceArb, async (config) => {
          // Create test source image
          const filename = `ios-source-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `ios-${Date.now()}-${Math.random()}`);

          // Generate iOS icons
          const generatedIcons = await generateIOSIcons(sourcePath, testOutputDir);

          // Property: Should generate exactly the right number of icons
          const expectedCount = IOS_ICON_SIZES.reduce((sum, spec) => sum + spec.scales.length, 0);
          expect(generatedIcons).toHaveLength(expectedCount);

          // Property: All required size/scale combinations should be present
          for (const iconSpec of IOS_ICON_SIZES) {
            for (const scale of iconSpec.scales) {
              const expectedPixelSize = getIOSIconPixelSize(iconSpec.size, scale);
              
              // Find the icon with this size and scale
              const icon = generatedIcons.find(
                i => i.size === iconSpec.size && i.scale === scale
              );

              // Property: Icon must exist
              expect(icon).toBeDefined();
              
              if (icon) {
                // Property: Actual size must match expected size exactly
                expect(icon.actualSize.width).toBe(expectedPixelSize);
                expect(icon.actualSize.height).toBe(expectedPixelSize);

                // Property: File must exist
                expect(existsSync(icon.path)).toBe(true);
              }
            }
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test

    it('should generate all required Android icon sizes for any valid source image', async () => {
      // Arbitrary for valid source images (1024x1024 or larger)
      const validSourceArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1024, max: 4096 })
      });

      await fc.assert(
        fc.asyncProperty(validSourceArb, async (config) => {
          // Create test source image
          const filename = `android-source-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `android-${Date.now()}-${Math.random()}`);

          // Generate Android icons
          const generatedIcons = await generateAndroidIcons(sourcePath, testOutputDir);

          // Property: Should generate exactly the right number of icons
          // Each density gets 2 icons (ic_launcher.png and ic_launcher_round.png)
          const expectedCount = ANDROID_ICON_SIZES.length * 2;
          expect(generatedIcons).toHaveLength(expectedCount);

          // Property: All required density/size combinations should be present
          for (const iconSpec of ANDROID_ICON_SIZES) {
            // Each density should have 2 icons
            const iconsForDensity = generatedIcons.filter(
              i => i.scale === iconSpec.density
            );

            // Property: Must have exactly 2 icons per density
            expect(iconsForDensity).toHaveLength(2);

            // Property: Each icon must have correct size
            for (const icon of iconsForDensity) {
              expect(icon.size).toBe(iconSpec.size);
              expect(icon.actualSize.width).toBe(iconSpec.size);
              expect(icon.actualSize.height).toBe(iconSpec.size);

              // Property: File must exist
              expect(existsSync(icon.path)).toBe(true);
            }
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test

    it('should generate icons with exact pixel dimensions matching specifications', async () => {
      // Arbitrary for valid source images
      const validSourceArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1024, max: 4096 })
      });

      await fc.assert(
        fc.asyncProperty(validSourceArb, async (config) => {
          // Create test source image
          const filename = `exact-size-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `exact-${Date.now()}-${Math.random()}`);

          // Generate both iOS and Android icons
          const iosIcons = await generateIOSIcons(sourcePath, join(testOutputDir, 'ios'));
          const androidIcons = await generateAndroidIcons(sourcePath, join(testOutputDir, 'android'));

          // Property: All generated icons must have exact dimensions
          const allIcons = [...iosIcons, ...androidIcons];
          
          for (const icon of allIcons) {
            // Verify actual file dimensions using Sharp
            const metadata = await sharp(icon.path).metadata();
            
            // Property: Metadata dimensions must match actualSize
            expect(metadata.width).toBe(icon.actualSize.width);
            expect(metadata.height).toBe(icon.actualSize.height);
            
            // Property: Icon must be square
            expect(icon.actualSize.width).toBe(icon.actualSize.height);
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test
  });

  /**
   * Property 3: Aspect ratio preservation
   * 
   * **Validates: Requirements 1.4**
   * 
   * For any square source image (width = height), all generated icons should
   * maintain the square aspect ratio (width = height).
   * 
   * Feature: app-icon-update, Property 3: Aspect ratio preservation
   */
  describe('Property 3: Aspect ratio preservation', () => {
    it('should maintain square aspect ratio for all iOS icons from square source images', async () => {
      // Arbitrary for square source images (width = height)
      const squareSourceArb = fc.integer({ min: 1024, max: 4096 }).map(size => ({
        width: size,
        height: size
      }));

      await fc.assert(
        fc.asyncProperty(squareSourceArb, async (config) => {
          // Create square test source image
          const filename = `square-ios-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `square-ios-${Date.now()}-${Math.random()}`);

          // Generate iOS icons
          const generatedIcons = await generateIOSIcons(sourcePath, testOutputDir);

          // Property: All generated icons from square source must be square
          for (const icon of generatedIcons) {
            expect(icon.actualSize.width).toBe(icon.actualSize.height);

            // Verify with Sharp as well
            const metadata = await sharp(icon.path).metadata();
            expect(metadata.width).toBe(metadata.height);
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test

    it('should maintain square aspect ratio for all Android icons from square source images', async () => {
      // Arbitrary for square source images (width = height)
      const squareSourceArb = fc.integer({ min: 1024, max: 4096 }).map(size => ({
        width: size,
        height: size
      }));

      await fc.assert(
        fc.asyncProperty(squareSourceArb, async (config) => {
          // Create square test source image
          const filename = `square-android-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `square-android-${Date.now()}-${Math.random()}`);

          // Generate Android icons
          const generatedIcons = await generateAndroidIcons(sourcePath, testOutputDir);

          // Property: All generated icons from square source must be square
          for (const icon of generatedIcons) {
            expect(icon.actualSize.width).toBe(icon.actualSize.height);

            // Verify with Sharp as well
            const metadata = await sharp(icon.path).metadata();
            expect(metadata.width).toBe(metadata.height);
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test

    it('should produce square icons regardless of source image dimensions', async () => {
      // Arbitrary for any valid source images (including non-square)
      const anyValidSourceArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1024, max: 4096 })
      });

      await fc.assert(
        fc.asyncProperty(anyValidSourceArb, async (config) => {
          // Create test source image (may be non-square)
          const filename = `any-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `any-${Date.now()}-${Math.random()}`);

          // Generate both iOS and Android icons
          const iosIcons = await generateIOSIcons(sourcePath, join(testOutputDir, 'ios'));
          const androidIcons = await generateAndroidIcons(sourcePath, join(testOutputDir, 'android'));

          // Property: ALL generated icons must be square, regardless of source aspect ratio
          const allIcons = [...iosIcons, ...androidIcons];
          
          for (const icon of allIcons) {
            // Property: Width must equal height
            expect(icon.actualSize.width).toBe(icon.actualSize.height);

            // Verify with Sharp
            const metadata = await sharp(icon.path).metadata();
            expect(metadata.width).toBe(metadata.height);
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test

    it('should preserve square aspect ratio across all icon sizes', async () => {
      // Arbitrary for square source images
      const squareSourceArb = fc.integer({ min: 1024, max: 4096 }).map(size => ({
        width: size,
        height: size
      }));

      await fc.assert(
        fc.asyncProperty(squareSourceArb, async (config) => {
          // Create square test source image
          const filename = `preserve-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const sourcePath = await createTestSourceImage(filename, config.width, config.height);
          const testOutputDir = join(outputDir, `preserve-${Date.now()}-${Math.random()}`);

          // Generate both iOS and Android icons
          const iosIcons = await generateIOSIcons(sourcePath, join(testOutputDir, 'ios'));
          const androidIcons = await generateAndroidIcons(sourcePath, join(testOutputDir, 'android'));

          // Property: For square source, aspect ratio = 1.0 for all generated icons
          const allIcons = [...iosIcons, ...androidIcons];
          
          for (const icon of allIcons) {
            const aspectRatio = icon.actualSize.width / icon.actualSize.height;
            
            // Property: Aspect ratio must be exactly 1.0 (square)
            expect(aspectRatio).toBe(1.0);
            
            // Property: Width and height must be identical
            expect(icon.actualSize.width).toBe(icon.actualSize.height);
          }
        }),
        { numRuns: 20 }
      );
    }, 60000); // 60 second timeout for property-based test
  });
});
