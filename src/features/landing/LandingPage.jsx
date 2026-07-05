import { Footer } from './components/Footer.jsx';
import { FeatureSection } from './components/FeatureSection.jsx';
import { HeroSection } from './components/HeroSection.jsx';
import { HowItWorksSection } from './components/HowItWorksSection.jsx';
import { RolesSection } from './components/RolesSection.jsx';
import { SecuritySection } from './components/SecuritySection.jsx';

export function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <HeroSection />
      <FeatureSection />
      <HowItWorksSection />
      <RolesSection />
      <SecuritySection />
      <Footer />
    </main>
  );
}

