import fs from "fs";
import path from "path";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (!fs.existsSync(configPath)) {
    console.error("firebase-applet-config.json is missing!");
    process.exit(1);
  }
  const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
  const firebaseApp = initializeApp(firebaseConfig);
  const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

  const appointmentsSnap = await getDocs(collection(db, "appointments"));
  const appointments = appointmentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  console.log("Successfully fetched appointments from Firestore directly!");
  console.log("Total appointments:", appointments.length);
  console.log("Appointments keys and sample:", JSON.stringify(appointments.slice(0, 3), null, 2));
} catch (err: any) {
  console.error("Direct Firestore read failed:", err);
}
