import React, { useEffect, useState, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions,
  FlatList,
  Platform,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  useAnimatedScrollHandler,
} from "react-native-reanimated";
import Colors from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { formatPriceFull, RoomType } from "@/data/properties";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IMAGE_HEIGHT = 300;

function RoomCard({ room }: { room: RoomType }) {
  const [showAC, setShowAC] = useState(true);

  return (
    <View style={roomStyles.card}>
      <View style={roomStyles.header}>
        <View style={roomStyles.typeBadge}>
          <Text style={roomStyles.typeText}>{room.type} Sharing</Text>
        </View>
        <View style={roomStyles.availabilityBadge}>
          <View
            style={[
              roomStyles.dot,
              {
                backgroundColor:
                  room.available > 0 ? Colors.success : Colors.error,
              },
            ]}
          />
          <Text style={roomStyles.availText}>
            {room.available}/{room.total} available
          </Text>
        </View>
      </View>

      <View style={roomStyles.priceRow}>
        <Pressable
          style={[roomStyles.priceTab, showAC && roomStyles.priceTabActive]}
          onPress={() => setShowAC(true)}
        >
          <Ionicons
            name="snow"
            size={14}
            color={showAC ? Colors.primary : Colors.textSecondary}
          />
          <Text
            style={[
              roomStyles.priceTabLabel,
              showAC && roomStyles.priceTabLabelActive,
            ]}
          >
            AC
          </Text>
        </Pressable>
        {room.priceNonAC > 0 && (
          <Pressable
            style={[roomStyles.priceTab, !showAC && roomStyles.priceTabActive]}
            onPress={() => setShowAC(false)}
          >
            <Ionicons
              name="sunny"
              size={14}
              color={!showAC ? Colors.primary : Colors.textSecondary}
            />
            <Text
              style={[
                roomStyles.priceTabLabel,
                !showAC && roomStyles.priceTabLabelActive,
              ]}
            >
              Non-AC
            </Text>
          </Pressable>
        )}
      </View>

      <Text style={roomStyles.price}>
        {"\u20B9"}{formatPriceFull(showAC ? room.priceAC : room.priceNonAC)}
        <Text style={roomStyles.priceUnit}>/bed/month</Text>
      </Text>

      <View style={roomStyles.features}>
        {room.hasAttachedWashroom && (
          <View style={roomStyles.feature}>
            <Ionicons name="water" size={14} color={Colors.info} />
            <Text style={roomStyles.featureText}>Attached Bath</Text>
          </View>
        )}
        {room.hasBalcony && (
          <View style={roomStyles.feature}>
            <Ionicons name="sunny" size={14} color={Colors.accent} />
            <Text style={roomStyles.featureText}>Balcony</Text>
          </View>
        )}
        {room.furniture.map((f) => (
          <View key={f} style={roomStyles.feature}>
            <Ionicons name="cube-outline" size={14} color={Colors.textSecondary} />
            <Text style={roomStyles.featureText}>{f}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const {
    getPropertyById,
    toggleWishlist,
    isWishlisted,
    addToRecentlyViewed,
  } = useApp();
  const property = getPropertyById(id);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const scrollY = useSharedValue(0);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  useEffect(() => {
    if (id) addToRecentlyViewed(id);
  }, [id]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, IMAGE_HEIGHT - 100], [0, 1]),
    backgroundColor: `rgba(255,255,255,${interpolate(
      scrollY.value,
      [0, IMAGE_HEIGHT - 100],
      [0, 1]
    )})`,
  }));

  if (!property) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textTertiary} />
        <Text style={styles.errorText}>Property not found</Text>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const wishlisted = isWishlisted(property.id);

  const handleBooking = () => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Booking Request",
      `Your booking request for ${property.title} has been submitted. The owner will contact you shortly.`,
      [{ text: "OK" }]
    );
  };

  const handleVisit = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Visit Request",
      `Your visit request for ${property.title} has been submitted. You'll receive a confirmation soon.`,
      [{ text: "OK" }]
    );
  };

  const allAmenities = [
    { key: "wifi", label: "WiFi", icon: "wifi", active: property.wifi },
    { key: "ac", label: "AC", icon: "snow", active: property.ac },
    {
      key: "food",
      label: "Food",
      icon: "restaurant",
      active: property.foodIncluded,
    },
    {
      key: "washroom",
      label: "Attached Bath",
      icon: "water",
      active: property.attachedWashroom,
    },
    { key: "laundry", label: "Laundry", icon: "water", active: property.laundry },
    { key: "parking", label: "Parking", icon: "car", active: property.parking },
    {
      key: "security",
      label: "Security",
      icon: "shield-checkmark",
      active: property.security,
    },
    { key: "cctv", label: "CCTV", icon: "videocam", active: property.cctv },
    {
      key: "power",
      label: "Power Backup",
      icon: "flash",
      active: property.powerBackup,
    },
    {
      key: "cleaning",
      label: "Cleaning",
      icon: "sparkles",
      active: property.cleaning,
    },
    { key: "gym", label: "Gym", icon: "fitness", active: property.gym },
    {
      key: "study",
      label: "Study Room",
      icon: "book",
      active: property.studyRoom,
    },
    { key: "tv", label: "TV", icon: "tv", active: property.tv },
    { key: "geyser", label: "Geyser", icon: "flame", active: property.geyser },
    { key: "fridge", label: "Fridge", icon: "cube", active: property.fridge },
  ].filter((a) => a.active);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Animated.View
        style={[
          styles.floatingHeader,
          headerStyle,
          { paddingTop: insets.top + webTopInset },
        ]}
      >
        <Pressable
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {property.title}
        </Text>
        <Pressable
          style={styles.headerButton}
          onPress={() => {
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            toggleWishlist(property.id);
          }}
        >
          <Ionicons
            name={wishlisted ? "heart" : "heart-outline"}
            size={22}
            color={wishlisted ? Colors.primary : Colors.text}
          />
        </Pressable>
      </Animated.View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={styles.imageSection}>
          <FlatList
            horizontal
            pagingEnabled
            data={property.images}
            keyExtractor={(_, i) => i.toString()}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={property.images.length > 0}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(
                e.nativeEvent.contentOffset.x / SCREEN_WIDTH
              );
              setCurrentImageIndex(idx);
            }}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={styles.heroImage}
                contentFit="cover"
                transition={200}
              />
            )}
          />
          <LinearGradient
            colors={["rgba(0,0,0,0.4)", "transparent", "transparent", "rgba(0,0,0,0.3)"]}
            style={StyleSheet.absoluteFill}
          />

          <View style={[styles.imageNav, { top: insets.top + webTopInset + 8 }]}>
            <Pressable
              style={styles.navButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </Pressable>
            <View style={styles.navRight}>
              <Pressable style={styles.navButton}>
                <Ionicons name="share-outline" size={20} color="#fff" />
              </Pressable>
              <Pressable
                style={styles.navButton}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  toggleWishlist(property.id);
                }}
              >
                <Ionicons
                  name={wishlisted ? "heart" : "heart-outline"}
                  size={20}
                  color={wishlisted ? Colors.primary : "#fff"}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>
              {currentImageIndex + 1}/{property.images.length}
            </Text>
          </View>

          <View style={styles.imageIndicators}>
            {property.images.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.indicator,
                  idx === currentImageIndex && styles.indicatorActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.titleSection}>
            <View style={styles.badges}>
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>{property.typeLabel}</Text>
              </View>
              {property.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#fff" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
              {property.trending && (
                <View style={styles.trendingBadge}>
                  <Ionicons name="trending-up" size={12} color="#fff" />
                  <Text style={styles.trendingBadgeText}>Trending</Text>
                </View>
              )}
            </View>
            <Text style={styles.propertyTitle}>{property.title}</Text>
            <View style={styles.locationRow}>
              <Ionicons
                name="location-sharp"
                size={16}
                color={Colors.primary}
              />
              <Text style={styles.locationText}>{property.address}</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="star" size={18} color={Colors.accent} />
                <Text style={styles.statValue}>{property.rating}</Text>
                <Text style={styles.statLabel}>
                  ({property.reviewCount} reviews)
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Ionicons name="bed" size={18} color={Colors.info} />
                <Text style={styles.statValue}>{property.availableBeds}</Text>
                <Text style={styles.statLabel}>beds available</Text>
              </View>
            </View>
          </View>

          <View style={styles.priceOverview}>
            <Text style={styles.priceFrom}>Starting from</Text>
            <Text style={styles.priceMain}>
              {"\u20B9"}{formatPriceFull(property.priceMin)}
              <Text style={styles.pricePerMonth}>/month</Text>
            </Text>
            {property.bookingType === "instant" && (
              <View style={styles.instantBookBadge}>
                <Ionicons name="flash" size={14} color={Colors.accent} />
                <Text style={styles.instantBookText}>Instant Booking</Text>
              </View>
            )}
          </View>

          <View style={styles.descSection}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{property.description}</Text>
          </View>

          <View style={styles.amenitiesSection}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenitiesGrid}>
              {allAmenities.map((amenity) => (
                <View key={amenity.key} style={styles.amenityItem}>
                  <View style={styles.amenityIcon}>
                    <Ionicons
                      name={amenity.icon as any}
                      size={20}
                      color={Colors.primary}
                    />
                  </View>
                  <Text style={styles.amenityLabel}>{amenity.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {property.foodIncluded && property.foodType && (
            <View style={styles.foodSection}>
              <View style={styles.foodHeader}>
                <Ionicons name="restaurant" size={20} color={Colors.accent} />
                <Text style={styles.sectionTitle}>Food Included</Text>
              </View>
              <Text style={styles.foodType}>{property.foodType}</Text>
            </View>
          )}

          <View style={styles.roomsSection}>
            <Text style={styles.sectionTitle}>Room Types & Pricing</Text>
            {property.roomTypes.map((room, index) => (
              <RoomCard key={index} room={room} />
            ))}
          </View>

          <View style={styles.costSection}>
            <Text style={styles.sectionTitle}>Cost Breakdown</Text>
            <View style={styles.costCard}>
              {[
                { label: "Security Deposit", value: property.securityDeposit },
                { label: "Notice Period", value: property.noticePeriod },
              ].map((item) => (
                <View key={item.label} style={styles.costRow}>
                  <Text style={styles.costLabel}>{item.label}</Text>
                  <Text style={styles.costValue}>
                    {typeof item.value === "number"
                      ? `\u20B9${formatPriceFull(item.value)}`
                      : item.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.nearbySection}>
            <Text style={styles.sectionTitle}>Nearby Colleges</Text>
            {property.nearbyColleges.map((college) => (
              <View key={college} style={styles.collegeItem}>
                <Ionicons
                  name="school-outline"
                  size={18}
                  color={Colors.info}
                />
                <Text style={styles.collegeName}>{college}</Text>
              </View>
            ))}
          </View>

          <View style={styles.rulesSection}>
            <Text style={styles.sectionTitle}>House Rules</Text>
            {property.rules.map((rule) => (
              <View key={rule} style={styles.ruleItem}>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={Colors.textSecondary}
                />
                <Text style={styles.ruleText}>{rule}</Text>
              </View>
            ))}
          </View>

          <View style={styles.ownerSection}>
            <Text style={styles.sectionTitle}>Property Owner</Text>
            <View style={styles.ownerCard}>
              <View style={styles.ownerAvatar}>
                <Ionicons name="person" size={24} color={Colors.primary} />
              </View>
              <View style={styles.ownerInfo}>
                <Text style={styles.ownerName}>{property.ownerName}</Text>
                <Text style={styles.ownerRole}>Property Owner</Text>
              </View>
              <Pressable style={styles.callButton}>
                <Ionicons name="call" size={18} color="#fff" />
              </Pressable>
              <Pressable style={styles.chatButton}>
                <Ionicons name="chatbubble" size={18} color={Colors.primary} />
              </Pressable>
            </View>
          </View>
        </View>
      </Animated.ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 8 },
        ]}
      >
        <View style={styles.bottomPriceSection}>
          <Text style={styles.bottomPriceLabel}>from</Text>
          <Text style={styles.bottomPrice}>
            {"\u20B9"}{formatPriceFull(property.priceMin)}
          </Text>
          <Text style={styles.bottomPriceUnit}>/mo</Text>
        </View>
        <View style={styles.bottomActions}>
          <Pressable
            style={({ pressed }) => [
              styles.visitButton,
              pressed && { opacity: 0.85 },
            ]}
            onPress={handleVisit}
          >
            <Text style={styles.visitButtonText}>Schedule Visit</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.bookButton,
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
            onPress={handleBooking}
          >
            <Text style={styles.bookButtonText}>Book Now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const roomStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  typeBadge: {
    backgroundColor: Colors.secondary + "12",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.secondary,
  },
  availabilityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  availText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.textSecondary,
  },
  priceRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  priceTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priceTabActive: {
    backgroundColor: Colors.primary + "10",
    borderColor: Colors.primary,
  },
  priceTabLabel: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.textSecondary,
  },
  priceTabLabelActive: {
    color: Colors.primary,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  price: {
    fontSize: 24,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.primary,
    marginBottom: 10,
  },
  priceUnit: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
  features: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  featureText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: Colors.text,
  },
  backButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#fff",
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
  },
  floatingHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
    textAlign: "center",
    marginHorizontal: 8,
  },
  imageSection: {
    height: IMAGE_HEIGHT,
    position: "relative",
  },
  heroImage: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
  },
  imageNav: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  navRight: {
    flexDirection: "row",
    gap: 8,
  },
  imageCounter: {
    position: "absolute",
    bottom: 12,
    right: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCounterText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  imageIndicators: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    flexDirection: "row",
    gap: 4,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  indicatorActive: {
    backgroundColor: "#fff",
    width: 18,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  titleSection: {
    gap: 8,
    marginBottom: 20,
  },
  badges: {
    flexDirection: "row",
    gap: 8,
  },
  typeBadge: {
    backgroundColor: Colors.primary + "15",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.primary,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  verifiedText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  trendingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  trendingBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  propertyTitle: {
    fontSize: 24,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.text,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  locationText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  statValue: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
  },
  priceOverview: {
    backgroundColor: Colors.primary + "08",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primary + "20",
  },
  priceFrom: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.textSecondary,
  },
  priceMain: {
    fontSize: 30,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.primary,
    marginTop: 2,
  },
  pricePerMonth: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
  instantBookBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  instantBookText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: Colors.accent,
  },
  descSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  amenitiesSection: {
    marginBottom: 24,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  amenityItem: {
    width: "22%",
    alignItems: "center",
    gap: 6,
  },
  amenityIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.primary + "10",
    alignItems: "center",
    justifyContent: "center",
  },
  amenityLabel: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.textSecondary,
    textAlign: "center",
  },
  foodSection: {
    backgroundColor: Colors.accent + "10",
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.accent + "25",
  },
  foodHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  foodType: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.text,
    marginTop: 4,
  },
  roomsSection: {
    marginBottom: 24,
  },
  costSection: {
    marginBottom: 24,
  },
  costCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  costRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  costLabel: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.textSecondary,
  },
  costValue: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
  },
  nearbySection: {
    marginBottom: 24,
  },
  collegeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  collegeName: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.text,
  },
  rulesSection: {
    marginBottom: 24,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
  },
  ruleText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
    flex: 1,
  },
  ownerSection: {
    marginBottom: 32,
  },
  ownerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + "12",
    alignItems: "center",
    justifyContent: "center",
  },
  ownerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  ownerName: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
  },
  ownerRole: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  chatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomPriceSection: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  bottomPriceLabel: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
  bottomPrice: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: Colors.primary,
  },
  bottomPriceUnit: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textSecondary,
  },
  bottomActions: {
    flexDirection: "row",
    gap: 8,
  },
  visitButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  visitButtonText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.primary,
  },
  bookButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  bookButtonText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#fff",
  },
});
