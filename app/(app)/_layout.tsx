import { supabase } from "@/lib/supabase";
import { Stack, useRouter } from "expo-router";
import React, { useEffect } from "react";

export default function AppLayout() {
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (!data.session) router.replace("/(auth)/sign-in");
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, sess) => {
      if (!sess) router.replace("/(auth)/sign-in");
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "FitLog" }} />
      <Stack.Screen name="workout/[workoutId]" options={{ title: "Workout" }} />
    </Stack>
  );
}
