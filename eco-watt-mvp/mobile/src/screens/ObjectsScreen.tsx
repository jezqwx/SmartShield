import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  AlertTriangle,
  Building2,
  ChevronRight,
  Coffee,
  Home,
  MapPin,
  Search,
  Warehouse,
  Zap,
  Droplet,
  Thermometer,
} from "lucide-react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";

import Colors from "../theme/colors";
import { api } from "../api/client";
import { ObjectsStackParamList } from "../navigation/AppNavigator";

type ObjectItem = {
  id: number;
  name: string;
  address: string;
  object_type: string;
  status: string;
  monthly_budget_kzt: number;
};

type NavigationProp = NativeStackNavigationProp<
  ObjectsStackParamList,
  "Objects"
>;

const formatKzt = (value: number) =>
  `${Math.round(value || 0).toLocaleString("ru-RU")} ₸`;

const getStatusLabel = (status: string) => {
  if (status === "critical") return "Авария";
  if (status === "warning") return "Внимание";
  return "Норма";
};

const getStatusColor = (status: string) => {
  if (status === "critical") return Colors.danger;
  if (status === "warning") return Colors.warning;
  return Colors.success;
};

const getIcon = (type: string, status: string) => {
  const color = getStatusColor(status);

  if (type === "cafe") return <Coffee color={color} size={22} />;
  if (type === "office") return <Building2 color={color} size={22} />;
  if (type === "warehouse") return <Warehouse color={color} size={22} />;
  if (type === "residential_complex") return <Home color={color} size={22} />;

  return <Building2 color={color} size={22} />;
};

export default function ObjectsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [objects, setObjects] = useState<ObjectItem[]>([]);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const filteredObjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return objects;

    return objects.filter((item) => {
      return (
        item.name.toLowerCase().includes(query) ||
        item.address.toLowerCase().includes(query) ||
        item.object_type.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query)
      );
    });
  }, [objects, search]);

  const loadObjects = async () => {
    try {
      const response = await api.get<ObjectItem[]>("/objects");
      setObjects(response.data);
    } catch (e) {
      setNotice("Не удалось загрузить объекты. Проверьте backend.");
    }
  };

  useEffect(() => {
    loadObjects();
  }, []);

  const criticalCount = objects.filter((item) => item.status === "critical").length;
  const warningCount = objects.filter((item) => item.status === "warning").length;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Объекты</Text>
          <Text style={styles.subtitle}>
            Мониторинг зданий, складов и бизнес-точек
          </Text>
        </View>

        <Pressable style={styles.searchButton} onPress={loadObjects}>
          <Search color={Colors.success} size={22} />
        </Pressable>
      </View>

      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <View style={styles.summaryCard}>
        <View>
          <Text style={styles.summaryLabel}>Всего объектов</Text>
          <Text style={styles.summaryValue}>{objects.length}</Text>
        </View>

        <View style={styles.summaryDivider} />

        <View>
          <Text style={styles.summaryLabel}>Требуют внимания</Text>
          <Text style={[styles.summaryValue, { color: Colors.warning }]}>
            {criticalCount + warningCount}
          </Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Search color="#8BA0B8" size={18} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Поиск по объекту, адресу или статусу"
          placeholderTextColor="#8BA0B8"
          style={styles.searchInput}
        />
      </View>

      {filteredObjects.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Нет объектов</Text>
          <Text style={styles.emptyText}>
            {objects.length === 0
              ? "Нажмите POST /seed в Swagger, затем обновите экран."
              : "По вашему запросу ничего не найдено."}
          </Text>
        </View>
      ) : null}

      {filteredObjects.map((item) => {
        const color = getStatusColor(item.status);

        return (
          <Pressable
            key={item.id}
            style={[
              styles.objectCard,
              item.status !== "normal" && { borderColor: color },
            ]}
            onPress={() =>
              navigation.navigate("ObjectDetail", {
                objectId: item.id,
                name: item.name,
              })
            }
          >
            <View style={styles.objectHeader}>
              <View style={[styles.objectIcon, { backgroundColor: `${color}18` }]}>
                {getIcon(item.object_type, item.status)}
              </View>

              <View style={styles.objectInfo}>
                <View style={styles.objectTitleRow}>
                  <Text style={styles.objectTitle}>{item.name}</Text>
                  {item.status !== "normal" ? (
                    <AlertTriangle color={color} size={17} />
                  ) : null}
                </View>

                <Text style={styles.objectType}>{item.object_type}</Text>

                <View style={styles.addressRow}>
                  <MapPin color="#8BA0B8" size={14} />
                  <Text style={styles.address}>{item.address}</Text>
                </View>
              </View>

              <ChevronRight color="#9AAABD" size={20} />
            </View>

            <View style={styles.objectFooter}>
              <View style={[styles.statusChip, { backgroundColor: `${color}18` }]}>
                <Text style={[styles.statusText, { color }]}>
                  {getStatusLabel(item.status)}
                </Text>
              </View>

              <Text style={styles.budgetText}>
                Бюджет: {formatKzt(item.monthly_budget_kzt)} / мес
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <Metric
                icon={<Zap color={Colors.success} size={17} />}
                value="220V"
                status="normal"
              />
              <Metric
                icon={<Droplet color={item.status === "critical" ? Colors.danger : Colors.info} size={17} />}
                value={item.status === "critical" ? "Аномалия" : "Норма"}
                status={item.status === "critical" ? "critical" : "normal"}
              />
              <Metric
                icon={<Thermometer color={Colors.success} size={17} />}
                value="+22°C"
                status="normal"
              />
            </View>

            <Text style={styles.tapHint}>
              Нажмите, чтобы открыть техническую карту
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Metric({
  icon,
  value,
  status,
}: {
  icon: React.ReactNode;
  value: string;
  status: "normal" | "critical";
}) {
  return (
    <View
      style={[
        styles.metric,
        status === "critical" && {
          backgroundColor: "#FDECEC",
          borderColor: "#FFC9C9",
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.metricText,
          status === "critical" && { color: Colors.danger },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#EEF9F3",
  },
  content: {
    padding: 18,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#063F35",
  },
  subtitle: {
    marginTop: 6,
    color: "#5E7A8E",
    fontWeight: "600",
  },
  searchButton: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  notice: {
    backgroundColor: "#EAF2FF",
    color: Colors.primary,
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    fontWeight: "700",
  },
  summaryCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  summaryLabel: {
    color: "#6B7C93",
    fontWeight: "700",
    fontSize: 12,
  },
  summaryValue: {
    marginTop: 6,
    color: "#0B1B2B",
    fontSize: 26,
    fontWeight: "900",
  },
  summaryDivider: {
    width: 1,
    height: 42,
    backgroundColor: "#E1EAF0",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  emptyTitle: {
    fontWeight: "900",
    fontSize: 17,
    color: "#0B1B2B",
  },
  emptyText: {
    marginTop: 6,
    color: "#6B7C93",
  },
  objectCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "transparent",
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  objectHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  objectIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  objectInfo: {
    flex: 1,
  },
  objectTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  objectTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0B1B2B",
    marginRight: 6,
  },
  objectType: {
    marginTop: 4,
    color: "#6B7C93",
    fontWeight: "700",
    fontSize: 12,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  address: {
    marginLeft: 5,
    color: "#6B7C93",
    fontSize: 12,
    fontWeight: "600",
  },
  objectFooter: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "900",
  },
  budgetText: {
    color: "#6B7C93",
    fontSize: 12,
    fontWeight: "700",
  },
  metricsRow: {
    flexDirection: "row",
    marginTop: 14,
  },
  metric: {
    flex: 1,
    minHeight: 54,
    backgroundColor: "#F2FBF7",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#CFEFE1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  metricText: {
    marginTop: 4,
    color: Colors.success,
    fontSize: 12,
    fontWeight: "900",
  },
  tapHint: {
    marginTop: 12,
    color: "#8BA0B8",
    fontSize: 12,
    fontWeight: "700",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#DDEFE6",
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: "#0B1B2B",
    fontWeight: "700",
  },
});