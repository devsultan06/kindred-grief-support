import { Hero } from "@/components/landing/Hero";
import { ClosingCTA, CounsellingSection, FeaturesSection, HowItWorksSection, SafetySection } from "@/components/landing/Sections";
import { FAQSection } from "@/components/landing/FAQ";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorksSection />
      <FeaturesSection />
      <CounsellingSection />
      <SafetySection />
      <FAQSection />
      <ClosingCTA />
    </>
  );
}
