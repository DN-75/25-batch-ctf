import ChallengeLanding from "@/components/challenge-landing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "M-Society // Operation Shift Breach",
  description:
    "M-Society Terminal Relay: Infiltrate Shift Pvt Ltd Internal Developer Portal.",
};

export default function HomePage() {
  return <ChallengeLanding />;
}
