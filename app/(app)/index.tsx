import { supabase } from "@/lib/supabase";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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

type Workout = { id: string; title: string; performed_at: string };

const workoutSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .trim()
    .refine((val) => val.length > 0, "Title cannot be empty"),
});

type WorkoutFormData = z.infer<typeof workoutSchema>;

export default function Home() {
  const router = useRouter();
  const [items, setItems] = useState<Workout[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<WorkoutFormData>({
    resolver: zodResolver(workoutSchema),
    defaultValues: {
      title: "",
    },
  });

  async function load() {
    const { data, error } = await supabase
      .from("workouts")
      .select("id,title,performed_at")
      .order("performed_at", { ascending: false });

    if (error) Alert.alert("Load failed", error.message);
    else setItems(data ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function addWorkout(data: WorkoutFormData) {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      const { data: workout, error } = await supabase
        .from("workouts")
        .insert({ title: data.title.trim(), user_id: user.id })
        .select("id,title,performed_at")
        .single();

      if (error) Alert.alert("Create failed", error.message);
      else {
        reset();
        setItems((prev) => [workout, ...prev]);
      }
    } catch {
      Alert.alert("Error", "An unexpected error occurred");
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Controller
          control={control}
          name="title"
          render={({
            field: { onChange, onBlur, value },
            fieldState: { error },
          }) => (
            <View style={{ flex: 1 }}>
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="New workout (e.g. Push day)"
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
          onPress={handleSubmit(addWorkout)}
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
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/(app)/workout/[workoutId]",
                params: { workoutId: item.id, title: item.title },
              })
            }
            style={{
              padding: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#eee",
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700" }}>
              {item.title}
            </Text>
            <Text style={{ opacity: 0.7, marginTop: 4 }}>
              {item.performed_at}
            </Text>
          </Pressable>
        )}
      />

      <Pressable
        onPress={signOut}
        style={{ padding: 12, borderRadius: 10, borderWidth: 1 }}
      >
        <Text style={{ textAlign: "center", fontWeight: "600" }}>Sign out</Text>
      </Pressable>
    </View>
  );
}
