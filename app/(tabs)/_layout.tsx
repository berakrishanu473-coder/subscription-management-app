import { tabs } from "@/constants/data";
import { Redirect, Tabs } from "expo-router";
import { View } from "react-native";
import clsx from "clsx";
import { Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { components, colors } from "@/constants/theme";
import { useAuth } from "@clerk/expo";

const tabBar = components.tabBar;

const TabIcon = ({ focused, icon }: TabIconProps) => {
    return (
        <View className="tabs-icon">
            <View className={clsx('tabs-pill', focused ? 'tabs-active' : '')}>
                <Image
                    source={icon}
                    resizeMode="contain"
                    className="tabs-glyph"
                    style={{
                        width: 30,
                        height: 30,
                    }}
                />
            </View>
        </View>
    )
}

const TabLayout = () => {
    const { isSignedIn, isLoaded } = useAuth();
    const insets = useSafeAreaInsets();

    // wait for auth to load before rendering the tabs
    if(!isLoaded) {
        return null;
    }

    // redirect to sign-in if user not signed in
    if(!isSignedIn) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    return (
        <Tabs 
            screenOptions={{ 
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: Math.max(insets.bottom, tabBar.horizontalInset),
                    height: tabBar.height,
                    marginHorizontal: tabBar.horizontalInset,
                    borderRadius: tabBar.radius,
                    backgroundColor: colors.primary,
                    borderTopWidth: 0,
                    elevation: 0,
                },
                tabBarItemStyle: {
                    paddingVertical: (tabBar.height / 2)- (tabBar.iconFrame / 1.6)
                },
                tabBarIconStyle: {
                    width: tabBar.iconFrame,
                    height: tabBar.iconFrame,
                    alignItems: 'center',
                }
            }}
        >
            {tabs.map((tab) => (
                <Tabs.Screen
                    key={tab.name}
                    name={tab.name}
                    options={{ 
                        title: tab.title, 
                        tabBarIcon: ({ focused }) => (
                            <TabIcon focused={focused} icon={tab.icon} />
                        )
                    }}
                />
            ))}
        </Tabs>
    );
}

export default TabLayout