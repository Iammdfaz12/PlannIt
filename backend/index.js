require("dotenv").config();
const mongoose = require("mongoose");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { createApp } = require("./app");

const { DATABASE_URL, FIREBASE_PROJECT_ID, FRONTEND_URL } = process.env;
const PORT = process.env.PORT || 5000;

const missing = Object.entries({ DATABASE_URL, FIREBASE_PROJECT_ID })
  .filter(([, value]) => !value)
  .map(([name]) => name);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
if (!FRONTEND_URL) {
  console.warn("FRONTEND_URL is not set, so browsers will be blocked by CORS");
}

// Verifying ID tokens needs only the project ID, not a service account key
const auth = getAuth(initializeApp({ projectId: FIREBASE_PROJECT_ID }));

const app = createApp({
  verifyToken: (token) => auth.verifyIdToken(token),
  corsOrigin: FRONTEND_URL,
});

mongoose
  .connect(DATABASE_URL)
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB is not connected:", err.message);
    process.exit(1);
  });
