import Component from "@/components/ui/modern-login-signup";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Employee Portal Login — SHIFT PVT LTD",
  description: "Shift Pvt Ltd Internal Authentication Node",
};

export default function LoginPage() {
  return (
    <main className="w-full min-h-screen bg-black">
      <Component companyName="SHIFT PVT LTD" logoSrc="/logo.jpg" />
    </main>
  );
}
