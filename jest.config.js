module.exports = {
  preset: '@react-native/jest-preset',
  // These packages ship ES modules that Jest must transform first.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@reduxjs/toolkit|immer|redux|reselect|react-redux)/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
};
