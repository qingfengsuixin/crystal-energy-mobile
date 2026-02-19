/**
 * File Manager for App Icon Update Script
 * 
 * Handles file operations for copying and replacing icon files
 * for both iOS and Android platforms.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { IconFile } from '../types';
import { ANDROID_ICON_SIZES, ANDROID_ICON_NAMES, getIOSIconFileName } from '../constants';

/**
 * FileManager class handles all file system operations for icon replacement
 */
export class FileManager {
  /**
   * Ensures a directory exists, creating it if necessary
   * @param dirPath - Path to the directory
   */
  async ensureDirectoryExists(dirPath: string): Promise<void> {
    try {
      await fs.access(dirPath);
    } catch (error) {
      // Directory doesn't exist, create it recursively
      await fs.mkdir(dirPath, { recursive: true });
    }
  }

  /**
   * Replaces iOS icons in the target directory
   * @param icons - Array of iOS icon files to copy
   * @param targetDir - Target directory (AppIcon.appiconset)
   */
  async replaceIOSIcons(icons: IconFile[], targetDir: string): Promise<void> {
    // Ensure target directory exists
    await this.ensureDirectoryExists(targetDir);

    // Copy each icon file to the target directory
    for (const icon of icons) {
      const fileName = path.basename(icon.path);
      const targetPath = path.join(targetDir, fileName);
      
      await fs.copyFile(icon.path, targetPath);
    }
  }

  /**
   * Replaces Android icons in the mipmap directories
   * @param icons - Array of Android icon files to copy
   * @param targetDir - Base Android res directory
   */
  async replaceAndroidIcons(icons: IconFile[], targetDir: string): Promise<void> {
    // Group icons by density
    const iconsByDensity = new Map<string, IconFile>();
    
    for (const icon of icons) {
      iconsByDensity.set(icon.scale, icon);
    }

    // Copy icons to each mipmap directory
    for (const densityConfig of ANDROID_ICON_SIZES) {
      const icon = iconsByDensity.get(densityConfig.density);
      
      if (!icon) {
        throw new Error(`Missing icon for density: ${densityConfig.density}`);
      }

      // Ensure mipmap directory exists
      const mipmapDir = path.join(targetDir, densityConfig.directory);
      await this.ensureDirectoryExists(mipmapDir);

      // Copy as both ic_launcher.png and ic_launcher_round.png
      const launcherPath = path.join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER);
      const launcherRoundPath = path.join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER_ROUND);

      await fs.copyFile(icon.path, launcherPath);
      await fs.copyFile(icon.path, launcherRoundPath);
    }
  }
}
