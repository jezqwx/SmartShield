import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";

type StatusChipProps = {
  status: string;
  label?: string;
};

const statusConfig = (status: string) => {
  if (status === "critical") {
    return { label: "Авария", color: Colors.danger, background: "#FDECEC" };
  }
  if (status === "warning") {
    return { label: "Внимание", color: Colors.warning, background: "#FFF4E8" };
  }
  if (status === "info") {
    return { label: "Инфо", color: Colors.info, background: "#EAF2FF" };
  }
  return { label: "Норма", color: Colors.success, background: "#E7F7EF" };
};

export default function StatusChip({ status, label }: StatusChipProps) {
  const config = statusConfig(status);
  const text = label || config.label;
  return (
    <View style={[styles.chip, { backgroundColor: config.background }]}>
      <Text style={[styles.text, { color: config.color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
});
