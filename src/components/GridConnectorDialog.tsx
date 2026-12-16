'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Database, ShieldCheck, Terminal, X } from 'lucide-react';
import type { ScoutingApiResponse } from '@/lib/draft/types';

export interface GridConnectorDialogProps {
  open: boolean;
  onClose: () => void;
  activeMode: ScoutingApiResponse['activeMode'];
  gridCacheAvailable: boolean;
  gridMeta: ScoutingApiResponse['gridMeta'];
  onModeChange: (mode: ScoutingApiResponse['activeMode']) => void;
  onRefresh: () => void;
}

const INGEST_CMD = `git clone --filter=blob:none --sparse https://github.com/cloud9esports/stl-hackathon-2026-grid-starter.git ../stl-hackathon-2026-grid-starter
cd ../stl-hackathon-2026-grid-starter && git sparse-checkout set --no-cone /meta/ /lol/series.csv
cd ../cloud9-jetbrains-hackathon && npm run ingest:grid`;

export default function GridConnectorDialog({
  open,
  onClose,
  activeMode,
  gridCacheAvailable,
  gridMeta,
  onModeChange,
  onRefresh,
}: GridConnectorDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INGEST_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="grid-dialog-title"
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[min(94vw,640px)] rounded-xl border border-[var(--c9-border-strong)] bg-[var(--c9-surface)] p-0 text-[var(--c9-text)] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[var(--c9-border)] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Database className="h-5 w-5 text-[var(--c9-blue)]" aria-hidden="true" />
          <h2 id="grid-dialog-title" className="font-display text-lg font-bold">
            Official GRID Data Connector (Dual-Mode)
          </h2>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close GRID dialog"
          className="rounded-md p-1.5 text-[var(--c9-muted)] transition-colors hover:bg-[var(--c9-elevated)] hover:text-[var(--c9-text)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 p-5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-3.5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c9-muted)]">
              Local Cache Detection (.local-grid-cache/scouting.json)
            </div>
            <div className="mt-1 flex items-center gap-2 font-medium">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ${
                  gridCacheAvailable ? 'bg-[var(--c9-emerald)]' : 'bg-[var(--c9-gold)]'
                }`}
              />
              {gridCacheAvailable ? (
                <span className="tabular-nums">
                  Ready — {gridMeta?.totalValidGames ?? 0} official GRID LoL games indexed
                </span>
              ) : (
                <span>Not detected locally (running zero-config Pro Demo Dataset)</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-md border border-[var(--c9-border-strong)] bg-[var(--c9-canvas)] px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--c9-blue)]"
            >
              Re-check
            </button>
            {gridCacheAvailable && (
              <button
                type="button"
                onClick={() => onModeChange(activeMode === 'grid-local' ? 'demo' : 'grid-local')}
                className="rounded-md bg-[var(--c9-blue)] px-3 py-1.5 text-xs font-bold text-[var(--c9-canvas)] transition-colors hover:bg-[#50c9f5]"
              >
                {activeMode === 'grid-local' ? 'Switch to Demo' : 'Activate GRID Live'}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-[var(--c9-emerald)]/30 bg-[var(--c9-emerald)]/10 p-3.5 text-xs leading-relaxed text-[var(--c9-text)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--c9-emerald)]" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-[var(--c9-emerald)]">License-Compliant By Design:</strong>{' '}
            Per official Hackathon rules, proprietary GRID files are never bundled or committed into this public repository. Judges can test immediately in Pro Demo mode, or run the 10-second local ETL command below against their own clone of{' '}
            <code className="font-mono text-[var(--c9-blue)]">stl-hackathon-2026-grid-starter</code>.
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--c9-muted)]">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              10-Second Local GRID Activation
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--c9-text)] hover:border-[var(--c9-blue)]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--c9-emerald)]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-[var(--c9-border)] bg-[var(--c9-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--c9-text)]">
            <code>{INGEST_CMD}</code>
          </pre>
        </div>
      </div>

      <div className="flex justify-end border-t border-[var(--c9-border)] px-5 py-3">
        <form method="dialog">
          <button
            value="close"
            autoFocus
            className="rounded-md border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-4 py-1.5 text-xs font-semibold text-[var(--c9-text)] hover:border-[var(--c9-blue)]"
          >
            Done
          </button>
        </form>
      </div>
    </dialog>
  );
}
