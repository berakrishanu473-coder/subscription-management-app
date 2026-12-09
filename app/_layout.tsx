import { SplashScreen, Stack, usePathname, useGlobalSearchParams } from "expo-router";
import "@/global.css";
import { useFonts } from "expo-font";
import { useEffect, useRef, useState } from "react";
import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { PostHogProvider } from "posthog-react-native";
import { posthog } from "@/lib/posthog";

SplashScreen.preventAutoHideAsync();

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if(!publishableKey) {
  throw new Error("Missing publishable key. Please add it to your .env file");
}

function RootLayoutContent() {
  const { isLoaded: authLoaded } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();
  const [identityReady, setIdentityReady] = useState(false);
  const lastReconciledUserId  = useRef<string | null>(null);
  const [fontsLoaded, fontError] = useFonts({
    "sans-bold": require("../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "sans-regular": require("../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "sans-light": require("../assets/fonts/PlusJakartaSans-Light.ttf"),
    "sans-medium": require("../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "sans-semibold": require("../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    "sans-extrabold": require("../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
  });

  // Identify when Clerk reports a signed-in user (login, signup or restored
  // session) and reset when they sign out. Keyed on the stable Clerk user id.
  const userId = user?.id;
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const userFirstName = user?.firstName;
  const userLastName = user?.lastName;
  useEffect(() => {
  if (!posthog || !authLoaded || !userLoaded) return;

  let cancelled = false;

  const reconcileIdentity = async () => {
    setIdentityReady(false);

    try {
      if (userId) {
        if (lastReconciledUserId.current !== userId) {
          const name = [userFirstName, userLastName]
            .filter(Boolean)
            .join(" ");

          posthog?.identify(userId, {
            ...(userEmail ? { email: userEmail } : {}),
            ...(name ? { name } : {}),
          });

          lastReconciledUserId.current = userId;
        }
      } else if (lastReconciledUserId.current !== "signed-out") {
        // Reset persisted PostHog identity, including on cold start.
        posthog?.reset();
        lastReconciledUserId.current = "signed-out";
      }
    } finally {
      if (!cancelled) {
        setIdentityReady(true);
      }
    }
  };

  reconcileIdentity();

  return () => {
    cancelled = true;
  };
}, [authLoaded, userLoaded, userId, userEmail, userFirstName, userLastName]);

  // Manual screen tracking for expo-router (captureScreens is off).
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  useEffect(() => {
    if (!posthog || !pathname || !identityReady) return;
    posthog?.screen(pathname, params as Record<string, string>);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, identityReady]);

  useEffect(() => {
    if (( fontsLoaded && authLoaded) || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, authLoaded, fontError]);

  if ((!fontsLoaded && !fontError) || !authLoaded) {
    return null;
  }

  return (
      <Stack screenOptions={{ headerShown: false }} />
  );
}

export default function RootLayout() {
  const appTree = (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <RootLayoutContent />
    </ClerkProvider>
  );

  return posthog ? (
    <PostHogProvider
      client={posthog}
      autocapture={{ captureScreens: false, captureTouches: true }}
    >
      {appTree}
    </PostHogProvider>
  ) : (
    appTree
  );
}
