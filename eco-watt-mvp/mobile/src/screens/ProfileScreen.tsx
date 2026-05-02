import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Building2,
  CheckCircle2,
  Database,
  PlayCircle,
  RefreshCcw,
  Server,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react-native";

import { api, API_URL } from "../api/client";
import Colors from "../theme/colors";

export default function ProfileScreen() {
  const [backendStatus, setBackendStatus] = useState("Не проверено");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const checkBackend = async () => {
    setLoading(true);
    try {
      const response = await api.get("/");

      if (response.data?.status === "ok") {
        setBackendStatus("Backend работает");
        setNotice("Соединение с FastAPI успешно.");
      } else {
        setBackendStatus("Ответ получен");
        setNotice("Backend ответил, но формат отличается.");
      }
    } catch (e) {
      setBackendStatus("Backend недоступен");
      setNotice("Проверьте Docker и API_URL.");
    } finally {
      setLoading(false);
    }
  };

  const restartDemo = async () => {
    setLoading(true);
    try {
      await api.post("/seed");
      await api.post("/simulator/generate", null, {
        params: { scenario: "normal" },
      });

      setBackendStatus("Демо обновлено");
      setNotice("Демо-данные обновлены. Теперь откройте Главную и Объекты.");
    } catch (e) {
      setBackendStatus("Ошибка демо");
      setNotice("Не удалось обновить демо-данные. Проверьте backend.");
    } finally {
      setLoading(false);
    }
  };

  const simulateAccident = async () => {
    setLoading(true);
    try {
      await api.post("/simulator/generate", null, {
        params: { scenario: "water_leak" },
      });

      setBackendStatus("Авария создана");
      setNotice("Создана demo-авария. Перейдите в Заявки и инциденты.");
    } catch (e) {
      setBackendStatus("Ошибка аварии");
      setNotice("Не удалось создать demo-аварию.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <View style={styles.demoBadge}>
          <ShieldCheck color="#fff" size={15} />
          <Text style={styles.demoBadgeText}>DEMO MODE</Text>
        </View>

        <View style={styles.avatar}>
          <User color="#fff" size={30} />
        </View>

        <Text style={styles.title}>EcoWatt Shield</Text>
        <Text style={styles.subtitle}>
          B2B MVP для контроля коммунальных ресурсов
        </Text>

        <View style={styles.companyCard}>
          <Building2 color={Colors.success} size={22} />
          <View style={styles.companyTextBlock}>
            <Text style={styles.companyLabel}>Демо-компания</Text>
            <Text style={styles.companyName}>EcoWatt Demo TOO</Text>
          </View>
        </View>
      </View>

      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View style={styles.statusIcon}>
            <Server color={Colors.success} size={22} />
          </View>

          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Backend status</Text>
            <Text style={styles.statusText}>{backendStatus}</Text>
          </View>
        </View>

        <View style={styles.urlBox}>
          <Database color="#8BA0B8" size={16} />
          <Text style={styles.urlText}>{API_URL}</Text>
        </View>

        <Pressable
          style={[styles.primaryButton, loading && styles.disabledButton]}
          onPress={checkBackend}
          disabled={loading}
        >
          <CheckCircle2 color="#fff" size={18} />
          <Text style={styles.primaryButtonText}>
            {loading ? "Проверка..." : "Проверить backend"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.demoCard}>
        <View style={styles.demoHeader}>
          <PlayCircle color={Colors.success} size={24} />
          <Text style={styles.demoTitle}>Сценарий демонстрации</Text>
        </View>

        <DemoStep number="1" text="Откройте Главную и посмотрите расходы в тенге" />
        <DemoStep number="2" text="Нажмите «Смоделировать аварию»" />
        <DemoStep number="3" text="Перейдите в Заявки и инциденты" />
        <DemoStep number="4" text="Откройте Аналитику и покажите рекомендации" />
        <DemoStep number="5" text="Перейдите в Объекты и откройте техкарту" />

        <Pressable
          style={[styles.secondaryButton, loading && styles.disabledLightButton]}
          onPress={restartDemo}
          disabled={loading}
        >
          <RefreshCcw color={Colors.success} size={18} />
          <Text style={styles.secondaryButtonText}>
            {loading ? "Обновление..." : "Перезапустить демо"}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.dangerButton, loading && styles.disabledButton]}
          onPress={simulateAccident}
          disabled={loading}
        >
          <ShieldCheck color="#fff" size={18} />
          <Text style={styles.dangerButtonText}>Создать demo-аварию</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Smartphone color={Colors.primary} size={22} />
        <View style={styles.infoTextBlock}>
          <Text style={styles.infoTitle}>Expo Go</Text>
          <Text style={styles.infoText}>
            Приложение тестируется через QR-код. Для телефона API_URL должен быть
            IP компьютера, а не localhost.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function DemoStep({ number, text }: { number: string; text: string }) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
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
  headerCard: {
    backgroundColor: "#083F36",
    borderRadius: 30,
    padding: 22,
    alignItems: "center",
    marginBottom: 16,
  },
  demoBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.success,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignSelf: "flex-start",
  },
  demoBadgeText: {
    marginLeft: 6,
    color: "#fff",
    fontWeight: "900",
    fontSize: 11,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 28,
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
    marginBottom: 14,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    marginTop: 6,
    color: "#CFECE3",
    textAlign: "center",
    fontWeight: "600",
  },
  companyCard: {
    marginTop: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 22,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  companyTextBlock: {
    marginLeft: 12,
  },
  companyLabel: {
    color: "#CFECE3",
    fontSize: 12,
    fontWeight: "700",
  },
  companyName: {
    color: "#fff",
    marginTop: 3,
    fontSize: 16,
    fontWeight: "900",
  },
  notice: {
    backgroundColor: "#EAF2FF",
    color: Colors.primary,
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    fontWeight: "700",
  },
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#F2FBF7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  statusText: {
    marginTop: 4,
    color: "#6B7C93",
    fontWeight: "700",
  },
  urlBox: {
    marginTop: 16,
    backgroundColor: "#F5F8FA",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  urlText: {
    marginLeft: 8,
    color: "#6B7C93",
    fontWeight: "700",
    fontSize: 12,
  },
  primaryButton: {
    marginTop: 16,
    backgroundColor: Colors.success,
    borderRadius: 18,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    marginLeft: 8,
    color: "#fff",
    fontWeight: "900",
  },
  demoCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
  },
  demoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  demoTitle: {
    marginLeft: 9,
    fontSize: 18,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 13,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#DFF8EC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  stepNumberText: {
    color: Colors.success,
    fontWeight: "900",
  },
  stepText: {
    flex: 1,
    color: "#6B7C93",
    fontWeight: "700",
    lineHeight: 20,
  },
  secondaryButton: {
    marginTop: 8,
    backgroundColor: "#F2FBF7",
    borderRadius: 18,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#CFEFE1",
  },
  secondaryButtonText: {
    marginLeft: 8,
    color: Colors.success,
    fontWeight: "900",
  },
  dangerButton: {
    marginTop: 10,
    backgroundColor: Colors.danger,
    borderRadius: 18,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dangerButtonText: {
    marginLeft: 8,
    color: "#fff",
    fontWeight: "900",
  },
  disabledButton: {
    opacity: 0.6,
  },
  disabledLightButton: {
    opacity: 0.6,
  },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#DDEFE6",
  },
  infoTextBlock: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  infoText: {
    marginTop: 6,
    color: "#6B7C93",
    lineHeight: 20,
    fontWeight: "600",
  },
});