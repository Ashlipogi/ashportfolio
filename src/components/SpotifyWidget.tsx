import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ExternalLink, X } from "lucide-react";
import { useSpotify, type SpotifyWidgetState } from "@/hooks/useSpotify";

function SpotifyMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <img
      src="/imgs/spotify/spotify-icon.svg"
      alt=""
      width="28"
      height="28"
      className={className}
      draggable={false}
    />
  );
}

function Equalizer() {
  return (
    <span className="spotify-equalizer" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function statusLabel(state: SpotifyWidgetState): string {
  if (state === "playing") return "Now Playing";
  if (state === "paused") return "Paused";
  if (state === "recent") return "Recently Played";
  return "Spotify";
}

function LoadingCard() {
  return (
    <div className="spotify-loading-card" aria-label="Loading Spotify listening status">
      <span className="spotify-skeleton-art" />
      <span className="min-w-0 flex-1 space-y-2 py-1">
        <span className="spotify-skeleton-line w-4/5" />
        <span className="spotify-skeleton-line w-3/5" />
        <span className="spotify-skeleton-line mt-3 w-2/5" />
      </span>
    </div>
  );
}

export default function SpotifyWidget() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { isAvailable, isVerifying, data, isLoading, hasError } = useSpotify(isExpanded);
  const track = data?.track;
  const currentState = data?.state;

  const closeWidget = useCallback(() => {
    setIsExpanded(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  const handleToggle = () => {
    if (isExpanded) {
      closeWidget();
      return;
    }

    const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
    const chatIsOpen = Boolean(document.querySelector('[role="dialog"][aria-label="Ash AI Assistant"]'));
    if (isSmallScreen && chatIsOpen) {
      setAnnouncement("Close the chat assistant before opening Spotify on this screen size.");
      return;
    }

    setAnnouncement("");
    setIsExpanded(true);
  };

  useEffect(() => {
    if (!isExpanded) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeWidget();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    const focusFrame = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      window.cancelAnimationFrame(focusFrame);
    };
  }, [closeWidget, isExpanded]);

  useEffect(() => {
    if (!isExpanded) return;

    const isSmallScreen = () => window.matchMedia("(max-width: 760px)").matches;
    const closeIfChatOpen = () => {
      const chatIsOpen = Boolean(document.querySelector('[role="dialog"][aria-label="Ash AI Assistant"]'));
      if (isSmallScreen() && chatIsOpen) {
        setAnnouncement("Spotify closed because the chat assistant is open.");
        setIsExpanded(false);
        window.requestAnimationFrame(() => triggerRef.current?.focus());
      }
    };

    const observer = new MutationObserver(closeIfChatOpen);
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    window.addEventListener("resize", closeIfChatOpen);
    closeIfChatOpen();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", closeIfChatOpen);
    };
  }, [isExpanded]);

  useEffect(() => {
    if (!isAvailable) setIsExpanded(false);
  }, [isAvailable]);

  const isPlaying = currentState === "playing";
  const hasProgress = track?.durationMs !== null && track?.progressMs !== null &&
    track?.durationMs !== undefined && track?.progressMs !== undefined && track.durationMs > 0;
  const progressPercent = hasProgress
    ? Math.min(100, Math.max(0, (track.progressMs / track.durationMs) * 100))
    : 0;
  const remainingSeconds = hasProgress
    ? Math.max(1, (track.durationMs - track.progressMs) / 1_000)
    : 1;
  const progressStyle = {
    "--spotify-progress-start": `${progressPercent}%`,
    "--spotify-progress-remaining": `${remainingSeconds}s`,
  } as CSSProperties;

  let fallbackMessage = "Not listening right now";
  if (hasError || currentState === "unavailable") fallbackMessage = "Listening status is unavailable right now.";

  if (isVerifying || !isAvailable) return null;

  return (
    <div
      className="spotify-widget-root pointer-events-none fixed z-[1000]"
      style={{
        left: "calc(1.5rem + env(safe-area-inset-left))",
        bottom: "calc(1.5rem + env(safe-area-inset-bottom))",
      }}
    >
      <div className="pointer-events-auto relative h-14 w-14">
        <div
          role="dialog"
          id="spotify-now-playing-panel"
          aria-label="Spotify Now Playing"
          aria-hidden={!isExpanded}
          className={`spotify-widget-panel ${isExpanded ? "is-open" : "is-closed"}`}
        >
          <div className="spotify-panel-heading">
            <div className="flex min-w-0 items-center gap-2">
              <img
                src="/imgs/spotify/spotify-full-logo.svg"
                alt="Spotify"
                width="92"
                height="25"
                className="h-auto w-[92px] shrink-0"
                draggable={false}
              />
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={closeWidget}
              aria-label="Minimize Spotify widget"
              className="spotify-close-button"
              tabIndex={isExpanded ? 0 : -1}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          {isLoading && !data ? (
            <LoadingCard />
          ) : track && currentState && currentState !== "offline" && currentState !== "unavailable" ? (
            <div className="spotify-track-content">
              <div className="spotify-status-line">
                <span className={`spotify-status-dot${isPlaying ? " is-playing" : ""}`} />
                <span>{statusLabel(currentState)}</span>
                {isPlaying && <Equalizer />}
              </div>

              <div className="spotify-track-row">
                {track.artworkUrl ? (
                  <a
                    href={track.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${track.title} in Spotify`}
                    className="spotify-album-art-link"
                  >
                    <img
                      src={track.artworkUrl}
                      alt={`Album artwork for ${track.title}`}
                      width="72"
                      height="72"
                      loading="lazy"
                      className="spotify-album-art"
                    />
                  </a>
                ) : (
                  <div className="spotify-album-art spotify-album-placeholder" aria-hidden="true">
                    <SpotifyMark className="h-7 w-7" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <a
                    href={track.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spotify-track-title"
                    title={track.title}
                  >
                    {track.title}
                  </a>
                  <p className="spotify-track-artist" title={track.artists.join(", ")}>
                    {track.artists.join(", ")}
                  </p>
                  {track.album && <p className="spotify-track-album" title={track.album}>{track.album}</p>}
                </div>
              </div>

              {hasProgress && (
                <div
                  className="spotify-progress-track"
                  role="progressbar"
                  aria-label="Track progress"
                  aria-valuemin={0}
                  aria-valuemax={track.durationMs}
                  aria-valuenow={track.progressMs}
                  aria-valuetext={isPlaying ? "Playback in progress" : "Playback paused"}
                >
                  <span
                    className={`spotify-progress-fill${isPlaying ? " is-playing" : ""}`}
                    style={progressStyle}
                  />
                </div>
              )}

              <a
                href={track.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="spotify-open-link"
              >
                Open in Spotify
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div className="spotify-empty-state">
              <p>{fallbackMessage}</p>
              {data?.profileUrl && (
                <a href={data.profileUrl} target="_blank" rel="noopener noreferrer" className="spotify-open-link mt-3">
                  Open Spotify profile
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
          <p className="sr-only" role="status" aria-live="polite">
            {announcement || (isLoading ? "Loading Spotify listening status" : "")}
          </p>
        </div>

        <button
          ref={triggerRef}
          type="button"
          onClick={handleToggle}
          aria-label={isExpanded ? "Close Spotify Now Playing widget" : "Spotify — Now Playing"}
          aria-expanded={isExpanded}
          aria-controls="spotify-now-playing-panel"
          title={isExpanded ? "Close Spotify Now Playing" : "Spotify — Now Playing"}
          className="spotify-launcher group relative flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-2xl transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB954] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          <SpotifyMark className="h-7 w-7" />
          <span aria-hidden="true" className="spotify-tooltip">Spotify — Now Playing</span>
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </div>
  );
}
