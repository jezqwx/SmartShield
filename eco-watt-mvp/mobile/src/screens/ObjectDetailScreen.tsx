import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ArrowLeft,
  Calendar,
  Droplet,
  Hash,
  MapPin,
  RotateCcw,
  Shield,
  Wifi,
  Zap,
} from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";

import Colors from "../theme/colors";
import SensorFloorPlan from "../components/SensorFloorPlan";

export default function ObjectDetailScreen() {
  const navigation = useNavigation();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft color="#063F35" size={22} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.title}>ЖК Премьера — подвал</Text>
          <Text style={styles.subtitle}>Техническая карта объекта</Text>
        </View>
      </View>

      <SensorFloorPlan />

      <Text style={styles.sectionTitle}>Оборудование объекта</Text>

      <DeviceCard
        icon={<Droplet color={Colors.info} size={22} />}
        title="Счётчик холодной воды"
        inventory="WM-2024-0142"
        checkDate="15.03.2026"
        nextCheck="15.03.2027"
        location="Подвал, секция B"
        status="Online"
        statusColor={Colors.success}
      />

      <DeviceCard
        icon={<Zap color={Colors.warning} size={22} />}
        title="Электросчётчик 3-фазный"
        inventory="EM-2024-0087"
        checkDate="10.03.2026"
        nextCheck="10.03.2028"
        location="Технический этаж"
        status="Online"
        statusColor={Colors.success}
      />

      <DeviceCard
        icon={<Shield color={Colors.danger} size={22} />}
        title="Датчик давления воды"
        inventory="PS-2024-0156"
        checkDate="18.03.2026"
        nextCheck="Требуется замена"
        location="Подвал, секция B"
        status="Ошибка"
        statusColor={Colors.danger}
      />

      <Text style={styles.sectionTitle}>Управление объектом</Text>

      <Pressable style={styles.actionPurple}>
        <RotateCcw color="#fff" size={22} />
        <View>
          <Text style={styles.actionTitle}>Перезапустить устройство</Text>
          <Text style={styles.actionSubtitle}>Безопасная перезагрузка</Text>
        </View>
      </Pressable>

      <Pressable style={styles.actionDanger}>
        <Droplet color="#fff" size={22} />
        <View>
          <Text style={styles.actionTitle}>Перекрыть воду</Text>
          <Text style={styles.actionSubtitle}>Критическое действие</Text>
        </View>
      </Pressable>
    </ScrollView>
  );
}

function DeviceCard({
  icon,
  title,
  inventory,
  checkDate,
  nextCheck,
  location,
  status,
  statusColor,
}: {
  icon: React.ReactNode;
  title: string;
  inventory: string;
  checkDate: string;
  nextCheck: string;
  location: string;
  status: string;
  statusColor: string;
}) {
  return (
    <View style={styles.deviceCard}>
      <View style={styles.deviceTop}>
        <View style={styles.deviceIcon}>{icon}</View>

        <View style={styles.deviceInfo}>
          <Text style={styles.deviceTitle}>{title}</Text>

          <View style={styles.deviceRow}>
            <Hash color="#8BA0B8" size={14} />
            <Text style={styles.deviceMeta}>{inventory}</Text>
          </View>

          <View style={styles.deviceRow}>
            <Calendar color="#8BA0B8" size={14} />
            <Text style={styles.deviceMeta}>Поверка: {checkDate}</Text>
          </View>

          <Text
            style={[
              styles.nextCheck,
              nextCheck.includes("Требуется") && { color: Colors.warning },
            ]}
          >
            Следующая поверка: {nextCheck}
          </Text>
        </View>

        <View style={[styles.statusChip, { backgroundColor: `${statusColor}22` }]}>
          <Wifi color={statusColor} size={13} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {status}
          </Text>
        </View>
      </View>

      <View style={styles.locationRow}>
        <MapPin color="#8BA0B8" size={15} />
        <Text style={styles.deviceMeta}>{location}</Text>
      </View>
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
    alignItems: "center",
    marginBottom: 18,
  },
  backButton: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 23,
    fontWeight: "900",
    color: "#063F35",
  },
  subtitle: {
    marginTop: 4,
    color: "#5E7A8E",
    fontWeight: "600",
  },
  sectionTitle: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 17,
    fontWeight: "900",
    color: "#063F35",
  },
  deviceCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  deviceTop: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  deviceIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#F0F7F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0B1B2B",
    marginBottom: 6,
  },
  deviceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  deviceMeta: {
    marginLeft: 6,
    color: "#6B7C93",
    fontSize: 13,
    fontWeight: "600",
  },
  nextCheck: {
    marginTop: 7,
    color: Colors.success,
    fontSize: 12,
    fontWeight: "800",
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    marginLeft: 5,
    fontSize: 12,
    fontWeight: "900",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },
  actionPurple: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#7657F5",
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
  },
  actionDanger: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.danger,
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
  },
  actionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    marginLeft: 12,
  },
  actionSubtitle: {
    color: "rgba(255,255,255,0.8)",
    marginLeft: 12,
    marginTop: 3,
    fontSize: 12,
    fontWeight: "700",
  },
});