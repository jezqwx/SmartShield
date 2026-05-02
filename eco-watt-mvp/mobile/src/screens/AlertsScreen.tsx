import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  AlertTriangle,
  Clock3,
  Droplet,
  Filter,
  MapPin,
  Zap,
} from "lucide-react-native";

import Colors from "../theme/colors";

type TabType = "new" | "progress" | "done";

const incidents = [
  {
    id: "A-1024",
    title: "Аномальный расход воды",
    description: "Зафиксирован повышенный расход воды в подвале",
    location: "Склад №4, секция B",
    type: "Вода",
    resource: "water",
    severity: "critical",
    time: "10:30",
    timer: "01:24:12",
  },
  {
    id: "A-1023",
    title: "Скачок напряжения",
    description: "Резкое изменение напряжения в сети",
    location: "ЖК Премьера, подъезд 2",
    type: "Электричество",
    resource: "electricity",
    severity: "critical",
    time: "11:15",
    timer: "00:45:30",
  },
  {
    id: "A-1019",
    title: "Оборудование после закрытия",
    description: "Кухонное оборудование работает ночью",
    location: "Кафе Асхат",
    type: "Перерасход",
    resource: "electricity",
    severity: "warning",
    time: "00:30",
    timer: "02:10:03",
  },
];

export default function AlertsScreen() {
  const [activeTab, setActiveTab] = useState<TabType>("new");

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Заявки и инциденты</Text>
          <Text style={styles.subtitle}>Управление авариями и работами</Text>
        </View>

        <View style={styles.filterButton}>
          <Filter color={Colors.success} size={22} />
        </View>
      </View>

      <View style={styles.tabs}>
        <TabButton
          label="Новые"
          count={3}
          active={activeTab === "new"}
          onPress={() => setActiveTab("new")}
        />
        <TabButton
          label="В работе"
          count={2}
          active={activeTab === "progress"}
          onPress={() => setActiveTab("progress")}
        />
        <TabButton
          label="Завершённые"
          count={2}
          active={activeTab === "done"}
          onPress={() => setActiveTab("done")}
        />
      </View>

      {incidents.map((item) => (
        <IncidentCard key={item.id} item={item} activeTab={activeTab} />
      ))}
    </ScrollView>
  );
}

function TabButton({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.tabButton, active && styles.activeTabButton]}
      onPress={onPress}
    >
      <Text style={[styles.tabText, active && styles.activeTabText]}>
        {label}
      </Text>
      <View style={[styles.tabCount, active && styles.activeTabCount]}>
        <Text style={[styles.tabCountText, active && styles.activeTabCountText]}>
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

function IncidentCard({
  item,
  activeTab,
}: {
  item: any;
  activeTab: TabType;
}) {
  const isCritical = item.severity === "critical";
  const color = isCritical ? Colors.danger : Colors.warning;

  return (
    <View style={[styles.incidentCard, { borderColor: `${color}88` }]}>
      <View style={styles.incidentTop}>
        <View style={styles.idRow}>
          <Text style={styles.incidentId}>#{item.id}</Text>
          <View style={[styles.severityChip, { backgroundColor: `${color}18` }]}>
            <AlertTriangle color={color} size={13} />
            <Text style={[styles.severityText, { color }]}>
              {isCritical ? "Критично" : "Внимание"}
            </Text>
          </View>
        </View>

        <View style={styles.resourceChip}>
          {item.resource === "water" ? (
            <Droplet color={Colors.primary} size={15} />
          ) : (
            <Zap color={Colors.warning} size={15} />
          )}
          <Text style={styles.resourceText}>{item.type}</Text>
        </View>
      </View>

      <Text style={styles.incidentTitle}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.metaRow}>
        <MapPin color="#8BA0B8" size={15} />
        <Text style={styles.metaText}>{item.location}</Text>
      </View>

      <View style={styles.timeRow}>
        <View style={styles.timerBlock}>
          <Clock3 color={Colors.success} size={15} />
          <Text style={styles.timerText}>{item.timer}</Text>
        </View>

        <Text style={styles.timeText}>{item.time}</Text>
      </View>

      <Pressable
        style={[
          styles.actionButton,
          activeTab === "done" && styles.doneButton,
        ]}
      >
        <Text style={styles.actionButtonText}>
          {activeTab === "new"
            ? "Принять в работу"
            : activeTab === "progress"
            ? "Завершить с фотоотчётом"
            : "Открыть отчёт"}
        </Text>
      </Pressable>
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
    fontSize: 29,
    fontWeight: "900",
    color: "#063F35",
  },
  subtitle: {
    marginTop: 6,
    color: "#5E7A8E",
    fontWeight: "600",
  },
  filterButton: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    flexDirection: "row",
    marginBottom: 18,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 18,
    marginRight: 8,
  },
  activeTabButton: {
    backgroundColor: Colors.success,
  },
  tabText: {
    fontWeight: "900",
    color: "#5E6F86",
  },
  activeTabText: {
    color: "#fff",
  },
  tabCount: {
    marginLeft: 8,
    backgroundColor: "#E0E8EF",
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  activeTabCount: {
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  tabCountText: {
    fontWeight: "900",
    color: "#5E6F86",
    fontSize: 12,
  },
  activeTabCountText: {
    color: "#fff",
  },
  incidentCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  incidentTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  idRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  incidentId: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0B1B2B",
    marginRight: 8,
  },
  severityChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  severityText: {
    marginLeft: 4,
    fontWeight: "900",
    fontSize: 12,
  },
  resourceChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF2FF",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  resourceText: {
    marginLeft: 6,
    color: Colors.primary,
    fontWeight: "900",
    fontSize: 12,
  },
  incidentTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  description: {
    marginTop: 10,
    color: "#6B7C93",
    fontWeight: "700",
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },
  metaText: {
    marginLeft: 7,
    color: "#6B7C93",
    fontWeight: "700",
    fontSize: 13,
  },
  timeRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timerBlock: {
    flexDirection: "row",
    alignItems: "center",
  },
  timerText: {
    marginLeft: 7,
    color: Colors.success,
    fontWeight: "900",
  },
  timeText: {
    color: "#6B7C93",
    fontWeight: "800",
  },
  actionButton: {
    marginTop: 20,
    backgroundColor: Colors.success,
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  doneButton: {
    backgroundColor: "#7A8AA0",
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 15,
  },
});