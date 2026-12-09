module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // React Navigation options such as `headerRight: () => <Button />` are
    // render callbacks, not nested component types, so allow them as props.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
};
