import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  BarChart3,
  Brain,
  CheckCircle2,
  Droplet,
  Flame,
  Lightbulb,
  TrendingDown,
  Zap,
} from "lucide-react-native";

import Colors from "../theme/colors";

const recommendations = [
  {
    title: "Проверить водяной узел",
    description:
      "Система обнаружила ночной расход воды. Возможна скрытая утечка.",
    saving: "38 000 ₸",
    priority: "Высокий",
    icon: <Droplet color={Colors.info} size={22} />,
  },
  {
    title: "Отключать оборудование после закрытия",
    description:
      "Кухонная линия продолжает потреблять энергию после окончания смены.",
    saving: "72 000 ₸",
    priority: "Высокий",
    icon: <Zap color={Colors.warning} size={22} />,
  },
  {
    title: "Снизить яркость холлов",
    description:
      "Уменьшение яркости на 15% в дневное время снизит расход без потери комфорта.",
    saving: "45 000 ₸",
    priority: "Средний",
    icon: <Lightbulb color={Colors.success} size={22} />,
  },
];

export default function AnalyticsScreen() {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Аналитика</Text>
          <Text style={styles.subtitle}>
            Поиск скрытых пожирателей ресурсов
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <BarChart3 color={Colors.success} size={24} />
        </View>
      </View>

      <View style={styles.resultCard}>
        <View style={styles.resultTop}>
          <View>
            <Text style={styles.resultLabel}>Потенциальная экономия</Text>
            <Text style={styles.resultValue}>155 000 ₸</Text>
          </View>

          <View style={styles.resultIcon}>
            <TrendingDown color="#fff" size={26} />
          </View>
        </View>

        <Text style={styles.resultText}>
          Система нашла 3 зоны перерасхода. Если применить рекомендации,
          объект может снизить расходы на 12–18%.
        </Text>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Расход по категориям</Text>

        <ChartRow label="Электричество" value="58%" color={Colors.warning} />
        <ChartRow label="Вода" value="27%" color={Colors.info} />
        <ChartRow label="Отопление" value="15%" color={Colors.success} />
      </View>

      <View style={styles.aiCard}>
        <View style={styles.aiIcon}>
          <Brain color="#fff" size={25} />
        </View>
        <View style={styles.aiTextBlock}>
          <Text style={styles.aiTitle}>AI-рекомендации</Text>
          <Text style={styles.aiText}>
            Система анализирует поведение объекта и предлагает действия,
            которые дают прямую экономию в тенге.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Рекомендации</Text>

      {recommendations.map((item, index) => (
        <View key={index} style={styles.recommendationCard}>
          <View style={styles.recommendationTop}>
            <View style={styles.recIcon}>{item.icon}</View>

            <View style={styles.recContent}>
              <Text style={styles.recTitle}>{item.title}</Text>
              <Text style={styles.recDescription}>{item.description}</Text>
            </View>
          </View>

          <View style={styles.recFooter}>
            <View>
              <Text style={styles.savingLabel}>Экономия</Text>
              <Text style={styles.savingValue}>{item.saving}</Text>
            </View>

            <View style={styles.priorityChip}>
              <Text style={styles.priorityText}>{item.priority}</Text>
            </View>
          </View>

          <Pressable style={styles.applyButton}>
            <CheckCircle2 color="#fff" size={18} />
            <Text style={styles.applyButtonText}>Применить рекомендацию</Text>
          </Pressable>
        </View>
      ))}

      <View style={styles.ecoCard}>
        <View style={styles.ecoIcon}>
          <Flame color="#fff" size={22} />
        </View>

        <View>
          <Text style={styles.ecoTitle}>Результат месяца</Text>
          <Text style={styles.ecoText}>
            Уже сэкономлено 128 400 ₸ и снижено CO₂ на 15 кг.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function ChartRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  const percent = Number(value.replace("%", ""));

  return (
    <View style={styles.chartRow}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartLabel}>{label}</Text>
        <Text style={styles.chartValue}>{value}</Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${percent}%`,
              backgroundColor: color,
            },
          ]}
        />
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
  headerIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  resultCard: {
    backgroundColor: "#083F36",
    borderRadius: 28,
    padding: 22,
    marginBottom: 16,
  },
  resultTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  resultLabel: {
    color: "#CFECE3",
    fontWeight: "700",
  },
  resultValue: {
    marginTop: 8,
    color: "#fff",
    fontSize: 34,
    fontWeight: "900",
  },
  resultIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  resultText: {
    marginTop: 16,
    color: "#DDF7EF",
    lineHeight: 21,
    fontWeight: "600",
  },
  chartCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0B1B2B",
    marginBottom: 14,
  },
  chartRow: {
    marginBottom: 14,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 7,
  },
  chartLabel: {
    color: "#6B7C93",
    fontWeight: "800",
  },
  chartValue: {
    color: "#0B1B2B",
    fontWeight: "900",
  },
  track: {
    height: 9,
    backgroundColor: "#E5EDF4",
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  aiCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#DDEFE6",
  },
  aiIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#7657F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  aiTextBlock: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  aiText: {
    marginTop: 6,
    color: "#6B7C93",
    lineHeight: 19,
    fontWeight: "600",
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 17,
    fontWeight: "900",
    color: "#063F35",
  },
  recommendationCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  recommendationTop: {
    flexDirection: "row",
  },
  recIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#F2FBF7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  recContent: {
    flex: 1,
  },
  recTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  recDescription: {
    marginTop: 7,
    color: "#6B7C93",
    lineHeight: 20,
    fontWeight: "600",
  },
  recFooter: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  savingLabel: {
    color: "#6B7C93",
    fontSize: 12,
    fontWeight: "800",
  },
  savingValue: {
    marginTop: 3,
    fontSize: 22,
    fontWeight: "900",
    color: Colors.success,
  },
  priorityChip: {
    backgroundColor: "#FFF4E8",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  priorityText: {
    color: Colors.warning,
    fontWeight: "900",
    fontSize: 12,
  },
  applyButton: {
    marginTop: 16,
    backgroundColor: Colors.success,
    borderRadius: 18,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonText: {
    marginLeft: 8,
    color: "#fff",
    fontWeight: "900",
  },
  ecoCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#DDEFE6",
  },
  ecoIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  ecoTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  ecoText: {
    marginTop: 6,
    color: "#6B7C93",
    fontWeight: "600",
    lineHeight: 19,
  },
});