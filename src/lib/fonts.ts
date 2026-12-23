import { Geist } from "next/font/google";

// Self-hosted by next/font at build time (served from /_next/static), so there are no outside font requests.
export const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
