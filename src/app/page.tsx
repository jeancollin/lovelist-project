import TrackItem from "@/components/TrackItem";
import { getSpotifyPlaylistTracks } from "@/lib/spotify";
import { getYouTubePlaylistTracks } from "@/lib/youtube";
import type { Track } from "@/types";

export const revalidate = 300; // Refresh every 5 minutes

async function getTracks(): Promise<Track[]> {
  const [spotifyTracks, youtubeTracks] = await Promise.all([
    getSpotifyPlaylistTracks("Jean"),
    getYouTubePlaylistTracks("Clara"),
  ]);

  // Merge and sort by date added (newest first)
  const allTracks = [...spotifyTracks, ...youtubeTracks];
  allTracks.sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
  );

  return allTracks;
}

export default async function Home() {
  const tracks = await getTracks();

  return (
    <div className="min-h-screen bg-white">
      <div className="relative mx-auto max-w-[1512px]">

        {/* Vertical border lines — hidden on mobile */}
        <div className="absolute top-0 bottom-0 left-[166px] w-px bg-black/10 hidden lg:block" />
        <div className="absolute top-0 bottom-0 right-[166px] w-px bg-black/10 hidden lg:block" />

        {/* Content zone — responsive margins */}
        <div className="px-6 md:px-12 lg:mx-[186px] lg:px-0">

          {/* ═══════════ HERO — 100vh ═══════════ */}
          <section className="min-h-screen flex flex-col justify-between pb-12 md:pb-[80px]">
            <div className="pt-24 md:pt-[140px] lg:pt-[190px]">
              <h1
                className="text-[60px] md:text-[110px] lg:text-[162px] leading-[0.95] tracking-[-0.02em]"
                style={{ fontFamily: "Editorial New, Georgia, serif", fontWeight: 200 }}
              >
                Lovelist
              </h1>

              <div className="relative inline-block ml-[15%] md:ml-[25%] lg:ml-[313px]">
                <p
                  className="text-[40px] md:text-[70px] lg:text-[101px] leading-none"
                  style={{ fontFamily: "Editorial New, Georgia, serif", fontWeight: 200 }}
                >
                  project
                </p>
                <img
                  src="/brush-underline.png"
                  alt=""
                  className="absolute top-full mt-[0.5rem] left-[10%] w-[150px] md:w-[200px] lg:w-[250px] h-auto pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Description */}
            <div className="flex justify-start md:justify-end mt-24 md:mt-0">
              <div className="max-w-full md:w-[415px]">
                <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[14px] md:text-[16px] leading-relaxed">
                  Bienvenue dans lovelist project! Ici, nous rassemblons les
                  mélodies qui résonnent avec nos c&oelig;urs, créant un mélange
                  harmonieux d&apos;airs et de différentes sources.
                </p>
                <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[14px] md:text-[16px] leading-relaxed mt-4">
                  C&apos;est là que nos passions communes prennent vie, une
                  chanson à la fois.
                </p>
                <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[14px] md:text-[16px] mt-8 md:mt-[50px] underline cursor-pointer hover:opacity-70 transition-opacity">
                  voyagez dans votre lovelist
                </p>
              </div>
            </div>
          </section>

          {/* ═══════════ LOVELIST FOR ═══════════ */}
          <section className="mt-12 mb-8 md:mt-[80px] md:mb-[40px]">
            <div className="flex items-baseline gap-2 md:gap-3 flex-wrap">
              <h2
                className="text-[32px] md:text-[48px] lg:text-[63px] leading-none"
                style={{ fontFamily: "Editorial New, Georgia, serif", fontWeight: 200 }}
              >
                Lovelist for
              </h2>
              <span className="font-[family-name:var(--font-impact)] text-[24px] md:text-[34px] lg:text-[43px] inline-block -rotate-[5deg]">
                Clara
              </span>
              <span
                className="text-[32px] md:text-[48px] lg:text-[63px] leading-none"
                style={{ fontFamily: "Editorial New, Georgia, serif", fontWeight: 200 }}
              >
                &amp;
              </span>
              <span className="font-[family-name:var(--font-impact)] text-[24px] md:text-[34px] lg:text-[43px] inline-block rotate-[5deg]">
                jEAN
              </span>
            </div>
          </section>

          {/* ═══════════ TRACKS ═══════════ */}
          <section className="pb-20 md:pb-[130px]">
            {tracks.length > 0 ? (
              tracks.map((track) => (
                <TrackItem key={track.id} track={track} />
              ))
            ) : (
              <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[16px] text-black/50 py-12">
                Aucun morceau pour l&apos;instant. Ajoutez des morceaux à vos playlists !
              </p>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}
