import fs from "fs";
import path from "path";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDocs } from "firebase/firestore";

try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
  console.log("Firebase config loaded:", firebaseConfig);

  const firebaseApp = initializeApp(firebaseConfig);
  const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

  console.log("Testing firestore write...");
  const id = "test-" + Date.now();
  await setDoc(doc(db, "appointments", id), {
    id,
    name: "تجربة فحص",
    phone: "0550123456",
    date: "2026-05-20",
    time: "10:30",
    service: "General",
    status: "confirmed"
  });
  console.log("Firestore write succeeded!");

  console.log("Testing firestore read...");
  const snap = await getDocs(collection(db, "appointments"));
  console.log("Read succeeded, found docs:", snap.docs.length);

} catch (err: any) {
  console.error("FIRESTORE TEST FAILED:", err);
}
