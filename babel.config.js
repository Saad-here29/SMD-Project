// Tells Babel how to understand modern JavaScript (import/export) and JSX.
// babel-preset-expo is the official preset for Expo apps; Jest uses it too.
module.exports = function (api) {
  api.cache(true);
  return { presets: ['babel-preset-expo'] };
};
