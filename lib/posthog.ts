import PostHog from "posthog-react-native";
import Constants from "expo-constants";

// Read the project token optionally from app.config.js extras and never construct PostHog
// with a placeholder token when POSTHOG_PROJECT_TOKEN is unset.
const rawProjectToken = Constants.expoConfig?.extra?.posthogProjectToken as string | undefined;
const token = rawProjectToken?.trim() || undefined;
const rawHost = Constants.expoConfig?.extra?.posthogHost as string | undefined;
const host = rawHost?.trim() || "https://us.i.posthog.com";

if (!token && __DEV__) {
  console.error(
    "POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured",
  );
}

/**
 * PostHog client instance. `null` when POSTHOG_PROJECT_TOKEN is unset, so call sites
 * use optional chaining: `posthog?.capture(...)`.
 */
export const posthog: PostHog | null = token
  ? new PostHog(token, {
      host,
      captureAppLifecycleEvents: true,
      // SDK-native log capture (OTLP handled by the SDK). Only lines emitted through
      // posthog.logger are exported; console output and existing logging are not.
      logs: {
        serviceName: "recurrly",
        environment: __DEV__ ? "development" : "production",
        serviceVersion: Constants.expoConfig?.version,
      },
      // Uncaught JS exceptions and unhandled promise rejections are sent to PostHog error tracking.
      errorTracking: {
        autocapture: {
          uncaughtExceptions: true,
          unhandledRejections: true,
        },
      },
    })
  : null;

if (posthog && __DEV__) {
  posthog.debug(true);
}

// Emit and move on: logs are buffered and flushed by the SDK, so app startup never waits on delivery.
posthog?.logger.info("app_started");
