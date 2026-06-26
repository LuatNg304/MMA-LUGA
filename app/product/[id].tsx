import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Dimensions,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";

const { width } = Dimensions.get("window");

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

const CATEGORY_MAP: { [key: string]: string } = {
  "men's clothing": "Thời trang Nam",
  "women's clothing": "Thời trang Nữ",
  jewelery: "Trang sức",
  electronics: "Điện tử",
};

const MOCK_SIZES = ["US 7", "US 8", "US 8.5", "US 9", "US 10", "US 10.5", "US 11", "US 12"];

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedSize, setSelectedSize] = useState<string>("US 9");

  useEffect(() => {
    const fetchProductDetail = async () => {
      setIsLoading(true);
      setIsError(false);
      try {
        const res = await fetch(`https://fakestoreapi.com/products/${id}`);
        if (!res.ok) throw new Error("Lỗi tải chi tiết sản phẩm");
        const data = await res.json();
        setProduct(data);
      } catch (e) {
        console.error(e);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProductDetail();
    }
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      Alert.alert(
        "Thành công",
        `Đã thêm ${quantity} sản phẩm vào giỏ hàng!`,
        [
          { text: "Tiếp tục mua sắm", style: "cancel" },
          { text: "Xem giỏ hàng", onPress: () => router.push("/cart") },
        ],
        { cancelable: true }
      );
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000000" />
        <Text style={styles.loadingText}>Đang tải thông tin sản phẩm...</Text>
      </View>
    );
  }

  if (isError || !product) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#000000" />
        <Text style={styles.errorText}>Không tìm thấy sản phẩm</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>QUAY LẠI</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.productImage} />
        </View>

        {/* Product Details info */}
        <View style={styles.infoContainer}>
          <Text style={styles.categoryTag}>
            {CATEGORY_MAP[product.category] || product.category.toUpperCase()}
          </Text>
          
          <Text style={styles.titleText}>{product.title}</Text>
          
          <Text style={styles.priceText}>${product.price.toFixed(2)}</Text>

          {/* Rating Section */}
          <View style={styles.ratingRow}>
            <View style={styles.starsContainer}>
              {Array.from({ length: 5 }).map((_, index) => {
                const isFull = index < Math.floor(product.rating.rate);
                return (
                  <Ionicons
                    key={index}
                    name={isFull ? "star" : "star-outline"}
                    size={16}
                    color="#000000"
                  />
                );
              })}
            </View>
            <Text style={styles.ratingText}>
              {product.rating.rate} ({product.rating.count} đánh giá)
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Nike style size selector */}
          <Text style={styles.sectionTitle}>CHỌN KÍCH CỠ</Text>
          <View style={styles.sizesGrid}>
            {MOCK_SIZES.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <TouchableOpacity
                  key={size}
                  style={[styles.sizeItem, isSelected && styles.sizeItemActive]}
                  onPress={() => setSelectedSize(size)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.sizeText, isSelected && styles.sizeTextActive]}>
                    {size}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>SỐ LƯỢNG</Text>
            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => setQuantity(q => Math.max(1, q - 1))}
              >
                <Ionicons name="remove" size={18} color="#000000" />
              </TouchableOpacity>
              <Text style={styles.quantityVal}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => setQuantity(q => q + 1)}
              >
                <Ionicons name="add" size={18} color="#000000" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Description Section */}
          <Text style={styles.sectionTitle}>MÔ TẢ SẢN PHẨM</Text>
          <Text style={styles.descriptionText}>{product.description}</Text>
        </View>
      </ScrollView>

      {/* Add To Cart Sticky Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
          activeOpacity={0.8}
        >
          <Ionicons name="bag-add-outline" size={20} color="#ffffff" style={styles.cartIcon} />
          <Text style={styles.addToCartText}>THÊM VÀO GIỎ HÀNG</Text>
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
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: "600",
    color: "#8e8e93",
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#000",
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: "#000",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 100,
  },
  backButtonText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 1,
  },
  imageContainer: {
    width: width,
    height: width * 1.1,
    backgroundColor: "#f8f8f8",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  infoContainer: {
    padding: 24,
  },
  categoryTag: {
    fontSize: 12,
    fontWeight: "800",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  titleText: {
    fontSize: 24,
    fontWeight: "900",
    color: "#000000",
    lineHeight: 28,
    marginBottom: 12,
  },
  priceText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#000000",
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 2,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8e8e93",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e5e5",
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#000000",
    letterSpacing: 1,
    marginBottom: 12,
  },
  sizesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  sizeItem: {
    width: (width - 68) / 3,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  sizeItemActive: {
    borderColor: "#000000",
    borderWidth: 1.5,
    backgroundColor: "#ffffff",
  },
  sizeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000000",
  },
  sizeTextActive: {
    fontWeight: "900",
  },
  quantitySection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 100,
    paddingHorizontal: 4,
    height: 40,
  },
  quantityBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityVal: {
    fontSize: 16,
    fontWeight: "800",
    width: 36,
    textAlign: "center",
    color: "#000000",
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: "#444444",
    fontWeight: "500",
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
  addToCartButton: {
    backgroundColor: "#000000",
    height: 56,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  addToCartText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 1.2,
  },
  cartIcon: {
    marginRight: 8,
  },
});
