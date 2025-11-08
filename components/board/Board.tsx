import React, { useState, useMemo } from 'react';
import { Tile } from '../../types';
import { getTileColorStyle } from '../../constants';
import { playAudioSource } from '../../utils/audio';
import { Button } from '../common/Button';

interface TileProps {
  tile: Tile;
  onClick: (tile: Tile) => void;
}

const TileComponent: React.FC<TileProps> = ({ tile, onClick }) => {
    const categoryStyle = getTileColorStyle(tile);

    const playAudioAndAddLabel = async () => {
        if (tile.audio) {
            try {
                await playAudioSource(tile.audio);
            } catch (error) {
                console.error('Failed to play audio:', error);
            }
        }
        onClick(tile);
    };

    return (
        <button
            onClick={playAudioAndAddLabel}
            className={`relative w-full h-32 rounded-3xl flex flex-col items-center justify-center p-3 text-center shadow-lg transition-transform transform hover:-translate-y-1 focus:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400 ${categoryStyle.bg} border-2 ${categoryStyle.border}`}
        >
            <span className="absolute top-2 left-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {tile.category}
            </span>
            {tile.image ? (
                <img src={tile.image} alt={tile.label} className="w-16 h-16 mb-2 object-contain drop-shadow-sm" />
            ) : (
                <div className="w-16 h-16 mb-2 flex items-center justify-center rounded-full bg-white/70 text-gray-500 text-sm font-bold">
                    {tile.label.charAt(0)}
                </div>
            )}
            <span className="font-semibold text-gray-800 text-lg leading-tight">{tile.label}</span>
        </button>
    );
};

interface BoardProps {
  grid: (Tile | null)[][];
}

export const Board: React.FC<BoardProps> = ({ grid }) => {
  const [sentence, setSentence] = useState<string[]>([]);

  const handleTileClick = (tile: Tile) => {
    setSentence(prev => [...prev, tile.label]);
  };

  const handleUndo = () => {
    setSentence(prev => prev.slice(0, Math.max(prev.length - 1, 0)));
  };

  const sentenceText = useMemo(() => sentence.join(' '), [sentence]);

  return (
    <div className="flex flex-col gap-6">
      <section
        className="bg-white/90 backdrop-blur border border-white/80 rounded-[28px] shadow-xl p-4 sm:p-6 md:p-8 transition-all"
        aria-live="polite"
        aria-atomic="true"
        role="status"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex-1 min-h-[2.5rem] text-2xl md:text-3xl font-semibold text-gray-900">
            {sentence.length > 0 ? (
              sentenceText
            ) : (
              <span className="text-gray-400 text-lg md:text-xl font-medium">
                Tap tiles below to build your sentence
              </span>
            )}
          </div>
          <Button
            variant="secondary"
            size="medium"
            onClick={handleUndo}
            disabled={sentence.length === 0}
            className="whitespace-nowrap"
          >
            Delete Last
          </Button>
        </div>
        <p className="mt-3 text-sm uppercase tracking-wide text-indigo-500 font-semibold">
          Sentence Bar
        </p>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {grid.flat().map((tile, index) =>
          tile ? (
            <TileComponent key={`${tile.id}-${index}`} tile={tile} onClick={handleTileClick} />
          ) : (
            <div
              key={`placeholder-${index}`}
              className="w-full h-32 rounded-3xl border-2 border-dashed border-gray-300 bg-gray-100/70 flex items-center justify-center text-gray-400 text-sm font-medium"
            >
              Empty Slot
            </div>
          )
        )}
      </section>
    </div>
  );
};