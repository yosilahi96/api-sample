module.exports = {
  default: {
    paths: ['feature/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['steps/**/*.ts'],
    format: ['progress']
  }
};
