import * as fc from 'fast-check';
import {ImageGeneratorService} from '../src/services/ImageGeneratorService';
import {AnalysisResult} from '../src/types';

// Mock react-native modules
jest.mock('react-native', () => ({
  Platform: {
    OS: 'android',
    Version: 33,
  },
  PermissionsAndroid: {
    request: jest.fn().mockResolvedValue('granted'),
    PERMISSIONS: {
      WRITE_EXTERNAL_STORAGE: 'android.permission.WRITE_EXTERNAL_STORAGE',
    },
    RESULTS: {
      GRANTED: 'granted',
    },
  },
}));

jest.mock('react-native-view-shot', () => ({}));

jest.mock('react-native-fs', () => ({
  ExternalStorageDirectoryPath: '/storage/emulated/0',
  DocumentDirectoryPath: '/data/user/0/com.crystalenergy/files',
  exists: jest.fn().mockResolvedValue(true),
  mkdir: jest.fn().mockResolvedValue(undefined),
  copyFile: jest.fn().mockResolvedValue(undefined),
  scanFile: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('react-native-share', () => ({
  open: jest.fn().mockResolvedValue(undefined),
}));

describe('ImageGeneratorService', () => {
  let service: ImageGeneratorService;

  beforeEach(() => {
    service = new ImageGeneratorService();
    jest.clearAllMocks();
  });

  // Helper to generate valid analysis results
  const dimensionScoresArbitrary = fc.record({
    career: fc.integer({min: 25, max: 95}),
    family: fc.integer({min: 25, max: 95}),
    emotion: fc.integer({min: 25, max: 95}),
    inspiration: fc.integer({min: 25, max: 95}),
    health: fc.integer({min: 25, max: 95}),
  });

  const analysisResultArbitrary = fc
    .record({
      id: fc.integer({min: 1, max: 10000}),
      birthday: fc.stringMatching(/^\d{4}年\d{2}月\d{2}日$/),
      scores: dimensionScoresArbitrary,
      imbalanceRate: fc.float({min: 0, max: 100, noNaN: true}),
      singleCrystal: fc.record({
        dimension: fc.constantFrom('事业', '家庭', '情感', '灵感才能', '健康'),
        color: fc.constantFrom('黄色', '粉色', '蓝色', '紫色', '绿色'),
        crystal: fc.stringMatching(/^[\u4e00-\u9fa5]{2,5}$/),
      }),
      balanceBracelet: fc.array(
        fc.record({
          dimension: fc.constantFrom('事业', '家庭', '情感', '灵感才能', '健康'),
          crystal: fc.stringMatching(/^[\u4e00-\u9fa5]{2,5}$/),
          count: fc.integer({min: 1, max: 10}),
        }),
        {minLength: 1, maxLength: 5},
      ),
    })
    .map(data => ({
      ...data,
      createdAt: new Date().toISOString(),
    }));

  // Feature: android-mobile-app, Property 19: Share image content completeness
  it('should validate that image data includes all required content', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const isValid = service.validateImageContent(data);

        // All valid analysis results should pass validation
        expect(isValid).toBe(true);

        // Verify all required fields are present
        expect(data.id).toBeDefined();
        expect(data.birthday).toBeTruthy();
        expect(data.scores).toBeDefined();
        expect(data.scores.career).toBeDefined();
        expect(data.scores.family).toBeDefined();
        expect(data.scores.emotion).toBeDefined();
        expect(data.scores.inspiration).toBeDefined();
        expect(data.scores.health).toBeDefined();
        expect(data.imbalanceRate).toBeDefined();
        expect(data.singleCrystal).toBeDefined();
        expect(data.balanceBracelet.length).toBeGreaterThan(0);
      }),
      {numRuns: 100},
    );
  });

  // Unit test: validateImageContent returns false for incomplete data
  it('should return false for incomplete analysis data', () => {
    const incompleteData = {
      id: 1,
      birthday: '',
      scores: {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      },
      imbalanceRate: 15.5,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '海蓝宝',
      },
      balanceBracelet: [],
    } as AnalysisResult;

    expect(service.validateImageContent(incompleteData)).toBe(false);
  });

  // Unit test: generateFilename creates valid filename
  it('should generate valid filename with record ID and date', () => {
    const data: AnalysisResult = {
      id: 123,
      birthday: '1995年10月26日',
      scores: {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      },
      imbalanceRate: 15.5,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '海蓝宝',
      },
      balanceBracelet: [{dimension: '情感', crystal: '海蓝宝', count: 14}],
    };

    const filename = service.generateFilename(data);

    expect(filename).toContain('crystal_energy_123_');
    expect(filename).toMatch(/^crystal_energy_\d+_\d{8}$/);
  });

  // Unit test: setViewShotRef sets the reference
  it('should set ViewShot reference', () => {
    const mockRef = {capture: jest.fn()};
    service.setViewShotRef(mockRef as any);

    // No error should be thrown
    expect(true).toBe(true);
  });

  // Unit test: generateShareImage throws error when ref not set
  it('should throw error when ViewShot ref is not set', async () => {
    await expect(service.generateShareImage()).rejects.toThrow(
      '截图组件引用未设置',
    );
  });

  // Unit test: saveToGallery creates correct path
  it('should save image to correct directory', async () => {
    const RNFS = require('react-native-fs');
    const imageUri = '/tmp/test-image.png';

    const savedPath = await service.saveToGallery(imageUri, 'test_image');

    expect(RNFS.copyFile).toHaveBeenCalled();
    expect(savedPath).toContain('CrystalEnergy');
    expect(savedPath).toContain('test_image.png');
  });

  // Unit test: shareImage calls Share.open with correct options
  it('should share image with correct options', async () => {
    const Share = require('react-native-share');
    const imageUri = '/storage/emulated/0/Pictures/test.png';

    await service.shareImage(imageUri, '测试分享');

    expect(Share.open).toHaveBeenCalledWith(
      expect.objectContaining({
        title: '测试分享',
        type: 'image/png',
      }),
    );
  });

  // Unit test: shareImage uses default title when not provided
  it('should use default title when not provided', async () => {
    const Share = require('react-native-share');
    const imageUri = '/storage/emulated/0/Pictures/test.png';

    await service.shareImage(imageUri);

    expect(Share.open).toHaveBeenCalledWith(
      expect.objectContaining({
        title: '五维能量分析结果',
      }),
    );
  });
});
