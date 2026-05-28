import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ChevronRight, Target, Compass, Rocket } from "lucide-react";
import { ROADMAP, PHASES, type RoadmapPillar, type Phase } from "@/lib/roadmap";

const PHASE_TONE: Record<Phase, { bg: string; text: string; border: string; barFrom: string; barTo: string; icon: typeof Target }> = {
  1: { bg: "bg-emerald-950/40", text: "text-emerald-300", border: "border-emerald-900/40", barFrom: "from-emerald-500", barTo: "to-emerald-700", icon: Target },
  2: { bg: "bg-sky-950/40",     text: "text-sky-300",     border: "border-sky-900/40",     barFrom: "from-sky-500",     barTo: "to-sky-700",     icon: Compass },
  3: { bg: "bg-violet-950/40",  text: "text-violet-300",  border: "border-violet-900/40",  barFrom: "from-violet-500",  barTo: "to-violet-700",  icon: Rocket },
};

function PhaseHeader() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-5">
      {(Object.entries(PHASES) as Array<[`${Phase}`, typeof PHASES[Phase]]>).map(([k, p]) => {
        const phase = Number(k) as Phase;
        const tone = PHASE_TONE[phase];
        const Icon = tone.icon;
        return (
          <div
            key={k}
            className={"rounded-lg border px-3 py-2.5 flex items-center gap-2.5 " + tone.bg + " " + tone.border}
          >
            <div className={"h-7 w-7 rounded-md flex items-center justify-center " + tone.bg + " " + tone.text + " border " + tone.border}>
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className={"text-[11px] font-semibold uppercase tracking-wider " + tone.text}>
                Phase {phase} — {p.label}
              </div>
              <div className="text-[10px] text-zinc-500">{p.range}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PillarRow({ pillar }: { pillar: RoadmapPillar }) {
  const tone = PHASE_TONE[pillar.phase];
  return (
    <details className="group rounded-lg border border-zinc-800/60 bg-zinc-900/30 hover:border-zinc-700 transition-colors open:bg-zinc-900/50 open:border-zinc-700">
      <summary className="cursor-pointer list-none px-4 py-3.5 flex items-center gap-3">
        <span className="text-xl shrink-0">{pillar.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <h3 className="text-sm font-semibold text-zinc-100 truncate">{pillar.title}</h3>
            <span className={"text-[10px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded border " + tone.bg + " " + tone.text + " " + tone.border}>
              Phase {pillar.phase}
            </span>
            <span className="text-[10px] text-zinc-500">{pillar.timeframe}</span>
          </div>
          <p className="text-xs text-zinc-400 leading-snug line-clamp-2">{pillar.outcome}</p>
        </div>
        <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0 transition-transform group-open:rotate-90" />
      </summary>

      <div className="px-4 pb-4 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Anchored against JD</div>
          <p className="text-[11px] italic text-zinc-400 leading-relaxed pl-3 border-l-2 border-zinc-700">
            {pillar.jdMapping}
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div className={"h-full rounded-full bg-gradient-to-r " + tone.barFrom + " " + tone.barTo}
                 style={{ width: pillar.phase === 1 ? "33%" : pillar.phase === 2 ? "66%" : "100%" }} />
          </div>
          <div className="mt-1 text-[10px] text-zinc-500 tabular-nums flex justify-between">
            <span>Day 1</span>
            <span>Day 180</span>
          </div>
        </div>

        <ol className="lg:col-span-8 space-y-1.5 list-none">
          {pillar.actions.map((a, i) => (
            <li key={i} className="flex gap-2.5 text-xs text-zinc-300 leading-relaxed">
              <span className={"shrink-0 inline-flex items-center justify-center h-5 w-5 rounded-md text-[10px] font-semibold tabular-nums " + tone.bg + " " + tone.text + " border " + tone.border}>
                {i + 1}
              </span>
              <span>{a}</span>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

export function Roadmap() {
  return (
    <Card className="p-5 fade-up" id="roadmap">
      <div className="flex items-start justify-between gap-4 mb-1.5 flex-wrap">
        <div>
          <h2 className="text-base font-semibold tracking-tight">What I&apos;d Want to Dig Into in 30 / 60 / 90</h2>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            {ROADMAP.length} pillars · {ROADMAP.reduce((a, p) => a + p.actions.length, 0)} starting hypotheses · anchored against the public JD.
            <span className="text-zinc-400"> Click any pillar to expand.</span>
          </p>
        </div>
        <Badge variant="accent">
          Open to being wrong about most of it
        </Badge>
      </div>

      <div className="mb-4 rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2.5 text-[11px] text-zinc-400 leading-relaxed">
        <span className="text-zinc-300 font-medium">Built from the public CookUnity AI Native Engineer, Growth Marketing JD only.</span> I don&apos;t have your internal context — what's already in flight, what's already shipped, what the team has decided is the wrong direction — so treat everything below as questions and starting points, not prescriptions. It&apos;s here to show how I&apos;d <em>scope</em> the role, not to tell you what to do.
      </div>

      <PhaseHeader />

      <div className="space-y-2">
        {ROADMAP.map((p) => <PillarRow key={p.id} pillar={p} />)}
      </div>

      <div className="mt-5 pt-4 border-t border-zinc-800/60 text-[11px] text-zinc-500 leading-relaxed">
        The dashboard you&apos;re looking at is a working stab at the <span className="text-indigo-300">first pillar (AEO Engineering)</span> — built to make this concrete instead of abstract. The other 6 pillars are draft thinking; I&apos;d expect them to be reshuffled by week 2 once we actually talk.
      </div>
    </Card>
  );
}
