import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import PropertyCard from "@/components/PropertyCard";
import SearchBar from "@/components/SearchBar";
import FilterSheet, {
  FilterState,
  DEFAULT_FILTERS,
} from "@/components/FilterSheet";

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { searchProperties, toggleWishlist, isWishlisted } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const results = useMemo(
    () => searchProperties(searchQuery, filters),
    [searchQuery, filters]
  );

  const activeFiltersCount = Object.entries(filters).filter(([key, val]) => {
    if (key === "gender" && val !== "all") return true;
    if (key === "propertyType" && val !== "all") return true;
    if (key === "budgetMax" && val !== 25000) return true;
    if (typeof val === "boolean" && val === true) return true;
    if (key === "sortBy" && val !== "relevance") return true;
    return false;
  }).length;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Text style={styles.headerTitle}>Explore</Text>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() => setShowFilters(true)}
          autoFocus={false}
        />
        {activeFiltersCount > 0 && (
          <View style={styles.activeFilters}>
            <Text style={styles.activeFilterText}>
              {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} active
            </Text>
            <Pressable
              onPress={() => setFilters(DEFAULT_FILTERS)}
            >
              <Text style={styles.clearFilters}>Clear all</Text>
            </Pressable>
          </View>
        )}
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        scrollEnabled={results.length > 0}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.resultCount}>
            {results.length} propert{results.length === 1 ? "y" : "ies"} found
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="search-outline"
              size={48}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No properties found</Text>
            <Text style={styles.emptyText}>
              Try adjusting your search or filters
            </Text>
            <Pressable
              style={styles.resetButton}
              onPress={() => {
                setSearchQuery("");
                setFilters(DEFAULT_FILTERS);
              }}
            >
              <Text style={styles.resetButtonText}>Reset Filters</Text>
            </Pressable>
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

      <FilterSheet
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApply={setFilters}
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.text,
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  activeFilters: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  activeFilterText: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  clearFilters: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily: "PlusJakartaSans_500Medium",
    textDecorationLine: "underline",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  resultCount: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: "PlusJakartaSans_500Medium",
    marginBottom: 12,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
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
  },
  resetButton: {
    marginTop: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  resetButtonText: {
    color: "#fff",
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
  },
});
