export interface Settings {
  minimumVersion: string;
  defaultMinimumVersion: string;
  autoForceUpdate: boolean;
  playVersion: string | null;
  playCheckedAt: string | null;
  playCheckError: string | null;
  freeUsers: { id: string; name: string; phone: string }[];
}
