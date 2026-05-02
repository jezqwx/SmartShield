import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Building, Building2, Coffee, Home } from "lucide-react-native";

import { api } from "../api/client";
import EmptyState from "../components/EmptyState";
import ErrorView from "../components/ErrorView";
import FadeInView from "../components/FadeInView";
import LoadingView from "../components/LoadingView";
import PressableScale from "../components/PressableScale";
import StatusChip from "../components/StatusChip";
import Colors from "../theme/colors";
import { ObjectsStackParamList } from "../navigation/AppNavigator";

type ObjectItem = {
  id: number;
  name: string;
  address: string;
  object_type: string;
  status: string;
  monthly_budget_kzt: number;
};

type ObjectsNav = NativeStackNavigationProp<ObjectsStackParamList, "Objects">;

const formatKzt = (value: number) =>
  `${Math.round(value).toLocaleString("ru-RU")} ₸`;

const statusLabel = (status: string) => {
  if (status === "critical") return "Авария";
  if (status === "warning") return "Внимание";
  return "Норма";
};

const objectIcon = (type: string) => {
  if (type === "cafe") return <Coffee color={Colors.primary} size={18} />;
  if (type === "office") return <Building2 color={Colors.primary} size={18} />;
  if (type === "residential_complex") return <Home color={Colors.primary} size={18} />;
  return <Building color={Colors.primary} size={18} />;
};

export default function ObjectsScreen() {
  const navigation = useNavigation<ObjectsNav>();
  const isFocused = useIsFocused();
  const [data, setData] = useState<ObjectItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadObjects = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      const response = await api.get<ObjectItem[]>("/objects");
      setData(response.data);
    } catch (err) {
      setError("Не удалось загрузить объекты");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadObjects();
    }
  }, [isFocused, loadObjects]);

  if (loading && data.length === 0) {
    return <LoadingView />;
  }

  if (!loading && error && data.length === 0) {
    return <ErrorView message={error} onRetry={loadObjects} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Нет объектов"
            description="Сначала создайте demo данные через seed"
          />
        }
        renderItem={({ item, index }) => (
          <FadeInView delay={80 + index * 40}>
            <PressableScale
              style={styles.card}
              onPress={() =>
                navigation.navigate("ObjectDetail", { objectId: item.id, name: item.name })
              }
            >
              <View style={styles.cardHeader}>
                <View style={styles.titleRow}>
                  <View style={styles.iconWrap}>{objectIcon(item.object_type)}</View>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                </View>
                <StatusChip status={item.status} label={statusLabel(item.status)} />
              </View>
              <Text style={styles.cardSubtitle}>{item.address}</Text>
              <Text style={styles.budgetLine}>
                Бюджет: {formatKzt(item.monthly_budget_kzt)} / мес
              </Text>
              <Text style={styles.tapHint}>Нажмите, чтобы открыть мониторинг</Text>
            </PressableScale>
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
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: 12,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 12,
    backgroundColor: "#EAF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    flex: 1,
    paddingRight: 12,
  },
  cardSubtitle: {
    color: Colors.muted,
    marginTop: 6,
  },
  budgetLine: {
    marginTop: 10,
    color: Colors.text,
    fontWeight: "600",
  },
  tapHint: {
    marginTop: 6,
    color: Colors.muted,
    fontSize: 12,
  },
});
