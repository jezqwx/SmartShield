import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";

import { api } from "../api/client";
import Colors from "../theme/colors";

type DashboardResponse = {
  total_month_cost_kzt: number;
  monthly_budget_kzt: number;
};

export default function DashboardScreen() {
  const [data, setData] = useState<DashboardResponse | null>(null);

  const load = async () => {
    try {
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (e) {
      console.log("API error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!data) {
    return (
      <View style={styles.center}>
        <Text>Загрузка...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>EcoWatt Shield</Text>

      <Text style={styles.value}>
        {Math.round(data.total_month_cost_kzt)} ₸
      </Text>

      <Pressable style={styles.button} onPress={load}>
        <Text style={styles.buttonText}>Обновить</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
  },
  value: {
    fontSize: 28,
    marginTop: 20,
    fontWeight: "800",
  },
  button: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    padding: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
  },
});