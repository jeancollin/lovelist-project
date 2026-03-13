import type { Track } from "@/types";

interface YouTubePlaylistItem {
  snippet: {
    publishedAt: string;
    title: string;
    description: string;
    thumbnails: {
      medium?: { url: string };
      default?: { url: string };
    };
    resourceId: {
      videoId: string;
    };
    videoOwnerChannelTitle?: string;
  };
  contentDetails: {
    videoId: string;
  };
}

interface YouTubeVideoDetails {
  id: string;
  contentDetails: {
    duration: string; // ISO 8601 duration e.g. "PT4M13S"
  };
}

function parseDuration(isoDuration: string): number {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0");
  const minutes = parseInt(match[2] || "0");
  const seconds = parseInt(match[3] || "0");
  return hours * 3600 + minutes * 60 + seconds;
}

export async function getYouTubePlaylistTracks(
  addedBy: string = "Clara"
): Promise<Track[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const playlistId = process.env.YOUTUBE_PLAYLIST_ID;

  if (!apiKey || !playlistId) return [];

  try {
    // 1. Get playlist items
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${playlistId}&key=${apiKey}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) throw new Error("Failed to fetch YouTube playlist");

    const data = await res.json();
    const items: YouTubePlaylistItem[] = data.items || [];

    // 2. Get video durations
    const videoIds = items.map((item) => item.contentDetails.videoId).join(",");

    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoIds}&key=${apiKey}`,
      { next: { revalidate: 300 } }
    );

    const videosData = await videosRes.json();
    const durationsMap = new Map<string, number>();

    (videosData.items || []).forEach((video: YouTubeVideoDetails) => {
      durationsMap.set(video.id, parseDuration(video.contentDetails.duration));
    });

    return items.map((item) => {
      const videoId = item.contentDetails.videoId;
      return {
        id: `youtube-${videoId}`,
        title: item.snippet.title,
        artist: item.snippet.videoOwnerChannelTitle?.replace(" - Topic", "") || "Unknown",
        albumCover: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url || "",
        duration: durationsMap.get(videoId) || 0,
        externalUrl: `https://www.youtube.com/watch?v=${videoId}`,
        addedBy,
        source: "youtube" as const,
        addedAt: item.snippet.publishedAt,
      };
    });
  } catch (error) {
    console.error("YouTube fetch error:", error);
    return [];
  }
}
