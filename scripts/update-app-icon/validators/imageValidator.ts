/**
 * Image Validator
 * 
 * Validates source images for app icon generation.
 * Ensures images meet minimum requirements for format and dimensions.
 */

import sharp from 'sharp';
import { ValidationResult } from '../types';
import { MIN_SOURCE_SIZE, REQUIRED_FORMAT } from '../constants';
import { existsSync } from 'fs';

/**
 * ImageValidator class
 * 
 * Validates source images to ensure they meet requirements:
 * - Format must be PNG
 * - Dimensions must be at least 1024x1024 pixels
 */
export class ImageValidator {
  /**
   * Validates a source image file
   * 
   * @param imagePath - Path to the source image file
   * @returns ValidationResult with validation status and details
   * 
   * @example
   * const validator = new ImageValidator();
   * const result = await validator.validateSourceImage('./fengmian.png');
   * if (result.isValid) {
   *   console.log(`Valid image: ${result.width}x${result.height} ${result.format}`);
   * } else {
   *   console.error('Validation errors:', result.errors);
   * }
   */
  async validateSourceImage(imagePath: string): Promise<ValidationResult> {
    const errors: string[] = [];
    let width = 0;
    let height = 0;
    let format = '';

    // Check if file exists
    if (!existsSync(imagePath)) {
      errors.push(`Source image file does not exist: ${imagePath}`);
      return {
        isValid: false,
        width: 0,
        height: 0,
        format: '',
        errors
      };
    }

    try {
      // Read image metadata using Sharp
      const metadata = await sharp(imagePath).metadata();

      // Extract dimensions and format
      width = metadata.width || 0;
      height = metadata.height || 0;
      format = metadata.format || '';

      // Validate format is PNG
      if (format.toLowerCase() !== REQUIRED_FORMAT) {
        errors.push(
          `Invalid image format: ${format}. Expected: ${REQUIRED_FORMAT.toUpperCase()}`
        );
      }

      // Validate minimum width
      if (width < MIN_SOURCE_SIZE) {
        errors.push(
          `Image width (${width}px) is less than minimum required (${MIN_SOURCE_SIZE}px)`
        );
      }

      // Validate minimum height
      if (height < MIN_SOURCE_SIZE) {
        errors.push(
          `Image height (${height}px) is less than minimum required (${MIN_SOURCE_SIZE}px)`
        );
      }

      // Optional: Warn if image is not square (but don't fail validation)
      if (width !== height && errors.length === 0) {
        // This is a warning, not an error - non-square images can still be processed
        // The icon generator will handle cropping/fitting
      }

    } catch (error) {
      // Handle Sharp errors (corrupted image, unsupported format, etc.)
      const errorMessage = error instanceof Error ? error.message : String(error);
      errors.push(`Failed to read image metadata: ${errorMessage}`);
    }

    return {
      isValid: errors.length === 0,
      width,
      height,
      format,
      errors
    };
  }
}
