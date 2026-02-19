/**
 * Constants for App Icon Update Script
 * 
 * This file defines all icon size specifications for iOS and Android platforms.
 */

/**
 * iOS Icon Size Configuration
 * Each entry defines a base size and the scales (@1x, @2x, @3x) needed
 */
export interface IOSIconSize {
  size: number;           // Base size in points
  scales: string[];       // Scale factors (@1x, @2x, @3x)
  idiom: string;          // Device type (iphone, ipad, ios-marketing)
}

export const IOS_ICON_SIZES: IOSIconSize[] = [
  // iPhone Notification Icons
  { size: 20, scales: ['@2x', '@3x'], idiom: 'iphone' },
  
  // iPhone Settings Icons
  { size: 29, scales: ['@2x', '@3x'], idiom: 'iphone' },
  
  // iPhone Spotlight Icons
  { size: 40, scales: ['@2x', '@3x'], idiom: 'iphone' },
  
  // iPhone App Icons
  { size: 60, scales: ['@2x', '@3x'], idiom: 'iphone' },
  
  // App Store Icon
  { size: 1024, scales: ['@1x'], idiom: 'ios-marketing' }
];

/**
 * Android Icon Size Configuration
 * Each entry defines a density bucket and the corresponding pixel size
 */
export interface AndroidIconSize {
  density: string;        // Density bucket (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi)
  size: number;           // Size in pixels
  directory: string;      // Target directory name
}

export const ANDROID_ICON_SIZES: AndroidIconSize[] = [
  { density: 'mdpi', size: 48, directory: 'mipmap-mdpi' },
  { density: 'hdpi', size: 72, directory: 'mipmap-hdpi' },
  { density: 'xhdpi', size: 96, directory: 'mipmap-xhdpi' },
  { density: 'xxhdpi', size: 144, directory: 'mipmap-xxhdpi' },
  { density: 'xxxhdpi', size: 192, directory: 'mipmap-xxxhdpi' }
];

/**
 * Android icon file names
 */
export const ANDROID_ICON_NAMES = {
  LAUNCHER: 'ic_launcher.png',
  LAUNCHER_ROUND: 'ic_launcher_round.png'
};

/**
 * Default paths configuration
 */
export interface IconConfig {
  sourcePath: string;
  iosTargetDir: string;
  androidTargetDir: string;
  tempDir: string;
}

export const DEFAULT_CONFIG: IconConfig = {
  sourcePath: './fengmian.png',
  iosTargetDir: './ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset',
  androidTargetDir: './android/app/src/main/res',
  tempDir: './temp-icons'
};

/**
 * Minimum source image requirements
 */
export const MIN_SOURCE_SIZE = 1024;
export const REQUIRED_FORMAT = 'png';

/**
 * iOS icon file naming pattern
 * Format: icon-{size}@{scale}.png
 * Example: icon-20@2x.png, icon-60@3x.png
 */
export function getIOSIconFileName(size: number, scale: string): string {
  return `icon-${size}${scale}.png`;
}

/**
 * Calculate actual pixel size for iOS icons
 * Example: size=20, scale=@2x => 40 pixels
 */
export function getIOSIconPixelSize(size: number, scale: string): number {
  const scaleMultiplier = scale === '@1x' ? 1 : scale === '@2x' ? 2 : 3;
  return size * scaleMultiplier;
}
