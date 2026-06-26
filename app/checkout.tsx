import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function CheckoutScreen() {
  const router = useRouter();
  const { cartItems, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const SHIPPING_FEE = totalPrice >= 100 ? 0 : 5.00;
  const grandTotal = totalPrice + SHIPPING_FEE;

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  
  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Autofill if user profile exists
  useEffect(() => {
    if (user) {
      setName(`${user.name.firstname} ${user.name.lastname}`);
      setEmail(user.email);
      setAddress(`${user.address.number} ${user.address.street}, ${user.address.city}`);
    }
  }, [user]);

  const validateEmail = (emailStr: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailStr);
  };

  const handlePlaceOrder = () => {
    setFormError(null);

    if (!name.trim()) {
      setFormError("Vui lòng nhập Họ và Tên người nhận.");
      return;
    }
    if (!email.trim()) {
      setFormError("Vui lòng nhập Địa chỉ Email.");
      return;
    }
    if (!validateEmail(email.trim())) {
      setFormError("Địa chỉ Email không hợp lệ.");
      return;
    }
    if (!address.trim()) {
      setFormError("Vui lòng nhập Địa chỉ Giao hàng.");
      return;
    }

    setIsSubmitting(true);

    // Simulate API request delay
    setTimeout(() => {
      setIsSubmitting(false);
      
      // Navigate to order-success screen with order details
      router.replace({
        pathname: "/order-success",
        params: {
          name: name.trim(),
          email: email.trim(),
          address: address.trim(),
          total: grandTotal.toFixed(2),
        },
      });

      // Clear the shopping cart
      clearCart();
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Order Summary Card */}
          <View style={styles.orderSummaryCard}>
            <Text style={styles.summaryTitle}>ĐƠN HÀNG CỦA BẠN</Text>
            {cartItems.map((item) => (
              <View key={item.id} style={styles.summaryItemRow}>
                <Text numberOfLines={1} style={styles.summaryItemTitle}>
                  {item.title} <Text style={styles.itemQty}>x{item.quantity}</Text>
                </Text>
                <Text style={styles.summaryItemPrice}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
            
            <View style={styles.divider} />
            
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng số tiền thanh toán</Text>
              <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
            </View>
          </View>

          {/* Delivery Form */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>ĐỊA CHỈ GIAO HÀNG</Text>

            {/* Name Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>HỌ VÀ TÊN NGƯỜI NHẬN</Text>
              <TextInput
                style={styles.inputField}
                placeholder="Nhập họ và tên"
                placeholderTextColor="#8e8e93"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>ĐỊA CHỈ EMAIL</Text>
              <TextInput
                style={styles.inputField}
                placeholder="Nhập địa chỉ email"
                placeholderTextColor="#8e8e93"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Address Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>ĐỊA CHỈ GIAO HÀNG</Text>
              <TextInput
                style={[styles.inputField, styles.textAreaField]}
                placeholder="Nhập địa chỉ cụ thể (Số nhà, Tên đường, Quận/Huyện, Tỉnh/Thành phố)"
                placeholderTextColor="#8e8e93"
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Form Error feedback */}
            {formError && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={18} color="#d9534f" />
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Place Order Sticky Button */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handlePlaceOrder}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitButtonText}>ĐẶT HÀNG NGAY</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  orderSummaryCard: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1.2,
    marginBottom: 16,
  },
  summaryItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  summaryItemTitle: {
    fontSize: 13,
    color: "#444444",
    flex: 1,
    marginRight: 16,
    fontWeight: "500",
  },
  itemQty: {
    fontWeight: "700",
    color: "#000000",
  },
  summaryItemPrice: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000000",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e5e5",
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#000000",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "900",
    color: "#000000",
  },
  formCard: {
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1.2,
    marginBottom: 20,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#000000",
    letterSpacing: 1,
    marginBottom: 8,
  },
  inputField: {
    height: 48,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 4,
    paddingHorizontal: 16,
    fontSize: 14,
    color: "#000000",
    fontWeight: "500",
  },
  textAreaField: {
    height: 80,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: "top",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fdf7f7",
    padding: 12,
    borderRadius: 4,
    marginTop: 8,
    gap: 8,
  },
  errorText: {
    color: "#d9534f",
    fontSize: 13,
    fontWeight: "600",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
    padding: 16,
  },
  submitButton: {
    backgroundColor: "#000000",
    height: 56,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 1.2,
  },
});
