/**
 * Unit Tests for ImageValidator
 * 
 * Tests the image validation functionality including:
 * - Valid PNG images
 * - Invalid formats
 * - Invalid dimensions
 * - Non-existent files
 */

import { ImageValidator } from './imageValidator';
import sharp from 'sharp';
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

describe('ImageValidator', () => {
  const validator = new ImageValidator();
  const testDir = join(__dirname, '__test_images__');
  
  // Helper function to create test images
  const createTestImage = async (
    filename: string,
    width: number,
    height: number,
    format: 'png' | 'jpeg' | 'webp' = 'png'
  ): Promise<string> => {
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }
    
    const filepath = join(testDir, filename);
    
    // Create a solid color image
    const buffer = await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: { r: 255, g: 0, b: 0, alpha: 1 }
      }
    })
      .toFormat(format)
      .toBuffer();
    
    writeFileSync(filepath, buffer);
    return filepath;
  };
  
  // Cleanup test images after all tests
  afterAll(() => {
    if (existsSync(testDir)) {
      const fs = require('fs');
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  describe('validateSourceImage', () => {
    it('should validate a valid PNG image (1024x1024)', async () => {
      const imagePath = await createTestImage('valid-1024.png', 1024, 1024);
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(true);
      expect(result.width).toBe(1024);
      expect(result.height).toBe(1024);
      expect(result.format).toBe('png');
      expect(result.errors).toHaveLength(0);
    });

    it('should validate a valid PNG image larger than 1024x1024', async () => {
      const imagePath = await createTestImage('valid-2048.png', 2048, 2048);
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(true);
      expect(result.width).toBe(2048);
      expect(result.height).toBe(2048);
      expect(result.format).toBe('png');
      expect(result.errors).toHaveLength(0);
    });

    it('should reject an image with width less than 1024', async () => {
      const imagePath = await createTestImage('invalid-width.png', 1023, 1024);
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(false);
      expect(result.width).toBe(1023);
      expect(result.height).toBe(1024);
      expect(result.errors).toContain(
        'Image width (1023px) is less than minimum required (1024px)'
      );
    });

    it('should reject an image with height less than 1024', async () => {
      const imagePath = await createTestImage('invalid-height.png', 1024, 1023);
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(false);
      expect(result.width).toBe(1024);
      expect(result.height).toBe(1023);
      expect(result.errors).toContain(
        'Image height (1023px) is less than minimum required (1024px)'
      );
    });

    it('should reject an image with both dimensions less than 1024', async () => {
      const imagePath = await createTestImage('invalid-both.png', 512, 512);
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(false);
      expect(result.width).toBe(512);
      expect(result.height).toBe(512);
      expect(result.errors).toHaveLength(2);
      expect(result.errors).toContain(
        'Image width (512px) is less than minimum required (1024px)'
      );
      expect(result.errors).toContain(
        'Image height (512px) is less than minimum required (1024px)'
      );
    });

    it('should reject a non-PNG format (JPEG)', async () => {
      const imagePath = await createTestImage('invalid-format.jpg', 1024, 1024, 'jpeg');
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(false);
      expect(result.format).toBe('jpeg');
      expect(result.errors).toContain(
        'Invalid image format: jpeg. Expected: PNG'
      );
    });

    it('should reject a non-existent file', async () => {
      const imagePath = join(testDir, 'non-existent.png');
      
      const result = await validator.validateSourceImage(imagePath);
      
      expect(result.isValid).toBe(false);
      expect(result.width).toBe(0);
      expect(result.height).toBe(0);
      expect(result.format).toBe('');
      expect(result.errors).toContain(
        `Source image file does not exist: ${imagePath}`
      );
    });

    it('should accept non-square images if they meet size requirements', async () => {
      const imagePath = await createTestImage('non-square.png', 1024, 2048);
      
      const result = await validator.validateSourceImage(imagePath);
      
      // Non-square images are accepted (will be cropped by generator)
      expect(result.isValid).toBe(true);
      expect(result.width).toBe(1024);
      expect(result.height).toBe(2048);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle corrupted image files gracefully', async () => {
      const filepath = join(testDir, 'corrupted.png');
      if (!existsSync(testDir)) {
        mkdirSync(testDir, { recursive: true });
      }
      
      // Write invalid data
      writeFileSync(filepath, 'This is not a valid image file');
      
      const result = await validator.validateSourceImage(filepath);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Failed to read image metadata');
    });
  });
});
