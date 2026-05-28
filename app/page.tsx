import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { HeroStats } from "@/components/dashboard/HeroStats";
import { SovChart } from "@/components/dashboard/SovChart";
import { Leaderboard } from "@/components/dashboard/Leaderboard";
import { AlertList } from "@/components/dashboard/AlertList";
import { PromptFeed } from "@/components/dashboard/PromptFeed";
import { PromptsSection } from "@/components/dashboard/PromptsSection";
import { BrandsSection } from "@/components/dashboard/BrandsSection";
import { Roadmap } from "@/components/dashboard/Roadmap";
import { GrowthToolsLauncher } from "@/components/dashboard/GrowthToolsLauncher";
import { ArchitectureAudioSpotlight } from "@/components/dashboard/ArchitectureAudioSpotlight";
import { ChatLauncher } from "@/components/chat/ChatLauncher";

export default function Page() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-6 lg:px-10 py-8 max-w-[1600px] mx-auto w-full">
        <Header />
        <div className="space-y-4" id="overview">
          <HeroStats />
          <ArchitectureAudioSpotlight />
          <GrowthToolsLauncher />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8"><SovChart /></div>
            <div className="lg:col-span-4"><Leaderboard /></div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7"><AlertList /></div>
            <div className="lg:col-span-5"><PromptFeed /></div>
          </div>
          <BrandsSection />
          <PromptsSection />
          <Roadmap />
        </div>
        <footer className="mt-12 text-[11px] text-zinc-600 flex items-center gap-2">
          <span>Growth Co-Pilot for CookUnity · built by</span>
          <span className="text-zinc-400">Sterling Mull</span>
          <span>·</span>
          <span>Claude Sonnet 4.6 · Vercel AI SDK</span>
        </footer>
      </main>
      <ChatLauncher />
    </div>
  );
}
