import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { Property, formatPrice } from "@/data/properties";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 32;
const CARD_IMAGE_HEIGHT = 200;

interface PropertyCardProps {
  property: Property;
  onWishlistToggle?: (id: string) => void;
  isWishlisted?: boolean;
  compact?: boolean;
}

export default function PropertyCard({
  property,
  onWishlistToggle,
  isWishlisted = false,
  compact = false,
}: PropertyCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handlePress = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/property/[id]", params: { id: property.id } });
  };

  const handleWishlist = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onWishlistToggle?.(property.id);
  };

  const imageHeight = compact ? 150 : CARD_IMAGE_HEIGHT;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && styles.cardPressed,
      ]}
      onPress={handlePress}
    >
      <View style={[styles.imageContainer, { height: imageHeight }]}>
        <Image
          source={{ uri: property.images[currentImageIndex] }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.4)"]}
          style={styles.imageGradient}
        />

        {property.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#fff" />
            <Text style={styles.verifiedText}>Verified</Text>
          </View>
        )}

        {property.trending && (
          <View style={styles.trendingBadge}>
            <Ionicons name="trending-up" size={12} color="#fff" />
            <Text style={styles.trendingText}>Trending</Text>
          </View>
        )}

        <Pressable style={styles.wishlistButton} onPress={handleWishlist}>
          <Ionicons
            name={isWishlisted ? "heart" : "heart-outline"}
            size={22}
            color={isWishlisted ? Colors.primary : "#fff"}
          />
        </Pressable>

        {property.availableBeds <= 3 && (
          <View style={styles.urgencyBadge}>
            <Text style={styles.urgencyText}>
              Only {property.availableBeds} beds left
            </Text>
          </View>
        )}

        {!compact && property.images.length > 1 && (
          <View style={styles.imageIndicators}>
            {property.images.slice(0, 4).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.indicator,
                  idx === currentImageIndex && styles.indicatorActive,
                ]}
              />
            ))}
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>{property.typeLabel}</Text>
          </View>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color={Colors.accent} />
            <Text style={styles.ratingText}>{property.rating}</Text>
            <Text style={styles.reviewText}>({property.reviewCount})</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {property.title}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-sharp" size={14} color={Colors.textSecondary} />
          <Text style={styles.locationText} numberOfLines={1}>
            {property.area}, {property.city}
          </Text>
        </View>

        {!compact && (
          <View style={styles.amenitiesRow}>
            {property.wifi && (
              <View style={styles.amenityChip}>
                <Ionicons name="wifi" size={12} color={Colors.secondary} />
                <Text style={styles.amenityText}>WiFi</Text>
              </View>
            )}
            {property.ac && (
              <View style={styles.amenityChip}>
                <Ionicons name="snow" size={12} color={Colors.secondary} />
                <Text style={styles.amenityText}>AC</Text>
              </View>
            )}
            {property.foodIncluded && (
              <View style={styles.amenityChip}>
                <Ionicons name="restaurant" size={12} color={Colors.secondary} />
                <Text style={styles.amenityText}>Food</Text>
              </View>
            )}
            {property.attachedWashroom && (
              <View style={styles.amenityChip}>
                <Ionicons name="water" size={12} color={Colors.secondary} />
                <Text style={styles.amenityText}>Attached</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>from</Text>
            <Text style={styles.price}>
              {"\u20B9"}{formatPrice(property.priceMin)}
            </Text>
            <Text style={styles.priceUnit}>/bed/mo</Text>
          </View>
          {property.bookingType === "instant" && (
            <View style={styles.instantBadge}>
              <Ionicons name="flash" size={12} color={Colors.accent} />
              <Text style={styles.instantText}>Instant</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardCompact: {
    width: SCREEN_WIDTH * 0.7,
    marginRight: 12,
    marginBottom: 0,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
  imageContainer: {
    position: "relative",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  verifiedBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  verifiedText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600" as const,
  },
  trendingBadge: {
    position: "absolute",
    top: 12,
    left: 90,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  trendingText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600" as const,
  },
  wishlistButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  urgencyBadge: {
    position: "absolute",
    bottom: 10,
    left: 12,
    backgroundColor: Colors.error,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  urgencyText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700" as const,
  },
  imageIndicators: {
    position: "absolute",
    bottom: 10,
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
    padding: 12,
    gap: 6,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  typeBadge: {
    backgroundColor: Colors.primaryLight + "20",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "600" as const,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "700" as const,
    color: Colors.text,
  },
  reviewText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  title: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.text,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  locationText: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  amenitiesRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    marginTop: 2,
  },
  amenityChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 3,
  },
  amenityText: {
    fontSize: 11,
    color: Colors.secondary,
    fontWeight: "500" as const,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  priceLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  price: {
    fontSize: 20,
    fontWeight: "800" as const,
    color: Colors.primary,
  },
  priceUnit: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  instantBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.accent + "20",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 3,
  },
  instantText: {
    fontSize: 11,
    color: Colors.accent,
    fontWeight: "600" as const,
  },
});
