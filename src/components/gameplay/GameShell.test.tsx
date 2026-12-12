import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getLazyGameEngine, GAME_ENGINE_REGISTRY } from '../../games/registry';
import { GameShell } from './GameShell';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('GameShell', () => {
  it('merender header seragam, indikator progres, timerSlot, bannerSlot, dan tombol Keluar', () => {
    const onExit = vi.fn();

    render(
      <GameShell
        currentItem={2}
        totalItems={5}
        onExit={onExit}
        timerSlot={<span data-testid="timer">00:15</span>}
        bannerSlot={<div data-testid="banner">Banner integritas</div>}
      >
        <div data-testid="arena-content">Konten game</div>
      </GameShell>,
    );

    expect(screen.getByText('Soal 2 dari 5')).toBeInTheDocument();
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '2');
    expect(progressbar).toHaveAttribute('aria-valuemax', '5');
    expect(screen.getByTestId('timer')).toHaveTextContent('00:15');
    expect(screen.getByTestId('banner')).toHaveTextContent('Banner integritas');
    expect(screen.getByTestId('arena-content')).toHaveTextContent('Konten game');

    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});

describe('GAME_ENGINE_REGISTRY', () => {
  it('menyediakan komponen lazy terpisah untuk keempat game type', () => {
    const types = ['quiz', 'matching', 'groupsort', 'whackamole'] as const;
    const engines = types.map((type) => getLazyGameEngine(type));

    expect(Object.keys(GAME_ENGINE_REGISTRY)).toEqual(types);
    expect(new Set(engines).size).toBe(4);
    for (const engine of engines) {
      expect(engine).toBeTruthy();
      expect(typeof engine).toBe('object');
    }
  });
});
