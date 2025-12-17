import { supabase } from "@/lib/supabase";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";

type Exercise = { id: string; name: string };

const exerciseSchema = z.object({
  name: z
    .string()
    .min(1, "Exercise name is required")
    .trim()
    .refine((val) => val.length > 0, "Exercise name cannot be empty"),
});

type ExerciseFormData = z.infer<typeof exerciseSchema>;

export default function Workout() {
  const params = useLocalSearchParams<{ workoutId: string; title?: string }>();
  const workoutId = params.workoutId!;
  const navigation = useNavigation();

  const [items, setItems] = useState<Exercise[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ExerciseFormData>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    if (params.title) navigation.setOptions({ title: params.title });
  }, [params.title, navigation]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("exercises")
      .select("id,name")
      .eq("workout_id", workoutId)
      .order("created_at", { ascending: true });

    if (error) Alert.alert("Load failed", error.message);
    else setItems(data ?? []);
  }, [workoutId]);

  useEffect(() => {
    load();
  }, [load]);

  async function addExercise(data: ExerciseFormData) {
    try {
      const { data: exercise, error } = await supabase
        .from("exercises")
        .insert({ workout_id: workoutId, name: data.name.trim() })
        .select("id,name")
        .single();

      if (error) Alert.alert("Create failed", error.message);
      else {
        reset();
        setItems((prev) => [...prev, exercise]);
      }
    } catch {
      Alert.alert("Error", "An unexpected error occurred");
    }
  }

  async function addQuickSet(exerciseId: string) {
    const { error } = await supabase
      .from("sets")
      .insert({ exercise_id: exerciseId, reps: 10, weight: 0 });
    if (error) Alert.alert("Add set failed", error.message);
    else Alert.alert("Set added", "Added 10 reps @ 0 kg (edit later).");
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Controller
          control={control}
          name="name"
          render={({
            field: { onChange, onBlur, value },
            fieldState: { error },
          }) => (
            <View style={{ flex: 1 }}>
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="Add exercise (e.g. Bench Press)"
                style={{
                  borderWidth: 1,
                  borderColor: error ? "#ff0000" : "#ddd",
                  padding: 12,
                  borderRadius: 10,
                }}
              />
              {error && (
                <Text style={{ color: "#ff0000", fontSize: 12, marginTop: 4 }}>
                  {error.message}
                </Text>
              )}
            </View>
          )}
        />
        <Pressable
          onPress={handleSubmit(addExercise)}
          disabled={isSubmitting}
          style={{
            padding: 12,
            borderRadius: 10,
            backgroundColor: "black",
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#eee",
              gap: 10,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700" }}>{item.name}</Text>

            <Pressable
              onPress={() => addQuickSet(item.id)}
              style={{ padding: 10, borderRadius: 10, borderWidth: 1 }}
            >
              <Text style={{ textAlign: "center", fontWeight: "600" }}>
                + Add set (quick)
              </Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}
