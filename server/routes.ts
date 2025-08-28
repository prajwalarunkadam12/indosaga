import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { 
  insertProductSchema, 
  insertCategorySchema, 
  insertCartItemSchema,
  insertWishlistItemSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertContactInquirySchema,
  insertUserSchema
} from "@shared/schema";
import { z } from "zod";
import Razorpay from "razorpay";
import crypto from "crypto";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { auth } from "express-openid-connect";

// Initialize Razorpay conditionally - prefer test keys for development
let razorpay: Razorpay | null = null;
const keyId = process.env.RAZORPAY_TEST_KEY_ID || process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_TEST_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET;

if (keyId && keySecret) {
  razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
  console.log(`Razorpay initialized with ${keyId.includes('test') ? 'test' : 'live'} credentials`);
}

// Auth0 configuration
const baseURL = process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'http://localhost:5000';
const auth0Config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.AUTH0_CLIENT_SECRET,
  baseURL: baseURL,
  clientID: process.env.VITE_AUTH0_CLIENT_ID,
  issuerBaseURL: process.env.VITE_AUTH0_DOMAIN ? `https://${process.env.VITE_AUTH0_DOMAIN}` : undefined,
  routes: {
    logout: '/logout',
    callback: '/callback'
  }
};

console.log('Auth0 Config:', {
  baseURL: auth0Config.baseURL,
  callbackURL: `${baseURL}/callback`,
  clientID: auth0Config.clientID ? 'Set' : 'Not set',
  issuerBaseURL: auth0Config.issuerBaseURL
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth0 middleware
  if (auth0Config.secret && auth0Config.clientID && auth0Config.issuerBaseURL) {
    app.use(auth(auth0Config));
    console.log('Auth0 initialized successfully');
  } else {
    console.warn('Auth0 not configured, using demo authentication');
    
    // Fallback session middleware for demo mode
    app.use(session({
      secret: process.env.SESSION_SECRET || 'fallback-secret-key',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
      }
    }));
  }

  // Auth0 OAuth routes
  app.get('/api/auth/google', (req, res) => {
    if (auth0Config.secret && auth0Config.clientID && auth0Config.issuerBaseURL) {
      res.oidc.login({
        authorizationParams: {
          connection: 'google-oauth2',
        },
      });
    } else {
      // Fallback to demo mode
      res.redirect('/auth/demo-login?provider=google');
    }
  });

  app.get('/api/auth/facebook', (req, res) => {
    if (auth0Config.secret && auth0Config.clientID && auth0Config.issuerBaseURL) {
      res.oidc.login({
        authorizationParams: {
          connection: 'facebook',
        },
      });
    } else {
      res.redirect('/auth/demo-login?provider=facebook');
    }
  });

  app.get('/api/auth/github', (req, res) => {
    if (auth0Config.secret && auth0Config.clientID && auth0Config.issuerBaseURL) {
      res.oidc.login({
        authorizationParams: {
          connection: 'github',
        },
      });
    } else {
      res.redirect('/auth/demo-login?provider=github');
    }
  });

  // Demo authentication routes (fallback)
  app.get('/login', (req, res) => {
    // For demo purposes, create a simple login page
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>IndoSaga Login</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #8B4513, #CD853F);
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .login-container {
            background: white;
            padding: 2rem;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            max-width: 400px;
            width: 90%;
          }
          .logo {
            text-align: center;
            color: #8B4513;
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 2rem;
          }
          .login-btn {
            display: block;
            width: 100%;
            padding: 12px;
            margin: 10px 0;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            text-decoration: none;
            text-align: center;
            transition: all 0.3s;
          }
          .google { background: #4285f4; color: white; }
          .facebook { background: #1877f2; color: white; }
          .email { background: #8B4513; color: white; }
          .login-btn:hover { transform: translateY(-2px); opacity: 0.9; }
        </style>
      </head>
      <body>
        <div class="login-container">
          <div class="logo">🪑 IndoSaga Furniture</div>
          <h2 style="text-align: center; color: #333; margin-bottom: 2rem;">Welcome Back</h2>
          
          <a href="/auth/demo-login?provider=google" class="login-btn google">
            📧 Continue with Google
          </a>
          
          <a href="/auth/demo-login?provider=facebook" class="login-btn facebook">
            📘 Continue with Facebook  
          </a>
          
          <a href="/auth/demo-login?provider=email" class="login-btn email">
            ✉️ Continue with Email
          </a>
          
          <p style="text-align: center; color: #666; font-size: 14px; margin-top: 2rem;">
            Demo mode - Click any option to login
          </p>
        </div>
      </body>
      </html>
    `);
  });

  // Demo login handler
  app.get('/auth/demo-login', (req, res) => {
    const provider = req.query.provider || 'google';
    
    // Create demo user based on provider
    const demoUsers = {
      google: {
        sub: 'google-123456',
        name: 'John Doe',
        given_name: 'John',
        family_name: 'Doe',
        email: 'john.doe@gmail.com',
        picture: 'https://via.placeholder.com/150?text=JD',
        provider: 'google'
      },
      facebook: {
        sub: 'facebook-789012',
        name: 'Jane Smith',
        given_name: 'Jane',
        family_name: 'Smith', 
        email: 'jane.smith@facebook.com',
        picture: 'https://via.placeholder.com/150?text=JS',
        provider: 'facebook'
      },
      email: {
        sub: 'email-345678',
        name: 'Alex Kumar',
        given_name: 'Alex',
        family_name: 'Kumar',
        email: 'alex.kumar@email.com',
        picture: 'https://via.placeholder.com/150?text=AK',
        provider: 'email'
      }
    };

    const user = demoUsers[provider as keyof typeof demoUsers] || demoUsers.google;
    
    // Store user in session
    (req as any).session = (req as any).session || {};
    (req as any).session.user = user;
    
    // Redirect back to home
    res.redirect('/');
  });

  // Logout route
  app.get('/logout', (req, res) => {
    (req as any).session = null;
    res.redirect('/');
  });

  // Profile route (protected)
  app.get('/profile', async (req, res) => {
    const user = (req as any).session?.user;
    if (!user) {
      return res.redirect('/login');
    }

    try {
      // Check if user exists in database, create if not
      const [existingUser] = await db.select().from(users).where(eq(users.email, user.email));
      
      if (!existingUser && user.email) {
        // Create new user from session
        const [newUser] = await db.insert(users).values({
          id: user.sub || crypto.randomUUID(),
          email: user.email,
          name: user.name || '',
          firstName: user.given_name || '',
          lastName: user.family_name || '',
          profileImageUrl: user.picture || '',
          provider: user.provider || 'demo'
        }).returning();
        
        return res.json(newUser);
      }

      res.json(existingUser);
    } catch (error) {
      console.error('Profile error:', error);
      res.status(500).json({ message: 'Failed to get profile' });
    }
  });

  // Check authentication status
  app.get('/api/auth/me', async (req, res) => {
    try {
      if (req.oidc && req.oidc.isAuthenticated()) {
        const user = req.oidc.user;
        
        // Check if user exists in database, create if not
        const [existingUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
        
        if (!existingUser && user?.email) {
          const [newUser] = await db.insert(users).values({
            id: user?.sub || crypto.randomUUID(),
            email: user?.email || '',
            name: user?.name || '',
            firstName: user?.given_name || '',
            lastName: user?.family_name || '',
            profileImageUrl: user?.picture || '',
            provider: 'auth0'
          }).returning();
          
          return res.json(newUser);
        }
        
        return res.json(existingUser || user);
      }
      
      // Fallback to session-based auth
      const user = (req as any).session?.user;
      if (user) {
        res.json(user);
      } else {
        res.status(401).json({ message: 'Not authenticated' });
      }
    } catch (error) {
      console.error('Auth me error:', error);
      res.status(500).json({ message: 'Authentication error' });
    }
  });

  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid category data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create category" });
      }
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const { search, categoryId, minPrice, maxPrice, featured, isDeal } = req.query;
      const filters = {
        search: search as string,
        categoryId: categoryId as string,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        featured: featured === 'true',
        isDeal: isDeal === 'true',
      };
      
      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/featured", async (req, res) => {
    try {
      const products = await storage.getFeaturedProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  app.get("/api/products/deals", async (req, res) => {
    try {
      const products = await storage.getDealProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching deal products:", error);
      res.status(500).json({ message: "Failed to fetch deal products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid product data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create product" });
      }
    }
  });

  // Cart operations - require authentication for persistent cart
  app.get("/api/cart", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        // Get user from database first
        const [dbUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
        if (dbUser) {
          const cartItems = await storage.getCartItems(dbUser.id);
          return res.json(cartItems);
        }
      }
      // Return empty cart for non-authenticated users
      res.json([]);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        const [dbUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
        if (dbUser) {
          const cartData = insertCartItemSchema.parse({ ...req.body, userId: dbUser.id });
          const cartItem = await storage.addToCart(cartData);
          return res.json(cartItem);
        }
      }
      // For non-authenticated users, return success and let frontend handle localStorage
      res.json({ success: true, message: "Item added to cart" });
    } catch (error) {
      console.error("Error adding to cart:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid cart data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to add to cart" });
      }
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        const { quantity } = req.body;
        const cartItem = await storage.updateCartItem(req.params.id, quantity);
        if (!cartItem) {
          return res.status(404).json({ message: "Cart item not found" });
        }
        return res.json(cartItem);
      }
      // For non-authenticated users, return success and let frontend handle localStorage
      res.json({ success: true, message: "Cart item updated" });
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        await storage.removeFromCart(req.params.id);
        return res.json({ message: "Item removed from cart" });
      }
      // For non-authenticated users, return success and let frontend handle localStorage
      res.json({ message: "Item removed from cart" });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  // Wishlist operations - require authentication for persistent wishlist
  app.get("/api/wishlist", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        const [dbUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
        if (dbUser) {
          const wishlistItems = await storage.getWishlistItems(dbUser.id);
          return res.json(wishlistItems);
        }
      }
      // Return empty wishlist for non-authenticated users
      res.json([]);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/wishlist", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        const [dbUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
        if (dbUser) {
          const wishlistData = insertWishlistItemSchema.parse({ ...req.body, userId: dbUser.id });
          const wishlistItem = await storage.addToWishlist(wishlistData);
          return res.json(wishlistItem);
        }
      }
      // For non-authenticated users, return success and let frontend handle localStorage
      res.json({ success: true, message: "Item added to wishlist" });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid wishlist data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to add to wishlist" });
      }
    }
  });

  app.delete("/api/wishlist/:productId", async (req, res) => {
    try {
      const user = (req as any).session?.user;
      if (user) {
        const [dbUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
        if (dbUser) {
          await storage.removeFromWishlist(dbUser.id, req.params.productId);
          return res.json({ message: "Item removed from wishlist" });
        }
      }
      // For non-authenticated users, return success and let frontend handle localStorage
      res.json({ message: "Item removed from wishlist" });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      res.status(500).json({ message: "Failed to remove from wishlist" });
    }
  });

  // Protected checkout route - requires authentication
  app.get("/checkout", (req, res) => {
    const user = (req as any).session?.user;
    if (!user) {
      // Store the intended destination after login
      return res.redirect('/login?returnTo=/checkout');
    }
    res.redirect('/?page=checkout');
  });

  // Orders - require authentication
  app.post("/api/orders", async (req, res) => {
    const user = (req as any).session?.user;
    if (!user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    try {
      const [dbUser] = await db.select().from(users).where(eq(users.email, user?.email || ''));
      if (!dbUser) {
        return res.status(401).json({ message: "User not found" });
      }

      const orderData = insertOrderSchema.parse({ ...req.body, userId: dbUser.id });
      const order = await storage.createOrder(orderData);
      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid order data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create order" });
      }
    }
  });

  // Razorpay API routes
  app.post("/api/create-razorpay-order", async (req, res) => {
    try {
      if (!razorpay) {
        return res.status(500).json({ message: "Razorpay not configured" });
      }

      const { amount, currency = 'INR' } = req.body;
      
      const options = {
        amount: amount * 100, // Razorpay expects amount in paise
        currency,
        receipt: `order_${Date.now()}`,
      };

      const order = await razorpay.orders.create(options);
      res.json(order);
    } catch (error) {
      console.error("Error creating Razorpay order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.post("/api/verify-razorpay-payment", async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      
      const sign = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSign = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
        .update(sign.toString())
        .digest("hex");

      if (razorpay_signature === expectedSign) {
        res.json({ success: true, message: "Payment verified successfully" });
      } else {
        res.status(400).json({ success: false, message: "Invalid signature" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Payment verification failed" });
    }
  });

  // Contact form
  app.post("/api/contact", async (req, res) => {
    try {
      const contactData = insertContactInquirySchema.parse(req.body);
      const inquiry = await storage.createContactInquiry(contactData);
      res.json(inquiry);
    } catch (error) {
      console.error("Error creating contact inquiry:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid contact data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create contact inquiry" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}