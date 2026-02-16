import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  decimal,
  jsonb,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  role: text("role").notNull().default("user"),
  gender: text("gender"),
  city: text("city"),
  avatar: text("avatar"),
  isActive: boolean("is_active").notNull().default(true),
  isBanned: boolean("is_banned").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(),
  gender: text("gender").notNull().default("both"),
  city: text("city").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude"),
  longitude: decimal("longitude"),
  images: jsonb("images").$type<string[]>().default([]),
  amenities: jsonb("amenities").$type<string[]>().default([]),
  customAmenities: jsonb("custom_amenities").$type<string[]>().default([]),
  foodIncluded: boolean("food_included").notNull().default(false),
  foodType: text("food_type"),
  rules: jsonb("rules").$type<string[]>().default([]),
  nearbyColleges: jsonb("nearby_colleges").$type<string[]>().default([]),
  bookingType: text("booking_type").notNull().default("approval"),
  securityDeposit: integer("security_deposit").notNull().default(0),
  noticePeriod: text("notice_period").default("1 month"),
  isVerified: boolean("is_verified").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  isTrending: boolean("is_trending").notNull().default(false),
  rating: decimal("rating").default("0"),
  reviewCount: integer("review_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  roomType: text("room_type").notNull(),
  occupancy: integer("occupancy").notNull().default(1),
  priceAC: integer("price_ac").notNull().default(0),
  priceNonAC: integer("price_non_ac").notNull().default(0),
  totalBeds: integer("total_beds").notNull().default(1),
  availableBeds: integer("available_beds").notNull().default(1),
  hasAttachedWashroom: boolean("has_attached_washroom").notNull().default(false),
  hasBalcony: boolean("has_balcony").notNull().default(false),
  hasAC: boolean("has_ac").notNull().default(false),
  furniture: jsonb("furniture").$type<string[]>().default([]),
  images: jsonb("images").$type<string[]>().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  roomId: integer("room_id").references(() => rooms.id),
  status: text("status").notNull().default("pending"),
  bookingType: text("booking_type").notNull(),
  moveInDate: text("move_in_date"),
  amount: integer("amount").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  rating: integer("rating").notNull(),
  cleanlinessRating: integer("cleanliness_rating"),
  foodRating: integer("food_rating"),
  ownerRating: integer("owner_rating"),
  locationRating: integer("location_rating"),
  safetyRating: integer("safety_rating"),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const wishlist = pgTable("wishlist", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isActive: true,
  isBanned: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  phone: z.string().optional(),
  role: z.enum(["user", "owner"]).default("user"),
  gender: z.string().optional(),
  city: z.string().optional(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isVerified: true,
  isFeatured: true,
  isTrending: true,
  rating: true,
  reviewCount: true,
  viewCount: true,
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Property = typeof properties.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Wishlist = typeof wishlist.$inferSelect;
