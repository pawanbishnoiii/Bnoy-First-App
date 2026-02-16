import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  FlatList,
  Dimensions,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { CITIES, PROPERTY_TYPES, SAMPLE_PROPERTIES } from "@/data/properties";
import PropertyCard from "@/components/PropertyCard";
import SearchBar from "@/components/SearchBar";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { toggleWishlist, isWishlisted, recentlyViewed, getPropertyById } =
    useApp();
  const [searchQuery, setSearchQuery] = useState("");

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const featuredProperties = SAMPLE_PROPERTIES.filter((p) => p.featured);
  const trendingProperties = SAMPLE_PROPERTIES.filter((p) => p.trending);
  const recentProperties = recentlyViewed
    .map((id) => getPropertyById(id))
    .filter(Boolean);

  const handleSearch = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(tabs)/explore");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : 100 }}
      >
        <LinearGradient
          colors={[Colors.secondary, Colors.secondaryLight, Colors.background]}
          style={[styles.heroGradient, { paddingTop: topPadding + 16 }]}
        >
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroGreeting}>Find your perfect</Text>
              <Text style={styles.heroTitle}>Student Home</Text>
            </View>
            <Pressable style={styles.notifButton}>
              <Ionicons name="notifications-outline" size={22} color="#fff" />
            </Pressable>
          </View>

          <Pressable onPress={handleSearch}>
            <View style={styles.heroSearchBox} pointerEvents="none">
              <Ionicons name="search" size={20} color={Colors.textSecondary} />
              <Text style={styles.heroSearchPlaceholder}>
                Search PG, Hostel, City...
              </Text>
            </View>
          </Pressable>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.typeScroll}
          >
            {PROPERTY_TYPES.map((type) => (
              <Pressable
                key={type.key}
                style={({ pressed }) => [
                  styles.typeCard,
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/(tabs)/explore");
                }}
              >
                <View style={styles.typeIconCircle}>
                  <Ionicons
                    name={type.icon as any}
                    size={20}
                    color={Colors.primary}
                  />
                </View>
                <Text style={styles.typeLabel}>{type.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </LinearGradient>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular Cities</Text>
            <Pressable>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <FlatList
            horizontal
            data={CITIES}
            keyExtractor={(item) => item.name}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cityList}
            scrollEnabled={CITIES.length > 0}
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [
                  styles.cityCard,
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/(tabs)/explore");
                }}
              >
                <Image
                  source={{ uri: item.image }}
                  style={styles.cityImage}
                  contentFit="cover"
                  transition={300}
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.65)"]}
                  style={styles.cityOverlay}
                />
                <View style={styles.cityInfo}>
                  <Text style={styles.cityName}>{item.name}</Text>
                  <Text style={styles.cityCount}>
                    {item.count}+ properties
                  </Text>
                </View>
              </Pressable>
            )}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Properties</Text>
            <Pressable onPress={() => router.push("/(tabs)/explore")}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <FlatList
            horizontal
            data={featuredProperties}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={featuredProperties.length > 0}
            contentContainerStyle={styles.propertyList}
            renderItem={({ item }) => (
              <PropertyCard
                property={item}
                compact
                onWishlistToggle={toggleWishlist}
                isWishlisted={isWishlisted(item.id)}
              />
            )}
          />
        </View>

        {trendingProperties.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.trendingHeader}>
                <Ionicons
                  name="trending-up"
                  size={20}
                  color={Colors.primary}
                />
                <Text style={styles.sectionTitle}>Trending Now</Text>
              </View>
            </View>
            <View style={styles.fullWidthCards}>
              {trendingProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onWishlistToggle={toggleWishlist}
                  isWishlisted={isWishlisted(property.id)}
                />
              ))}
            </View>
          </View>
        )}

        {recentProperties.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Viewed</Text>
            </View>
            <FlatList
              horizontal
              data={recentProperties as any[]}
              keyExtractor={(item) => item.id}
              showsHorizontalScrollIndicator={false}
              scrollEnabled={recentProperties.length > 0}
              contentContainerStyle={styles.propertyList}
              renderItem={({ item }) => (
                <PropertyCard
                  property={item}
                  compact
                  onWishlistToggle={toggleWishlist}
                  isWishlisted={isWishlisted(item.id)}
                />
              )}
            />
          </View>
        )}

        <View style={styles.trustSection}>
          <Text style={styles.trustTitle}>Why students love Bnoy</Text>
          <View style={styles.trustGrid}>
            {[
              {
                icon: "shield-checkmark",
                title: "Verified Listings",
                desc: "Every property is personally verified",
              },
              {
                icon: "cash",
                title: "No Brokerage",
                desc: "Direct connect with owners",
              },
              {
                icon: "people",
                title: "Student Community",
                desc: "Connect with fellow students",
              },
              {
                icon: "star",
                title: "Genuine Reviews",
                desc: "Real ratings from real tenants",
              },
            ].map((item) => (
              <View key={item.title} style={styles.trustCard}>
                <View style={styles.trustIconCircle}>
                  <Ionicons
                    name={item.icon as any}
                    size={24}
                    color={Colors.primary}
                  />
                </View>
                <Text style={styles.trustCardTitle}>{item.title}</Text>
                <Text style={styles.trustCardDesc}>{item.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  heroGradient: {
    paddingBottom: 24,
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  heroGreeting: {
    fontSize: 15,
    color: "rgba(255,255,255,0.7)",
    fontFamily: "PlusJakartaSans_500Medium",
  },
  heroTitle: {
    fontSize: 28,
    color: "#fff",
    fontFamily: "PlusJakartaSans_800ExtraBold",
    marginTop: 2,
  },
  notifButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  heroSearchPlaceholder: {
    fontSize: 15,
    color: Colors.textTertiary,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  typeScroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  typeCard: {
    alignItems: "center",
    gap: 6,
    width: 72,
  },
  typeIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  typeLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.85)",
    fontFamily: "PlusJakartaSans_600SemiBold",
    textAlign: "center",
  },
  section: {
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
  },
  seeAll: {
    fontSize: 14,
    color: Colors.primary,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  trendingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cityList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  cityCard: {
    width: 140,
    height: 180,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  cityImage: {
    width: "100%",
    height: "100%",
  },
  cityOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
  },
  cityInfo: {
    position: "absolute",
    bottom: 12,
    left: 12,
  },
  cityName: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#fff",
  },
  cityCount: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "PlusJakartaSans_400Regular",
    marginTop: 2,
  },
  propertyList: {
    paddingHorizontal: 20,
  },
  fullWidthCards: {
    paddingHorizontal: 16,
  },
  trustSection: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 24,
  },
  trustTitle: {
    fontSize: 20,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 20,
  },
  trustGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
  },
  trustCard: {
    width: (SCREEN_WIDTH - 52) / 2,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  trustIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + "12",
    alignItems: "center",
    justifyContent: "center",
  },
  trustCardTitle: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
    textAlign: "center",
  },
  trustCardDesc: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 16,
  },
});
