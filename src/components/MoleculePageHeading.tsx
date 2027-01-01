import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Link2 } from 'lucide-react';
import { LIBRARY_CATEGORY_LABEL, type MoleculeData } from '../data/molecules';
import { PAGE_HASH } from '../lib/appRoutes';

type CopyState = 'idle' | 'copied' | 'failed';

export function MoleculePageHeading({ molecule }: { molecule: MoleculeData }) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      if (resetTimer.current !== undefined) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    if (resetTimer.current !== undefined) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState('idle'), 2600);
  };

  return (
    <div className="molecule-page-heading">
      <div className="molecule-page-topline">
        <a className="molecule-back-link" href={PAGE_HASH.lab}>
          <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
          返回 3D 诊断台
        </a>
        <span className="molecule-page-crumb">专属展示页 · {molecule.order}</span>
      </div>

      <div className="molecule-page-title-row">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-number">{molecule.order}</span>
            {LIBRARY_CATEGORY_LABEL[molecule.category]}
            <span className="eyebrow-en">{molecule.level}</span>
          </span>
          <h1 className="molecule-page-title" id="molecule-page-heading">
            {molecule.name}
            <span className="molecule-page-formula">{molecule.formula}</span>
          </h1>
          <p className="molecule-page-summary">
            {molecule.shape}
            {molecule.shapeAlias ? ` · ${molecule.shapeAlias}` : ''} · {molecule.hybridization} ·{' '}
            {molecule.angle}
          </p>
        </div>

        <button type="button" className="molecule-copy-link" onClick={copyLink}>
          {copyState === 'copied' ? (
            <Check size={15} strokeWidth={2.4} aria-hidden="true" />
          ) : (
            <Link2 size={15} strokeWidth={2.2} aria-hidden="true" />
          )}
          <span aria-live="polite">
            {copyState === 'copied'
              ? '链接已复制'
              : copyState === 'failed'
                ? '请复制地址栏链接'
                : '复制专属链接'}
          </span>
        </button>
      </div>
    </div>
  );
}
