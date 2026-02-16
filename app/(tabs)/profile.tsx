import React from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const menuSections = [
    {
      title: "Account",
      items: [
        { icon: "person-outline", label: "Personal Details", badge: null },
        { icon: "settings-outline", label: "Preferences", badge: null },
        { icon: "card-outline", label: "Payment Methods", badge: null },
      ],
    },
    {
      title: "Bookings",
      items: [
        { icon: "calendar-outline", label: "My Bookings", badge: "2" },
        { icon: "time-outline", label: "Visit Requests", badge: null },
        { icon: "receipt-outline", label: "Payment History", badge: null },
      ],
    },
    {
      title: "Support",
      items: [
        { icon: "help-circle-outline", label: "Help Center", badge: null },
        { icon: "chatbubble-outline", label: "Chat Support", badge: null },
        { icon: "document-text-outline", label: "Terms & Conditions", badge: null },
        { icon: "shield-outline", label: "Privacy Policy", badge: null },
      ],
    },
    {
      title: "More",
      items: [
        { icon: "star-outline", label: "Rate the App", badge: null },
        { icon: "share-outline", label: "Share with Friends", badge: null },
        { icon: "information-circle-outline", label: "About Bnoy", badge: null },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : 100 }}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          style={[styles.profileHeader, { paddingTop: topPadding + 20 }]}
        >
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={36} color={Colors.primary} />
            </View>
            <Pressable style={styles.editAvatarButton}>
              <Ionicons name="camera" size={14} color="#fff" />
            </Pressable>
          </View>
          <Text style={styles.userName}>Guest User</Text>
          <Text style={styles.userEmail}>Sign in to manage your account</Text>
          <Pressable style={styles.signInButton}>
            <Text style={styles.signInText}>Sign In</Text>
          </Pressable>
        </LinearGradient>

        <View style={styles.statsRow}>
          {[
            { value: "0", label: "Bookings" },
            { value: "0", label: "Reviews" },
            { value: "0", label: "Wishlist" },
          ].map((stat) => (
            <View key={stat.label} style={styles.statItem}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {menuSections.map((section) => (
          <View key={section.title} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, index) => (
                <Pressable
                  key={item.label}
                  style={({ pressed }) => [
                    styles.menuItem,
                    index < section.items.length - 1 && styles.menuItemBorder,
                    pressed && { backgroundColor: Colors.background },
                  ]}
                >
                  <View style={styles.menuItemLeft}>
                    <Ionicons
                      name={item.icon as any}
                      size={20}
                      color={Colors.textSecondary}
                    />
                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                  </View>
                  <View style={styles.menuItemRight}>
                    {item.badge && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    )}
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={Colors.textTertiary}
                    />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        <Text style={styles.versionText}>Bnoy v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  profileHeader: {
    alignItems: "center",
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  userName: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#fff",
  },
  userEmail: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
  },
  signInButton: {
    marginTop: 16,
    backgroundColor: "#fff",
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 24,
  },
  signInText: {
    color: Colors.primary,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginTop: -14,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  menuSection: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  menuSectionTitle: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuItemLabel: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.text,
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 22,
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 32,
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.error + "30",
    backgroundColor: Colors.error + "08",
  },
  logoutText: {
    color: Colors.error,
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  versionText: {
    textAlign: "center",
    color: Colors.textTertiary,
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    marginTop: 16,
    marginBottom: 20,
  },
});
