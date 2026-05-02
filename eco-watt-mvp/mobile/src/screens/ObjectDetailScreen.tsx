import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Droplet,
  Hash,
  MapPin,
  RotateCcw,
  Shield,
  Wifi,
  X,
  Zap,
} from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";

import Colors from "../theme/colors";
import SensorFloorPlan from "../components/SensorFloorPlan";

type ActionType = "restart" | "water";

export default function ObjectDetailScreen() {
  const navigation = useNavigation();
  const [notice, setNotice] = useState("");
  const [confirmAction, setConfirmAction] = useState<ActionType | null>(null);

  const handleConfirm = () => {
    if (confirmAction === "restart") {
      setNotice("Устройство перезапущено в demo-режиме.");
    }

    if (confirmAction === "water") {
      setNotice("Вода перекрыта в demo-режиме. Создана аварийная отметка.");
    }

    setConfirmAction(null);
  };

  return (
    <View style={styles.wrapper}>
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

        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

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

        <Pressable
          style={styles.actionPurple}
          onPress={() => setConfirmAction("restart")}
        >
          <RotateCcw color="#fff" size={22} />
          <View>
            <Text style={styles.actionTitle}>Перезапустить устройство</Text>
            <Text style={styles.actionSubtitle}>Безопасная перезагрузка датчика</Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.actionDanger}
          onPress={() => setConfirmAction("water")}
        >
          <Droplet color="#fff" size={22} />
          <View>
            <Text style={styles.actionTitle}>Перекрыть воду</Text>
            <Text style={styles.actionSubtitle}>Критическое действие</Text>
          </View>
        </Pressable>
      </ScrollView>

      <ConfirmModal
        visible={!!confirmAction}
        action={confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
      />
    </View>
  );
}

function ConfirmModal({
  visible,
  action,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  action: ActionType | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const isWater = action === "water";

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.confirmCard}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <X color="#6B7C93" size={20} />
          </Pressable>

          <View
            style={[
              styles.confirmIcon,
              { backgroundColor: isWater ? Colors.danger : "#7657F5" },
            ]}
          >
            {isWater ? (
              <Droplet color="#fff" size={28} />
            ) : (
              <RotateCcw color="#fff" size={28} />
            )}
          </View>

          <Text style={styles.confirmTitle}>
            {isWater ? "Перекрыть воду?" : "Перезапустить устройство?"}
          </Text>

          <Text style={styles.confirmText}>
            {isWater
              ? "В demo-режиме действие покажет, как оператор может быстро остановить риск затопления."
              : "В demo-режиме будет показано успешное выполнение команды для датчика."}
          </Text>

          <Pressable
            style={[styles.confirmButton, isWater && styles.confirmDanger]}
            onPress={onConfirm}
          >
            <CheckCircle2 color="#fff" size={18} />
            <Text style={styles.confirmButtonText}>Подтвердить действие</Text>
          </Pressable>

          <Pressable style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Отмена</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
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
  wrapper: {
    flex: 1,
    backgroundColor: "#EEF9F3",
  },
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
  notice: {
    backgroundColor: "#EAF2FF",
    color: Colors.primary,
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    fontWeight: "700",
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(11, 27, 43, 0.45)",
    justifyContent: "center",
    padding: 24,
  },
  confirmCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 22,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 2,
  },
  confirmIcon: {
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  confirmTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  confirmText: {
    marginTop: 8,
    color: "#6B7C93",
    lineHeight: 20,
    fontWeight: "600",
  },
  confirmButton: {
    marginTop: 20,
    backgroundColor: "#7657F5",
    borderRadius: 18,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  confirmDanger: {
    backgroundColor: Colors.danger,
  },
  confirmButtonText: {
    marginLeft: 8,
    color: "#fff",
    fontWeight: "900",
  },
  cancelButton: {
    marginTop: 10,
    backgroundColor: "#F2F6F8",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#6B7C93",
    fontWeight: "900",
  },
});