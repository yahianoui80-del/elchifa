const loginPayload = {
  username: "yahianoui80@gmail.com",
  password: "Hala_madrid2"
};

try {
  const loginRes = await fetch("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(loginPayload)
  });
  console.log("Login HTTP Status:", loginRes.status);
  const loginData = await loginRes.json();
  console.log("Login Response:", JSON.stringify(loginData, null, 2));

  if (loginData.token) {
    const appRes = await fetch("http://localhost:3000/api/appointments", {
      headers: { "Authorization": `Bearer ${loginData.token}` }
    });
    console.log("Fetch Appointments Status:", appRes.status);
    const appData = await appRes.json();
    console.log("Total Appointments Fetched:", Array.isArray(appData) ? appData.length : "Not an array");

    const patRes = await fetch("http://localhost:3000/api/patients", {
      headers: { "Authorization": `Bearer ${loginData.token}` }
    });
    console.log("Fetch Patients Status:", patRes.status);
    const patData = await patRes.json();
    console.log("Total Patients Fetched:", Array.isArray(patData) ? patData.length : "Not an array");
    if (!Array.isArray(patData)) {
       console.log("Response text/or message:", patData);
    }
  }
} catch (err: any) {
  console.error("Test execution failed:", err);
}
