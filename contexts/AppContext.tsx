import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SAMPLE_PROPERTIES, Property } from "@/data/properties";
import { FilterState, DEFAULT_FILTERS } from "@/components/FilterSheet";

interface AppContextValue {
  properties: Property[];
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  recentlyViewed: string[];
  addToRecentlyViewed: (id: string) => void;
  getPropertyById: (id: string) => Property | undefined;
  searchProperties: (query: string, filters: FilterState) => Property[];
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [savedWishlist, savedRecent] = await Promise.all([
        AsyncStorage.getItem("bnoy_wishlist"),
        AsyncStorage.getItem("bnoy_recently_viewed"),
      ]);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));
    } catch (e) {
      console.error("Failed to load data", e);
    }
  };

  const toggleWishlist = async (id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      AsyncStorage.setItem("bnoy_wishlist", JSON.stringify(next));
      return next;
    });
  };

  const isWishlisted = (id: string) => wishlist.includes(id);

  const addToRecentlyViewed = async (id: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((x) => x !== id);
      const next = [id, ...filtered].slice(0, 10);
      AsyncStorage.setItem("bnoy_recently_viewed", JSON.stringify(next));
      return next;
    });
  };

  const getPropertyById = (id: string) =>
    SAMPLE_PROPERTIES.find((p) => p.id === id);

  const searchProperties = (query: string, filters: FilterState) => {
    let results = [...SAMPLE_PROPERTIES];

    if (selectedCity !== "all") {
      results = results.filter((p) => p.city === selectedCity);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.typeLabel.toLowerCase().includes(q) ||
          p.nearbyColleges.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (filters.gender !== "all") {
      results = results.filter((p) => p.gender === filters.gender);
    }

    if (filters.propertyType !== "all") {
      results = results.filter((p) => p.type === filters.propertyType);
    }

    if (filters.budgetMax < 25000) {
      results = results.filter(
        (p) =>
          p.priceMin >= filters.budgetMin && p.priceMin <= filters.budgetMax
      );
    }

    if (filters.ac === true) results = results.filter((p) => p.ac);
    if (filters.wifi === true) results = results.filter((p) => p.wifi);
    if (filters.food === true) results = results.filter((p) => p.foodIncluded);
    if (filters.attachedWashroom === true)
      results = results.filter((p) => p.attachedWashroom);
    if (filters.parking === true) results = results.filter((p) => p.parking);
    if (filters.gym === true) results = results.filter((p) => p.gym);
    if (filters.laundry === true) results = results.filter((p) => p.laundry);

    switch (filters.sortBy) {
      case "price_low":
        results.sort((a, b) => a.priceMin - b.priceMin);
        break;
      case "price_high":
        results.sort((a, b) => b.priceMin - a.priceMin);
        break;
      case "rating":
        results.sort((a, b) => b.rating - a.rating);
        break;
      case "availability":
        results.sort((a, b) => b.availableBeds - a.availableBeds);
        break;
      default:
        results.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          if (a.trending && !b.trending) return -1;
          if (!a.trending && b.trending) return 1;
          return b.rating - a.rating;
        });
    }

    return results;
  };

  const value = useMemo(
    () => ({
      properties: SAMPLE_PROPERTIES,
      wishlist,
      toggleWishlist,
      isWishlisted,
      recentlyViewed,
      addToRecentlyViewed,
      getPropertyById,
      searchProperties,
      selectedCity,
      setSelectedCity,
    }),
    [wishlist, recentlyViewed, selectedCity]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
