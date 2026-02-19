/**
 * Android Icon Generator
 * 
 * Generates Android app icons in all required densities from a source image.
 * Uses Sharp library with lanczos3 algorithm for high-quality resizing.
 * Generates both standard (ic_launcher.png) and round (ic_launcher_round.png) versions.
 */

import sharp from 'sharp';
import path from 'path';
import { promises as fs } from 'fs';
import { ANDROID_ICON_SIZES, ANDROID_ICON_NAMES } from '../constants';
import { IconFile } from '../types';

/**
 * Generates all required Android icons from a source image
 * 
 * @param sourcePath - Path to the source image (must be at least 1024x1024 PNG)
 * @param outputDir - Base directory where generated icons will be saved (e.g., android/app/src/main/res)
 * @returns Array of IconFile objects describing the generated icons
 * 
 * Requirements: 1.3, 1.4
 * - Generates icons for all Android density buckets (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi)
 * - Creates both ic_launcher.png and ic_launcher_round.png for each density
 * - Uses lanczos3 algorithm for high-quality scaling
 * - Maintains aspect ratio with center cropping for non-square images
 */
export async function generateAndroidIcons(
  sourcePath: string,
  outputDir: string
): Promise<IconFile[]> {
  const generatedIcons: IconFile[] = [];

  // Generate icons for each density bucket
  for (const iconSpec of ANDROID_ICON_SIZES) {
    const densityDir = path.join(outputDir, iconSpec.directory);
    
    // Ensure density directory exists
    await fs.mkdir(densityDir, { recursive: true });

    // Generate both standard and round launcher icons
    const iconNames = [ANDROID_ICON_NAMES.LAUNCHER, ANDROID_ICON_NAMES.LAUNCHER_ROUND];
    
    for (const iconName of iconNames) {
      const outputPath = path.join(densityDir, iconName);

      try {
        // Use Sharp to resize the image with high-quality lanczos3 algorithm
        await sharp(sourcePath)
          .resize(iconSpec.size, iconSpec.size, {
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
          scale: iconSpec.density,
          actualSize: {
            width: metadata.width || iconSpec.size,
            height: metadata.height || iconSpec.size
          }
        });

        console.log(`✓ Generated Android icon: ${iconSpec.directory}/${iconName} (${iconSpec.size}x${iconSpec.size})`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to generate Android icon ${iconSpec.directory}/${iconName}: ${errorMessage}`);
      }
    }
  }

  return generatedIcons;
}

/**
 * Generates a single Android icon for a specific density
 * Useful for testing or generating individual icons
 * 
 * @param sourcePath - Path to the source image
 * @param outputPath - Path where the icon will be saved
 * @param size - Size in pixels (e.g., 48, 72, 96, 144, 192)
 * @param density - Density bucket (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi)
 * @returns IconFile object describing the generated icon
 */
export async function generateSingleAndroidIcon(
  sourcePath: string,
  outputPath: string,
  size: number,
  density: string
): Promise<IconFile> {
  await sharp(sourcePath)
    .resize(size, size, {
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
    scale: density,
    actualSize: {
      width: metadata.width || size,
      height: metadata.height || size
    }
  };
}
