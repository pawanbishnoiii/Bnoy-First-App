import React from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import PropertyCard from "@/components/PropertyCard";

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const { wishlist, properties, toggleWishlist, isWishlisted } = useApp();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const wishlistedProperties = properties.filter((p) =>
    wishlist.includes(p.id)
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Text style={styles.headerTitle}>Saved</Text>
        <Text style={styles.headerSubtitle}>
          {wishlistedProperties.length} saved propert
          {wishlistedProperties.length === 1 ? "y" : "ies"}
        </Text>
      </View>

      <FlatList
        data={wishlistedProperties}
        keyExtractor={(item) => item.id}
        scrollEnabled={wishlistedProperties.length > 0}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="heart-outline"
              size={56}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No saved properties</Text>
            <Text style={styles.emptyText}>
              Tap the heart icon on any property to save it here
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onWishlistToggle={toggleWishlist}
            isWishlisted={isWishlisted(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
