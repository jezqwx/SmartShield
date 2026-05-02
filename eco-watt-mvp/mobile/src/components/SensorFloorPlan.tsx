import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Droplet, Flame, Thermometer, Zap, X } from "lucide-react-native";
import Colors from "../theme/colors";

type SensorType = "water" | "electricity" | "temperature" | "gas";

type Sensor = {
  id: number;
  title: string;
  type: SensorType;
  status: "normal" | "warning" | "critical";
  value: string;
  location: string;
  top: number;
  left: number;
};

const sensors: Sensor[] = [
  {
    id: 1,
    title: "Датчик воды",
    type: "water",
    status: "critical",
    value: "Расход выше нормы",
    location: "Подвал, секция B",
    top: 68,
    left: 18,
  },
  {
    id: 2,
    title: "Электросчётчик",
    type: "electricity",
    status: "normal",
    value: "220V",
    location: "Технический этаж",
    top: 28,
    left: 72,
  },
  {
    id: 3,
    title: "Температура",
    type: "temperature",
    status: "normal",
    value: "+22°C",
    location: "Центральный холл",
    top: 52,
    left: 48,
  },
  {
    id: 4,
    title: "Газовый датчик",
    type: "gas",
    status: "warning",
    value: "Внимание",
    location: "Котельная",
    top: 62,
    left: 63,
  },
];

const getColor = (status: Sensor["status"]) => {
  if (status === "critical") return Colors.danger;
  if (status === "warning") return Colors.warning;
  return Colors.success;
};

const getIcon = (type: SensorType, color: string) => {
  if (type === "water") return <Droplet color="#fff" size={20} />;
  if (type === "electricity") return <Zap color="#fff" size={20} />;
  if (type === "temperature") return <Thermometer color="#fff" size={20} />;
  return <Flame color="#fff" size={20} />;
};

export default function SensorFloorPlan() {
  const [selectedSensor, setSelectedSensor] = useState<Sensor | null>(null);

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Техническая карта объекта</Text>
      <Text style={styles.sectionSubtitle}>
        Нажмите на датчик, чтобы посмотреть данные
      </Text>

      <View style={styles.plan}>
        <View style={styles.roomLarge} />
        <View style={styles.roomSmall} />
        <View style={styles.wallTop} />

        {sensors.map((sensor) => {
          const color = getColor(sensor.status);

          return (
            <Pressable
              key={sensor.id}
              onPress={() => setSelectedSensor(sensor)}
              style={[
                styles.sensor,
                {
                  top: `${sensor.top}%`,
                  left: `${sensor.left}%`,
                  backgroundColor: color,
                },
              ]}
            >
              {getIcon(sensor.type, color)}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.success }]} />
          <Text style={styles.legendText}>Норма</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.warning }]} />
          <Text style={styles.legendText}>Внимание</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.danger }]} />
          <Text style={styles.legendText}>Проблема</Text>
        </View>
      </View>

      <Modal visible={!!selectedSensor} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedSensor(null)}
            >
              <X color={Colors.muted} size={18} />
            </Pressable>

            {selectedSensor ? (
              <>
                <View
                  style={[
                    styles.modalIcon,
                    { backgroundColor: getColor(selectedSensor.status) },
                  ]}
                >
                  {getIcon(selectedSensor.type, getColor(selectedSensor.status))}
                </View>

                <Text style={styles.modalTitle}>{selectedSensor.title}</Text>
                <Text style={styles.modalText}>{selectedSensor.location}</Text>

                <View style={styles.valueBox}>
                  <Text style={styles.valueLabel}>Текущее состояние</Text>
                  <Text style={styles.valueText}>{selectedSensor.value}</Text>
                </View>

                <Text style={styles.modalHint}>
                  В MVP данные имитируются как будто поступают от IoT-датчиков.
                </Text>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },
  sectionSubtitle: {
    marginTop: 4,
    color: Colors.muted,
    fontSize: 13,
  },
  plan: {
    height: 320,
    marginTop: 18,
    borderRadius: 22,
    backgroundColor: "#EAFBF4",
    borderWidth: 1,
    borderColor: "#BDEFD9",
    overflow: "hidden",
    position: "relative",
  },
  roomLarge: {
    position: "absolute",
    left: "13%",
    top: "24%",
    width: "62%",
    height: "56%",
    borderWidth: 5,
    borderColor: "#A7DDCC",
  },
  roomSmall: {
    position: "absolute",
    left: "65%",
    top: "44%",
    width: "22%",
    height: "30%",
    borderWidth: 4,
    borderColor: "#A7DDCC",
  },
  wallTop: {
    position: "absolute",
    left: "47%",
    top: "24%",
    width: "12%",
    height: 8,
    backgroundColor: "#A7DDCC",
    borderRadius: 8,
  },
  sensor: {
    position: "absolute",
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  legend: {
    flexDirection: "row",
    marginTop: 14,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 14,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    color: Colors.muted,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(11, 27, 43, 0.45)",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: Colors.card,
    borderRadius: 24,
    padding: 22,
  },
  closeButton: {
    position: "absolute",
    right: 16,
    top: 16,
    zIndex: 2,
  },
  modalIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
  },
  modalText: {
    color: Colors.muted,
    marginTop: 6,
  },
  valueBox: {
    backgroundColor: "#F3FBF7",
    borderRadius: 18,
    padding: 14,
    marginTop: 16,
  },
  valueLabel: {
    color: Colors.muted,
    fontSize: 12,
  },
  valueText: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },
  modalHint: {
    marginTop: 14,
    color: Colors.muted,
    fontSize: 12,
  },
});