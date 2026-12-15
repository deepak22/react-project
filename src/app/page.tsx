import type { Metadata } from "next";
import AdSlot from "@/components/ads/AdSlot";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import FrameMaker from "@/components/maker/FrameMaker";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Starfield from "@/components/Starfield";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Starfield />
      <SiteHeader />
      <main>
        <Hero />
        {/* Ads sit between content sections, never inside or next to the editor controls. */}
        <AdSlot name="top" className="pb-4" />
        <FrameMaker />
        <AdSlot name="middle" className="py-6" />
        <HowItWorks />
        <Faq />
        <AdSlot name="bottom" className="pb-10" />
      </main>
      <SiteFooter />
    </>
  );
}
