import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";

type StatCardProps = {
  title: string;
  value: string;
  accentColor?: string;
};

export default function StatCard({ title, value, accentColor }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.value, accentColor ? { color: accentColor } : null]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    flex: 1,
    minWidth: 150,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    marginBottom: 12,
  },
  title: {
    color: Colors.muted,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  value: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },
});
