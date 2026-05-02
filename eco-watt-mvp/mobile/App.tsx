import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import AppNavigator from "./src/navigation/AppNavigator";
import PressableScale from "./src/components/PressableScale";
import { api } from "./src/api/client";
import Colors from "./src/theme/colors";

const DEMO_MODE = true;
const onboardingSteps = [
  "Это ваш Dashboard — здесь вы видите расходы в тенге",
  "Система предупреждает о проблемах заранее",
  "AI подсказывает, как экономить деньги",
];

export default function App() {
  const [onboardingVisible, setOnboardingVisible] = useState(true);
  const [onboardingStep, setOnboardingStep] = useState(0);

  useEffect(() => {
    if (!DEMO_MODE) return;
    const runDemo = async () => {
      try {
        await api.post("/seed");
        await api.post("/simulator/generate", null, {
          params: { scenario: "normal" },
        });
      } catch (err) {
        // Silent in demo mode to avoid blocking the UI
      }
    };
    runDemo();
  }, []);

  const handleOnboardingNext = () => {
    if (onboardingStep < onboardingSteps.length - 1) {
      setOnboardingStep((prev) => prev + 1);
      return;
    }
    setOnboardingVisible(false);
  };

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <AppNavigator />
        {onboardingVisible ? (
          <View style={styles.onboardingOverlay}>
            <View style={styles.onboardingCard}>
              <Text style={styles.onboardingTitle}>Добро пожаловать</Text>
              <Text style={styles.onboardingText}>
                {onboardingSteps[onboardingStep]}
              </Text>
              <PressableScale style={styles.onboardingButton} onPress={handleOnboardingNext}>
                <Text style={styles.onboardingButtonText}>
                  {onboardingStep === onboardingSteps.length - 1 ? "Начать" : "Далее"}
                </Text>
              </PressableScale>
            </View>
          </View>
        ) : null}
      </View>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  onboardingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(11, 27, 43, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  onboardingCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 24,
    width: "100%",
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  onboardingTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  onboardingText: {
    marginTop: 10,
    color: Colors.muted,
    fontSize: 14,
  },
  onboardingButton: {
    marginTop: 16,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  onboardingButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
});
