import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text } from "react-native";

import Colors from "../theme/colors";

type ToastType = "success" | "error" | "warning" | "info";

type ToastMessageProps = {
  visible: boolean;
  message: string;
  type?: ToastType;
};

const typeColor = (type?: ToastType) => {
  if (type === "error") return Colors.danger;
  if (type === "warning") return Colors.warning;
  if (type === "info") return Colors.info;
  return Colors.success;
};

export default function ToastMessage({ visible, message, type }: ToastMessageProps) {
  const color = typeColor(type);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  const [isMounted, setIsMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (isMounted) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 12,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start(() => setIsMounted(false));
    }
  }, [isMounted, opacity, translateY, visible]);

  if (!isMounted) {
    return null;
  }
  return (
    <Animated.View
      style={[
        styles.container,
        { borderColor: color, opacity, transform: [{ translateY }] },
      ]}
    >
      <Animated.View style={[styles.accent, { backgroundColor: color }]} />
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 24,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  accent: {
    width: 6,
    height: 28,
    borderRadius: 4,
    marginRight: 10,
  },
  text: {
    flex: 1,
    color: Colors.text,
    fontWeight: "600",
  },
});
