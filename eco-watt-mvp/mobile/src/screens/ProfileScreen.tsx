import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { api, API_URL } from "../api/client";
import PressableScale from "../components/PressableScale";
import ToastMessage from "../components/ToastMessage";
import Colors from "../theme/colors";

type StatusResponse = {
  status: string;
  project: string;
};

export default function ProfileScreen() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const checkBackend = useCallback(async () => {
    setChecking(true);
    try {
      setError(null);
      const response = await api.get<StatusResponse>("/");
      setStatus(response.data);
    } catch (err) {
      setError("Backend недоступен");
      setStatus(null);
    } finally {
      setChecking(false);
    }
  }, []);

  const resetDemo = useCallback(async () => {
    setChecking(true);
    try {
      setError(null);
      await api.post("/seed");
      await api.post("/simulator/generate", null, {
        params: { scenario: "normal" },
      });
      setToast("Демо данные обновлены");
      setTimeout(() => setToast(null), 2000);
    } catch (err) {
      setError("Не удалось обновить демо данные");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>EcoWatt Shield</Text>
          <View style={styles.demoBadge}>
            <Text style={styles.demoBadgeText}>DEMO MODE</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>B2B MVP</Text>
        <Text style={styles.item}>Компания: EcoWatt Demo TOO</Text>
        <Text style={styles.item}>URL backend: {API_URL}</Text>
        <Text style={styles.item}>
          Статус backend: {status ? status.status : "offline"}
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PressableScale style={styles.button} onPress={checkBackend} disabled={checking}>
          <Text style={styles.buttonText}>
            {checking ? "Проверяем..." : "Проверить backend"}
          </Text>
        </PressableScale>
        <PressableScale
          style={[styles.button, styles.resetButton]}
          onPress={resetDemo}
          disabled={checking}
        >
          <Text style={styles.buttonText}>Перезапустить демо</Text>
        </PressableScale>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Сценарий демонстрации</Text>
        <Text style={styles.step}>1. Откройте Главную</Text>
        <Text style={styles.step}>2. Нажмите “Смоделировать аварию”</Text>
        <Text style={styles.step}>3. Перейдите в Уведомления</Text>
        <Text style={styles.step}>4. Откройте Аналитику</Text>
        <Text style={styles.step}>5. Посмотрите рекомендации</Text>
        <Text style={styles.step}>6. Откройте объект</Text>
      </View>
      <ToastMessage visible={!!toast} message={toast || ""} type="success" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 20,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    // gap: 10,
  },
  demoBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  demoBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.muted,
    marginTop: 4,
  },
  item: {
    marginTop: 12,
    color: Colors.text,
  },
  error: {
    marginTop: 10,
    color: Colors.danger,
  },
  button: {
    marginTop: 16,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: Colors.warning,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  step: {
    color: Colors.muted,
    marginBottom: 6,
  },
});
