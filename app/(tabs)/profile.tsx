import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";

export default function ProfileScreen() {
  const { token, user, isLoading, login, logout, error, clearError } = useAuth();
  
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleLogin = async () => {
    setValidationError(null);
    clearError();

    if (!usernameInput.trim()) {
      setValidationError("Vui lòng nhập tên đăng nhập.");
      return;
    }
    if (!passwordInput.trim()) {
      setValidationError("Vui lòng nhập mật khẩu.");
      return;
    }

    await login(usernameInput.trim(), passwordInput);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000000" />
        <Text style={styles.loadingText}>Đang xử lý...</Text>
      </View>
    );
  }

  // LOGGED OUT VIEW (LOGIN FORM)
  if (!token) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.loginHeader}>
            <Ionicons name="cube-outline" size={48} color="#000000" />
            <Text style={styles.loginTitle}>ĐĂNG NHẬP THÀNH VIÊN</Text>
            <Text style={styles.loginSubtitle}>
              Trở thành thành viên của LuGa để nhận các ưu đãi vận chuyển và đặc quyền mua sắm.
            </Text>
          </View>

          <View style={styles.formContainer}>
            {/* Input Username */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>TÊN ĐĂNG NHẬP</Text>
              <TextInput
                style={styles.inputField}
                placeholder="Nhập tên đăng nhập"
                placeholderTextColor="#8e8e93"
                value={usernameInput}
                onChangeText={setUsernameInput}
                autoCapitalize="none"
              />
            </View>

            {/* Input Password */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>MẬT KHẨU</Text>
              <TextInput
                style={styles.inputField}
                placeholder="Nhập mật khẩu"
                placeholderTextColor="#8e8e93"
                value={passwordInput}
                onChangeText={setPasswordInput}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {/* Error Feedback */}
            {(validationError || error) && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={18} color="#d9534f" />
                <Text style={styles.errorText}>{validationError || error}</Text>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.8}>
              <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
            </TouchableOpacity>
          </View>

          {/* Test Accounts Tip */}
          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>
              <Ionicons name="information-circle-outline" size={16} /> Tài khoản demo:
            </Text>
            <Text style={styles.tipText}>
              user: <Text style={styles.boldText}>johnd</Text>{"\n"}
              mk: <Text style={styles.boldText}>m38rmF$</Text>{"\n"}
              
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // LOGGED IN VIEW (USER PROFILE)
  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarLetter}>
              {user?.name.firstname.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.profileName}>
            {user?.name.firstname.toUpperCase()} {user?.name.lastname.toUpperCase()}
          </Text>
          <Text style={styles.profileTag}>Thành viên LuGa</Text>
        </View>

        {/* Member Details */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>THÔNG TIN TÀI KHOẢN</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Email</Text>
            <Text style={styles.detailValue}>{user?.email}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Số điện thoại</Text>
            <Text style={styles.detailValue}>{user?.phone}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tên tài khoản</Text>
            <Text style={styles.detailValue}>{user?.username}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Địa chỉ mặc định</Text>
            <Text style={styles.detailValue}>
              {user?.address.number} {user?.address.street}, {user?.address.city}
            </Text>
          </View>
        </View>

        {/* Member Benefits */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>ĐẶC QUYỀN THÀNH VIÊN</Text>
          <View style={styles.benefitRow}>
            <Ionicons name="gift-outline" size={20} color="#000000" />
            <Text style={styles.benefitText}>Miễn phí vận chuyển cho các đơn hàng từ $100.00</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="sparkles-outline" size={20} color="#000000" />
            <Text style={styles.benefitText}>Quyền truy cập độc quyền các sản phẩm LuGa giới hạn</Text>
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutWrapper}>
          <TouchableOpacity style={styles.logoutButton} onPress={logout} activeOpacity={0.8}>
            <Text style={styles.logoutButtonText}>ĐĂNG XUẤT</Text>
          </TouchableOpacity>
        </View>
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
    paddingBottom: 48,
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
  loginHeader: {
    alignItems: "center",
    marginVertical: 24,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1,
    marginTop: 16,
    textAlign: "center",
  },
  loginSubtitle: {
    fontSize: 14,
    color: "#8e8e93",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
    paddingHorizontal: 16,
    fontWeight: "500",
  },
  formContainer: {
    marginVertical: 12,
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
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fdf7f7",
    padding: 12,
    borderRadius: 4,
    marginBottom: 20,
    gap: 8,
  },
  errorText: {
    color: "#d9534f",
    fontSize: 13,
    fontWeight: "600",
  },
  loginButton: {
    backgroundColor: "#000000",
    height: 52,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  tipBox: {
    backgroundColor: "#f5f5f5",
    padding: 16,
    borderRadius: 8,
    marginTop: 32,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#000000",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  tipText: {
    fontSize: 13,
    color: "#444444",
    lineHeight: 20,
    fontWeight: "500",
  },
  boldText: {
    fontWeight: "700",
    color: "#000000",
  },
  // LOGGED IN STYLES
  profileHeader: {
    alignItems: "center",
    marginVertical: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatarLetter: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "900",
  },
  profileName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 0.5,
  },
  profileTag: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8e8e93",
    marginTop: 4,
    textTransform: "uppercase",
  },
  sectionContainer: {
    marginBottom: 32,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "900",
    color: "#000000",
    letterSpacing: 1.2,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f9f9f9",
  },
  detailLabel: {
    fontSize: 14,
    color: "#8e8e93",
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 14,
    color: "#000000",
    fontWeight: "700",
    textAlign: "right",
    maxWidth: "60%",
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
    paddingRight: 16,
  },
  benefitText: {
    fontSize: 14,
    color: "#444444",
    fontWeight: "600",
    lineHeight: 20,
  },
  logoutWrapper: {
    marginTop: 8,
  },
  logoutButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#000000",
    height: 52,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutButtonText: {
    color: "#000000",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
});
