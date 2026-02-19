/**
 * Unit tests for FileManager
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { FileManager } from './fileManager';
import { IconFile } from '../types';
import { ANDROID_ICON_SIZES, ANDROID_ICON_NAMES } from '../constants';

describe('FileManager', () => {
  let fileManager: FileManager;
  let testDir: string;

  beforeEach(() => {
    fileManager = new FileManager();
    testDir = path.join(__dirname, '__test_temp__');
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors if directory doesn't exist
    }
  });

  describe('ensureDirectoryExists', () => {
    it('should create a directory if it does not exist', async () => {
      const newDir = path.join(testDir, 'new-directory');
      
      await fileManager.ensureDirectoryExists(newDir);
      
      const stats = await fs.stat(newDir);
      expect(stats.isDirectory()).toBe(true);
    });

    it('should not throw error if directory already exists', async () => {
      const existingDir = path.join(testDir, 'existing-directory');
      await fs.mkdir(existingDir, { recursive: true });
      
      await expect(fileManager.ensureDirectoryExists(existingDir)).resolves.not.toThrow();
    });

    it('should create nested directories recursively', async () => {
      const nestedDir = path.join(testDir, 'level1', 'level2', 'level3');
      
      await fileManager.ensureDirectoryExists(nestedDir);
      
      const stats = await fs.stat(nestedDir);
      expect(stats.isDirectory()).toBe(true);
    });
  });

  describe('replaceIOSIcons', () => {
    it('should copy iOS icon files to target directory', async () => {
      // Create source icons
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = [
        {
          path: path.join(sourceDir, 'icon-20@2x.png'),
          size: 20,
          scale: '@2x',
          actualSize: { width: 40, height: 40 }
        },
        {
          path: path.join(sourceDir, 'icon-60@3x.png'),
          size: 60,
          scale: '@3x',
          actualSize: { width: 180, height: 180 }
        }
      ];

      // Create dummy icon files
      for (const icon of icons) {
        await fs.writeFile(icon.path, 'dummy icon data');
      }

      const targetDir = path.join(testDir, 'ios-target');
      
      await fileManager.replaceIOSIcons(icons, targetDir);
      
      // Verify files were copied
      for (const icon of icons) {
        const fileName = path.basename(icon.path);
        const targetPath = path.join(targetDir, fileName);
        const exists = await fs.access(targetPath).then(() => true).catch(() => false);
        expect(exists).toBe(true);
        
        const content = await fs.readFile(targetPath, 'utf-8');
        expect(content).toBe('dummy icon data');
      }
    });

    it('should create target directory if it does not exist', async () => {
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = [
        {
          path: path.join(sourceDir, 'icon-20@2x.png'),
          size: 20,
          scale: '@2x',
          actualSize: { width: 40, height: 40 }
        }
      ];

      await fs.writeFile(icons[0].path, 'test data');

      const targetDir = path.join(testDir, 'non-existent', 'ios-target');
      
      await fileManager.replaceIOSIcons(icons, targetDir);
      
      const stats = await fs.stat(targetDir);
      expect(stats.isDirectory()).toBe(true);
    });

    it('should use correct iOS file naming convention', async () => {
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = [
        {
          path: path.join(sourceDir, 'icon-29@2x.png'),
          size: 29,
          scale: '@2x',
          actualSize: { width: 58, height: 58 }
        },
        {
          path: path.join(sourceDir, 'icon-40@3x.png'),
          size: 40,
          scale: '@3x',
          actualSize: { width: 120, height: 120 }
        }
      ];

      for (const icon of icons) {
        await fs.writeFile(icon.path, 'icon data');
      }

      const targetDir = path.join(testDir, 'ios-target');
      
      await fileManager.replaceIOSIcons(icons, targetDir);
      
      // Verify correct file names
      const expectedFiles = ['icon-29@2x.png', 'icon-40@3x.png'];
      for (const fileName of expectedFiles) {
        const targetPath = path.join(targetDir, fileName);
        const exists = await fs.access(targetPath).then(() => true).catch(() => false);
        expect(exists).toBe(true);
      }
    });
  });

  describe('replaceAndroidIcons', () => {
    it('should copy Android icons to correct mipmap directories', async () => {
      // Create source icons
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = ANDROID_ICON_SIZES.map(config => ({
        path: path.join(sourceDir, `icon-${config.density}.png`),
        size: config.size,
        scale: config.density,
        actualSize: { width: config.size, height: config.size }
      }));

      // Create dummy icon files
      for (const icon of icons) {
        await fs.writeFile(icon.path, `icon data for ${icon.scale}`);
      }

      const targetDir = path.join(testDir, 'android-res');
      
      await fileManager.replaceAndroidIcons(icons, targetDir);
      
      // Verify files were copied to correct directories
      for (const config of ANDROID_ICON_SIZES) {
        const mipmapDir = path.join(targetDir, config.directory);
        
        // Check ic_launcher.png
        const launcherPath = path.join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER);
        const launcherExists = await fs.access(launcherPath).then(() => true).catch(() => false);
        expect(launcherExists).toBe(true);
        
        // Check ic_launcher_round.png
        const launcherRoundPath = path.join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER_ROUND);
        const launcherRoundExists = await fs.access(launcherRoundPath).then(() => true).catch(() => false);
        expect(launcherRoundExists).toBe(true);
        
        // Verify content
        const content = await fs.readFile(launcherPath, 'utf-8');
        expect(content).toBe(`icon data for ${config.density}`);
      }
    });

    it('should create mipmap directories if they do not exist', async () => {
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = ANDROID_ICON_SIZES.map(config => ({
        path: path.join(sourceDir, `icon-${config.density}.png`),
        size: config.size,
        scale: config.density,
        actualSize: { width: config.size, height: config.size }
      }));

      for (const icon of icons) {
        await fs.writeFile(icon.path, 'test data');
      }

      const targetDir = path.join(testDir, 'android-res');
      
      await fileManager.replaceAndroidIcons(icons, targetDir);
      
      // Verify all mipmap directories were created
      for (const config of ANDROID_ICON_SIZES) {
        const mipmapDir = path.join(targetDir, config.directory);
        const stats = await fs.stat(mipmapDir);
        expect(stats.isDirectory()).toBe(true);
      }
    });

    it('should use unified file names (ic_launcher.png and ic_launcher_round.png)', async () => {
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = ANDROID_ICON_SIZES.map(config => ({
        path: path.join(sourceDir, `icon-${config.density}.png`),
        size: config.size,
        scale: config.density,
        actualSize: { width: config.size, height: config.size }
      }));

      for (const icon of icons) {
        await fs.writeFile(icon.path, 'icon data');
      }

      const targetDir = path.join(testDir, 'android-res');
      
      await fileManager.replaceAndroidIcons(icons, targetDir);
      
      // Verify file names in each mipmap directory
      for (const config of ANDROID_ICON_SIZES) {
        const mipmapDir = path.join(targetDir, config.directory);
        const files = await fs.readdir(mipmapDir);
        
        expect(files).toContain(ANDROID_ICON_NAMES.LAUNCHER);
        expect(files).toContain(ANDROID_ICON_NAMES.LAUNCHER_ROUND);
      }
    });

    it('should throw error if icon for a density is missing', async () => {
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      // Create incomplete icon set (missing xxxhdpi)
      const icons: IconFile[] = ANDROID_ICON_SIZES
        .filter(config => config.density !== 'xxxhdpi')
        .map(config => ({
          path: path.join(sourceDir, `icon-${config.density}.png`),
          size: config.size,
          scale: config.density,
          actualSize: { width: config.size, height: config.size }
        }));

      for (const icon of icons) {
        await fs.writeFile(icon.path, 'icon data');
      }

      const targetDir = path.join(testDir, 'android-res');
      
      await expect(fileManager.replaceAndroidIcons(icons, targetDir))
        .rejects.toThrow('Missing icon for density: xxxhdpi');
    });

    it('should copy same source icon to both launcher and launcher_round', async () => {
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      // Create all required icons
      const icons: IconFile[] = ANDROID_ICON_SIZES.map(config => ({
        path: path.join(sourceDir, `icon-${config.density}.png`),
        size: config.size,
        scale: config.density,
        actualSize: { width: config.size, height: config.size }
      }));

      // Write unique data for mdpi to test
      for (const icon of icons) {
        const data = icon.scale === 'mdpi' ? 'unique icon data' : 'other icon data';
        await fs.writeFile(icon.path, data);
      }

      const targetDir = path.join(testDir, 'android-res');
      
      await fileManager.replaceAndroidIcons(icons, targetDir);
      
      // Only test mdpi for verification
      const mdpiConfig = ANDROID_ICON_SIZES.find(c => c.density === 'mdpi')!;
      const mipmapDir = path.join(targetDir, mdpiConfig.directory);
      
      // Verify both files have the same content
      const launcherPath = path.join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER);
      const launcherRoundPath = path.join(mipmapDir, ANDROID_ICON_NAMES.LAUNCHER_ROUND);
      
      const launcherContent = await fs.readFile(launcherPath, 'utf-8');
      const launcherRoundContent = await fs.readFile(launcherRoundPath, 'utf-8');
      
      expect(launcherContent).toBe('unique icon data');
      expect(launcherRoundContent).toBe('unique icon data');
    });
  });

  describe('preserving non-icon files', () => {
    it('should preserve existing non-icon files in iOS target directory', async () => {
      const targetDir = path.join(testDir, 'ios-target');
      await fs.mkdir(targetDir, { recursive: true });
      
      // Create a non-icon file
      const nonIconFile = path.join(targetDir, 'Contents.json');
      await fs.writeFile(nonIconFile, '{"info": "test"}');
      
      // Create source icons
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = [{
        path: path.join(sourceDir, 'icon-20@2x.png'),
        size: 20,
        scale: '@2x',
        actualSize: { width: 40, height: 40 }
      }];

      await fs.writeFile(icons[0].path, 'icon data');
      
      await fileManager.replaceIOSIcons(icons, targetDir);
      
      // Verify non-icon file still exists with same content
      const content = await fs.readFile(nonIconFile, 'utf-8');
      expect(content).toBe('{"info": "test"}');
    });

    it('should preserve existing non-icon files in Android mipmap directories', async () => {
      const targetDir = path.join(testDir, 'android-res');
      const mipmapDir = path.join(targetDir, 'mipmap-mdpi');
      await fs.mkdir(mipmapDir, { recursive: true });
      
      // Create a non-icon file
      const nonIconFile = path.join(mipmapDir, 'ic_notification.png');
      await fs.writeFile(nonIconFile, 'notification icon data');
      
      // Create source icons for all densities
      const sourceDir = path.join(testDir, 'source');
      await fs.mkdir(sourceDir, { recursive: true });
      
      const icons: IconFile[] = ANDROID_ICON_SIZES.map(config => ({
        path: path.join(sourceDir, `icon-${config.density}.png`),
        size: config.size,
        scale: config.density,
        actualSize: { width: config.size, height: config.size }
      }));

      for (const icon of icons) {
        await fs.writeFile(icon.path, 'launcher icon data');
      }
      
      await fileManager.replaceAndroidIcons(icons, targetDir);
      
      // Verify non-icon file still exists with same content
      const content = await fs.readFile(nonIconFile, 'utf-8');
      expect(content).toBe('notification icon data');
    });
  });
});
