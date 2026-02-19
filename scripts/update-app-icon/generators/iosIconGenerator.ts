/**
 * iOS Icon Generator
 * 
 * Generates iOS app icons in all required sizes from a source image.
 * Uses Sharp library with lanczos3 algorithm for high-quality resizing.
 */

import sharp from 'sharp';
import path from 'path';
import { promises as fs } from 'fs';
import { IOS_ICON_SIZES, getIOSIconFileName, getIOSIconPixelSize } from '../constants';
import { IconFile } from '../types';

/**
 * Generates all required iOS icons from a source image
 * 
 * @param sourcePath - Path to the source image (must be at least 1024x1024 PNG)
 * @param outputDir - Directory where generated icons will be saved
 * @returns Array of IconFile objects describing the generated icons
 * 
 * Requirements: 1.2, 1.4
 * - Generates all required iOS icon sizes
 * - Uses lanczos3 algorithm for high-quality scaling
 * - Maintains aspect ratio with center cropping for non-square images
 */
export async function generateIOSIcons(
  sourcePath: string,
  outputDir: string
): Promise<IconFile[]> {
  // Ensure output directory exists
  await fs.mkdir(outputDir, { recursive: true });

  const generatedIcons: IconFile[] = [];

  // Generate icons for each size and scale combination
  for (const iconSpec of IOS_ICON_SIZES) {
    for (const scale of iconSpec.scales) {
      const pixelSize = getIOSIconPixelSize(iconSpec.size, scale);
      const fileName = getIOSIconFileName(iconSpec.size, scale);
      const outputPath = path.join(outputDir, fileName);

      try {
        // Use Sharp to resize the image with high-quality lanczos3 algorithm
        await sharp(sourcePath)
          .resize(pixelSize, pixelSize, {
            kernel: sharp.kernel.lanczos3,
            fit: 'cover',           // Crop to fill the target size
            position: 'center'      // Center the crop
          })
          .png()                    // Ensure PNG format
          .toFile(outputPath);

        // Verify the generated icon size
        const metadata = await sharp(outputPath).metadata();

        generatedIcons.push({
          path: outputPath,
          size: iconSpec.size,
          scale: scale,
          actualSize: {
            width: metadata.width || pixelSize,
            height: metadata.height || pixelSize
          }
        });

        console.log(`✓ Generated iOS icon: ${fileName} (${pixelSize}x${pixelSize})`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to generate iOS icon ${fileName}: ${errorMessage}`);
      }
    }
  }

  return generatedIcons;
}

/**
 * Generates a single iOS icon with specified size and scale
 * Useful for testing or generating individual icons
 * 
 * @param sourcePath - Path to the source image
 * @param outputPath - Path where the icon will be saved
 * @param size - Base size in points (e.g., 20, 29, 40, 60, 1024)
 * @param scale - Scale factor (@1x, @2x, @3x)
 * @returns IconFile object describing the generated icon
 */
export async function generateSingleIOSIcon(
  sourcePath: string,
  outputPath: string,
  size: number,
  scale: string
): Promise<IconFile> {
  const pixelSize = getIOSIconPixelSize(size, scale);

  await sharp(sourcePath)
    .resize(pixelSize, pixelSize, {
      kernel: sharp.kernel.lanczos3,
      fit: 'cover',
      position: 'center'
    })
    .png()
    .toFile(outputPath);

  const metadata = await sharp(outputPath).metadata();

  return {
    path: outputPath,
    size: size,
    scale: scale,
    actualSize: {
      width: metadata.width || pixelSize,
      height: metadata.height || pixelSize
    }
  };
}
