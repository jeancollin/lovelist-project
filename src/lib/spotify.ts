import type { Track } from "@/types";

interface EmbedTrack {
  uri: string;
  uid: string;
  title: string;
  subtitle: string;
  isExplicit: boolean;
  duration: number;
  isPlayable: boolean;
  audioPreview: { format: string; url: string } | null;
  entityType: string;
}

interface EmbedData {
  props: {
    pageProps: {
      state: {
        data: {
          entity: {
            trackList: EmbedTrack[];
          };
        };
      };
    };
  };
}

/**
 * Get a Client Credentials token (app-level, no user login).
 */
async function getAccessToken(): Promise<string> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing Spotify credentials");
  }

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: "grant_type=client_credentials",
    next: { revalidate: 3600 },
  });

  if (!res.ok) throw new Error("Failed to get Spotify token");
  const data = await res.json();
  return data.access_token;
}

/**
 * Fetch album cover for a single track via /v1/tracks/{id}.
 * The batch endpoint is restricted but single track works.
 */
async function getTrackCover(
  trackId: string,
  token: string
): Promise<string> {
  try {
    const res = await fetch(
      `https://api.spotify.com/v1/tracks/${trackId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 86400 }, // Cache covers for 24h
      }
    );

    if (!res.ok) return "";

    const data = await res.json();
    const images = data?.album?.images || [];
    // Prefer 300px, fallback to 640px
    return images[1]?.url || images[0]?.url || "";
  } catch {
    return "";
  }
}

/**
 * Fetches playlist tracks via Spotify's embed page (no OAuth needed),
 * then enriches with album covers from the standard API (individual calls).
 */
export async function getSpotifyPlaylistTracks(
  addedBy: string = "Jean"
): Promise<Track[]> {
  const playlistId = process.env.SPOTIFY_PLAYLIST_ID;
  if (!playlistId) return [];

  try {
    // 1. Get track list from embed page
    const res = await fetch(
      `https://open.spotify.com/embed/playlist/${playlistId}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        },
        next: { revalidate: 300 },
      }
    );

    if (!res.ok) {
      console.error("Spotify embed error:", res.status);
      return [];
    }

    const html = await res.text();
    const match = html.match(
      /<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/
    );
    if (!match) {
      console.error("Could not find __NEXT_DATA__ in Spotify embed");
      return [];
    }

    const data: EmbedData = JSON.parse(match[1]);
    const embedTracks = data.props.pageProps.state.data.entity.trackList;

    const playableTracks = embedTracks.filter(
      (t) => t.entityType === "track" && t.isPlayable
    );

    // 2. Fetch album covers in parallel (individual calls)
    let token = "";
    try {
      token = await getAccessToken();
    } catch (e) {
      console.warn("Could not get Spotify token for covers:", e);
    }

    const trackIds = playableTracks.map((t) => t.uri.split(":").pop()!);

    const covers = token
      ? await Promise.all(trackIds.map((id) => getTrackCover(id, token)))
      : trackIds.map(() => "");

    // 3. Build track list
    return playableTracks.map((t, index) => {
      const trackId = trackIds[index];

      return {
        id: `spotify-${trackId}`,
        title: t.title,
        artist: t.subtitle.replace(/\u00a0/g, " "),
        albumCover: covers[index] || "",
        duration: Math.round(t.duration / 1000),
        previewUrl: t.audioPreview?.url || undefined,
        externalUrl: `https://open.spotify.com/track/${trackId}`,
        addedBy,
        source: "spotify" as const,
        addedAt: new Date().toISOString(),
      };
    });
  } catch (error) {
    console.error("Spotify fetch error:", error);
    return [];
  }
}
