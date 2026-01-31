module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['src/**/*.js', '!src/config/swagger.js'],
  testMatch: ['**/tests/**/*.test.js']
};
