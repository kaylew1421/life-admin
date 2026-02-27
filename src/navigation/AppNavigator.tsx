import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import { TodayScreen } from "../screens/TodayScreen";
import { AssistantScreen } from "../screens/AssistantScreen";
import { TasksStackNavigator } from "./TasksStackNavigator";
import { SettingsScreen } from "../screens/SettingsScreen";

export type RootTabParamList = {
  Today: undefined;
  Assistant: undefined;
  Tasks: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerTitleAlign: "center",
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen name="Today" component={TodayScreen} />

      <Tab.Screen
        name="Assistant"
        component={AssistantScreen}
        options={{ title: "Assistant" }}
      />

      <Tab.Screen
        name="Tasks"
        component={TasksStackNavigator}
        options={{
          headerShown: false,
          title: "Tasks",
        }}
      />

      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
