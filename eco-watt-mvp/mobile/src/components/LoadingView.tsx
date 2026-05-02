import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";

type LoadingViewProps = {
  message?: string;
};

export default function LoadingView({ message = "Загрузка данных..." }: LoadingViewProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.primary} size="small" />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },
  text: {
    marginTop: 10,
    color: Colors.muted,
  },
});
