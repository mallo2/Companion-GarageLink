const path = require("node:path");
const { withDangerousMod, withInfoPlist, XML } = require("expo/config-plugins");

module.exports = function withGarageApi(config) {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!apiUrl) return config;
  const url = new URL(apiUrl);
  if (url.protocol !== "http:") return config;
  const host = url.hostname.replace(/^\[|\]$/g, "");

  config = withInfoPlist(config, (mod) => {
    const security = (mod.modResults.NSAppTransportSecurity ??= {});
    const exceptions = (security.NSExceptionDomains ??= {});
    exceptions[host] = { ...exceptions[host], NSExceptionAllowsInsecureHTTPLoads: true };
    return mod;
  });

  // The release overlay lets debug builds keep their Metro network settings.
  return withDangerousMod(config, ["android", async (mod) => {
    const release = path.join(mod.modRequest.platformProjectRoot, "app", "src", "release");
    const manifestPath = path.join(release, "AndroidManifest.xml");
    const { manifest } = await XML.readXMLAsync({
      path: manifestPath,
      fallback: '<manifest xmlns:android="http://schemas.android.com/apk/res/android" />',
    });
    const application = manifest.application?.[0] ?? {};
    manifest.application = [{
      ...application,
      $: { ...application.$, "android:networkSecurityConfig": "@xml/garage_api" },
    }];

    await XML.writeXMLAsync({
      path: path.join(release, "res", "xml", "garage_api.xml"),
      xml: {
        "network-security-config": {
          "base-config": { $: { cleartextTrafficPermitted: "false" } },
          "domain-config": { $: { cleartextTrafficPermitted: "true" }, domain: [host] },
        },
      },
    });
    await XML.writeXMLAsync({ path: manifestPath, xml: { manifest } });
    return mod;
  }]);
};
