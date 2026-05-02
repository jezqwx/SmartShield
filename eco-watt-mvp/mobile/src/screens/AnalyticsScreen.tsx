import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { api } from "../api/client";
import EmptyState from "../components/EmptyState";
import ErrorView from "../components/ErrorView";
import FadeInView from "../components/FadeInView";
import LoadingView from "../components/LoadingView";
import PressableScale from "../components/PressableScale";
import StatusChip from "../components/StatusChip";
import ToastMessage from "../components/ToastMessage";
import Colors from "../theme/colors";

type RecommendationItem = {
  id: number;
  title: string;
  description: string;
  estimated_saving_kzt: number;
  priority: string;
  status: string;
};

const formatKzt = (value: number) =>
  `${Math.round(value).toLocaleString("ru-RU")} ₸`;

export default function AnalyticsScreen() {
  const [data, setData] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      const response = await api.get<RecommendationItem[]>("/recommendations");
      setData(response.data);
    } catch (err) {
      setError("Не удалось загрузить рекомендации");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const totalSaving = useMemo(
    () => data.reduce((sum, item) => sum + item.estimated_saving_kzt, 0),
    [data]
  );

  const priorityStatus = (priority: string) => {
    if (priority === "high") return "critical";
    if (priority === "medium") return "warning";
    return "normal";
  };

  const priorityLabel = (priority: string) => {
    if (priority === "high") return "Высокий";
    if (priority === "medium") return "Средний";
    return "Низкий";
  };

  const statusLabel = (status: string) => {
    if (status === "new") return "Новая";
    if (status === "in_progress") return "В работе";
    if (status === "done") return "Выполнено";
    return "Активна";
  };

  const applyRecommendation = () => {
    setToast("Рекомендация применена в демо-режиме.");
    setTimeout(() => setToast(null), 2000);
  };

  if (loading && data.length === 0) {
    return <LoadingView />;
  }

  if (!loading && error && data.length === 0) {
    return <ErrorView message={error} onRetry={loadRecommendations} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Аналитика</Text>
            <Text style={styles.subtitle}>Пожиратели ресурсов</Text>
            <View style={styles.aiCard}>
              <Text style={styles.aiTitle}>AI-рекомендации</Text>
              <Text style={styles.aiText}>
                Система ищет скрытых пожирателей ресурсов и считает потенциальную
                экономию.
              </Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Потенциальная экономия</Text>
              <Text style={styles.kpiValue}>{formatKzt(totalSaving)}</Text>
              <Text style={styles.kpiHint}>
                Итог по всем рекомендациям
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Нет рекомендаций"
            description="Сценарии симуляции создадут подсказки"
          />
        }
        renderItem={({ item, index }) => (
          <FadeInView delay={120 + index * 40}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <StatusChip
                  status={priorityStatus(item.priority)}
                  label={priorityLabel(item.priority)}
                />
              </View>
              <Text style={styles.cardDescription}>{item.description}</Text>
              <View style={styles.row}>
                <Text style={styles.label}>Экономия:</Text>
                <Text style={styles.valueAccent}>
                  {formatKzt(item.estimated_saving_kzt)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Приоритет:</Text>
                <Text style={styles.value}>{priorityLabel(item.priority)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Статус:</Text>
                <Text style={styles.value}>{statusLabel(item.status)}</Text>
              </View>
              <View style={styles.actionRow}>
                <Text style={styles.actionHint}>Готово к демо-применению</Text>
                <PressableScale
                  style={styles.actionButton}
                  onPress={applyRecommendation}
                >
                  <Text style={styles.actionButtonText}>Применить</Text>
                </PressableScale>
              </View>
            </View>
          </FadeInView>
        )}
        ListFooterComponent={
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Результат</Text>
            <Text style={styles.resultValue}>Вы сэкономили: 128 400 ₸</Text>
            <Text style={styles.resultValue}>Снижение: 12%</Text>
            <Text style={styles.resultValue}>CO₂: -15 кг</Text>
            <Text style={styles.resultText}>
              Система помогла избежать потерь и оптимизировать расходы
            </Text>
          </View>
        }
      />
      <ToastMessage visible={!!toast} message={toast || ""} type="success" />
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
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    color: Colors.muted,
    marginTop: 4,
    marginBottom: 12,
  },
  aiCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  aiText: {
    color: Colors.muted,
    marginTop: 8,
  },
  kpiCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  kpiLabel: {
    fontSize: 12,
    color: Colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.success,
    marginTop: 8,
  },
  kpiHint: {
    color: Colors.muted,
    marginTop: 6,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardDescription: {
    color: Colors.muted,
    marginTop: 6,
  },
  row: {
    flexDirection: "row",
    marginTop: 8,
  },
  label: {
    color: Colors.muted,
    width: 90,
  },
  value: {
    color: Colors.text,
    fontWeight: "600",
  },
  valueAccent: {
    color: Colors.success,
    fontWeight: "700",
  },
  actionRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionHint: {
    color: Colors.muted,
    fontSize: 12,
  },
  actionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  resultCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 8,
    marginBottom: 24,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  resultValue: {
    color: Colors.text,
    fontWeight: "600",
    marginBottom: 6,
  },
  resultText: {
    marginTop: 6,
    color: Colors.muted,
  },
});
