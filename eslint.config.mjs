import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Flat config replaces rule options per block instead of merging them, so each
// `no-restricted-imports` block below lists its full option set.

const PRISMA_MESSAGE =
  "Prisma is only allowed in features/*/queries, features/*/services and src/lib.";
const SESSION_MESSAGE =
  "Services must not read the session or refresh pages. Pass what they need in and do that in the server action.";

const prismaPaths = [
  { name: "@prisma/client", message: PRISMA_MESSAGE },
  { name: "@/lib/prisma", message: PRISMA_MESSAGE },
];

const prismaPatterns = [{ group: ["**/lib/prisma"], message: PRISMA_MESSAGE }];

const lowerLayerPatterns = [
  {
    group: ["@/features/*", "**/features/**"],
    message: "src/lib and src/components/ui must not import from features.",
  },
  {
    group: ["@/app/*", "**/app/**"],
    message: "src/lib and src/components/ui must not import from app.",
  },
];

const servicePaths = [
  { name: "next/cache", message: SESSION_MESSAGE },
  { name: "next-auth", message: SESSION_MESSAGE },
  { name: "@/features/identity/server", message: SESSION_MESSAGE },
];

const servicePatterns = [
  { group: ["next-auth/*"], message: SESSION_MESSAGE },
  {
    group: [
      "@/features/*/server",
      "@/features/identity/utils/session",
      "@/features/identity/utils/auth-options",
      "@/features/identity/utils/auth-action-client",
      "**/server",
      "**/server.ts",
      "**/session",
      "**/session.ts",
      "**/auth-options",
      "**/auth-action-client",
    ],
    message: SESSION_MESSAGE,
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "node_modules/**", "prisma/migrations/**"]),
  // (a) Prisma only in queries, services and src/lib.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: prismaPaths, patterns: prismaPatterns },
      ],
    },
  },
  // (b) Queries read with Prisma.
  {
    files: ["src/features/*/queries/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": "off" },
  },
  // (c) Services write with Prisma, but never read the session or refresh pages.
  {
    files: ["src/features/*/services/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: servicePaths, patterns: servicePatterns },
      ],
    },
  },
  // (d) Shared helpers may use Prisma but never import features or app.
  {
    files: ["src/lib/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: lowerLayerPatterns }],
    },
  },
  // (e) Shared UI: no Prisma, no features, no app.
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: prismaPaths,
          patterns: [...prismaPatterns, ...lowerLayerPatterns],
        },
      ],
    },
  },
]);

export default eslintConfig;
