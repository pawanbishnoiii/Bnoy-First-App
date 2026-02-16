import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "node:http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import {
  createUser,
  getUserByEmail,
  getUserById,
  validatePassword,
  getAllUsers,
  updateUser,
  deleteUser,
  createProperty,
  getPropertyById,
  getPropertiesByOwner,
  getAllProperties,
  updateProperty,
  deleteProperty,
  createRoom,
  getRoomsByProperty,
  updateRoom,
  deleteRoom,
  createBooking,
  getBookingsByUser,
  getBookingsByProperty,
  getAllBookings,
  updateBooking,
  createReview,
  getReviewsByProperty,
  addToWishlist,
  removeFromWishlist,
  getWishlistByUser,
  isInWishlist,
  getStats,
  incrementViewCount,
} from "./storage";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

async function requireRole(roles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await getUserById(req.session.userId);
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    (req as any).user = user;
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  const PgSession = connectPgSimple(session);

  app.use(
    session({
      store: new PgSession({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "bnoy-secret-key-2024",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000,
        sameSite: "lax",
      },
    })
  );

  // ---- AUTH ----
  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const { email, password, name, phone, role, gender, city } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ message: "Email, password and name are required" });
      }
      const existing = await getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      const user = await createUser({ email, password, name, phone, role: role || "user", gender, city });
      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      const user = await getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      if (user.isBanned) {
        return res.status(403).json({ message: "Your account has been suspended" });
      }
      const valid = await validatePassword(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await getUserById(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  // ---- PROPERTIES (PUBLIC) ----
  app.get("/api/properties", async (req: Request, res: Response) => {
    try {
      const { city, type, gender, search, verified } = req.query;
      const props = await getAllProperties({
        city: city as string,
        type: type as string,
        gender: gender as string,
        search: search as string,
        verified: verified === "true",
      });
      const propsWithRooms = await Promise.all(
        props.map(async (p) => {
          const propRooms = await getRoomsByProperty(p.id);
          const totalBeds = propRooms.reduce((sum, r) => sum + r.totalBeds, 0);
          const availableBeds = propRooms.reduce((sum, r) => sum + r.availableBeds, 0);
          const prices = propRooms.filter(r => r.priceNonAC > 0 || r.priceAC > 0);
          const allPrices = prices.flatMap(r => [r.priceNonAC, r.priceAC].filter(p => p > 0));
          const priceMin = allPrices.length > 0 ? Math.min(...allPrices) : 0;
          const priceMax = allPrices.length > 0 ? Math.max(...allPrices) : 0;
          return { ...p, rooms: propRooms, totalBeds, availableBeds, priceMin, priceMax };
        })
      );
      res.json(propsWithRooms);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/properties/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const property = await getPropertyById(id);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
      await incrementViewCount(id);
      const propRooms = await getRoomsByProperty(id);
      const propReviews = await getReviewsByProperty(id);
      const owner = await getUserById(property.ownerId);
      const totalBeds = propRooms.reduce((sum, r) => sum + r.totalBeds, 0);
      const availableBeds = propRooms.reduce((sum, r) => sum + r.availableBeds, 0);
      const prices = propRooms.filter(r => r.priceNonAC > 0 || r.priceAC > 0);
      const allPrices = prices.flatMap(r => [r.priceNonAC, r.priceAC].filter(p => p > 0));
      const priceMin = allPrices.length > 0 ? Math.min(...allPrices) : 0;
      const priceMax = allPrices.length > 0 ? Math.max(...allPrices) : 0;
      res.json({
        ...property,
        rooms: propRooms,
        reviews: propReviews,
        ownerName: owner?.name || "Unknown",
        ownerPhone: owner?.phone || "",
        totalBeds,
        availableBeds,
        priceMin,
        priceMax,
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- OWNER ROUTES ----
  const ownerAuth = await requireRole(["owner", "admin"]);

  app.get("/api/owner/properties", ownerAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const props = await getPropertiesByOwner(user.id);
      const propsWithRooms = await Promise.all(
        props.map(async (p) => {
          const propRooms = await getRoomsByProperty(p.id);
          const totalBeds = propRooms.reduce((sum, r) => sum + r.totalBeds, 0);
          const availableBeds = propRooms.reduce((sum, r) => sum + r.availableBeds, 0);
          return { ...p, rooms: propRooms, totalBeds, availableBeds };
        })
      );
      res.json(propsWithRooms);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/owner/properties", ownerAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const property = await createProperty({ ...req.body, ownerId: user.id });
      res.json(property);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/owner/properties/:id", ownerAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const prop = await getPropertyById(parseInt(req.params.id));
      if (!prop || (prop.ownerId !== user.id && user.role !== "admin")) {
        return res.status(403).json({ message: "Not authorized" });
      }
      const updated = await updateProperty(parseInt(req.params.id), req.body);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/owner/properties/:id", ownerAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const prop = await getPropertyById(parseInt(req.params.id));
      if (!prop || (prop.ownerId !== user.id && user.role !== "admin")) {
        return res.status(403).json({ message: "Not authorized" });
      }
      await deleteProperty(parseInt(req.params.id));
      res.json({ message: "Property deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- ROOMS ----
  app.post("/api/owner/rooms", ownerAuth, async (req: Request, res: Response) => {
    try {
      const room = await createRoom(req.body);
      res.json(room);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/owner/rooms/:id", ownerAuth, async (req: Request, res: Response) => {
    try {
      const room = await updateRoom(parseInt(req.params.id), req.body);
      res.json(room);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/owner/rooms/:id", ownerAuth, async (req: Request, res: Response) => {
    try {
      await deleteRoom(parseInt(req.params.id));
      res.json({ message: "Room deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/owner/bookings/:propertyId", ownerAuth, async (req: Request, res: Response) => {
    try {
      const result = await getBookingsByProperty(parseInt(req.params.propertyId));
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- USER BOOKINGS ----
  app.post("/api/bookings", requireAuth, async (req: Request, res: Response) => {
    try {
      const booking = await createBooking({ ...req.body, userId: req.session.userId });
      res.json(booking);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/bookings", requireAuth, async (req: Request, res: Response) => {
    try {
      const result = await getBookingsByUser(req.session.userId!);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/bookings/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const booking = await updateBooking(parseInt(req.params.id), req.body);
      res.json(booking);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- REVIEWS ----
  app.post("/api/reviews", requireAuth, async (req: Request, res: Response) => {
    try {
      const review = await createReview({ ...req.body, userId: req.session.userId });
      res.json(review);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- WISHLIST ----
  app.get("/api/wishlist", requireAuth, async (req: Request, res: Response) => {
    try {
      const props = await getWishlistByUser(req.session.userId!);
      const propsWithRooms = await Promise.all(
        props.map(async (p) => {
          const propRooms = await getRoomsByProperty(p.id);
          const totalBeds = propRooms.reduce((sum, r) => sum + r.totalBeds, 0);
          const availableBeds = propRooms.reduce((sum, r) => sum + r.availableBeds, 0);
          const prices = propRooms.filter(r => r.priceNonAC > 0 || r.priceAC > 0);
          const allPrices = prices.flatMap(r => [r.priceNonAC, r.priceAC].filter(p => p > 0));
          const priceMin = allPrices.length > 0 ? Math.min(...allPrices) : 0;
          const priceMax = allPrices.length > 0 ? Math.max(...allPrices) : 0;
          return { ...p, rooms: propRooms, totalBeds, availableBeds, priceMin, priceMax };
        })
      );
      res.json(propsWithRooms);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/wishlist/:propertyId", requireAuth, async (req: Request, res: Response) => {
    try {
      await addToWishlist(req.session.userId!, parseInt(req.params.propertyId));
      res.json({ message: "Added to wishlist" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/wishlist/:propertyId", requireAuth, async (req: Request, res: Response) => {
    try {
      await removeFromWishlist(req.session.userId!, parseInt(req.params.propertyId));
      res.json({ message: "Removed from wishlist" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/wishlist/check/:propertyId", requireAuth, async (req: Request, res: Response) => {
    try {
      const result = await isInWishlist(req.session.userId!, parseInt(req.params.propertyId));
      res.json({ wishlisted: result });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- ADMIN ----
  const adminAuth = await requireRole(["admin"]);

  app.get("/api/admin/stats", adminAuth, async (req: Request, res: Response) => {
    try {
      const stats = await getStats();
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/users", adminAuth, async (req: Request, res: Response) => {
    try {
      const role = req.query.role as string | undefined;
      const allUsers = await getAllUsers(role);
      const safeUsers = allUsers.map(({ password, ...u }) => u);
      res.json(safeUsers);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/users/:id", adminAuth, async (req: Request, res: Response) => {
    try {
      const user = await updateUser(parseInt(req.params.id), req.body);
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/admin/users/:id", adminAuth, async (req: Request, res: Response) => {
    try {
      await deleteUser(parseInt(req.params.id));
      res.json({ message: "User deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/properties", adminAuth, async (req: Request, res: Response) => {
    try {
      const props = await getAllProperties({ active: undefined } as any);
      res.json(props);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/properties/:id", adminAuth, async (req: Request, res: Response) => {
    try {
      const updated = await updateProperty(parseInt(req.params.id), req.body);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete("/api/admin/properties/:id", adminAuth, async (req: Request, res: Response) => {
    try {
      await deleteProperty(parseInt(req.params.id));
      res.json({ message: "Property deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/bookings", adminAuth, async (req: Request, res: Response) => {
    try {
      const result = await getAllBookings();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/bookings/:id", adminAuth, async (req: Request, res: Response) => {
    try {
      const booking = await updateBooking(parseInt(req.params.id), req.body);
      res.json(booking);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ---- SEED ADMIN ----
  app.post("/api/seed-admin", async (_req: Request, res: Response) => {
    try {
      const existing = await getUserByEmail("admin@admin.com");
      if (existing) {
        return res.json({ message: "Admin already exists" });
      }
      const admin = await createUser({
        email: "admin@admin.com",
        password: "12345678",
        name: "Admin",
        role: "admin",
      });
      res.json({ message: "Admin created", id: admin.id });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
