import React from "react";
import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";
import StatusChip from "./StatusChip";

type AlertCardProps = {
  title: string;
  description: string;
  severity: string;
  alertType: string;
  createdAt: string;
};

const severityLabel = (severity: string) => {
  if (severity === "critical") return "Авария";
  if (severity === "warning") return "Внимание";
  if (severity === "info") return "Инфо";
  return "Норма";
};

const severityColor = (severity: string) => {
  if (severity === "critical") return Colors.danger;
  if (severity === "warning") return Colors.warning;
  if (severity === "info") return Colors.info;
  return Colors.success;
};

const alertTypeLabel = (type: string) => {
  if (type === "leak") return "Утечка";
  if (type === "equipment") return "Оборудование";
  if (type === "budget") return "Бюджет";
  if (type === "maintenance") return "Обслуживание";
  if (type === "power") return "Электричество";
  return "Событие";
};

export default function AlertCard({
  title,
  description,
  severity,
  alertType,
  createdAt,
}: AlertCardProps) {
  const label = severityLabel(severity);
  const color = severityColor(severity);
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <StatusChip status={severity} label={label} />
      </View>
      <Text style={styles.description}>{description}</Text>
      <Text style={styles.meta}>{alertTypeLabel(alertType)}</Text>
      <Text style={styles.date}>{createdAt}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.border,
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
  title: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: "600",
    flex: 1,
    paddingRight: 12,
  },
  description: {
    fontSize: 14,
    color: Colors.muted,
    marginTop: 8,
  },
  meta: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  date: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 6,
  },
});
