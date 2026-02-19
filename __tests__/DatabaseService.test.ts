/**
 * DatabaseService Tests
 * 包含单元测试和属性测试
 */

import * as fc from 'fast-check';
import {DatabaseService} from '../src/services/DatabaseService';
import {AnalysisResult} from '../src/types';

// Mock react-native-sqlite-storage
jest.mock('react-native-sqlite-storage', () => {
  const mockDB = {
    executeSql: jest.fn(),
    close: jest.fn(),
  };

  return {
    DEBUG: jest.fn(),
    enablePromise: jest.fn(),
    openDatabase: jest.fn(() => Promise.resolve(mockDB)),
    __mockDB: mockDB,
  };
});

describe('DatabaseService', () => {
  let databaseService: DatabaseService;
  let mockDB: any;

  beforeEach(() => {
    databaseService = new DatabaseService();
    const SQLite = require('react-native-sqlite-storage');
    mockDB = SQLite.__mockDB;
    jest.clearAllMocks();
  });

  // ============================================================================
  // Property 15: Auto-incrementing record IDs
  // Feature: android-mobile-app, Property 15: Auto-incrementing record IDs
  // Validates: Requirements 5.1
  // ============================================================================
  describe('Property 15: Auto-incrementing record IDs', () => {
    it('should assign incrementing IDs to saved records', async () => {
      await databaseService.initialize();

      // Mock 多次插入，每次返回递增的 ID
      let currentId = 1;
      mockDB.executeSql.mockImplementation((sql: string) => {
        if (sql.includes('INSERT')) {
          return Promise.resolve([{insertId: currentId++}]);
        }
        return Promise.resolve([{rows: {length: 0}}]);
      });

      const testData: Omit<AnalysisResult, 'id'> = {
        birthday: '951026',
        scores: {
          career: 67,
          family: 58,
          emotion: 68,
          inspiration: 70,
          health: 68,
        },
        imbalanceRate: 10.5,
        singleCrystal: {
          dimension: '家庭',
          color: '粉色',
          crystal: '粉水晶',
        },
        balanceBracelet: [
          {dimension: '家庭', crystal: '粉水晶', count: 14},
        ],
      };

      const id1 = await databaseService.saveRecord(testData);
      const id2 = await databaseService.saveRecord(testData);
      const id3 = await databaseService.saveRecord(testData);

      expect(id1).toBe(1);
      expect(id2).toBe(2);
      expect(id3).toBe(3);
      expect(id2).toBeGreaterThan(id1);
      expect(id3).toBeGreaterThan(id2);
    });
  });

  // ============================================================================
  // Property 16: Record data completeness
  // Feature: android-mobile-app, Property 16: Record data completeness
  // Validates: Requirements 5.2
  // ============================================================================
  describe('Property 16: Record data completeness', () => {
    it('should store all required fields when saving a record', async () => {
      await databaseService.initialize();

      mockDB.executeSql.mockImplementation((sql: string, params?: any[]) => {
        if (sql.includes('INSERT')) {
          // 验证所有参数都存在
          expect(params).toHaveLength(9);
          expect(params![0]).toBeTruthy(); // birthday
          expect(params![1]).toBeDefined(); // career
          expect(params![2]).toBeDefined(); // family
          expect(params![3]).toBeDefined(); // emotion
          expect(params![4]).toBeDefined(); // inspiration
          expect(params![5]).toBeDefined(); // health
          expect(params![6]).toBeDefined(); // imbalance_rate
          expect(params![7]).toBeTruthy(); // single_crystal
          expect(params![8]).toBeTruthy(); // balance_bracelet

          return Promise.resolve([{insertId: 1}]);
        }
        return Promise.resolve([{rows: {length: 0}}]);
      });

      const testData: Omit<AnalysisResult, 'id'> = {
        birthday: '951026',
        scores: {
          career: 67,
          family: 58,
          emotion: 68,
          inspiration: 70,
          health: 68,
        },
        imbalanceRate: 10.5,
        singleCrystal: {
          dimension: '家庭',
          color: '粉色',
          crystal: '粉水晶',
        },
        balanceBracelet: [
          {dimension: '家庭', crystal: '粉水晶', count: 14},
        ],
      };

      await databaseService.saveRecord(testData);
      expect(mockDB.executeSql).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // Property 17: Database round-trip consistency
  // Feature: android-mobile-app, Property 17: Database round-trip consistency
  // Validates: Requirements 5.3
  // ============================================================================
  describe('Property 17: Database round-trip consistency', () => {
    it('should retrieve the same data that was saved', async () => {
      await databaseService.initialize();

      const testData: Omit<AnalysisResult, 'id'> = {
        birthday: '951026',
        scores: {
          career: 67,
          family: 58,
          emotion: 68,
          inspiration: 70,
          health: 68,
        },
        imbalanceRate: 10.5,
        singleCrystal: {
          dimension: '家庭',
          color: '粉色',
          crystal: '粉水晶',
        },
        balanceBracelet: [
          {dimension: '家庭', crystal: '粉水晶', count: 14},
        ],
      };

      // Mock 保存
      mockDB.executeSql.mockImplementationOnce(() =>
        Promise.resolve([{insertId: 1}]),
      );

      const savedId = await databaseService.saveRecord(testData);

      // Mock 查询
      mockDB.executeSql.mockImplementationOnce(() =>
        Promise.resolve([
          {
            rows: {
              length: 1,
              item: (index: number) => ({
                id: savedId,
                birthday: testData.birthday,
                career: testData.scores.career,
                family: testData.scores.family,
                emotion: testData.scores.emotion,
                inspiration: testData.scores.inspiration,
                health: testData.scores.health,
                imbalance_rate: testData.imbalanceRate,
                single_crystal: JSON.stringify(testData.singleCrystal),
                balance_bracelet: JSON.stringify(testData.balanceBracelet),
                created_at: '2026-01-14 12:00:00',
              }),
            },
          },
        ]),
      );

      const retrieved = await databaseService.getRecordById(savedId);

      expect(retrieved).not.toBeNull();
      expect(retrieved!.birthday).toBe(testData.birthday);
      expect(retrieved!.scores).toEqual(testData.scores);
      expect(retrieved!.imbalanceRate).toBe(testData.imbalanceRate);
      expect(retrieved!.singleCrystal).toEqual(testData.singleCrystal);
      expect(retrieved!.balanceBracelet).toEqual(testData.balanceBracelet);
    });
  });

  // ============================================================================
  // Property 18: Retrieved record completeness
  // Feature: android-mobile-app, Property 18: Retrieved record completeness
  // Validates: Requirements 5.4
  // ============================================================================
  describe('Property 18: Retrieved record completeness', () => {
    it('should return all fields including timestamp when retrieving a record', async () => {
      await databaseService.initialize();

      mockDB.executeSql.mockImplementationOnce(() =>
        Promise.resolve([
          {
            rows: {
              length: 1,
              item: (index: number) => ({
                id: 1,
                birthday: '951026',
                career: 67,
                family: 58,
                emotion: 68,
                inspiration: 70,
                health: 68,
                imbalance_rate: 10.5,
                single_crystal: JSON.stringify({
                  dimension: '家庭',
                  color: '粉色',
                  crystal: '粉水晶',
                }),
                balance_bracelet: JSON.stringify([
                  {dimension: '家庭', crystal: '粉水晶', count: 14},
                ]),
                created_at: '2026-01-14 12:00:00',
              }),
            },
          },
        ]),
      );

      const record = await databaseService.getRecordById(1);

      expect(record).not.toBeNull();
      expect(record!.id).toBeDefined();
      expect(record!.birthday).toBeDefined();
      expect(record!.scores).toBeDefined();
      expect(record!.scores.career).toBeDefined();
      expect(record!.scores.family).toBeDefined();
      expect(record!.scores.emotion).toBeDefined();
      expect(record!.scores.inspiration).toBeDefined();
      expect(record!.scores.health).toBeDefined();
      expect(record!.imbalanceRate).toBeDefined();
      expect(record!.singleCrystal).toBeDefined();
      expect(record!.balanceBracelet).toBeDefined();
      expect(record!.createdAt).toBeDefined();
    });
  });

  // ============================================================================
  // Unit Test: Non-existent record query
  // Validates: Requirements 5.5
  // ============================================================================
  describe('Non-existent record query', () => {
    it('should return null when querying non-existent record', async () => {
      await databaseService.initialize();

      mockDB.executeSql.mockImplementationOnce(() =>
        Promise.resolve([{rows: {length: 0}}]),
      );

      const record = await databaseService.getRecordById(999);

      expect(record).toBeNull();
    });
  });

  // ============================================================================
  // Additional tests
  // ============================================================================
  describe('Database initialization', () => {
    it('should initialize database and create table', async () => {
      await databaseService.initialize();

      expect(mockDB.executeSql).toHaveBeenCalledWith(
        expect.stringContaining('CREATE TABLE IF NOT EXISTS records'),
      );
    });
  });

  describe('getAllRecords', () => {
    it('should return all records in descending order', async () => {
      await databaseService.initialize();

      mockDB.executeSql.mockImplementationOnce(() =>
        Promise.resolve([
          {
            rows: {
              length: 2,
              item: (index: number) => {
                const records = [
                  {
                    id: 2,
                    birthday: '230315',
                    career: 59,
                    family: 63,
                    emotion: 71,
                    inspiration: 69,
                    health: 77,
                    imbalance_rate: 15.3,
                    single_crystal: JSON.stringify({
                      dimension: '事业',
                      color: '黄色',
                      crystal: '黄水晶',
                    }),
                    balance_bracelet: JSON.stringify([
                      {dimension: '事业', crystal: '黄水晶', count: 14},
                    ]),
                    created_at: '2026-01-14 13:00:00',
                  },
                  {
                    id: 1,
                    birthday: '951026',
                    career: 67,
                    family: 58,
                    emotion: 68,
                    inspiration: 70,
                    health: 68,
                    imbalance_rate: 10.5,
                    single_crystal: JSON.stringify({
                      dimension: '家庭',
                      color: '粉色',
                      crystal: '粉水晶',
                    }),
                    balance_bracelet: JSON.stringify([
                      {dimension: '家庭', crystal: '粉水晶', count: 14},
                    ]),
                    created_at: '2026-01-14 12:00:00',
                  },
                ];
                return records[index];
              },
            },
          },
        ]),
      );

      const records = await databaseService.getAllRecords();

      expect(records).toHaveLength(2);
      expect(records[0].id).toBe(2);
      expect(records[1].id).toBe(1);
    });
  });

  // ============================================================================
  // Authentication Status Management Tests
  // Validates: Requirements 3.2, 4.1, 5.2
  // ============================================================================
  describe('Authentication Status Management', () => {
    describe('Table creation', () => {
      it('should create auth_status table during initialization', async () => {
        await databaseService.initialize();

        // 验证创建了 auth_status 表
        const createTableCalls = mockDB.executeSql.mock.calls.filter(
          (call: any[]) => call[0].includes('CREATE TABLE IF NOT EXISTS auth_status')
        );
        expect(createTableCalls.length).toBeGreaterThan(0);
      });
    });

    describe('saveVerificationStatus', () => {
      it('should save encrypted verification status', async () => {
        await databaseService.initialize();

        const encryptedStatus = 'encrypted_test_status';
        
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        await databaseService.saveVerificationStatus(encryptedStatus);

        expect(mockDB.executeSql).toHaveBeenCalledWith(
          expect.stringContaining('INSERT OR REPLACE INTO auth_status'),
          [encryptedStatus]
        );
      });

      it('should throw error if database not initialized', async () => {
        const newService = new DatabaseService();
        
        await expect(
          newService.saveVerificationStatus('test')
        ).rejects.toThrow('数据库未初始化');
      });
    });

    describe('getVerificationStatus', () => {
      it('should return encrypted status when it exists', async () => {
        await databaseService.initialize();

        const encryptedStatus = 'encrypted_test_status';
        
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([
            {
              rows: {
                length: 1,
                item: () => ({encrypted_status: encryptedStatus})
              }
            }
          ])
        );

        const result = await databaseService.getVerificationStatus();

        expect(result).toBe(encryptedStatus);
        expect(mockDB.executeSql).toHaveBeenCalledWith(
          'SELECT encrypted_status FROM auth_status WHERE id = 1'
        );
      });

      it('should return null when no status exists', async () => {
        await databaseService.initialize();

        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rows: {length: 0}}])
        );

        const result = await databaseService.getVerificationStatus();

        expect(result).toBeNull();
      });

      it('should throw error if database not initialized', async () => {
        const newService = new DatabaseService();
        
        await expect(
          newService.getVerificationStatus()
        ).rejects.toThrow('数据库未初始化');
      });
    });

    describe('deleteVerificationStatus', () => {
      it('should delete verification status', async () => {
        await databaseService.initialize();

        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        await databaseService.deleteVerificationStatus();

        expect(mockDB.executeSql).toHaveBeenCalledWith(
          'DELETE FROM auth_status WHERE id = 1'
        );
      });

      it('should throw error if database not initialized', async () => {
        const newService = new DatabaseService();
        
        await expect(
          newService.deleteVerificationStatus()
        ).rejects.toThrow('数据库未初始化');
      });
    });

    describe('Round-trip verification status', () => {
      it('should save and retrieve verification status correctly', async () => {
        await databaseService.initialize();

        const encryptedStatus = 'test_encrypted_status_12345';

        // Mock save
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        await databaseService.saveVerificationStatus(encryptedStatus);

        // Mock retrieve
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([
            {
              rows: {
                length: 1,
                item: () => ({encrypted_status: encryptedStatus})
              }
            }
          ])
        );

        const retrieved = await databaseService.getVerificationStatus();

        expect(retrieved).toBe(encryptedStatus);
      });

      it('should return null after deleting verification status', async () => {
        await databaseService.initialize();

        // Mock delete
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        await databaseService.deleteVerificationStatus();

        // Mock retrieve (after delete)
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rows: {length: 0}}])
        );

        const retrieved = await databaseService.getVerificationStatus();

        expect(retrieved).toBeNull();
      });
    });
  });
});
