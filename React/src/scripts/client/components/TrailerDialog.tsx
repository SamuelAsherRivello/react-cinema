import { useEffect, useRef, useState } from 'react';

interface TrailerDialogProps {
  title: string;
  videoId: string;
  onClose: () => void;
}

export default function TrailerDialog({ title, videoId, onClose }: TrailerDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenFailed, setFullscreenFailed] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === panel.current && panel.current !== null);
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  function close() {
    if (document.fullscreenElement === panel.current && panel.current !== null) {
      void document.exitFullscreen().catch(() => undefined);
    }
    dialog.current?.close();
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === panel.current && panel.current !== null) {
        await document.exitFullscreen();
      } else {
        await panel.current?.requestFullscreen();
      }
      setFullscreenFailed(false);
    } catch {
      setFullscreenFailed(true);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="trailer-dialog"
      aria-labelledby="trailer-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="trailer-panel" ref={panel}>
        <header className="trailer-header">
          <h2 id="trailer-dialog-title">{title} trailer</h2>
          {document.fullscreenEnabled && (
            <button type="button" onClick={() => void toggleFullscreen()}>
              {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            </button>
          )}
          <button type="button" aria-label="Close trailer" onClick={close} autoFocus>×</button>
        </header>
        <iframe
          className="trailer-video"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
          title={`${title} trailer on YouTube`}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <footer className="trailer-footer">
          {fullscreenFailed && <span role="status">Try the player’s fullscreen button.</span>}
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">
            Watch on YouTube
          </a>
        </footer>
      </div>
    </dialog>
  );
}
