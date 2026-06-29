import HeroSection from '../components/landing/HeroSection';
import SeasonHighlights from '../components/landing/SeasonHighlights';
import WeeklyChampions from '../components/landing/WeeklyChampions';
import LeaderboardPreview from '../components/landing/LeaderboardPreview';
import MatchTimeline from '../components/landing/MatchTimeline';
import SponsorShowcase from '../components/landing/SponsorShowcase';
import TournamentAssistant from '../components/landing/TournamentAssistant';
import CallToAction from '../components/landing/CallToAction';

export default function LandingPage() {
  return (
    <main className="flex flex-col">
      <HeroSection />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-primary/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-primary blur-[8px] rounded-full" />
      </div>
      
      <SeasonHighlights />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-secondary/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-secondary blur-[8px] rounded-full" />
      </div>
      
      <WeeklyChampions />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-success/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-success blur-[8px] rounded-full" />
      </div>
      
      <LeaderboardPreview />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-primary/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-primary blur-[8px] rounded-full" />
      </div>
      
      <MatchTimeline />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-secondary/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-secondary blur-[8px] rounded-full" />
      </div>
      
      <SponsorShowcase />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-success/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-success blur-[8px] rounded-full" />
      </div>
      
      <TournamentAssistant />
      
      {/* Visual Separator */}
      <div className="w-full h-px bg-linear-to-r from-transparent via-primary/50 to-transparent my-24 lg:my-32 relative">
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-24 h-2 bg-primary blur-[8px] rounded-full" />
      </div>
      
      <CallToAction />
    </main>
  );
}
