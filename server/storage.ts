import { db } from "./db";
import { eq, and, ilike, or, desc, asc, sql, inArray, count } from "drizzle-orm";
import {
  users,
  properties,
  rooms,
  bookings,
  reviews,
  wishlist,
  type User,
  type Property,
  type Room,
  type Booking,
  type Review,
} from "@shared/schema";
import bcrypt from "bcryptjs";

export async function createUser(data: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: string;
  gender?: string;
  city?: string;
}): Promise<User> {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  const [user] = await db
    .insert(users)
    .values({
      ...data,
      password: hashedPassword,
      role: data.role || "user",
    })
    .returning();
  return user;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user;
}

export async function getUserById(id: number): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user;
}

export async function validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export async function getAllUsers(role?: string): Promise<User[]> {
  if (role) {
    return db.select().from(users).where(eq(users.role, role)).orderBy(desc(users.createdAt));
  }
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUser(id: number, data: Partial<User>): Promise<User> {
  const [user] = await db.update(users).set({ ...data, updatedAt: new Date() }).where(eq(users.id, id)).returning();
  return user;
}

export async function deleteUser(id: number): Promise<void> {
  await db.delete(users).where(eq(users.id, id));
}

export async function createProperty(data: any): Promise<Property> {
  const [property] = await db.insert(properties).values(data).returning();
  return property;
}

export async function getPropertyById(id: number): Promise<Property | undefined> {
  const [property] = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
  return property;
}

export async function getPropertiesByOwner(ownerId: number): Promise<Property[]> {
  return db.select().from(properties).where(eq(properties.ownerId, ownerId)).orderBy(desc(properties.createdAt));
}

export async function getAllProperties(filters?: {
  city?: string;
  type?: string;
  gender?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  verified?: boolean;
  active?: boolean;
}): Promise<Property[]> {
  let query = db.select().from(properties);
  const conditions: any[] = [];

  if (filters?.active !== false) {
    conditions.push(eq(properties.isActive, true));
  }
  if (filters?.city && filters.city !== "all") {
    conditions.push(eq(properties.city, filters.city));
  }
  if (filters?.type && filters.type !== "all") {
    conditions.push(eq(properties.type, filters.type));
  }
  if (filters?.gender && filters.gender !== "all") {
    conditions.push(or(eq(properties.gender, filters.gender), eq(properties.gender, "both")));
  }
  if (filters?.search) {
    const s = `%${filters.search}%`;
    conditions.push(
      or(
        ilike(properties.title, s),
        ilike(properties.city, s),
        ilike(properties.area, s),
        ilike(properties.address, s)
      )
    );
  }
  if (filters?.verified) {
    conditions.push(eq(properties.isVerified, true));
  }

  if (conditions.length > 0) {
    return db.select().from(properties).where(and(...conditions)).orderBy(desc(properties.createdAt));
  }
  return db.select().from(properties).orderBy(desc(properties.createdAt));
}

export async function updateProperty(id: number, data: Partial<Property>): Promise<Property> {
  const [property] = await db
    .update(properties)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(properties.id, id))
    .returning();
  return property;
}

export async function deleteProperty(id: number): Promise<void> {
  await db.delete(properties).where(eq(properties.id, id));
}

export async function createRoom(data: any): Promise<Room> {
  const [room] = await db.insert(rooms).values(data).returning();
  return room;
}

export async function getRoomsByProperty(propertyId: number): Promise<Room[]> {
  return db.select().from(rooms).where(eq(rooms.propertyId, propertyId)).orderBy(asc(rooms.roomType));
}

export async function updateRoom(id: number, data: Partial<Room>): Promise<Room> {
  const [room] = await db.update(rooms).set(data).where(eq(rooms.id, id)).returning();
  return room;
}

export async function deleteRoom(id: number): Promise<void> {
  await db.delete(rooms).where(eq(rooms.id, id));
}

export async function createBooking(data: any): Promise<Booking> {
  const [booking] = await db.insert(bookings).values(data).returning();
  return booking;
}

export async function getBookingsByUser(userId: number): Promise<any[]> {
  const result = await db
    .select({
      booking: bookings,
      property: properties,
    })
    .from(bookings)
    .innerJoin(properties, eq(bookings.propertyId, properties.id))
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.createdAt));
  return result;
}

export async function getBookingsByProperty(propertyId: number): Promise<any[]> {
  const result = await db
    .select({
      booking: bookings,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
      },
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.propertyId, propertyId))
    .orderBy(desc(bookings.createdAt));
  return result;
}

export async function getAllBookings(): Promise<any[]> {
  const result = await db
    .select({
      booking: bookings,
      user: { id: users.id, name: users.name, email: users.email },
      property: { id: properties.id, title: properties.title },
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .innerJoin(properties, eq(bookings.propertyId, properties.id))
    .orderBy(desc(bookings.createdAt));
  return result;
}

export async function updateBooking(id: number, data: Partial<Booking>): Promise<Booking> {
  const [booking] = await db
    .update(bookings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning();
  return booking;
}

export async function createReview(data: any): Promise<Review> {
  const [review] = await db.insert(reviews).values(data).returning();
  const allReviews = await db.select().from(reviews).where(eq(reviews.propertyId, data.propertyId));
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  await db
    .update(properties)
    .set({ rating: avgRating.toFixed(1), reviewCount: allReviews.length })
    .where(eq(properties.id, data.propertyId));
  return review;
}

export async function getReviewsByProperty(propertyId: number): Promise<any[]> {
  const result = await db
    .select({
      review: reviews,
      user: { id: users.id, name: users.name },
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.propertyId, propertyId))
    .orderBy(desc(reviews.createdAt));
  return result;
}

export async function addToWishlist(userId: number, propertyId: number): Promise<void> {
  const existing = await db
    .select()
    .from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.propertyId, propertyId)))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(wishlist).values({ userId, propertyId });
  }
}

export async function removeFromWishlist(userId: number, propertyId: number): Promise<void> {
  await db.delete(wishlist).where(and(eq(wishlist.userId, userId), eq(wishlist.propertyId, propertyId)));
}

export async function getWishlistByUser(userId: number): Promise<Property[]> {
  const result = await db
    .select({ property: properties })
    .from(wishlist)
    .innerJoin(properties, eq(wishlist.propertyId, properties.id))
    .where(eq(wishlist.userId, userId));
  return result.map((r) => r.property);
}

export async function isInWishlist(userId: number, propertyId: number): Promise<boolean> {
  const result = await db
    .select()
    .from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.propertyId, propertyId)))
    .limit(1);
  return result.length > 0;
}

export async function getStats(): Promise<{
  totalUsers: number;
  totalOwners: number;
  totalProperties: number;
  totalBookings: number;
  activeProperties: number;
  pendingBookings: number;
}> {
  const [userCount] = await db.select({ count: count() }).from(users).where(eq(users.role, "user"));
  const [ownerCount] = await db.select({ count: count() }).from(users).where(eq(users.role, "owner"));
  const [propCount] = await db.select({ count: count() }).from(properties);
  const [bookingCount] = await db.select({ count: count() }).from(bookings);
  const [activeProps] = await db.select({ count: count() }).from(properties).where(eq(properties.isActive, true));
  const [pendingBookings] = await db.select({ count: count() }).from(bookings).where(eq(bookings.status, "pending"));

  return {
    totalUsers: userCount.count,
    totalOwners: ownerCount.count,
    totalProperties: propCount.count,
    totalBookings: bookingCount.count,
    activeProperties: activeProps.count,
    pendingBookings: pendingBookings.count,
  };
}

export async function incrementViewCount(propertyId: number): Promise<void> {
  await db
    .update(properties)
    .set({ viewCount: sql`${properties.viewCount} + 1` })
    .where(eq(properties.id, propertyId));
}
