import React, { useState, useEffect, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCart } from "../../context/CartContext";

const { width } = Dimensions.get("window");
const COLUMN_WIDTH = (width - 48) / 2;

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
  all: "Tất cả",
  "men's clothing": "Thời trang Nam",
  "women's clothing": "Thời trang Nữ",
  jewelery: "Trang sức",
  electronics: "Điện tử",
};

export default function HomeIndex() {
  const router = useRouter();
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["all"]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch("https://fakestoreapi.com/products"),
        fetch("https://fakestoreapi.com/products/categories"),
      ]);

      if (!productsRes.ok || !categoriesRes.ok) {
        throw new Error("Lỗi fetch dữ liệu");
      }

      const productsData = await productsRes.json();
      const categoriesData = await categoriesRes.json();

      setProducts(productsData);
      setCategories(["all", ...categoriesData]);
    } catch (e) {
      console.error(e);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter products based on search and selected category
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      const matchesSearch =
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const renderProductItem = ({ item }: { item: Product }) => {
    return (
      <TouchableOpacity
        style={styles.productCard}
        activeOpacity={0.9}
        onPress={() => router.push(`/product/${item.id}`)}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.productImage} />
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => addToCart(item, 1)}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productCategory}>
            {CATEGORY_MAP[item.category] || item.category.toUpperCase()}
          </Text>
          <Text numberOfLines={2} style={styles.productTitle}>
            {item.title}
          </Text>
          <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Render skeleton screens for loading state
  const renderSkeleton = () => {
    const skeletonData = Array.from({ length: 6 });
    return (
      <View style={styles.skeletonContainer}>
        {skeletonData.map((_, index) => (
          <View key={index} style={styles.skeletonCard}>
            <View style={styles.skeletonImage} />
            <View style={styles.skeletonText1} />
            <View style={styles.skeletonText2} />
            <View style={styles.skeletonText3} />
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Search Bar Container */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#8e8e93" style={styles.searchIcon} />
          <TextInput
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor="#8e8e93"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
            clearButtonMode="while-editing"
          />
          {searchQuery !== "" && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color="#8e8e93" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category ScrollView */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const isActive = selectedCategory === item;
            return (
              <TouchableOpacity
                style={[styles.categoryTab, isActive && styles.categoryTabActive]}
                onPress={() => setSelectedCategory(item)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isActive && styles.categoryTextActive,
                  ]}
                >
                  {CATEGORY_MAP[item] || item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Main Content Area */}
      {isLoading ? (
        renderSkeleton()
      ) : isError ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={60} color="#000000" />
          <Text style={styles.errorText}>Không thể tải sản phẩm</Text>
          <Text style={styles.errorSubText}>Vui lòng kiểm tra lại kết nối mạng.</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
            <Text style={styles.retryButtonText}>THỬ LẠI</Text>
          </TouchableOpacity>
        </View>
      ) : filteredProducts.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="search-outline" size={50} color="#8e8e93" />
          <Text style={styles.noResultsText}>Không tìm thấy sản phẩm phù hợp</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.productList}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.productRow}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 100,
    paddingHorizontal: 16,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: "#000000",
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 100,
    backgroundColor: "#f5f5f5",
  },
  categoryTabActive: {
    backgroundColor: "#000000",
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000000",
    textTransform: "uppercase",
  },
  categoryTextActive: {
    color: "#ffffff",
  },
  productList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  productRow: {
    justifyContent: "space-between",
  },
  productCard: {
    width: COLUMN_WIDTH,
    marginBottom: 24,
    backgroundColor: "#ffffff",
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  imageContainer: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
    backgroundColor: "#f8f8f8",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    padding: 16,
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  productInfo: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  productCategory: {
    fontSize: 10,
    fontWeight: "700",
    color: "#8e8e93",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111111",
    lineHeight: 18,
    height: 36,
  },
  productPrice: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: "800",
    color: "#000000",
  },
  addButton: {
    position: "absolute",
    right: 8,
    bottom: 8,
    backgroundColor: "#000000",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#000",
    marginTop: 16,
  },
  errorSubText: {
    fontSize: 14,
    color: "#8e8e93",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: "#000",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 100,
  },
  retryButtonText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 1,
  },
  noResultsText: {
    fontSize: 15,
    color: "#8e8e93",
    marginTop: 16,
    fontWeight: "500",
  },
  // Skeleton Styles
  skeletonContainer: {
    flex: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  skeletonCard: {
    width: COLUMN_WIDTH,
    marginBottom: 24,
  },
  skeletonImage: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
    backgroundColor: "#f2f2f2",
    borderRadius: 12,
  },
  skeletonText1: {
    width: "40%",
    height: 10,
    backgroundColor: "#f2f2f2",
    marginTop: 10,
    borderRadius: 2,
  },
  skeletonText2: {
    width: "85%",
    height: 14,
    backgroundColor: "#f2f2f2",
    marginTop: 6,
    borderRadius: 2,
  },
  skeletonText3: {
    width: "30%",
    height: 14,
    backgroundColor: "#f2f2f2",
    marginTop: 6,
    borderRadius: 2,
  },
});
