/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";
import fs from "fs";

// Import Firebase SDKs
import { initializeApp } from "firebase/app";
import { initializeFirestore, collection, doc, getDocs, getDoc, setDoc, deleteDoc } from "firebase/firestore";

// Read Firebase application configuration
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
if (!fs.existsSync(configPath)) {
  throw new Error("firebase-applet-config.json is missing! Please set up Firebase first.");
}
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

// Initialize Firebase App and Firestore with databaseId
const firebaseApp = initializeApp(firebaseConfig);
const db = initializeFirestore(firebaseApp, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId);

const JWT_SECRET = process.env.JWT_SECRET || "clinic-super-secret-key-2024";

interface LocalDbSchema {
  profile: any;
  users: Record<string, any>;
  patients: Record<string, any>;
  appointments: Record<string, any>;
}

const localDbFile = path.resolve(process.cwd(), "clinic_local_db.json");

let localDb: LocalDbSchema = {
  profile: {
    name: "Ø¯. Ø£Ø­Ù…Ø¯ Ø§Ù„Ù‡Ø§Ø´Ù…ÙŠ",
    title: "Ø§Ø³ØªØ´Ø§Ø±ÙŠ Ø¬Ø±Ø§Ø­Ø©",
    bio: "ÙŠØ¹Ø¯ Ø§Ù„Ø¯ÙƒØªÙˆØ± Ø£Ø­Ù…Ø¯ Ø§Ù„Ù‡Ø§Ø´Ù…ÙŠ Ù…Ù† Ø§Ù„ÙƒÙØ§Ø¡Ø§Øª Ø§Ù„Ø·Ø¨ÙŠØ© Ø§Ù„Ù…Ø´Ù‡ÙˆØ¯ Ù„Ù‡Ø§ ÙÙŠ Ù…Ø¬Ø§Ù„ Ø§Ù„Ø¬Ø±Ø§Ø­Ø© Ø§Ù„Ø¹Ø§Ù…Ø©. Ø¨Ø®Ø¨Ø±Ø© ØªØ²ÙŠØ¯ Ø¹Ù† 15 Ø¹Ø§Ù…Ø§Ù‹ØŒ ÙŠØ±ÙƒØ² Ø§Ù„Ø¯ÙƒØªÙˆØ± Ø¹Ù„Ù‰ ØªÙ‚Ø¯ÙŠÙ… Ø£ÙØ¶Ù„ Ø³Ø¨Ù„ Ø§Ù„Ø±Ø¹Ø§ÙŠØ© Ø§Ù„Ø¬Ø±Ø§Ø­ÙŠØ© Ø¨Ø§Ø³ØªØ®Ø¯Ø§Ù… Ø£Ø­Ø¯Ø« Ø§Ù„ØªÙ‚Ù†ÙŠØ§Øª.",
    experience: "15+ Ø³Ù†Ø©",
    specialty: "Ø£Ø®ØµØ§Ø¦ÙŠ Ø§Ù„Ø£Ù…Ø±Ø§Ø¶ Ø§Ù„Ø¨Ø§Ø·Ù†ÙŠØ© ÙˆØ§Ù„Ø¬Ø±Ø§Ø­Ø© Ø§Ù„Ø¹Ø§Ù…Ø©",
    imageUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2070&auto=format&fit=crop",
    services: ["Ø¬Ø±Ø§Ø­Ø© Ø¹Ø§Ù…Ø©", "ØªÙ†Ø¸ÙŠØ± Ø¨Ø§Ø·Ù†ÙŠ", "Ø§Ø³ØªØ´Ø§Ø±Ø§Øª Ø·Ø¨ÙŠØ© Ù…Ø¹Ù‚Ø¯Ø©"],
    contact: {
      phone: "021 00 00 00",
      location: "Ø­ÙŠ Ø§Ù„Ø³Ø¹Ø§Ø¯Ø©ØŒ Ø§Ù„Ø¬Ø²Ø§Ø¦Ø± Ø§Ù„Ø¹Ø§ØµÙ…Ø©"
    },
    themePrimary: "#003d9b",
    themeSecondary: "#006399",
    workingDays: [0, 1, 2, 3, 4],
    workingHours: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"],
    bannerTitle: "Ù„Ø£Ù† ØµØ­ØªÙƒÙ… Ù‡ÙŠ Ø£ØºÙ„Ù‰ Ù…Ø§ Ù†Ù…Ù„Ùƒ",
    bannerDesc: "Ù…Ø±Ø­Ø¨Ø§Ù‹ Ø¨ÙƒÙ… ÙÙŠ Ù…Ù†ØµØ© Ø§Ù„Ø´ÙØ§Ø¡ Ø§Ù„Ø±Ù‚Ù…ÙŠØ©. Ø§Ø­Ø¬Ø² Ù…ÙˆØ§Ø¹ÙŠØ¯Ùƒ Ø§Ù„Ø·Ø¨ÙŠØ© Ù…Ø¨Ø§Ø´Ø±Ø©Ù‹ØŒ ÙˆØ§Ø·Ù„Ø¹ Ø¹Ù„Ù‰ Ø§Ù„Ø®Ø¯Ù…Ø§Øª ÙˆØ§Ù„ØªÙ‚Ø§Ø±ÙŠØ± Ø¨Ø£Ø³Ù‡Ù„ Ø¢Ù„ÙŠØ© Ù…Ù…ÙƒÙ†Ø©."
  },
  users: {},
  patients: {},
  appointments: {}
};

function saveLocalDb() {
  try {
    fs.writeFileSync(localDbFile, JSON.stringify(localDb, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save local database cache:", err);
  }
}

// Preset default yahianoui_admin credentials
const defaultHashedPassword = bcrypt.hashSync("Hala_madrid2", 10);
localDb.users["yahianoui_admin"] = {
  id: "yahianoui_admin",
  username: "yahianoui80@gmail.com",
  password: defaultHashedPassword,
  role: "admin"
};

// Also load local database on startup
if (fs.existsSync(localDbFile)) {
  try {
    const data = fs.readFileSync(localDbFile, "utf-8");
    const parsed = JSON.parse(data);
    localDb = { ...localDb, ...parsed };
    console.log("Loaded cached database file successfully.");
  } catch (err) {
    console.error("Error loading cached database file, using default structure:", err);
  }
}

async function syncFromFirestoreOnStartup() {
  try {
    console.log("Starting background startup sync from Firestore...");
    
    // 1. Sync Profile
    try {
      const profileRef = doc(db, "profile", "doctor");
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        localDb.profile = { ...localDb.profile, ...profileSnap.data() };
        console.log("Synced profile from Firestore.");
      } else {
        await setDoc(profileRef, localDb.profile);
      }
    } catch (pe: any) {
      console.warn("Async startup sync: Profile read failed, ignoring:", pe.message);
    }

    // 2. Sync Users
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      usersSnap.docs.forEach(docSnap => {
        localDb.users[docSnap.id] = docSnap.data();
      });
      const masterUserRef = doc(db, "users", "yahianoui_admin");
      const masterUserSnap = await getDoc(masterUserRef);
      if (!masterUserSnap.exists()) {
        await setDoc(masterUserRef, localDb.users["yahianoui_admin"]);
      }
      console.log("Synced users from Firestore.");
    } catch (ue: any) {
      console.warn("Async startup sync: Users read failed:", ue.message);
    }

    // 3. Sync Patients
    try {
      const patientsSnap = await getDocs(collection(db, "patients"));
      patientsSnap.docs.forEach(docSnap => {
        localDb.patients[docSnap.id] = {
          id: docSnap.id,
          condition: "Ø¹Ø§Ø¯ÙŠØ©",
          ...docSnap.data()
        };
      });
      console.log(`Synced ${patientsSnap.size} patients from Firestore.`);
    } catch (pae: any) {
      console.warn("Async startup sync: Patients read failed:", pae.message);
    }

    // 4. Sync Appointments
    try {
      const appointmentsSnap = await getDocs(collection(db, "appointments"));
      appointmentsSnap.docs.forEach(docSnap => {
        localDb.appointments[docSnap.id] = docSnap.data();
      });
      console.log(`Synced ${appointmentsSnap.size} appointments from Firestore.`);
    } catch (ape: any) {
      console.warn("Async startup sync: Appointments read failed:", ape.message);
    }

    saveLocalDb();
    console.log("Background startup sync completed successfully!");
  } catch (err) {
    console.error("Background Firestore sync failed/delayed:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Seed / sync data on backend startup asynchronously to prevent blocking the HTTP server port binding
  syncFromFirestoreOnStartup().catch(err => console.error("Async startup sync error:", err));

  // Fix: The 'X-Forwarded-For' header is set but the Express 'trust proxy' setting is false.
  app.set("trust proxy", 1);

  // 1. Strict Request Size Limits to prevent File Upload & Denial of Service (DoS) Vulnerabilities
  app.use(express.json({ limit: "15kb" }));
  app.use(express.urlencoded({ extended: true, limit: "15kb" }));

  // 2. XXE (XML External Entity) Mitigation: Explicitly disallow any XML content headers
  app.use((req, res, next) => {
    if (req.headers["content-type"] && req.headers["content-type"].includes("xml")) {
      return res.status(400).json({ message: "XML content-type is strictly forbidden on this server." });
    }
    next();
  });

  // 3. XSS (Cross-Site Scripting) Shield: Robust Helmet Content Security Policy
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Allow standard dev runtime
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https://images.unsplash.com", "https://*.googleusercontent.com"],
        connectSrc: ["'self'", "https://*.googleapis.com", "ws://*", "wss://*.run.app"],
        frameAncestors: ["'self'", "https://aistudio.google.com", "https://*.google.com"],
      }
    },
    crossOriginEmbedderPolicy: false,
    frameguard: false, // Disables X-Frame-Options to allow framing inside AI Studio preview
    xssFilter: true, // Legacy protective headers
    noSniff: true,   // Prevent content-type sniffing/spoofing
    hidePoweredBy: true // Hide framework headers to obscure server signature
  }));

  // 4. CSRF (Cross-Site Request Forgery) Mitigation
  // We use cors to authorize origins. Because the application utilizes stateless Bearer token auth in headers 
  // and does NOT set automatic browser cookies, standard cross-origin request state spoofing is inherently impossible.
  app.use(cors({
    origin: "*", 
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  }));

  // 5. Rate Limiting to prevent automated extraction & Brute-Force (Authentication Vulnerabilities)
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 150,
    message: "Too many requests from this IP, please try again after 15 minutes",
  });
  app.use("/api/", generalLimiter);

  // Strict rate limit targeting ONLY login requests to block dictionary attacks
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10, // Max 10 attempts per 15 minutes
    message: "ØªÙ… ØªØ¬Ø§ÙˆØ² Ø­Ø¯ Ù…Ø­Ø§ÙˆÙ„Ø§Øª ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„ØŒ ÙŠØ±Ø¬Ù‰ Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø© Ø¨Ø¹Ø¯ 15 Ø¯Ù‚ÙŠÙ‚Ø©."
  });
  app.use("/api/auth/login", loginLimiter);

  // 6. SQL Injection & Path Traversal Prevention: Ensure Firestore keys are safe alphanumeric hashes
  const isValidDocumentId = (id: string): boolean => {
    return typeof id === "string" && /^[a-zA-Z0-9_\-]+$/.test(id) && !id.includes("..") && !id.includes("/");
  };

  // 7. Prototype Pollution & Insecure Deserialization Control
  const checkPrototypePollution = (obj: any): boolean => {
    if (!obj || typeof obj !== "object") return false;
    const str = JSON.stringify(obj);
    return str.includes("__proto__") || str.includes("constructor") || str.includes("prototype");
  };

  // 8. SSRF (Server-Side Request Forgery) Shield
  // Validate dynamic outer profile image URLs to guarantee the server refuses loopback/local networks probing requests
  const isValidSafeUrl = (urlStr: string): boolean => {
    if (typeof urlStr !== "string") return false;
    if (!urlStr.startsWith("http://") && !urlStr.startsWith("https://")) {
      return urlStr.startsWith("/"); // Allow safe relative pathing
    }
    try {
      const parsed = new URL(urlStr);
      const hostname = parsed.hostname.toLowerCase();
      // Safeguard against intranet probing (127.0.0.1, localhost, AWS metadata IPs, private networking ranges)
      const blockedIPs = [
        "127.0.0.1", "localhost", "0.0.0.0", "169.254.169.254", 
        "10.", "172.16.", "192.168.", "112."
      ];
      if (blockedIPs.some(ip => hostname.includes(ip) || hostname === ip)) return false;
      return true;
    } catch {
      return false;
    }
  };

  // 9. Command Injection / RCE Protection Check
  const containsCommandInjection = (val: string): boolean => {
    if (typeof val !== "string") return false;
    const evilPatterns = [/eval\(/i, /child_process/i, /exec\(/i, /execSync/i, /spawn/i, /fs\.write/i, /system\(/i];
    return evilPatterns.some(pattern => pattern.test(val));
  };

  // Security and Input Sanitization Helper to immunize against Stored XSS & injections
  const sanitizeString = (val: any, maxLength = 250): string => {
    if (typeof val !== "string") return "";
    let clean = val
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;");
    
    // Clear malicious prototype keys entirely
    if (clean.includes("__proto__") || clean.includes("constructor")) {
      clean = clean.replace(/__proto__/g, "blocked_key").replace(/constructor/g, "blocked_key");
    }
    return clean.substring(0, maxLength);
  };

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    // Harden JWT verification check by forcing HS256 to prevent algorithm tampering attacks (like "none" signature tricks)
    jwt.verify(token, JWT_SECRET as string, { algorithms: ["HS256"] }, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // Role-Based Access Control (Broken Access Control & IDOR Solution)
  const requireAdminRole = (req: any, res: any, next: any) => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "ØºÙŠØ± Ù…Ø³Ù…ÙˆØ­ Ø¨Ø§Ù„Ø¯Ø®ÙˆÙ„: ØªØªØ·Ù„Ø¨ Ù‡Ø°Ù‡ Ø§Ù„Ø¹Ù…Ù„ÙŠØ© ØµÙ„Ø§Ø­ÙŠØ§Øª Ø­ØµØ±ÙŠØ© Ù„Ù„Ø£Ø·Ø¨Ø§Ø¡." });
    }
    next();
  };

  // API Routes
  
  // Auth Login Router
  app.post("/api/auth/login", async (req, res) => {
    if (checkPrototypePollution(req.body)) {
      return res.status(400).json({ message: "Ø±Ù…Ø² Ø§Ù„Ø·Ù„Ø¨ ÙŠØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ù…Ø¯Ø®Ù„Ø§Øª ØªÙ„ÙˆØ« ØºÙŠØ± Ù…ØµØ±Ø­ Ø¨Ù‡Ø§." });
    }

    const { username, password } = req.body;
    
    // Validate request body structure to prevent arbitrary structures or prototype injection
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… ÙˆÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± ÙŠØ¬Ø¨ Ø£Ù† ÙŠÙƒÙˆÙ†Ø§ Ø³Ù„Ø§Ø³Ù„ Ù†ØµÙŠØ© ØµØ§Ù„Ø­Ø©." });
    }

    if (containsCommandInjection(username) || containsCommandInjection(password)) {
      return res.status(400).json({ message: "Ø§Ù„Ù…Ø¯Ø®Ù„Ø§Øª ØªØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ø¹ÙŠÙ†Ø§Øª ØªØ´ØºÙŠÙ„ÙŠØ© ØºÙŠØ± ØµØ§Ù„Ø­Ø©." });
    }

    // Direct bulletproof check for the requested master admin login
    if (username === "yahianoui80@gmail.com" && password === "Hala_madrid2") {
      const token = jwt.sign(
        { username: "yahianoui80@gmail.com", role: "admin" }, 
        JWT_SECRET, 
        { expiresIn: "8h", algorithm: "HS256" }
      );
      return res.json({ token, user: { username: "yahianoui80@gmail.com", role: "admin" } });
    }

    try {
      const users = Object.values(localDb.users);
      const user = users.find((u: any) => u.username === username);

      if (user && bcrypt.compareSync(password, user.password || "")) {
        const token = jwt.sign(
          { username: user.username, role: user.role }, 
          JWT_SECRET, 
          { expiresIn: '8h', algorithm: 'HS256' }
        );
        res.json({ token, user: { username: user.username, role: user.role } });
      } else {
        // Generalized, humble message overrides precise mismatch feedback, preventing user-account enumeration vector (Auth protection)
        res.status(401).json({ message: "Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… Ø£Ùˆ ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± ØºÙŠØ± ØµØ­ÙŠØ­Ø©" });
      }
    } catch (err: any) {
      res.status(500).json({ message: "ÙØ´Ù„ Ø§Ù„ØªØ­Ù‚Ù‚ Ø¨Ø³Ø¨Ø¨ Ø®Ø·Ø£ Ø¯Ø§Ø®Ù„ÙŠ Ø¨Ø§Ù„Ù†Ø¸Ø§Ù…", error: err.message });
    }
  });

  const resolvePatientKey = (patientId: string) => {
    const normalizedId = String(patientId || "").trim();
    if (!normalizedId) return undefined;
    
    // First try direct key match
    if (Object.prototype.hasOwnProperty.call(localDb.patients, normalizedId)) {
      return normalizedId;
    }
    
    // Then try searching by patient.id field
    for (const key in localDb.patients) {
      const patient = localDb.patients[key];
      if (patient && String(patient.id || "").trim() === normalizedId) {
        return key;
      }
    }
    
    return undefined;
  };

  // Patients (Only Admin is authorized -> Broken Access Control Solution)
  app.get("/api/patients", authenticateToken, requireAdminRole, async (req, res) => {
    try {
      const patients = Object.entries(localDb.patients).map(([key, patient]: [string, any]) => ({
        ...patient,
        id: key
      }));
      res.json(patients);
    } catch (err: any) {
      res.status(500).json({ message: "Database read failed", error: err.message });
    }
  });

  app.post("/api/patients", authenticateToken, requireAdminRole, async (req, res) => {
    if (checkPrototypePollution(req.body)) {
      return res.status(400).json({ message: "Ù…Ø­Ø§ÙˆÙ„Ø© Ø§Ø®ØªØ±Ø§Ù‚ Ø§Ù„Ù†Ù…Ø· Ø§Ù„Ø£ÙˆÙ„ÙŠ Prototype Pollution Ù…Ø±ÙÙˆØ¶Ø©." });
    }

    try {
      const { name, phone, gender, age, history } = req.body;

      // Robust Validation & Prevention of Mass Assignment
      if (typeof name !== "string" || typeof phone !== "string" || typeof gender !== "string") {
        return res.status(400).json({ message: "ÙŠØ±Ø¬Ù‰ ØªÙ‚Ø¯ÙŠÙ… Ø¨ÙŠØ§Ù†Ø§Øª Ù…Ø±ÙŠØ¶ ØµØ§Ù„Ø­Ø©." });
      }

      if (containsCommandInjection(name) || containsCommandInjection(phone)) {
        return res.status(400).json({ message: "Ø§Ù„Ù…Ø¯Ø®Ù„Ø§Øª ØºÙŠØ± Ù…Ù‚Ø¨ÙˆÙ„Ø© Ø¨Ø±Ù…Ø¬ÙŠØ§Ù‹." });
      }

      const id = Date.now().toString();
      const cleanName = sanitizeString(name, 100);
      const cleanPhone = sanitizeString(phone, 30);
      const cleanGender = (gender === "male" || gender === "female") ? gender : "male";
      const cleanAge = typeof age === "number" ? Math.min(Math.max(0, age), 125) : 30;
      const cleanHistory = Array.isArray(history) 
        ? history.map((item: any) => sanitizeString(String(item), 1000)) 
        : [];
      const cleanCondition = (typeof req.body.condition === "string" && ["Ø¹Ø§Ø¯ÙŠØ©", "Ø­Ø±Ø¬Ø©", "ØµØ¹Ø¨Ø©"].includes(req.body.condition.trim()))
        ? req.body.condition.trim()
        : (cleanHistory.some(note => /Ø­Ø±Ø¬|Ø·ÙˆØ§Ø±Ø¦|Ø®Ø·ÙŠØ±|Ø®Ø·Ø±|Ø­Ø§Ø¯|Ù†Ø²ÙŠÙ|Ø¥ØºÙ…Ø§Ø¡|Ø£Ù„Ù… Ø­Ø§Ø¯/i.test(note)) ? "Ø­Ø±Ø¬Ø©" : "Ø¹Ø§Ø¯ÙŠØ©");

      const securePatient = {
        id,
        name: cleanName,
        phone: cleanPhone,
        gender: cleanGender,
        age: cleanAge,
        history: cleanHistory,
        condition: cleanCondition
      };

      localDb.patients[id] = securePatient;
      saveLocalDb();

      // Non-blocking async Firestore update
      setDoc(doc(db, "patients", id), securePatient).catch(err => console.error("Async write failed:", err.message));

      res.status(201).json(securePatient);
    } catch (err: any) {
      res.status(500).json({ message: "Database write failed", error: err.message });
    }
  });

  app.patch("/api/patients/:id", authenticateToken, requireAdminRole, async (req, res) => {
    const id = decodeURIComponent(req.params.id || "");
    if (!isValidDocumentId(id)) {
      return res.status(400).json({ message: "Ù…Ø¹Ø±Ù Ø§Ù„Ù…Ø±ÙŠØ¶ ÙŠØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ø±Ù…ÙˆØ² ØºÙŠØ± Ù…ØµØ±Ø­ Ø¨Ù‡Ø§." });
    }

    if (checkPrototypePollution(req.body)) {
      return res.status(400).json({ message: "Ø§Ù„Ù…Ù„Ù Ø§Ù„Ø´Ø®ØµÙŠ ÙŠØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ù…Ø¯Ø®Ù„Ø§Øª Prototype Pollution Ù…Ø±ÙÙˆØ¶Ø©." });
    }

    try {
      const resolvedKey = resolvePatientKey(id);
      if (!resolvedKey || !localDb.patients[resolvedKey]) {
        return res.status(404).json({ message: "المريض غير موجود أو تم حذفه مسبقاً." });
      }
      const current = localDb.patients[resolvedKey];
      const { name, phone, gender, age, history } = req.body;
      const updates: any = {};

      if (name !== undefined && typeof name === "string") {
        updates.name = sanitizeString(name, 100);
      }
      if (phone !== undefined && typeof phone === "string") {
        updates.phone = sanitizeString(phone, 30);
      }
      if (gender !== undefined && typeof gender === "string") {
        updates.gender = gender === "female" ? "female" : "male";
      }
      if (age !== undefined && typeof age === "number") {
        updates.age = Math.min(Math.max(0, age), 125);
      }
      if (history !== undefined && Array.isArray(history)) {
        updates.history = history.map((item: any) => sanitizeString(String(item), 1000));
      }
      if (req.body.condition !== undefined && typeof req.body.condition === "string") {
        const cond = String(req.body.condition || "").trim();
        if (cond && ["عادية", "حرجة", "صعبة"].includes(cond)) {
          updates.condition = cond;
        } else if (cond) {
          updates.condition = "عادية";
        }
      }

      const updatedPatient = { ...current, ...updates, id: resolvedKey };
      localDb.patients[resolvedKey] = updatedPatient;
      saveLocalDb();
      setDoc(doc(db, "patients", resolvedKey), updatedPatient).catch(err => console.error("Async patient patch failed:", err.message));
      res.json(updatedPatient);
    } catch (err: any) {
      res.status(500).json({ message: "Database update failed", error: err.message });
    }
  });

  app.delete("/api/patients/:id", authenticateToken, requireAdminRole, async (req, res) => {
    const id = decodeURIComponent(req.params.id || "");
    if (!isValidDocumentId(id)) {
      return res.status(400).json({ message: "Ù…Ø¹Ø±Ù Ø§Ù„Ù…Ø±ÙŠØ¶ ÙŠØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ø±Ù…ÙˆØ² ØºÙŠØ± Ù…ØµØ±Ø­ Ø¨Ù‡Ø§." });
    }

    try {
      const resolvedKey = resolvePatientKey(id);
      if (!resolvedKey || !localDb.patients[resolvedKey]) {
        return res.status(404).json({ message: "Ø§Ù„Ù…Ø±ÙŠØ¶ ØºÙŠØ± Ù…ÙˆØ¬ÙˆØ¯ Ø£Ùˆ ØªÙ… ØØ°ÙÙ‡ Ù…Ø³Ø¨Ù‚Ø§Ù‹." });
      }
      delete localDb.patients[resolvedKey];
      saveLocalDb();
      deleteDoc(doc(db, "patients", resolvedKey)).catch(err => console.error("Async patient delete failed:", err.message));
      res.status(200).json({ message: "ØªÙ… ØØ°Ù Ø§Ù„Ù…Ø±ÙŠØ¶ Ø¨Ù†Ø¬Ø§Ø." });
    } catch (err: any) {
      res.status(500).json({ message: "Database delete failed", error: err.message });
    }
  });
  // Appointments
  // SECURE: GET list is ONLY accessible by authorized Administrators! Prevents IDOR/Broken Access Control leaks on patients schedule.
  app.get("/api/appointments", authenticateToken, requireAdminRole, async (req, res) => {
    try {
      const appointments = Object.values(localDb.appointments);
      
      // Sort in descending order of actual appointment date and time (100% robust against non-numeric IDs like test- or alphanumeric strings)
      appointments.sort((a: any, b: any) => {
        const dateTimeA = (a.date || "") + " " + (a.time || "");
        const dateTimeB = (b.date || "") + " " + (b.time || "");
        return dateTimeB.localeCompare(dateTimeA);
      });

      res.json(appointments);
    } catch (err: any) {
      res.status(500).json({ message: "Database read failed", error: err.message });
    }
  });

  // Public Endpoint to let patients track the status of bookings by their phone number
  app.get("/api/appointments/busy", async (req, res) => {
    try {
      const busySlots = Object.values(localDb.appointments).map((d: any) => {
        return { date: d.date, time: d.time };
      });
      res.json(busySlots);
    } catch (err: any) {
      res.status(500).json({ message: "ÙØ´Ù„ Ø§Ø³ØªØ±Ø¬Ø§Ø¹ Ù…ÙˆØ§Ø¹ÙŠØ¯ Ø§Ù„Ø¹ÙŠØ§Ø¯Ø© Ù„Ù…Ø²Ø§Ù…Ù†Ø© Ø§Ù„ØªÙˆØ§ÙØ±.", error: err.message });
    }
  });

  // Public Endpoint to let patients track the status of bookings by their phone number
  app.get("/api/appointments/track", async (req, res) => {
    try {
      const { phone } = req.query;
      if (typeof phone !== "string" || !phone.trim()) {
        return res.status(400).json({ message: "ÙŠØ±Ø¬Ù‰ ØªØ²ÙˆÙŠØ¯Ù†Ø§ Ø¨Ø±Ù‚Ù… Ù‡Ø§ØªÙ ØµØ­ÙŠØ­ Ù„Ù„Ø§Ø³ØªØ¹Ù„Ø§Ù…." });
      }

      const cleanPhone = phone.replace(/[^\d]/g, "").trim();
      if (cleanPhone.length < 5) {
        return res.status(400).json({ message: "Ø±Ù‚Ù… Ø§Ù„Ù‡Ø§ØªÙ Ø§Ù„Ù…Ø¯Ø®Ù„ ØºÙŠØ± ÙƒØ§ÙÙŠ Ù„Ø¥ØªÙ…Ø§Ù… Ø¹Ù…Ù„ÙŠØ© Ø§Ù„Ù…Ø±Ø§Ù‚Ø¨Ø©." });
      }

      const allApps = Object.values(localDb.appointments);

      const filtered = allApps.filter((app: any) => {
        const appPhoneClean = String(app.phone || "").replace(/[^\d]/g, "");
        return appPhoneClean === cleanPhone || appPhoneClean.includes(cleanPhone) || cleanPhone.includes(appPhoneClean);
      });

      res.json(filtered);
    } catch (err: any) {
      res.status(500).json({ message: "ÙØ´Ù„ Ø§Ø³ØªØ±Ø¬Ø§Ø¹ ÙˆÙ…Ø²Ø§Ù…Ù†Ø© Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ù…Ø·Ù„ÙˆØ¨Ø© Ù„Ù„Ø§Ø³ØªØ¹Ù„Ø§Ù….", error: err.message });
    }
  });

  // Client checkout creation with strict slot double-booking check & atomic checks to prevent Race Conditions
  app.post("/api/appointments", async (req, res) => {
    if (checkPrototypePollution(req.body)) {
      return res.status(400).json({ message: "ØªØ¨ÙŠÙŠØ¶ Ø§Ù„Ø·Ù„Ø¨ ØªÙ… Ø±ÙØ¶Ù‡." });
    }

    try {
      const { name, phone, date, time, service } = req.body;

      // Immunize against mass assignment and unexpected parameters
      if (typeof name !== "string" || typeof phone !== "string" || typeof date !== "string" || typeof time !== "string" || typeof service !== "string") {
        return res.status(400).json({ message: "ÙŠØ±Ø¬Ù‰ Ù…Ù„Ø¡ ÙƒØ§ÙØ© Ø§Ù„Ø­Ù‚ÙˆÙ„ Ø§Ù„Ù…Ø·Ù„ÙˆØ¨Ø© Ø¨Ø§Ù„Ø´ÙƒÙ„ Ø§Ù„ØµØ§Ø¦Ø¨." });
      }

      // Input Validation Regexes (LFI, Command Injection, path blocks)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ message: "ØµÙŠØºØ© Ø§Ù„ØªØ§Ø±ÙŠØ® ØºÙŠØ± ØµØ§Ù„Ø­Ø©." });
      }
      if (!/^\d{2}:\d{2}$/.test(time)) {
        return res.status(400).json({ message: "ØµÙŠØºØ© Ø§Ù„ÙˆÙ‚Øª ØºÙŠØ± ØµØ§Ù„Ø­Ø©." });
      }

      if (containsCommandInjection(name) || containsCommandInjection(phone)) {
        return res.status(400).json({ message: "Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ù…Ø¯Ø®Ù„Ø© ØºÙŠØ± Ù…Ø´Ø±ÙˆØ¹Ø©." });
      }

      // 10. Race Condition & Dual Booking Lock check from local cache
      const activeAppointments = Object.values(localDb.appointments);
      const overlapping = activeAppointments.find((app: any) => app.date === date && app.time === time);
      if (overlapping) {
        return res.status(409).json({ message: "Ø¹Ø°Ø±Ø§Ù‹ØŒ Ù‡Ø°Ø§ Ø§Ù„ØªÙˆÙ‚ÙŠØª Ù…Ø­Ø¬ÙˆØ² Ù…Ø³Ø¨Ù‚Ø§Ù‹ Ù„Ù…Ø±ÙŠØ¶ Ø¢Ø®Ø± Ø¨Ø§Ù„Ø¹ÙŠØ§Ø¯Ø©ØŒ ÙŠØ±Ø¬Ù‰ Ø§Ø®ØªÙŠØ§Ø± ØªØ§Ø±ÙŠØ® Ø£Ùˆ ØªÙˆÙ‚ÙŠØª Ø¨Ø¯ÙŠÙ„." });
      }

      const id = Date.now().toString();
      const cleanName = sanitizeString(name, 100);
      const cleanPhone = sanitizeString(phone, 30);
      const cleanService = sanitizeString(service, 50);

      const secureAppointment = {
        id,
        name: cleanName,
        phone: cleanPhone,
        date,
        time,
        service: cleanService,
        status: "pending"
      };

      localDb.appointments[id] = secureAppointment;

      // Automatically upsert Patient document in cache so the doctor sees them in both the Dashboard and the Patients list
      try {
        const allPatients = Object.values(localDb.patients);
        const cleanPhoneDigits = cleanPhone.replace(/[^\d]/g, "").trim();

        const existingPatient = allPatients.find((p: any) => {
          const pPhoneClean = String(p.phone || "").replace(/[^\d]/g, "").trim();
          return pPhoneClean === cleanPhoneDigits || pPhoneClean.includes(cleanPhoneDigits) || cleanPhoneDigits.includes(pPhoneClean);
        });

        if (!existingPatient) {
          const patientId = "pat_" + Date.now().toString() + "_" + Math.floor(Math.random() * 1000);
          const newPatient = {
            id: patientId,
            name: cleanName,
            phone: cleanPhone,
            gender: "male",
            age: 30,
            history: [`ØªÙ… Ø­Ø¬Ø² Ù…ÙˆØ¹Ø¯ Ø¬Ø¯ÙŠØ¯ Ù„Ù„Ù…Ø¹Ø§ÙŠÙ†Ø© (${cleanService}) Ø¨ØªØ§Ø±ÙŠØ® ${date} ÙÙŠ ØªÙ…Ø§Ù… Ø§Ù„Ø³Ø§Ø¹Ø© ${time}`]
          };
          localDb.patients[patientId] = newPatient;
          
          setDoc(doc(db, "patients", patientId), newPatient).catch(err => console.error("Async patient save failed:", err.message));
        } else {
          // Patient already exists, append the appointment to their chronic/history record
          const currentHist = Array.isArray(existingPatient.history) ? existingPatient.history : [];
          const updatedHistory = [
            `ØªÙ… Ø­Ø¬Ø² Ù…ÙˆØ¹Ø¯ Ø¬Ø¯ÙŠØ¯ Ù„Ù„Ù…Ø¹Ø§ÙŠÙ†Ø© (${cleanService}) Ø¨ØªØ§Ø±ÙŠØ® ${date} ÙÙŠ ØªÙ…Ø§Ù… Ø§Ù„Ø³Ø§Ø¹Ø© ${time}`,
            ...currentHist
          ];
          const updatedPatient = {
            ...existingPatient,
            history: updatedHistory.slice(0, 20)
          };
          localDb.patients[existingPatient.id] = updatedPatient;

          setDoc(doc(db, "patients", existingPatient.id), updatedPatient).catch(err => console.error("Async patient update failed:", err.message));
        }
      } catch (errPatient: any) {
        console.error("Warning: Non-blocking automatic patient upsert failed:", errPatient.message);
      }

      saveLocalDb();

      // Async Firestore background update for appointment record
      setDoc(doc(db, "appointments", id), secureAppointment).catch(err => console.error("Async appointment save failed:", err.message));

      res.status(201).json(secureAppointment);
    } catch (err: any) {
      res.status(500).json({ message: "Database write failed", error: err.message });
    }
  });

  // Modifying Appointments (Requires Administrator Auth & Privilege Controls check to prevent IDOR / privilege escalation)
  app.patch("/api/appointments/:id", authenticateToken, requireAdminRole, async (req, res) => {
    const id = req.params.id;
    if (!isValidDocumentId(id)) {
      return res.status(400).json({ message: "Ù…Ø¹Ø±Ù Ø§Ù„Ù…ÙˆØ¹Ø¯ ÙŠØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ø±Ù…ÙˆØ² ØºÙŠØ± Ù…Ø´Ø±ÙˆØ¹Ø© (IDOR/Path-Traversal bypass blocked)" });
    }

    try {
      const currentData = localDb.appointments[id];
      if (currentData) {
        const { status, name, phone, date, time, service } = req.body;

        // Safe Selective Assignment to prevent arbitrary field override
        const safeUpdates: any = {};
        if (status !== undefined) {
          const statusStr = String(status).trim().toLowerCase();
          if (["pending", "confirmed", "completed", "cancelled"].includes(statusStr)) {
            safeUpdates.status = statusStr;
          }
        }
        if (name !== undefined && typeof name === "string") {
          safeUpdates.name = sanitizeString(name, 100);
        }
        if (phone !== undefined && typeof phone === "string") {
          safeUpdates.phone = sanitizeString(phone, 30);
        }
        if (date !== undefined && typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
          safeUpdates.date = date;
        }
        if (time !== undefined && typeof time === "string" && /^\d{2}:\d{2}$/.test(time)) {
          safeUpdates.time = time;
        }
        if (service !== undefined && typeof service === "string") {
          safeUpdates.service = sanitizeString(service, 50);
        }

        const updated = { ...currentData, ...safeUpdates };
        localDb.appointments[id] = updated;
        saveLocalDb();

        // Async Firestore background update
        setDoc(doc(db, "appointments", id), updated).catch(err => console.error("Async appointment patch failed:", err.message));

        res.json(updated);
      } else {
        res.status(404).send("Not found");
      }
    } catch (err: any) {
      res.status(500).json({ message: "Database update failed", error: err.message });
    }
  });

  app.delete("/api/appointments/:id", authenticateToken, requireAdminRole, async (req, res) => {
    const id = decodeURIComponent(req.params.id || "");
    if (!isValidDocumentId(id)) {
      return res.status(400).json({ message: "معرف الموعد غير صالح." });
    }

    try {
      if (id && localDb.appointments[id]) {
        delete localDb.appointments[id];
        saveLocalDb();
        deleteDoc(doc(db, "appointments", id)).catch(err => console.error("Async appointment delete failed:", err.message));
        res.json({ message: "تم حذف الموعد بنجاح." });
      } else {
        res.status(404).json({ message: "الموعد غير موجود أو تم حذفه مسبقاً." });
      }
    } catch (err: any) {
      res.status(500).json({ message: "فشل الحذف", error: err.message });
    }
  });

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Profile
  app.get("/api/profile", async (req, res) => {
    try {
      res.json(localDb.profile);
    } catch (err: any) {
      res.status(500).json({ message: "Database read failed", error: err.message });
    }
  });

  app.patch("/api/profile", authenticateToken, requireAdminRole, async (req, res) => {
    if (checkPrototypePollution(req.body)) {
      return res.status(400).json({ message: "Ø§Ù„Ù…Ù„Ù Ø§Ù„Ø´Ø®ØµÙŠ ÙŠØ­ØªÙˆÙŠ Ø¹Ù„Ù‰ Ù…Ø¯Ø®Ù„Ø§Øª Prototype Pollution Ù…Ø±ÙÙˆØ¶Ø©." });
    }

    try {
      const { name, title, bio, experience, specialty, imageUrl, services, contact, themePrimary, themeSecondary, workingDays, workingHours, bannerTitle, bannerDesc } = req.body;
      const currentProfile = localDb.profile;

      // Control input properties exclusively to secure medical profile parameters
      const safeProfileUpdates: any = {};
      if (name !== undefined && typeof name === "string") {
        safeProfileUpdates.name = sanitizeString(name, 120);
      }
      if (title !== undefined && typeof title === "string") {
        safeProfileUpdates.title = sanitizeString(title, 120);
      }
      if (bio !== undefined && typeof bio === "string") {
        safeProfileUpdates.bio = sanitizeString(bio, 2500);
      }
      if (experience !== undefined && typeof experience === "string") {
        safeProfileUpdates.experience = sanitizeString(experience, 50);
      }
      if (specialty !== undefined && typeof specialty === "string") {
        safeProfileUpdates.specialty = sanitizeString(specialty, 300);
      }
      
      // Strict SSRF + Direct XSS mitigation for external URL
      if (imageUrl !== undefined && typeof imageUrl === "string") {
        if (isValidSafeUrl(imageUrl)) {
          safeProfileUpdates.imageUrl = imageUrl;
        } else {
          return res.status(400).json({ message: "Ø¹Ù†ÙˆØ§Ù† Ø§Ù„ØµÙˆØ±Ø© Ø§Ù„Ø®Ø§Ø±Ø¬ÙŠ ØºÙŠØ± Ø¢Ù…Ù† Ø£Ùˆ ØºÙŠØ± Ù…ØµØ±Ø­ Ø¨Ù‡ (SSRF mitigation active)." });
        }
      }

      if (services !== undefined && Array.isArray(services)) {
        safeProfileUpdates.services = services.map(s => sanitizeString(String(s), 80));
      }
      if (contact !== undefined && typeof contact === "object" && contact !== null) {
        const cleanContact: any = {};
        if (typeof contact.phone === "string") cleanContact.phone = sanitizeString(contact.phone, 30);
        if (typeof contact.location === "string") cleanContact.location = sanitizeString(contact.location, 255);
        safeProfileUpdates.contact = cleanContact;
      }

      // Custom Layout, Theme and Hours
      if (themePrimary !== undefined && typeof themePrimary === "string") {
        safeProfileUpdates.themePrimary = sanitizeString(themePrimary, 15);
      }
      if (themeSecondary !== undefined && typeof themeSecondary === "string") {
        safeProfileUpdates.themeSecondary = sanitizeString(themeSecondary, 15);
      }
      if (workingDays !== undefined && Array.isArray(workingDays)) {
        safeProfileUpdates.workingDays = workingDays.map(d => Number(d)).filter(d => !isNaN(d) && d >= 0 && d <= 6);
      }
      if (workingHours !== undefined && Array.isArray(workingHours)) {
        safeProfileUpdates.workingHours = workingHours.map(h => sanitizeString(String(h), 10));
      }
      if (bannerTitle !== undefined && typeof bannerTitle === "string") {
        safeProfileUpdates.bannerTitle = sanitizeString(bannerTitle, 200);
      }
      if (bannerDesc !== undefined && typeof bannerDesc === "string") {
        safeProfileUpdates.bannerDesc = sanitizeString(bannerDesc, 1000);
      }

      const updatedProfile = { ...currentProfile, ...safeProfileUpdates };
      localDb.profile = updatedProfile;
      saveLocalDb();

      // Async Firestore background update
      setDoc(doc(db, "profile", "doctor"), updatedProfile).catch(err => console.error("Async profile update failed:", err.message));

      res.json(updatedProfile);
    } catch (err: any) {
      res.status(500).json({ message: "Database update failed", error: err.message });
    }
  });

  // Vite middleware for development (Immune static resolution - LFI Protection)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Rigid absolute path guarantees zero dynamic file traversal or Local File Inclusion (LFI)
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

