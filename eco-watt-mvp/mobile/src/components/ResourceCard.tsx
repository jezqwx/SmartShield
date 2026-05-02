import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";

type ResourceCardProps = {
  title: string;
  value: string;
  cost: string;
  date: string;
  icon?: React.ReactNode;
};

export default function ResourceCard({
  title,
  value,
  cost,
  date,
  icon,
}: ResourceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text style={styles.title}>{title}</Text>
        </View>
        <Text style={styles.cost}>{cost}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: 8,
  },
  title: {
    fontSize: 14,
    color: Colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  cost: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: "600",
  },
  value: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 10,
  },
  date: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 6,
  },
});
