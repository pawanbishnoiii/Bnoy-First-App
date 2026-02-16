import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

export interface FilterState {
  gender: string;
  propertyType: string;
  budgetMin: number;
  budgetMax: number;
  ac: boolean | null;
  wifi: boolean | null;
  food: boolean | null;
  attachedWashroom: boolean | null;
  parking: boolean | null;
  gym: boolean | null;
  laundry: boolean | null;
  sortBy: string;
}

export const DEFAULT_FILTERS: FilterState = {
  gender: "all",
  propertyType: "all",
  budgetMin: 0,
  budgetMax: 25000,
  ac: null,
  wifi: null,
  food: null,
  attachedWashroom: null,
  parking: null,
  gym: null,
  laundry: null,
  sortBy: "relevance",
};

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (filters: FilterState) => void;
}

export default function FilterSheet({
  visible,
  onClose,
  filters,
  onApply,
}: FilterSheetProps) {
  const insets = useSafeAreaInsets();
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  const toggleBool = (key: keyof FilterState) => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: prev[key] === true ? null : true,
    }));
  };

  const BUDGET_OPTIONS = [
    { label: "Under 5K", min: 0, max: 5000 },
    { label: "5K-8K", min: 5000, max: 8000 },
    { label: "8K-12K", min: 8000, max: 12000 },
    { label: "12K-18K", min: 12000, max: 18000 },
    { label: "18K+", min: 18000, max: 50000 },
  ];

  const handleApply = () => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    setLocalFilters(DEFAULT_FILTERS);
  };

  const activeFiltersCount = Object.entries(localFilters).filter(([key, val]) => {
    if (key === "gender" && val !== "all") return true;
    if (key === "propertyType" && val !== "all") return true;
    if (key === "budgetMax" && val !== 25000) return true;
    if (typeof val === "boolean" && val === true) return true;
    if (key === "sortBy" && val !== "relevance") return true;
    return false;
  }).length;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.header}>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </Pressable>
            <Text style={styles.headerTitle}>Filters</Text>
            <Pressable onPress={handleReset}>
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionTitle}>Gender Preference</Text>
            <View style={styles.chipRow}>
              {[
                { key: "all", label: "All" },
                { key: "boys", label: "Boys Only" },
                { key: "girls", label: "Girls Only" },
                { key: "both", label: "Co-ed" },
              ].map((opt) => (
                <Pressable
                  key={opt.key}
                  style={[
                    styles.chip,
                    localFilters.gender === opt.key && styles.chipActive,
                  ]}
                  onPress={() =>
                    setLocalFilters((p) => ({ ...p, gender: opt.key }))
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      localFilters.gender === opt.key && styles.chipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Property Type</Text>
            <View style={styles.chipRow}>
              {[
                { key: "all", label: "All" },
                { key: "boys_pg", label: "Boys PG" },
                { key: "girls_pg", label: "Girls PG" },
                { key: "co_living", label: "Co-Living" },
                { key: "hostel", label: "Hostel" },
                { key: "flat", label: "Flat" },
                { key: "apartment", label: "Apartment" },
              ].map((opt) => (
                <Pressable
                  key={opt.key}
                  style={[
                    styles.chip,
                    localFilters.propertyType === opt.key && styles.chipActive,
                  ]}
                  onPress={() =>
                    setLocalFilters((p) => ({ ...p, propertyType: opt.key }))
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      localFilters.propertyType === opt.key &&
                        styles.chipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Budget Range</Text>
            <View style={styles.chipRow}>
              {BUDGET_OPTIONS.map((opt) => {
                const isActive =
                  localFilters.budgetMin === opt.min &&
                  localFilters.budgetMax === opt.max;
                return (
                  <Pressable
                    key={opt.label}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() =>
                      setLocalFilters((p) => ({
                        ...p,
                        budgetMin: opt.min,
                        budgetMax: opt.max,
                      }))
                    }
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isActive && styles.chipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenityGrid}>
              {[
                { key: "ac", label: "AC", icon: "snow" },
                { key: "wifi", label: "WiFi", icon: "wifi" },
                { key: "food", label: "Food", icon: "restaurant" },
                { key: "attachedWashroom", label: "Attached Bath", icon: "water" },
                { key: "parking", label: "Parking", icon: "car" },
                { key: "gym", label: "Gym", icon: "fitness" },
                { key: "laundry", label: "Laundry", icon: "water" },
              ].map((item) => (
                <Pressable
                  key={item.key}
                  style={[
                    styles.amenityItem,
                    localFilters[item.key as keyof FilterState] === true &&
                      styles.amenityItemActive,
                  ]}
                  onPress={() => toggleBool(item.key as keyof FilterState)}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={20}
                    color={
                      localFilters[item.key as keyof FilterState] === true
                        ? Colors.primary
                        : Colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.amenityLabel,
                      localFilters[item.key as keyof FilterState] === true &&
                        styles.amenityLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Sort By</Text>
            <View style={styles.chipRow}>
              {[
                { key: "relevance", label: "Relevance" },
                { key: "price_low", label: "Price: Low" },
                { key: "price_high", label: "Price: High" },
                { key: "rating", label: "Top Rated" },
                { key: "availability", label: "Available Now" },
              ].map((opt) => (
                <Pressable
                  key={opt.key}
                  style={[
                    styles.chip,
                    localFilters.sortBy === opt.key && styles.chipActive,
                  ]}
                  onPress={() =>
                    setLocalFilters((p) => ({ ...p, sortBy: opt.key }))
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      localFilters.sortBy === opt.key && styles.chipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.applyButton,
                pressed && { opacity: 0.9 },
              ]}
              onPress={handleApply}
            >
              <Text style={styles.applyText}>
                Apply Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: Colors.text,
  },
  resetText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600" as const,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: Colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary + "15",
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500" as const,
  },
  chipTextActive: {
    color: Colors.primary,
    fontWeight: "600" as const,
  },
  amenityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  amenityItem: {
    width: "30%",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  amenityItemActive: {
    backgroundColor: Colors.primary + "10",
    borderColor: Colors.primary,
  },
  amenityLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500" as const,
  },
  amenityLabelActive: {
    color: Colors.primary,
    fontWeight: "600" as const,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  applyButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  applyText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700" as const,
  },
});
