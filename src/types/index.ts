export interface Track {
  id: string;
  title: string;
  artist: string;
  albumCover: string;
  duration: number; // in seconds
  previewUrl?: string;
  externalUrl: string;
  addedBy: string;
  source: "spotify" | "youtube";
  addedAt: string;
}
