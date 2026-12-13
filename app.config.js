// Extends the static app.json config with PostHog settings read from the environment.
// Values are exposed to the app through expo-constants (Constants.expoConfig.extra).
module.exports = ({ config }) => ({
  ...config,
  name: "Recurrly",
  slug: "recurrly",

  android: {
    package: "com.recurrly.app",
  },
  ios: {
    bundleIdentifier: "com.recurrly.app",
    config: {
      usesNonExemptEncryption: false,
    },
  },
  extra: {
    ...config.extra,
    posthogProjectToken: process.env.EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN,
    posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
  },
});
