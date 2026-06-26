import React from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCart, CartItem } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

export default function CartScreen() {
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, totalPrice } = useCart();
  const { token } = useAuth();

  const SHIPPING_FEE = totalPrice >= 100 ? 0 : 5.00;
  const grandTotal = totalPrice + SHIPPING_FEE;

  const handleCheckout = () => {
    if (!token) {
      Alert.alert(
        "Yêu cầu Đăng nhập",
        "Vui lòng đăng nhập tài khoản thành viên của bạn để tiếp tục thanh toán.",
        [
          { text: "Hủy", style: "cancel" },
          { text: "Đăng nhập ngay", onPress: () => router.push("/profile") },
        ]
      );
    } else {
      router.push("/checkout");
    }
  };

  const handleConfirmRemove = (item: CartItem) => {
    Alert.alert(
      "Xác nhận xóa",
      `Bạn có chắc chắn muốn xóa sản phẩm "${item.title}" khỏi giỏ hàng không?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => removeFromCart(item.id),
        },
      ],
      { cancelable: true }
    );
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    return (
      <View style={styles.cartCard}>
        <Image source={{ uri: item.image }} style={styles.itemImage} />
        <View style={styles.itemDetails}>
          <Text numberOfLines={1} style={styles.itemTitle}>
            {item.title}
          </Text>
          <Text style={styles.itemCategory}>{item.category.toUpperCase()}</Text>
          <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>

          <View style={styles.actionRow}>
            {/* Quantity Adjusters */}
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(item.id, item.quantity - 1)}
              >
                <Ionicons name="remove" size={16} color="#000000" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(item.id, item.quantity + 1)}
              >
                <Ionicons name="add" size={16} color="#000000" />
              </TouchableOpacity>
            </View>

            {/* Trash button */}
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => handleConfirmRemove(item)}
            >
              <Ionicons name="trash-outline" size={20} color="#8e8e93" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Ionicons name="bag-handle-outline" size={80} color="#8e8e93" />
        <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
        <Text style={styles.emptySubtitle}>
          Khi bạn thêm sản phẩm, chúng sẽ xuất hiện ở đây.
        </Text>
        <TouchableOpacity
          style={styles.shopBtn}
          onPress={() => router.push("/(tabs)")}
        >
          <Text style={styles.shopBtnText}>TIẾP TỤC MUA SẮM</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <FlatList
        data={cartItems}
        renderItem={renderCartItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryTitle}>TÓM TẮT ĐƠN HÀNG</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tạm tính</Text>
              <Text style={styles.summaryValue}>${totalPrice.toFixed(2)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
              <Text style={styles.summaryValue}>
                {SHIPPING_FEE === 0 ? "Miễn phí" : `$${SHIPPING_FEE.toFixed(2)}`}
              </Text>
            </View>
            
            {SHIPPING_FEE > 0 && (
              <Text style={styles.shippingTip}>
                * Miễn phí vận chuyển cho đơn hàng từ $100.00
              </Text>
            )}

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
            </View>
          </View>
        }
      />

      <View style={styles.checkoutBar}>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={handleCheckout}
          activeOpacity={0.8}
        >
          <Text style={styles.checkoutText}>TIẾN HÀNH THANH TOÁN</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  cartCard: {
    flexDirection: "row",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  itemImage: {
    width: 90,
    height: 90,
    resizeMode: "contain",
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    padding: 8,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 16,
    justifyContent: "space-between",
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000000",
  },
  itemCategory: {
    fontSize: 11,
    fontWeight: "800",
    color: "#8e8e93",
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: "800",
    color: "#000000",
    marginTop: 4,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 100,
    paddingHorizontal: 4,
    height: 32,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontSize: 14,
    fontWeight: "800",
    width: 28,
    textAlign: "center",
    color: "#000000",
  },
  removeBtn: {
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#000",
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#8e8e93",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    fontWeight: "500",
  },
  shopBtn: {
    backgroundColor: "#000000",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 100,
  },
  shopBtnText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 1,
  },
  summaryContainer: {
    marginTop: 24,
    paddingTop: 16,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#8e8e93",
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 14,
    color: "#000000",
    fontWeight: "700",
  },
  shippingTip: {
    fontSize: 11,
    color: "#8e8e93",
    fontStyle: "italic",
    marginBottom: 12,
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
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#000000",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "900",
    color: "#000000",
  },
  checkoutBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
    padding: 16,
  },
  checkoutButton: {
    backgroundColor: "#000000",
    height: 56,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  checkoutText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 1.2,
  },
});
