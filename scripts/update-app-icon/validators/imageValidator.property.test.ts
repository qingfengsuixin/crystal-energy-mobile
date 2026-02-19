/**
 * Property-Based Tests for ImageValidator
 * 
 * Feature: app-icon-update
 * 
 * This file contains property-based tests using fast-check to verify
 * universal properties of the image validation system across many inputs.
 */

import * as fc from 'fast-check';
import { ImageValidator } from './imageValidator';
import sharp from 'sharp';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

describe('ImageValidator - Property-Based Tests', () => {
  const validator = new ImageValidator();
  const testDir = join(__dirname, '__test_pbt_images__');

  // Ensure test directory exists
  beforeAll(() => {
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }
  });

  // Cleanup test images after all tests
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
   * Helper function to create a test image with specified properties
   */
  const createTestImage = async (
    filename: string,
    width: number,
    height: number,
    format: 'png' | 'jpeg' | 'webp' = 'png'
  ): Promise<string> => {
    const filepath = join(testDir, filename);

    const buffer = await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: { r: 100, g: 150, b: 200, alpha: 1 }
      }
    })
      .toFormat(format)
      .toBuffer();

    writeFileSync(filepath, buffer);
    return filepath;
  };

  /**
   * Property 1: Input image validation
   * 
   * **Validates: Requirements 1.1**
   * 
   * For any input image file, if the image format is PNG and dimensions are
   * at least 1024x1024 pixels, the system should accept the image; otherwise
   * it should reject and provide clear error information.
   * 
   * Feature: app-icon-update, Property 1: Input image validation
   */
  describe('Property 1: Input image validation', () => {
    it('should accept all valid PNG images with dimensions >= 1024x1024', async () => {
      // Arbitrary for valid image configurations
      const validImageArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1024, max: 4096 }),
        format: fc.constant('png' as const)
      });

      await fc.assert(
        fc.asyncProperty(validImageArb, async (config) => {
          // Create test image with valid configuration
          const filename = `valid-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const imagePath = await createTestImage(
            filename,
            config.width,
            config.height,
            config.format
          );

          // Validate the image
          const result = await validator.validateSourceImage(imagePath);

          // Property: Valid images should be accepted
          expect(result.isValid).toBe(true);
          expect(result.width).toBe(config.width);
          expect(result.height).toBe(config.height);
          expect(result.format).toBe('png');
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout for property-based test

    it('should reject all images with width < 1024', async () => {
      // Arbitrary for images with invalid width
      const invalidWidthArb = fc.record({
        width: fc.integer({ min: 1, max: 1023 }),
        height: fc.integer({ min: 1024, max: 4096 }),
        format: fc.constant('png' as const)
      });

      await fc.assert(
        fc.asyncProperty(invalidWidthArb, async (config) => {
          // Create test image with invalid width
          const filename = `invalid-width-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const imagePath = await createTestImage(
            filename,
            config.width,
            config.height,
            config.format
          );

          // Validate the image
          const result = await validator.validateSourceImage(imagePath);

          // Property: Images with width < 1024 should be rejected
          expect(result.isValid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
          expect(result.errors.some(err => err.includes('width'))).toBe(true);
        }),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout for property-based test

    it('should reject all images with height < 1024', async () => {
      // Arbitrary for images with invalid height
      const invalidHeightArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1, max: 1023 }),
        format: fc.constant('png' as const)
      });

      await fc.assert(
        fc.asyncProperty(invalidHeightArb, async (config) => {
          // Create test image with invalid height
          const filename = `invalid-height-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const imagePath = await createTestImage(
            filename,
            config.width,
            config.height,
            config.format
          );

          // Validate the image
          const result = await validator.validateSourceImage(imagePath);

          // Property: Images with height < 1024 should be rejected
          expect(result.isValid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
          expect(result.errors.some(err => err.includes('height'))).toBe(true);
        }),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout for property-based test

    it('should reject all non-PNG format images', async () => {
      // Arbitrary for images with invalid format
      const invalidFormatArb = fc.record({
        width: fc.integer({ min: 1024, max: 4096 }),
        height: fc.integer({ min: 1024, max: 4096 }),
        format: fc.constantFrom('jpeg' as const, 'webp' as const)
      });

      await fc.assert(
        fc.asyncProperty(invalidFormatArb, async (config) => {
          // Create test image with invalid format
          const extension = config.format === 'jpeg' ? 'jpg' : 'webp';
          const filename = `invalid-format-${config.width}x${config.height}-${Date.now()}-${Math.random()}.${extension}`;
          const imagePath = await createTestImage(
            filename,
            config.width,
            config.height,
            config.format
          );

          // Validate the image
          const result = await validator.validateSourceImage(imagePath);

          // Property: Non-PNG images should be rejected
          expect(result.isValid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
          expect(result.errors.some(err => err.includes('format'))).toBe(true);
        }),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout for property-based test

    it('should reject images with both dimensions < 1024', async () => {
      // Arbitrary for images with both dimensions invalid
      const invalidBothArb = fc.record({
        width: fc.integer({ min: 1, max: 1023 }),
        height: fc.integer({ min: 1, max: 1023 }),
        format: fc.constant('png' as const)
      });

      await fc.assert(
        fc.asyncProperty(invalidBothArb, async (config) => {
          // Create test image with both dimensions invalid
          const filename = `invalid-both-${config.width}x${config.height}-${Date.now()}-${Math.random()}.png`;
          const imagePath = await createTestImage(
            filename,
            config.width,
            config.height,
            config.format
          );

          // Validate the image
          const result = await validator.validateSourceImage(imagePath);

          // Property: Images with both dimensions < 1024 should be rejected
          expect(result.isValid).toBe(false);
          expect(result.errors.length).toBeGreaterThanOrEqual(2);
          expect(result.errors.some(err => err.includes('width'))).toBe(true);
          expect(result.errors.some(err => err.includes('height'))).toBe(true);
        }),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout for property-based test

    it('should provide clear error messages for all invalid images', async () => {
      // Arbitrary for any invalid image configuration
      const invalidImageArb = fc.oneof(
        // Invalid width
        fc.record({
          width: fc.integer({ min: 1, max: 1023 }),
          height: fc.integer({ min: 1024, max: 4096 }),
          format: fc.constant('png' as const)
        }),
        // Invalid height
        fc.record({
          width: fc.integer({ min: 1024, max: 4096 }),
          height: fc.integer({ min: 1, max: 1023 }),
          format: fc.constant('png' as const)
        }),
        // Invalid format
        fc.record({
          width: fc.integer({ min: 1024, max: 4096 }),
          height: fc.integer({ min: 1024, max: 4096 }),
          format: fc.constantFrom('jpeg' as const, 'webp' as const)
        })
      );

      await fc.assert(
        fc.asyncProperty(invalidImageArb, async (config) => {
          // Create test image with invalid configuration
          const extension = config.format === 'png' ? 'png' : config.format === 'jpeg' ? 'jpg' : 'webp';
          const filename = `invalid-${config.width}x${config.height}-${Date.now()}-${Math.random()}.${extension}`;
          const imagePath = await createTestImage(
            filename,
            config.width,
            config.height,
            config.format
          );

          // Validate the image
          const result = await validator.validateSourceImage(imagePath);

          // Property: All invalid images should be rejected with clear error messages
          expect(result.isValid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
          
          // Each error message should be non-empty and descriptive
          result.errors.forEach(error => {
            expect(error.length).toBeGreaterThan(0);
            expect(typeof error).toBe('string');
          });
        }),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout for property-based test
  });
});
