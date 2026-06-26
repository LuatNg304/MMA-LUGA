import React, { useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function OrderSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const { name, email, address, total } = params;

  // Generate a random mock order code
  const orderCode = useMemo(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "LU-";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }, []);

  const handleContinueShopping = () => {
    // Navigate back to the home store and clear other routes
    router.replace("/(tabs)");
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Success Icon Header */}
        <View style={styles.successHeader}>
          <View style={styles.iconCircle}>
            <Ionicons name="checkmark" size={50} color="#ffffff" />
          </View>
          <Text style={styles.successTitle}>ĐẶT HÀNG THÀNH CÔNG</Text>
          <Text style={styles.successSubtitle}>
            Cảm ơn bạn đã mua hàng tại LuGa! Đơn hàng của bạn đang được xử lý.
          </Text>
        </View>

        {/* Order Details Card */}
        <View style={styles.orderCard}>
          <Text style={styles.cardHeader}>CHI TIẾT ĐƠN HÀNG</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Mã đơn hàng</Text>
            <Text style={[styles.detailValue, styles.codeText]}>{orderCode}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Người nhận</Text>
            <Text style={styles.detailValue}>{name}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Email liên hệ</Text>
            <Text style={styles.detailValue}>{email}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Địa chỉ giao hàng</Text>
            <Text style={styles.detailValue}>{address}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng cộng thanh toán</Text>
            <Text style={styles.totalValue}>${total}</Text>
          </View>
        </View>

        <Text style={styles.shippingNotice}>
          Thông tin chi tiết về hành trình vận chuyển sẽ được gửi qua email của bạn trong thời gian sớm nhất.
        </Text>

        {/* Continue Shopping button */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinueShopping}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>TIẾP TỤC MUA SẮM</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scrollContent: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 48,
  },
  successHeader: {
    alignItems: "center",
    marginBottom: 32,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1,
    textAlign: "center",
  },
  successSubtitle: {
    fontSize: 14,
    color: "#8e8e93",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
    paddingHorizontal: 12,
    fontWeight: "500",
  },
  orderCard: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 20,
    width: "100%",
    marginBottom: 24,
  },
  cardHeader: {
    fontSize: 12,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1.2,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
  },
  detailLabel: {
    fontSize: 13,
    color: "#8e8e93",
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 13,
    color: "#000000",
    fontWeight: "700",
    textAlign: "right",
    maxWidth: "60%",
  },
  codeText: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e5e5",
    marginVertical: 14,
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
    fontSize: 18,
    fontWeight: "900",
    color: "#000000",
  },
  shippingNotice: {
    fontSize: 12,
    color: "#8e8e93",
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 24,
    marginBottom: 36,
    fontWeight: "500",
  },
  continueButton: {
    backgroundColor: "#000000",
    height: 56,
    borderRadius: 100,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  continueButtonText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 1.2,
  },
});
