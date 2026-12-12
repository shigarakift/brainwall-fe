import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { IntegrityNotice } from './IntegrityNotice';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('IntegrityNotice', () => {
  it('tidak menampilkan notice saat level off', () => {
    const onConfirm = vi.fn();
    const { container } = render(<IntegrityNotice level="off" onConfirm={onConfirm} />);
    expect(container.firstChild).toBeNull();
  });

  it('menampilkan pemberitahuan jujur dan tombol Mengerti & Mulai tanpa memanggil API kamera/mik/layar', () => {
    const onConfirm = vi.fn();
    const getUserMedia = vi.fn();
    const getDisplayMedia = vi.fn();

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia, getDisplayMedia },
    });

    render(<IntegrityNotice level="standar" onConfirm={onConfirm} />);

    expect(screen.getByText('Pemberitahuan Sebelum Bermain')).toBeInTheDocument();
    expect(screen.getByText(/kamera, mikrofon, lokasi, maupun rekaman layar/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mengerti & Mulai' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(getUserMedia).not.toHaveBeenCalled();
    expect(getDisplayMedia).not.toHaveBeenCalled();
  });
});
