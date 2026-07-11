// DeployBuddy: auth is handled by the Go backend, no need for
// bcrypt-ts dependency chain here.
export const isProductionEnvironment = process.env.NODE_ENV === "production";
export const isDevelopmentEnvironment = process.env.NODE_ENV === "development";
export const isTestEnvironment = Boolean(
  process.env.PLAYWRIGHT_TEST_BASE_URL ||
    process.env.PLAYWRIGHT ||
    process.env.CI_PLAYWRIGHT
);

export const guestRegex = /^guest-\d+$/;

export const DUMMY_PASSWORD = "deploybuddy-dummy-not-used";

export const suggestions = [
  "Deploy a Next.js app to Vercel from my GitHub repo",
  "What's the best cloud provider for a $20/month budget in Southeast Asia?",
  "Generate a deployment blueprint for my Node.js API",
  "Compare Vercel vs Render for a full-stack application",
];
