import { supabase } from "@/lib/supabase";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { z } from "zod";

const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignInFormData = z.infer<typeof signInSchema>;

export default function SignIn() {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSignIn(data: SignInFormData) {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (error) Alert.alert("Sign in failed", error.message);
    } catch {
      Alert.alert("Error", "An unexpected error occurred");
    }
  }

  async function onSignUp(data: SignInFormData) {
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });
      if (error) Alert.alert("Sign up failed", error.message);
      else Alert.alert("Check your email", "Confirm your email, then sign in.");
    } catch {
      Alert.alert("Error", "An unexpected error occurred");
    }
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>FitLog</Text>

      <Controller
        control={control}
        name="email"
        render={({
          field: { onChange, onBlur, value },
          fieldState: { error },
        }) => (
          <>
            <TextInput
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              style={{
                borderWidth: 1,
                borderColor: error ? "#ff0000" : "#ddd",
                padding: 12,
                borderRadius: 10,
              }}
            />
            {error && (
              <Text style={{ color: "#ff0000", fontSize: 12 }}>
                {error.message}
              </Text>
            )}
          </>
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({
          field: { onChange, onBlur, value },
          fieldState: { error },
        }) => (
          <>
            <TextInput
              placeholder="Password"
              secureTextEntry
              autoComplete="password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              style={{
                borderWidth: 1,
                borderColor: error ? "#ff0000" : "#ddd",
                padding: 12,
                borderRadius: 10,
              }}
            />
            {error && (
              <Text style={{ color: "#ff0000", fontSize: 12 }}>
                {error.message}
              </Text>
            )}
          </>
        )}
      />

      <Pressable
        onPress={handleSubmit(onSignIn)}
        disabled={isSubmitting}
        style={{
          padding: 12,
          borderRadius: 10,
          backgroundColor: "black",
          opacity: isSubmitting ? 0.5 : 1,
        }}
      >
        <Text
          style={{ color: "white", textAlign: "center", fontWeight: "600" }}
        >
          {isSubmitting ? "..." : "Sign in"}
        </Text>
      </Pressable>

      <Pressable
        onPress={handleSubmit(onSignUp)}
        disabled={isSubmitting}
        style={{
          padding: 12,
          borderRadius: 10,
          borderWidth: 1,
          opacity: isSubmitting ? 0.5 : 1,
        }}
      >
        <Text style={{ textAlign: "center", fontWeight: "600" }}>
          {isSubmitting ? "..." : "Create account"}
        </Text>
      </Pressable>
    </View>
  );
}
