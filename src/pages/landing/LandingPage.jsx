import { FeatureSection } from './components/FeaturesSection.jsx';
import { Footer } from './components/Footer.jsx';
import { HeroSection } from './components/HeroSection.jsx';
import { HowItWorksSection } from './components/HowItWorksSection.jsx';
import { RolesSection } from './components/RolesSection.jsx';
import { SecuritySection } from './components/SecuritySection.jsx';

export function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <HeroSection />
      <FeatureSection />
      <HowItWorksSection />
      <RolesSection />
      <SecuritySection />
      <Footer />
    </main>
  );
}
