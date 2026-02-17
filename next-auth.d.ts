import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
      plan: string;
      role: "user" | "admin";
      credits: {
        total: number;
        used: number;
      };
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    plan: string;
    role: "user" | "admin";
    credits: {
      total: number;
      used: number;
    };
  }
}
