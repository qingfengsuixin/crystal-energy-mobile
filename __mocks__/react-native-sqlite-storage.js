// Mock for react-native-sqlite-storage
let mockRecordId = 0;
const mockRecords = new Map();

const createMockTransaction = () => ({
  executeSql: jest.fn((sql, params, success, error) => {
    const tx = createMockTransaction();
    
    if (sql.includes('CREATE TABLE')) {
      success(tx, { rows: { length: 0, item: () => null } });
    } else if (sql.includes('INSERT INTO')) {
      mockRecordId++;
      const record = {
        id: mockRecordId,
        birthday: params[0],
        formatted_birthday: params[1],
        scores: params[2],
        imbalance_rate: params[3],
        single_crystal: params[4],
        bracelet: params[5],
        bead_count: params[6],
        created_at: new Date().toISOString(),
      };
      mockRecords.set(mockRecordId, record);
      success(tx, { insertId: mockRecordId, rows: { length: 0, item: () => null } });
    } else if (sql.includes('SELECT')) {
      const idMatch = sql.match(/WHERE id = \?/);
      if (idMatch && params[0]) {
        const record = mockRecords.get(params[0]);
        if (record) {
          success(tx, {
            rows: {
              length: 1,
              item: () => record,
            },
          });
        } else {
          success(tx, {
            rows: {
              length: 0,
              item: () => null,
            },
          });
        }
      } else {
        // Return all records
        const records = Array.from(mockRecords.values());
        success(tx, {
          rows: {
            length: records.length,
            item: (index) => records[index],
          },
        });
      }
    }
  }),
});

const mockDatabase = {
  transaction: jest.fn((callback) => {
    callback(createMockTransaction());
  }),
};

const SQLite = {
  DEBUG: jest.fn(),
  enablePromise: jest.fn(),
  openDatabase: jest.fn(() => mockDatabase),
};

// Reset function for tests
SQLite.__resetMocks = () => {
  mockRecordId = 0;
  mockRecords.clear();
};

module.exports = SQLite;
module.exports.default = SQLite;
