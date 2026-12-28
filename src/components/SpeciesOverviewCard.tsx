import { SPECIES_KIND_LABEL, type OrganicSpeciesData } from '../data/organicSpecies';

const CONTEXT_ORDER = ['正文', '实验', '插图', '资料卡片', '习题', '整理提升'] as const;

function sourceText(page: number, contexts: string[]): string {
  const ordered = CONTEXT_ORDER.filter((context) => contexts.includes(context));
  return `印刷页 ${page} · ${ordered.join(' / ')}`;
}

/**
 * Fallback "structure card" for textbook species that do not have a
 * single-centre VSEPR worksheet. It never invents electron-domain counts: it
 * shows only the curated structure summary, provenance and explicitly
 * declared VSEPR centres (if any).
 */
export function SpeciesOverviewCard({ species }: { species: OrganicSpeciesData }) {
  const kindLabel = SPECIES_KIND_LABEL[species.kind];
  const isFragmentLike = species.kind === 'repeat-unit' || species.kind === 'fragment';
  const hasCenters = (species.vseprCenters?.length ?? 0) > 0;
  const groups = species.functionalGroups.filter((group) => group.length > 0);
  const inferredName = species.nameStatus?.startsWith('inferred') ?? false;

  return (
    <aside className="diagnosis-card species-overview-card" aria-label={`${species.name}的结构概览`}>
      <div className="diag-head">
        <span className="diag-title">
          <i aria-hidden="true" />
          结构概览
        </span>
        <span className="diag-code">
          {kindLabel} · 第 {species.chapter} 章
        </span>
      </div>

      <div className="species-identity">
        <div>
          <span className="diag-kicker">{species.family}</span>
          <h3 className="diag-shape">{species.name}</h3>
          <p className="species-formula">{species.formula}</p>
        </div>
        <div className="species-identity-badges">
          <span className="species-kind-badge">{kindLabel}</span>
          {inferredName && (
            <span
              className="species-name-status-badge"
              title="教材只给结构式，中文名称由结构推断，并非教材直接命名"
            >
              {species.nameStatus === 'inferred_from_structure' ? '结构推断名' : '推断名'}
            </span>
          )}
        </div>
      </div>

      {isFragmentLike && (
        <p className="species-caveat" role="note">
          {species.kind === 'repeat-unit'
            ? '这是高分子的重复单元示意，不是完整高分子单分子。'
            : '这是生物大分子的示意片段，不是完整的蛋白质 / 核酸。'}
        </p>
      )}

      {species.summary && <p className="species-summary">{species.summary}</p>}

      {groups.length > 0 && (
        <ul className="species-tag-list" aria-label="官能团与结构类别">
          {groups.map((group) => (
            <li key={group} className="species-tag">
              {group}
            </li>
          ))}
        </ul>
      )}

      {species.stereo && species.stereo.length > 0 && (
        <div className="species-stereo" aria-label="立体化学">
          {species.stereo.map((label) => (
            <p key={`${label.kind}:${label.label}`}>
              <strong>{label.label}</strong>
              {label.detail ? ` — ${label.detail}` : ''}
            </p>
          ))}
        </div>
      )}

      {hasCenters ? (
        <div className="species-vsepr" aria-label="已审校的 VSEPR 中心">
          <h4>可分析的 VSEPR 中心</h4>
          <ul>
            {species.vseprCenters?.map((center) => (
              <li key={center.atomIndex}>
                <strong>
                  {center.label}：{center.shape}
                </strong>
                <span>
                  {center.bondingDomains} 个成键域 + {center.lonePairCount} 对孤对 · {center.electronGeometry}
                  {center.hybridization ? ` · ${center.hybridization}` : ''}
                  {center.angle ? ` · ${center.angle}` : ''}
                </span>
                {center.takeaway && <p>{center.takeaway}</p>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="species-empty-note">
          这个模型按通用结构卡展示，不硬给单一中心的 VSEPR 结论。
        </p>
      )}

      {species.textbookRefs.length > 0 && (
        <div className="species-sources">
          <h4>教材出处</h4>
          <ul>
            {species.textbookRefs.map((ref) => (
              <li key={`${ref.chapter}:${ref.printedPage}:${ref.contexts.join(',')}`}>
                第 {ref.chapter} 章{ref.section ? ` · ${ref.section}` : ''} · {sourceText(ref.printedPage, ref.contexts)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
