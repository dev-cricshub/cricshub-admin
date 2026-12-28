"use client";

import { AlertTriangle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge, Card } from "@/components/ui";
import { panel } from "@/lib/api";
import { AiFeatureKey, Settings } from "@/lib/settings";

const INFO: Record<AiFeatureKey, { title: string; text: string }> = {
  assistant: {
    title: "AI assistant (chat)",
    text: "The chat screen and Home card: schedule a match or a tournament by chat, find players, a player's weakness. Counts against the daily message limit.",
  },
  voiceScoring: {
    title: "Voice scoring",
    text: "Mic on the scoring screen. Simple calls (four, wide, bowled) are read on the phone and cost nothing.",
  },
  voiceScoringAi: {
    title: "Voice scoring: AI for hard sentences",
    text: "Catches, run outs and long sentences go to the model. About ₹0.006 a ball. Needs voice scoring on.",
  },
  opponentReports: {
    title: "Match-day opponent report",
    text: "Morning notification to captains with the other team's top 3 threats, plus the report on the match screen and Home. Built from stats, no model cost.",
  },
  autoDirector: {
    title: "Auto-director for streams",
    text: "The overlay shows batter cards, milestones, partnerships and the chase by itself. Rules only, no model cost.",
  },
  fairTeams: {
    title: "Fair teams",
    text: "Picks two equal sides from the players on the ground, using their ratings. Can create both teams and start the match.",
  },
  challenges: {
    title: "Match challenges",
    text: "Teams post or send a challenge (date, overs, ground). When another team accepts, the match is scheduled on its own.",
  },
  playerCards: {
    title: "Player cards",
    text: "A shareable card for every player with rating, runs, wickets and photo, for WhatsApp and Instagram.",
  },
  googleSignIn: {
    title: "Continue with Google (login)",
    text: "Shows the Google button on the app's login screen. Needs GOOGLE_SIGNIN_CLIENT_IDS on the server and app 4.1.9 or newer. Mobile number login always stays on.",
  },
  shareCards: {
    title: "Share cards",
    text: "Result and player images for WhatsApp, and the share buttons on the scorecard and rating profile. Off: the card links show nothing.",
  },
  highlights: {
    title: "Highlights and match recap",
    text: "Records every SIX, FOUR and WICKET while scoring, the Highlights screen, and the recap notification to players, scorers and the match admin after a match.",
  },
  hindi: {
    title: "Hindi app",
    text: "Language switch on the login screen and in the side menu. Off: everyone sees English.",
  },
  matchDelete: {
    title: "Delete match (by its creator)",
    text: "\"Delete match\" in Edit match, for upcoming and live matches outside tournaments. Finished matches can't be deleted. Paid overlays are not refunded; payment records stay.",
  },
  secureIdProof: {
    title: "Private ID proof and Aadhaar (auctions)",
    text: "Player ID photos move to private storage on submit and the organiser gets a link that works for 15 minutes. Answers to a question with \"Aadhaar\" in its label must be a valid 12-digit number and are kept as XXXX-XXXX-1234. Off: photos stay on public links and answers are saved as typed.",
  },
  paymentScreenshot: {
    title: "Payment screenshot (auction registration fee)",
    text: "On the website's join page the player uploads a screenshot of the UPI payment along with the UTR. It is kept private and the organiser sees it next to the UTR for 15 minutes at a time. The app keeps sending only the UTR.",
  },
};

export function AiFeaturesCard({ data, onChange }: { data: Settings; onChange: (s: Settings) => void }) {
  const [busy, setBusy] = useState<AiFeatureKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ai = data.ai;
  if (!ai) return null;

  const toggle = async (key: AiFeatureKey, value: boolean) => {
    if (value && ai.usesModel[key] && !confirm(`${INFO[key].title} uses the paid AI model. Turn it on for everyone?`)) return;
    setBusy(key);
    setError(null);
    try {
      onChange(await panel.put<Settings>("/settings/ai", { [key]: value }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(null);
    }
  };

  const keys = Object.keys(INFO) as AiFeatureKey[];
  return (
    <Card title="AI & community features" className="mt-6">
      <div className="space-y-1 p-5 pb-2 text-sm text-slate-600">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-violet-500" />
          <p>Switch each new feature on or off for everyone. Apps pick up a change within 5 minutes. Everything starts off, so the app already on phones stays as it is until you turn something on.</p>
        </div>
        {!ai.modelReady && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>No AI model is set up yet (see the AI model card above). Features marked <b>Uses AI model</b> stay hidden in the app until one is.</p>
          </div>
        )}
        {error && <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">{error}</p>}
      </div>
      <ul className="divide-y divide-slate-100">
        {keys.map((key) => {
          const on = !!ai.features[key];
          const blocked = key === "voiceScoringAi" && !ai.features.voiceScoring;
          return (
            <li key={key} className="flex items-start justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-slate-800">{INFO[key].title}</p>
                  {ai.usesModel[key] ? <Badge color="violet">Uses AI model</Badge> : <Badge color="green">No model cost</Badge>}
                </div>
                <p className="mt-0.5 text-sm text-slate-500">{INFO[key].text}</p>
                {blocked && on && <p className="mt-1 text-xs text-amber-600">Turn on voice scoring too, or this does nothing.</p>}
              </div>
              <button type="button" role="switch" aria-checked={on} aria-label={INFO[key].title} disabled={busy !== null} onClick={() => toggle(key, !on)}
                className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-emerald-500" : "bg-slate-300"} disabled:opacity-50`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
