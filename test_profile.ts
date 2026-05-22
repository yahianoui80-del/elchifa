try {
  const res = await fetch("http://localhost:3000/api/profile");
  console.log("Status:", res.status);
  const data = await res.json();
  console.log("Profile Data:", JSON.stringify(data, null, 2));
} catch (err: any) {
  console.error("Profile api request failed:", err);
}
