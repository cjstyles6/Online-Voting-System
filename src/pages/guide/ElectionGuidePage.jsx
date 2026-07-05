import { useRef } from 'react';
import { AdminGuideSection } from './components/AdminGuideSection.jsx';
import { CandidateGuideSection } from './components/CandidateGuideSection.jsx';
import { FAQSection } from './components/FAQSection.jsx';
import { GuideCTASection } from './components/GuideCTASection.jsx';
import { GuideHeroSection } from './components/GuideHeroSection.jsx';
import { SecuritySection } from './components/SecuritySection.jsx';
import { StudentGuideSection } from './components/StudentGuideSection.jsx';
import { VotingTimeline } from './components/VotingTimeline.jsx';
import { useGSAPAnimations } from '@/hooks/useGSAPAnimations.js';
import { useLenis } from '@/hooks/useLenis.js';

export function ElectionGuidePage() {
  const pageRef = useRef(null);

  useLenis();
  useGSAPAnimations(pageRef);

  return (
    <main className="overflow-hidden bg-white text-slate-950" ref={pageRef}>
      <GuideHeroSection />
      <VotingTimeline />
      <StudentGuideSection />
      <CandidateGuideSection />
      <AdminGuideSection />
      <SecuritySection />
      <FAQSection />
      <GuideCTASection />
    </main>
  );
}
