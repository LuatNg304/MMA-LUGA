import { Stack } from "expo-router";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#ffffff",
            },
            headerTintColor: "#000000",
            headerTitleStyle: {
              fontWeight: "900",
              fontSize: 18,
            },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: "#ffffff" },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="product/[id]"
            options={{
              title: "CHI TIẾT SẢN PHẨM",
              headerBackTitle: "",
            }}
          />
          <Stack.Screen
            name="checkout"
            options={{
              title: "THANH TOÁN",
              headerBackTitle: "",
            }}
          />
          <Stack.Screen
            name="order-success"
            options={{
              headerShown: false,
            }}
          />
        </Stack>
      </CartProvider>
    </AuthProvider>
  );
}

