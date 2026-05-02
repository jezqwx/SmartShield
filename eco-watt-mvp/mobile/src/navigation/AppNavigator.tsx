import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { BarChart3, Bell, Building2, Home, User } from "lucide-react-native";

import DashboardScreen from "../screens/DashboardScreen";
import ObjectsScreen from "../screens/ObjectsScreen";
import ObjectDetailScreen from "../screens/ObjectDetailScreen";
import AlertsScreen from "../screens/AlertsScreen";
import AnalyticsScreen from "../screens/AnalyticsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import Colors from "../theme/colors";

export type ObjectsStackParamList = {
  Objects: undefined;
  ObjectDetail: { objectId: number; name: string };
};

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<ObjectsStackParamList>();

function ObjectsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Objects"
        component={ObjectsScreen}
        options={{ title: "Объекты" }}
      />
      <Stack.Screen
        name="ObjectDetail"
        component={ObjectDetailScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerTitleStyle: { color: Colors.text },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.muted,
          tabBarStyle: { borderTopColor: Colors.border },
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            title: "Главная",
            tabBarIcon: ({ color, size }) => (
              <Home color={color} size={Number(size)} />
            ),
          }}
        />

        <Tab.Screen
          name="ObjectsStack"
          component={ObjectsStack}
          options={{
            title: "Объекты",
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Building2 color={color} size={Number(size)} />
            ),
          }}
        />

        <Tab.Screen
          name="Alerts"
          component={AlertsScreen}
          options={{
            title: "Уведомления",
            tabBarIcon: ({ color, size }) => (
              <Bell color={color} size={Number(size)} />
            ),
          }}
        />

        <Tab.Screen
          name="Analytics"
          component={AnalyticsScreen}
          options={{
            title: "Аналитика",
            tabBarIcon: ({ color, size }) => (
              <BarChart3 color={color} size={Number(size)} />
            ),
          }}
        />

        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            title: "Профиль",
            tabBarIcon: ({ color, size }) => (
              <User color={color} size={Number(size)} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}