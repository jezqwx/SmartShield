import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";

import { api } from "../api/client";
import AlertCard from "../components/AlertCard";
import EmptyState from "../components/EmptyState";
import ErrorView from "../components/ErrorView";
import FadeInView from "../components/FadeInView";
import LoadingView from "../components/LoadingView";
import Colors from "../theme/colors";

type AlertItem = {
  id: number;
  title: string;
  description: string;
  severity: string;
  alert_type: string;
  created_at: string;
};

export default function AlertsScreen() {
  const isFocused = useIsFocused();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      const response = await api.get<AlertItem[]>("/alerts");
      setAlerts(response.data);
    } catch (err) {
      setError("Не удалось загрузить уведомления");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadAlerts();
    }
  }, [isFocused, loadAlerts]);

  const filteredAlerts = useMemo(() => {
    if (filter === "all") return alerts;
    if (filter === "critical") return alerts.filter((item) => item.severity === "critical");
    if (filter === "warning") return alerts.filter((item) => item.severity === "warning");
    if (filter === "info") return alerts.filter((item) => item.severity === "info");
    return alerts;
  }, [alerts, filter]);

  const hasCritical = alerts.some((item) => item.severity === "critical");

  if (loading && alerts.length === 0) {
    return <LoadingView />;
  }

  if (!loading && error && alerts.length === 0) {
    return <ErrorView message={error} onRetry={loadAlerts} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredAlerts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Уведомления</Text>
            <Text style={styles.leadTitle}>Центр критических событий</Text>
            <Text style={styles.leadText}>
              Система фиксирует аварии, перерасход и плановые отключения.
            </Text>
            {hasCritical ? (
              <View style={styles.criticalBanner}>
                <Text style={styles.criticalText}>
                  Есть критические события, требуется внимание.
                </Text>
              </View>
            ) : null}
            <View style={styles.filters}>
              {[
                { key: "all", label: "Все" },
                { key: "critical", label: "Аварии" },
                { key: "warning", label: "Предупреждения" },
                { key: "info", label: "Инфо" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.filterChip,
                    filter === item.key ? styles.filterChipActive : null,
                  ]}
                  onPress={() => setFilter(item.key)}
                >
                  <Text
                    style={
                      filter === item.key ? styles.filterTextActive : styles.filterText
                    }
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Нет уведомлений"
            description="Сценарии симуляции добавят события"
          />
        }
        renderItem={({ item, index }) => (
          <FadeInView delay={80 + index * 40}>
            <AlertCard
              title={item.title}
              description={item.description}
              severity={item.severity}
              alertType={item.alert_type}
              createdAt={new Date(item.created_at).toLocaleString("ru-RU")}
            />
          </FadeInView>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    padding: 20,
  },
  header: {
    marginBottom: 8,
  },
  leadTitle: {
    color: Colors.text,
    fontWeight: "700",
    marginTop: 4,
  },
  leadText: {
    color: Colors.muted,
    marginTop: 6,
    marginBottom: 12,
  },
  criticalBanner: {
    backgroundColor: "#FDECEC",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  criticalText: {
    color: Colors.danger,
    fontWeight: "600",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    // gap: 8,
    marginBottom: 4,
  },
  filterChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    color: Colors.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
});
