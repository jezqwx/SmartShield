import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  AlertTriangle,
  Building2,
  Droplet,
  ShieldCheck,
  TrendingDown,
  Zap,
} from "lucide-react-native";

import { api } from "../api/client";
import Colors from "../theme/colors";

type DashboardResponse = {
  total_month_cost_kzt: number;
  monthly_budget_kzt: number;
  budget_used_percent: number;
  budget_left_percent: number;
  objects_count: number;
  active_alerts_count: number;
  critical_alerts_count: number;
};

const formatKzt = (value: number) =>
  `${Math.round(value || 0).toLocaleString("ru-RU")} ₸`;

export default function DashboardScreen() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const loadDashboard = async () => {
    try {
      const response = await api.get<DashboardResponse>("/dashboard");
      setData(response.data);
    } catch (e) {
      setNotice("Backend недоступен. Проверьте API_URL и Docker.");
    }
  };

  const runAccident = async () => {
    setLoading(true);
    try {
      await api.post("/simulator/generate", null, {
        params: { scenario: "water_leak" },
      });
      await loadDashboard();
      setNotice("Авария смоделирована. Перейдите во вкладку «Заявки».");
    } catch (e) {
      setNotice("Не удалось смоделировать аварию.");
    } finally {
      setLoading(false);
    }
  };

  const refreshNormal = async () => {
    setLoading(true);
    try {
      await api.post("/simulator/generate", null, {
        params: { scenario: "normal" },
      });
      await loadDashboard();
      setNotice("Мониторинг обновлён.");
    } catch (e) {
      setNotice("Не удалось обновить мониторинг.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const budgetPercent = useMemo(() => {
    if (!data) return 0;
    return Math.min(100, Math.max(0, Number(data.budget_used_percent || 0)));
  }, [data]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <View style={styles.badge}>
            <ShieldCheck color={Colors.success} size={14} />
            <Text style={styles.badgeText}>DEMO MODE</Text>
          </View>
          <Text style={styles.title}>EcoWatt Shield</Text>
          <Text style={styles.subtitle}>
            Умный контроль коммунальных расходов бизнеса
          </Text>
        </View>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>E</Text>
        </View>
      </View>

      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Расход за текущий месяц</Text>
        <Text style={styles.heroValue}>
          {data ? formatKzt(data.total_month_cost_kzt) : "Загрузка..."}
        </Text>

        <View style={styles.budgetRow}>
          <Text style={styles.budgetText}>Бюджет месяца</Text>
          <Text style={styles.budgetText}>
            {data ? formatKzt(data.monthly_budget_kzt) : "—"}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${budgetPercent}%` }]} />
        </View>

        <Text style={styles.progressHint}>
          Использовано бюджета: {data ? data.budget_used_percent : 0}%
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Building2 color={Colors.primary} size={22} />
          <Text style={styles.statValue}>{data?.objects_count || 0}</Text>
          <Text style={styles.statLabel}>объекта</Text>
        </View>

        <View style={styles.statCard}>
          <AlertTriangle color={Colors.warning} size={22} />
          <Text style={styles.statValue}>{data?.active_alerts_count || 0}</Text>
          <Text style={styles.statLabel}>событий</Text>
        </View>

        <View style={styles.statCard}>
          <TrendingDown color={Colors.success} size={22} />
          <Text style={styles.statValue}>
            {data?.budget_left_percent || 0}%
          </Text>
          <Text style={styles.statLabel}>до лимита</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Мониторинг ресурсов</Text>

      <View style={styles.resourceGrid}>
        <View style={styles.resourceCard}>
          <Zap color={Colors.warning} size={22} />
          <Text style={styles.resourceTitle}>Электричество</Text>
          <Text style={styles.resourceValue}>Стабильно</Text>
        </View>

        <View style={styles.resourceCard}>
          <Droplet color={Colors.info} size={22} />
          <Text style={styles.resourceTitle}>Вода</Text>
          <Text style={styles.resourceValue}>Под контролем</Text>
        </View>
      </View>

      <View style={styles.shieldCard}>
        <View style={styles.shieldIcon}>
          <ShieldCheck color="#fff" size={26} />
        </View>
        <View style={styles.shieldContent}>
          <Text style={styles.shieldTitle}>Умный щит активен</Text>
          <Text style={styles.shieldText}>
            Система отслеживает утечки, перерасход и забытое оборудование.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Демо-сценарий</Text>

      <Pressable
        style={[styles.mainButton, loading && styles.disabledButton]}
        onPress={runAccident}
        disabled={loading}
      >
        <Text style={styles.mainButtonText}>Смоделировать аварию</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={refreshNormal}
        disabled={loading}
      >
        <Text style={styles.secondaryButtonText}>Обновить мониторинг</Text>
      </Pressable>
    </ScrollView>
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
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#DFF8EC",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  badgeText: {
    marginLeft: 6,
    color: Colors.success,
    fontWeight: "800",
    fontSize: 11,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: "#063F35",
  },
  subtitle: {
    marginTop: 6,
    color: "#5E7A8E",
    fontSize: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.success,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 8,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 20,
  },
  notice: {
    backgroundColor: "#EAF2FF",
    color: Colors.primary,
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    fontWeight: "700",
  },
  heroCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 22,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 16,
  },
  heroLabel: {
    color: "#6B7C93",
    fontSize: 13,
    fontWeight: "700",
  },
  heroValue: {
    marginTop: 10,
    fontSize: 36,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  budgetRow: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  budgetText: {
    color: "#6B7C93",
    fontSize: 13,
    fontWeight: "700",
  },
  progressTrack: {
    height: 10,
    backgroundColor: "#E5EDF4",
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 10,
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.success,
    borderRadius: 999,
  },
  progressHint: {
    marginTop: 10,
    color: "#6B7C93",
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: "row",
    marginHorizontal: -5,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 5,
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
  },
  statValue: {
    marginTop: 10,
    fontSize: 22,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  statLabel: {
    marginTop: 2,
    color: "#6B7C93",
    fontSize: 12,
    fontWeight: "700",
  },
  sectionTitle: {
    marginTop: 6,
    marginBottom: 12,
    fontSize: 17,
    fontWeight: "900",
    color: "#063F35",
  },
  resourceGrid: {
    flexDirection: "row",
    marginHorizontal: -6,
    marginBottom: 16,
  },
  resourceCard: {
    flex: 1,
    marginHorizontal: 6,
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#DDEFE6",
  },
  resourceTitle: {
    marginTop: 10,
    color: "#0B1B2B",
    fontWeight: "800",
  },
  resourceValue: {
    marginTop: 4,
    color: "#6B7C93",
    fontSize: 12,
  },
  shieldCard: {
    flexDirection: "row",
    backgroundColor: "#083F36",
    borderRadius: 26,
    padding: 18,
    marginBottom: 18,
  },
  shieldIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  shieldContent: {
    flex: 1,
  },
  shieldTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
  shieldText: {
    color: "#CFECE3",
    marginTop: 6,
    lineHeight: 19,
  },
  mainButton: {
    backgroundColor: Colors.danger,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 10,
  },
  disabledButton: {
    opacity: 0.6,
  },
  mainButtonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BDEFD9",
  },
  secondaryButtonText: {
    color: Colors.success,
    fontWeight: "900",
    fontSize: 15,
  },
});