import { LinearGradient } from "expo-linear-gradient";
import type { PropsWithChildren } from "react";
import { Platform, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, gradients, layout, spacing } from "../theme/theme";

type ScreenProps = PropsWithChildren<{
  refreshing?: boolean;
  onRefresh?: () => Promise<void>;
}>;

export function Screen({
  children,
  refreshing = false,
  onRefresh,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const web = Platform.OS === "web";
  const topPadding = web ? 44 : Math.max(insets.top + spacing.xl, 44);
  const bottomPadding = web ? 64 : Math.max(insets.bottom + spacing.xxl, 48);

  return (
    <View style={styles.root}>
      <LinearGradient
        pointerEvents="none"
        colors={gradients.background}
        locations={[0, 0.34, 0.68, 1]}
        start={{ x: 0.06, y: 0 }}
        end={{ x: 0.94, y: 1 }}
        style={styles.backgroundGradient}
      />
      <LinearGradient
        pointerEvents="none"
        colors={gradients.ambient}
        locations={[0, 0.48, 1]}
        start={{ x: 0.96, y: 0.04 }}
        end={{ x: 0.05, y: 0.95 }}
        style={styles.backgroundGradient}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          web && styles.webContent,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          !web && onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primaryBright}
              colors={[colors.primary]}
              progressBackgroundColor={colors.canvasElevated}
            />
          ) : undefined
        }
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
    overflow: "hidden",
  },
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: layout.mobileGutter,
  },
  webContent: {
    maxWidth: layout.contentMaxWidth,
    paddingHorizontal: layout.desktopGutter,
  },
  backgroundGradient: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
