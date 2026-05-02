import React, { useCallback, useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { Droplet, Flame, Thermometer, Zap } from "lucide-react-native";

import { api } from "../api/client";
import Colors from "../theme/colors";
import EmptyState from "../components/EmptyState";
import ErrorView from "../components/ErrorView";
import FadeInView from "../components/FadeInView";
import LoadingView from "../components/LoadingView";
import PressableScale from "../components/PressableScale";
import StatusChip from "../components/StatusChip";
import ToastMessage from "../components/ToastMessage";
import ResourceCard from "../components/ResourceCard";
import { ObjectsStackParamList } from "../navigation/AppNavigator";

type ReadingItem = {
  resource_type: string;
  value: number;
  unit: string;
  cost_kzt: number;
  created_at: string;
};

type ObjectItem = {
  id: number;
  name: string;
  address: string;
  object_type: string;
  status: string;
  monthly_budget_kzt: number;
};

const resourceTitle: Record<string, string> = {
  electricity: "Электричество",
  water: "Вода",
  gas: "Газ",
  heating: "Отопление",
};

const formatKzt = (value: number) =>
  `${Math.round(value).toLocaleString("ru-RU")} ₸`;

export default function ObjectDetailScreen() {
  const route = useRoute<RouteProp<ObjectsStackParamList, "ObjectDetail">>();
  const { objectId } = route.params;
  const [readings, setReadings] = useState<ReadingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [objectInfo, setObjectInfo] = useState<ObjectItem | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const loadReadings = useCallback(async () => {
    const response = await api.get<ReadingItem[]>(`/objects/${objectId}/readings`);
    setReadings(response.data);
  }, [objectId]);

  const loadObject = useCallback(async () => {
    const response = await api.get<ObjectItem[]>("/objects");
    const found = response.data.find((item) => item.id === objectId) || null;
    setObjectInfo(found);
  }, [objectId]);

  const runScenario = useCallback(
    async (scenario: string) => {
      setLoading(true);
      try {
        setError(null);
        await api.post("/simulator/generate", null, {
          params: { scenario, object_id: objectId },
        });
        await loadReadings();
        setToast({ message: "Сценарий применен. Данные обновлены.", type: "success" });
        setTimeout(() => setToast(null), 2000);
      } catch (err) {
        setError("Не удалось применить сценарий");
        setToast({ message: "Не удалось применить сценарий.", type: "error" });
        setTimeout(() => setToast(null), 2000);
      } finally {
        setLoading(false);
      }
    },
    [objectId, loadReadings]
  );

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        setError(null);
        await Promise.all([loadReadings(), loadObject()]);
      } catch (err) {
        setError("Не удалось загрузить данные объекта");
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [loadReadings, loadObject]);

  if (loading && readings.length === 0) {
    return <LoadingView />;
  }

  if (!loading && error && readings.length === 0) {
    return (
      <ErrorView
        message={error}
        onRetry={async () => {
          await Promise.all([loadReadings(), loadObject()]);
        }}
      />
    );
  }

  const readingsMap = readings.reduce<Record<string, ReadingItem>>((acc, item) => {
    acc[item.resource_type] = item;
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeInView style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>{objectInfo?.name || "Объект"}</Text>
            <StatusChip status={objectInfo?.status || "normal"} />
          </View>
          <Text style={styles.headerSubtitle}>{objectInfo?.address || ""}</Text>
        </FadeInView>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.sectionTitle}>Последние показания</Text>

        {readings.length === 0 ? (
          <EmptyState
            title="Нет показаний"
            description="Сначала запустите сценарий симуляции"
          />
        ) : null}

        {readings.length > 0 &&
          Object.keys(resourceTitle).map((key) => {
            const reading = readingsMap[key];
            if (!reading) {
              return (
                <View key={key} style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>{resourceTitle[key]}</Text>
                  <Text style={styles.emptyText}>Данные пока не поступили</Text>
                </View>
              );
            }

            const icon =
              key === "electricity" ? (
                <Zap color={Colors.primary} size={18} />
              ) : key === "water" ? (
                <Droplet color={Colors.info} size={18} />
              ) : key === "gas" ? (
                <Flame color={Colors.warning} size={18} />
              ) : (
                <Thermometer color={Colors.danger} size={18} />
              );

            return (
              <ResourceCard
                key={key}
                title={resourceTitle[key]}
                value={`${reading.value} ${reading.unit}`}
                cost={formatKzt(reading.cost_kzt)}
                date={new Date(reading.created_at).toLocaleString("ru-RU")}
                icon={icon}
              />
            );
          })}

        <Text style={styles.sectionTitle}>Проверить сценарий</Text>
        <View style={styles.buttonRow}>
          <PressableScale
            style={styles.button}
            onPress={() => runScenario("normal")}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Нормальный режим</Text>
          </PressableScale>
          <PressableScale
            style={[styles.button, styles.warningButton]}
            onPress={() => runScenario("water_leak")}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Сценарий: утечка воды</Text>
          </PressableScale>
          <PressableScale
            style={[styles.button, styles.warningButton]}
            onPress={() => runScenario("forgotten_equipment")}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Сценарий: оборудование после закрытия</Text>
          </PressableScale>
          <PressableScale
            style={[styles.button, styles.dangerButton]}
            onPress={() => runScenario("voltage_spike")}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Сценарий: скачок напряжения</Text>
          </PressableScale>
        </View>
      </ScrollView>
      <ToastMessage
        visible={!!toast}
        message={toast?.message || ""}
        type={toast?.type}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  headerCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    flex: 1,
    paddingRight: 12,
  },
  headerSubtitle: {
    color: Colors.muted,
    marginTop: 6,
  },
  error: {
    backgroundColor: "#FDECEC",
    color: Colors.danger,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 12,
    fontWeight: "600",
  },
  buttonRow: {
    // gap: 10,
    marginBottom: 24,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",    

    marginBottom: 10,
  },
  warningButton: {
    backgroundColor: Colors.warning,
  },
  dangerButton: {
    backgroundColor: Colors.danger,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "600",
  },
  emptyText: {
    color: Colors.muted,
    marginTop: 4,
  },
});
