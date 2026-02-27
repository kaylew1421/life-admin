// src/navigation/TasksStackNavigator.tsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import {
  TasksScreen,
  AddTaskScreen,
  EditTaskScreen,
} from "../screens/TasksFlow";

export type TasksStackParamList = {
  TasksHome: undefined;
  AddTask: { prefillDateISO?: string } | undefined;
  EditTask: { taskId: string };
};

const Stack = createNativeStackNavigator<TasksStackParamList>();

export function TasksStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTitleAlign: "center",
      }}
    >
      <Stack.Screen
        name="TasksHome"
        component={TasksScreen}
        options={{
          headerShown: false, // your TasksScreen renders "Command Center" + toggles itself
        }}
      />

      <Stack.Screen
        name="AddTask"
        component={AddTaskScreen}
        options={{ title: "Add Task" }}
      />

      <Stack.Screen
        name="EditTask"
        component={EditTaskScreen}
        options={{ title: "Edit Task" }}
      />
    </Stack.Navigator>
  );
}
