import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Badge from '../ui/Badge.jsx';

export default function GamePlayer({ game }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const containerRef = useRef(null);
  const iframeRef = useRef(null);

  const handleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      try {
        await containerRef.current?.requestFullscreen();
        setIsFullscreen(true);
      } catch (e) {
        // Fallback: expand to fixed overlay
        setIsFullscreen(true);
      }
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const handleIframeLoad = () => setIsLoading(false);
  const handleIframeError = () => {
    setIsLoading(false);
    setLoadError(true);
  };

  return (
    <div className="space-y-3">
      {/* Player controls bar */}
      <div className="flex items-center justify-between bg-game-card border border-game-border rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <Badge variant={game.provider === 'external' ? 'yellow' : 'green'}>
            {game.provider === 'external' ? '⚡ Powered by External Provider' : '🎮 Hosted by Redence Arena'}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={game.gameUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-game-surface transition-all"
            title="Open in new tab"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button
            onClick={handleFullscreen}
            className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-game-surface transition-all"
            title="Fullscreen"
          >
            {isFullscreen ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Iframe container */}
      <div
        ref={containerRef}
        className={`relative bg-black rounded-2xl overflow-hidden border border-game-border ${
          isFullscreen ? 'fixed inset-0 z-50 rounded-none border-0' : ''
        }`}
        style={{ aspectRatio: '16/9' }}
      >
        {/* Loading state */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-game-card flex flex-col items-center justify-center gap-4 z-10"
            >
              <div className="relative">
                <div className="w-16 h-16 border-4 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl">🎮</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-white font-semibold font-orbitron text-sm">Loading {game.title}</p>
                <p className="text-gray-500 text-xs font-inter mt-1">Initializing game engine...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error state */}
        {loadError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-game-card">
            <span className="text-5xl">⚠️</span>
            <div className="text-center">
              <p className="text-white font-semibold font-inter">Failed to load game</p>
              <p className="text-gray-500 text-sm font-inter mt-1">The game may not support embedding</p>
            </div>
            <a href={game.gameUrl} target="_blank" rel="noopener noreferrer"
              className="btn-primary text-sm py-2 px-4">
              Open in New Tab
            </a>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            src={game.gameUrl}
            title={game.title}
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            className="w-full h-full border-0"
            allow="fullscreen; autoplay; pointer-lock; accelerometer; gamepad; keyboard"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals"
          />
        )}

        {/* Fullscreen close button */}
        {isFullscreen && (
          <button
            onClick={handleFullscreen}
            className="absolute top-4 right-4 z-20 bg-black/80 text-white p-2 rounded-xl hover:bg-primary-600 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
