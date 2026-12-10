module.exports = {
    testEnvironment: "jsdom",
    testEnvironmentOptions: {
        customExportConditions: ["node", "node-addons"],
    },
    moduleNameMapper: {
        "^\\.\\./\\.\\./\\.\\./config(\\.js)?$":
            "<rootDir>/__mocks__/configMock.js",
    },
    transformIgnorePatterns: [
        "node_modules[\\\\/](?!(@testing-library)[\\\\/])",
    ],
};
