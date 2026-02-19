/**
 * Config Manager for App Icon Update Script
 * 
 * Handles updating the iOS Contents.json configuration file
 * in the AppIcon.appiconset directory.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { ContentsJSON, ImageEntry, IconFile } from '../types';
import { getIOSIconFileName, getIOSIconPixelSize } from '../constants';

/**
 * ConfigManager class handles iOS Contents.json configuration updates
 */
export class ConfigManager {
  /**
   * Updates the Contents.json file in the iOS AppIcon.appiconset directory
   * @param iconsDir - Path to the AppIcon.appiconset directory
   * @param icons - Array of iOS icon files that were generated
   */
  async updateContentsJSON(iconsDir: string, icons: IconFile[]): Promise<void> {
    const contentsPath = path.join(iconsDir, 'Contents.json');
    
    // Read existing Contents.json if it exists
    let existingContents: ContentsJSON | null = null;
    try {
      const existingData = await fs.readFile(contentsPath, 'utf-8');
      existingContents = JSON.parse(existingData);
    } catch (error) {
      // File doesn't exist or is invalid, we'll create a new one
      existingContents = null;
    }

    // Create ImageEntry for each iOS icon
    const imageEntries: ImageEntry[] = icons.map(icon => {
      const fileName = path.basename(icon.path);
      
      // Extract size and scale from the icon metadata
      // icon.size is the base size (e.g., 20, 29, 40, 60, 1024)
      // icon.scale is the scale factor (e.g., @1x, @2x, @3x)
      const sizeString = `${icon.size}x${icon.size}`;
      
      // Determine idiom based on size
      let idiom = 'iphone';
      if (icon.size === 1024) {
        idiom = 'ios-marketing';
      }
      
      return {
        filename: fileName,
        idiom: idiom,
        scale: icon.scale,
        size: sizeString
      };
    });

    // Generate complete ContentsJSON object
    const contentsJSON: ContentsJSON = {
      images: imageEntries,
      info: existingContents?.info || {
        author: 'xcode',
        version: 1
      }
    };

    // Format and write JSON with 2-space indentation
    const jsonString = JSON.stringify(contentsJSON, null, 2);
    await fs.writeFile(contentsPath, jsonString, 'utf-8');
  }
}
