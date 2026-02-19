/**
 * Unit tests for ConfigManager
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { ConfigManager } from './configManager';
import { IconFile, ContentsJSON } from '../types';

describe('ConfigManager', () => {
  let configManager: ConfigManager;
  let tempDir: string;

  beforeEach(async () => {
    configManager = new ConfigManager();
    // Create a temporary directory for testing
    tempDir = path.join(__dirname, '..', '..', '..', 'temp-test-config');
    await fs.mkdir(tempDir, { recursive: true });
  });

  afterEach(async () => {
    // Clean up temporary directory
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('updateContentsJSON', () => {
    it('should create a new Contents.json file when none exists', async () => {
      const icons: IconFile[] = [
        {
          path: path.join(tempDir, 'icon-20@2x.png'),
          size: 20,
          scale: '@2x',
          actualSize: { width: 40, height: 40 }
        },
        {
          path: path.join(tempDir, 'icon-20@3x.png'),
          size: 20,
          scale: '@3x',
          actualSize: { width: 60, height: 60 }
        }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      // Verify Contents.json was created
      const contentsPath = path.join(tempDir, 'Contents.json');
      const exists = await fs.access(contentsPath).then(() => true).catch(() => false);
      expect(exists).toBe(true);

      // Verify JSON content
      const content = await fs.readFile(contentsPath, 'utf-8');
      const json: ContentsJSON = JSON.parse(content);

      expect(json.images).toHaveLength(2);
      expect(json.info).toEqual({
        author: 'xcode',
        version: 1
      });
    });

    it('should generate valid JSON format', async () => {
      const icons: IconFile[] = [
        {
          path: path.join(tempDir, 'icon-60@2x.png'),
          size: 60,
          scale: '@2x',
          actualSize: { width: 120, height: 120 }
        }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      const contentsPath = path.join(tempDir, 'Contents.json');
      const content = await fs.readFile(contentsPath, 'utf-8');
      
      // Should be able to parse without errors
      expect(() => JSON.parse(content)).not.toThrow();
      
      // Verify formatting (2-space indentation)
      expect(content).toContain('  "images"');
      expect(content).toContain('    {');
    });

    it('should include all icon files in the JSON', async () => {
      const icons: IconFile[] = [
        {
          path: path.join(tempDir, 'icon-20@2x.png'),
          size: 20,
          scale: '@2x',
          actualSize: { width: 40, height: 40 }
        },
        {
          path: path.join(tempDir, 'icon-29@2x.png'),
          size: 29,
          scale: '@2x',
          actualSize: { width: 58, height: 58 }
        },
        {
          path: path.join(tempDir, 'icon-40@3x.png'),
          size: 40,
          scale: '@3x',
          actualSize: { width: 120, height: 120 }
        }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      const contentsPath = path.join(tempDir, 'Contents.json');
      const content = await fs.readFile(contentsPath, 'utf-8');
      const json: ContentsJSON = JSON.parse(content);

      expect(json.images).toHaveLength(3);
      
      // Verify all filenames are present
      const filenames = json.images.map(img => img.filename);
      expect(filenames).toContain('icon-20@2x.png');
      expect(filenames).toContain('icon-29@2x.png');
      expect(filenames).toContain('icon-40@3x.png');
    });

    it('should set correct fields for each ImageEntry', async () => {
      const icons: IconFile[] = [
        {
          path: path.join(tempDir, 'icon-60@2x.png'),
          size: 60,
          scale: '@2x',
          actualSize: { width: 120, height: 120 }
        }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      const contentsPath = path.join(tempDir, 'Contents.json');
      const content = await fs.readFile(contentsPath, 'utf-8');
      const json: ContentsJSON = JSON.parse(content);

      const entry = json.images[0];
      expect(entry.filename).toBe('icon-60@2x.png');
      expect(entry.idiom).toBe('iphone');
      expect(entry.scale).toBe('@2x');
      expect(entry.size).toBe('60x60');
    });

    it('should set idiom to "ios-marketing" for 1024x1024 icon', async () => {
      const icons: IconFile[] = [
        {
          path: path.join(tempDir, 'icon-1024@1x.png'),
          size: 1024,
          scale: '@1x',
          actualSize: { width: 1024, height: 1024 }
        }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      const contentsPath = path.join(tempDir, 'Contents.json');
      const content = await fs.readFile(contentsPath, 'utf-8');
      const json: ContentsJSON = JSON.parse(content);

      const entry = json.images[0];
      expect(entry.idiom).toBe('ios-marketing');
      expect(entry.size).toBe('1024x1024');
    });

    it('should preserve existing info section when updating', async () => {
      // Create an existing Contents.json with custom info
      const existingContents: ContentsJSON = {
        images: [],
        info: {
          author: 'custom-author',
          version: 2
        }
      };

      const contentsPath = path.join(tempDir, 'Contents.json');
      await fs.writeFile(contentsPath, JSON.stringify(existingContents, null, 2), 'utf-8');

      const icons: IconFile[] = [
        {
          path: path.join(tempDir, 'icon-20@2x.png'),
          size: 20,
          scale: '@2x',
          actualSize: { width: 40, height: 40 }
        }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      const content = await fs.readFile(contentsPath, 'utf-8');
      const json: ContentsJSON = JSON.parse(content);

      // Info section should be preserved
      expect(json.info.author).toBe('custom-author');
      expect(json.info.version).toBe(2);
    });

    it('should handle all iOS icon sizes correctly', async () => {
      const icons: IconFile[] = [
        { path: path.join(tempDir, 'icon-20@2x.png'), size: 20, scale: '@2x', actualSize: { width: 40, height: 40 } },
        { path: path.join(tempDir, 'icon-20@3x.png'), size: 20, scale: '@3x', actualSize: { width: 60, height: 60 } },
        { path: path.join(tempDir, 'icon-29@2x.png'), size: 29, scale: '@2x', actualSize: { width: 58, height: 58 } },
        { path: path.join(tempDir, 'icon-29@3x.png'), size: 29, scale: '@3x', actualSize: { width: 87, height: 87 } },
        { path: path.join(tempDir, 'icon-40@2x.png'), size: 40, scale: '@2x', actualSize: { width: 80, height: 80 } },
        { path: path.join(tempDir, 'icon-40@3x.png'), size: 40, scale: '@3x', actualSize: { width: 120, height: 120 } },
        { path: path.join(tempDir, 'icon-60@2x.png'), size: 60, scale: '@2x', actualSize: { width: 120, height: 120 } },
        { path: path.join(tempDir, 'icon-60@3x.png'), size: 60, scale: '@3x', actualSize: { width: 180, height: 180 } },
        { path: path.join(tempDir, 'icon-1024@1x.png'), size: 1024, scale: '@1x', actualSize: { width: 1024, height: 1024 } }
      ];

      await configManager.updateContentsJSON(tempDir, icons);

      const contentsPath = path.join(tempDir, 'Contents.json');
      const content = await fs.readFile(contentsPath, 'utf-8');
      const json: ContentsJSON = JSON.parse(content);

      expect(json.images).toHaveLength(9);

      // Verify each entry has required fields
      json.images.forEach(entry => {
        expect(entry.filename).toBeTruthy();
        expect(entry.idiom).toBeTruthy();
        expect(entry.scale).toBeTruthy();
        expect(entry.size).toBeTruthy();
      });

      // Verify the marketing icon has correct idiom
      const marketingIcon = json.images.find(img => img.filename === 'icon-1024@1x.png');
      expect(marketingIcon?.idiom).toBe('ios-marketing');

      // Verify other icons have iphone idiom
      const regularIcons = json.images.filter(img => img.filename !== 'icon-1024@1x.png');
      regularIcons.forEach(icon => {
        expect(icon.idiom).toBe('iphone');
      });
    });
  });
});
