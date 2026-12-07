const { existsSync } = require("node:fs");
const { resolve } = require("node:path");

module.exports = ({ config, projectRoot }) => {
  const localFile = "./google-services.json";
  const googleServicesFile =
    process.env.GOOGLE_SERVICES_JSON ||
    (existsSync(resolve(projectRoot, localFile)) ? localFile : undefined);

  if (!googleServicesFile) return config;

  return {
    ...config,
    android: { ...config.android, googleServicesFile },
  };
};
