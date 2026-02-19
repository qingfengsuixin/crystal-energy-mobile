module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-view-shot|react-native-fs|react-native-share|react-native-svg|react-native-get-random-values)/)',
  ],
  moduleNameMapper: {
    '^react-native-view-shot$': '<rootDir>/__mocks__/react-native-view-shot.js',
    '^react-native-fs$': '<rootDir>/__mocks__/react-native-fs.js',
    '^react-native-share$': '<rootDir>/__mocks__/react-native-share.js',
    '^react-native-sqlite-storage$': '<rootDir>/__mocks__/react-native-sqlite-storage.js',
  },
};
