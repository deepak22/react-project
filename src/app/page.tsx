import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import FrameMaker from "@/components/maker/FrameMaker";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Starfield from "@/components/Starfield";

export default function Home() {
  return (
    <>
      <Starfield />
      <SiteHeader />
      <main>
        <Hero />
        <FrameMaker />
        <HowItWorks />
      </main>
      <SiteFooter />
    </>
  );
}
