export interface Settings {
  minimumVersion: string;
  defaultMinimumVersion: string;
  autoForceUpdate: boolean;
  playVersion: string | null;
  playCheckedAt: string | null;
  playCheckError: string | null;
  freeUsers: { id: string; name: string; phone: string }[];
  growth?: {
    ratingsVisible: boolean;
    leaderboardPublic: boolean;
    referralEnabled: boolean;
    referralReward: number;
    referralMonthlyCap: number;
    referralWindowDays: number;
  };
  ai?: {
    features: Record<AiFeatureKey, boolean>;
    usesModel: Record<AiFeatureKey, boolean>;
    modelReady: boolean;
    model?: {
      provider: AiProvider | null;
      model: string;
      geminiKeyHint: string | null;
      claudeKeyHint: string | null;
      canStoreKeys: boolean;
      source: string;
      running: string;
    };
  };
}

export type AiProvider = "off" | "gemini" | "claude";

export type AiFeatureKey = "assistant" | "voiceScoring" | "voiceScoringAi" | "opponentReports" | "autoDirector"
  | "fairTeams" | "challenges" | "playerCards" | "googleSignIn"
  | "shareCards" | "highlights" | "hindi" | "matchDelete" | "secureIdProof" | "paymentScreenshot";
