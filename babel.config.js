module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // zod v4 uses `export * as ns from '...'`, which needs this transform.
    '@babel/plugin-transform-export-namespace-from',
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.ts', '.android.ts', '.ts', '.tsx', '.js', '.json'],
        alias: { '@': './src' },
      },
    ],
    // Must stay last: compiles Reanimated worklets.
    'react-native-worklets/plugin',
  ],
};
