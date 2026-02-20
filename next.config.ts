import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose", "bcryptjs", "nodemailer", "razorpay"],
};

export default nextConfig;
