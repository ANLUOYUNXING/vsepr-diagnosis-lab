import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { SKELETAL_FORMULAS } from '../data/skeletalFormulas';
import './SkeletalFormula.css';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

/**
 * 2D bond-line (skeletal) view for an organic species.
 *
 * The SVG itself is generated offline by RDKit from the record's canonical
 * isomeric SMILES and shipped as static data. This component only handles the
 * dark-stage presentation and zooming; it never invents or redraws a structure.
 * Loaded lazily by OrganicSpeciesSection / LabSection so the formula atlas does
 * not inflate the first-paint bundle for visitors who stay on the home stage.
 */
export default function SkeletalFormula({ id, name }: { id: string; name: string }) {
  const data = SKELETAL_FORMULAS[id];
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoom(MIN_ZOOM);
    scrollRef.current?.scrollTo({ left: 0, top: 0 });
  }, [id]);

  if (!data) {
    return (
      <div className="skeletal-missing" role="status">
        暂未提供{name}的键线式
      </div>
    );
  }

  const setZoomClamped = (next: number) => {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(next * 100) / 100));
    setZoom(clamped);
  };
  const zoomed = zoom > MIN_ZOOM;
  const zoomPercent = Math.round(zoom * 100);

  return (
    <div
      className="skeletal-view"
      data-skeletal-view
      data-zoom={zoom}
      aria-label={`${name}的键线式`}
      role="group"
    >
      <div
        ref={scrollRef}
        className={`skeletal-scroll${zoomed ? ' is-zoomed' : ''}`}
        tabIndex={0}
        aria-label={`${name}的键线式画布；可用缩放按钮查看细节`}
      >
        <div
          className="skeletal-sheet"
          style={{
            width: zoomed ? `${zoomPercent}%` : 'min(100%, 840px)',
            aspectRatio: `${data.width} / ${data.height}`,
          }}
        >
          <div
            className="skeletal-art"
            role="img"
            aria-label={data.alt || `${name}的键线式`}
            // Trusted static markup produced by scripts/build-skeletal-formulae.py.
            dangerouslySetInnerHTML={{ __html: data.svg }}
          />
        </div>
      </div>

      <div className="skeletal-zoom" role="group" aria-label="键线式缩放">
        <button
          type="button"
          className="skeletal-zoom-button"
          aria-label="缩小键线式"
          title="缩小键线式"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => setZoomClamped(zoom - ZOOM_STEP)}
        >
          <Minus size={14} aria-hidden="true" />
        </button>
        <output className="skeletal-zoom-readout" aria-live="polite" aria-label="当前键线式缩放比例">
          {zoomPercent}%
        </output>
        <button
          type="button"
          className="skeletal-zoom-button"
          aria-label="放大键线式"
          title="放大键线式"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => setZoomClamped(zoom + ZOOM_STEP)}
        >
          <Plus size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="skeletal-zoom-button skeletal-zoom-reset"
          aria-label="恢复键线式大小"
          title="适合窗口"
          disabled={!zoomed}
          onClick={() => setZoomClamped(MIN_ZOOM)}
        >
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
