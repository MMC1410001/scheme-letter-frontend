import React, { useCallback, useState, useLayoutEffect, useRef } from 'react';
import { Scheme } from '../../types';
import { useApp } from '../../context/AppContext';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Props {
  scheme: Scheme;
  regions?: string[];
  scopeView?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (v: string | number | undefined) =>
  v !== undefined && v !== null && v !== '' ? String(v) : '—';

// ─── Shared table cell styles ─────────────────────────────────────────────────
const TH: React.CSSProperties = {
  border: '1px solid #000',
  padding: '4px 6px',
  textAlign: 'center',
  fontWeight: 'bold',
  fontSize: '11px',
  backgroundColor: '#e8e8e8',
};
const TD: React.CSSProperties = {
  border: '1px solid #000',
  padding: '3px 6px',
  fontSize: '11px',
  verticalAlign: 'middle',
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const SchemeLetter: React.FC<Props> = ({ scheme, regions = [], scopeView = 'master' }) => {
  const { categories, products, geography } = useApp();
  const findRegionName = useCallback((id: string): string => {
    const visit = (nodes: any[]): string | null => {
      for (const node of nodes || []) {
        if (node.id === id || node.code === id) return node.name || id;
        const found = visit(node.children || []);
        if (found) return found;
      }
      return null;
    };
    return visit(geography as any[]) || id;
  }, [geography]);
  const regionLabel = regions.length > 0
    ? regions.map(findRegionName).join(', ')
    : 'Pan India';
  const letterNumber = (scheme as any).letter_number || (scheme as any).letterNumber || '';

  const replaceRegionTokens = useCallback(
    (html: string) => html
      .replace(/\[REGION_NAME\]/g, regionLabel)
      .replace(/\[Region\]/g, regionLabel)
      .replace(/\[LETTER_NUMBER\]/g, letterNumber),
    [letterNumber, regionLabel]
  );

  const getCatName = useCallback(
    (id: string) => categories.find(c => c.id === id)?.name || id,
    [categories]
  );

  const getProdDisplay = useCallback(
    (ids: string[]) =>
      ids.map(id => {
        const p = products.find(p => p.id === id);
        return p ? p.alias || p.description || p.productCode : id;
      }),
    [products]
  );

  const getGeoDisplay = useCallback(
    (ids: string[]) =>
      ids.map(id => {
        if (id === 'all-zone') return 'All';
        const root = geography.find(g => g.id === 'all-zone');
        const zones = root?.children || geography.filter(g => g.type === 'zone' && g.id !== 'all-zone');
        const g = zones.find((g: any) => g.id === id);
        return g ? g.name : id;
      }),
    [geography]
  );

  const rowVisibleForScope = useCallback((row: any) => {
    if (scopeView === 'master') return true;
    if (!row?.scopeIds || row.scopeIds.length === 0) return false;
    if (row.scopeIds.includes('ALL') || row.scopeIds.includes('00000000-0000-0000-0000-000000000001')) return true;
    return row.scopeIds.includes(scopeView);
  }, [scopeView]);

  const formatTableValue = useCallback(
    (col: any, row: any) => {
      const raw = row?.values?.[col.id] ?? row?.[col.id] ?? row?.[col.label];

      if (Array.isArray(raw)) {
        if (col.dataType === 'product-multi-select') return getProdDisplay(raw).join(', ');
        if (col.dataType === 'applicability-selector') return getGeoDisplay(raw).join(', ');
        return raw.join(', ');
      }

      if (col.dataType === 'category-selector') return getCatName(String(raw || ''));
      if (col.dataType === 'subtype-selector') return raw || '—';
      if (col.dataType === 'applicability-selector') return raw ? getGeoDisplay([String(raw)]).join(', ') : '—';
      if (col.dataType === 'product-multi-select') return raw ? getProdDisplay([String(raw)]).join(', ') : '—';
      if (col.dataType === 'percentage' && raw !== '' && raw !== undefined && raw !== null) return `${raw}%`;
      if (col.dataType === 'currency' && raw !== '' && raw !== undefined && raw !== null) return `₹${raw}`;
      return fmt(raw);
    },
    [getCatName, getGeoDisplay, getProdDisplay]
  );

  // ─── Block Renderers ──────────────────────────────────────────────────────

  const renderSectionTitle = (block: any, idx: number) => {
    const isPurple =
      block.config.isPurpleUnderline || block.config.color === '#7030a0';
    return (
      <div
        key={idx}
        style={{
          textAlign: block.config.alignment || 'left',
          fontSize: block.config.fontSize || '13px',
          fontWeight: block.config.fontWeight || 'bold',
          color: block.config.color || (isPurple ? '#7030a0' : '#000'),
          fontStyle: block.config.fontStyle || 'normal',
          textDecoration: isPurple
            ? 'underline'
            : block.config.textDecoration || 'none',
          marginBottom: '4px',
          marginTop: '8px',
        }}
      >
        {block.config.title}
      </div>
    );
  };

  const renderRichText = (block: any, idx: number) => (
      <div
        key={idx}
        style={{
          textAlign: block.config.textAlign || block.config.alignment || 'left',
        fontSize:
          block.config.fontSize || (block.config.isSmall ? '11px' : '12px'),
        fontWeight: block.config.fontWeight || 'normal',
        color: block.config.color || '#000',
        fontStyle:
          block.config.fontStyle ||
          (block.config.isItalic ? 'italic' : 'normal'),
          lineHeight: 1.55,
          marginBottom: '5px',
        }}
      dangerouslySetInnerHTML={{ __html: replaceRegionTokens(block.config.content || '') }}
    />
  );

  const renderNote = (block: any, idx: number) => {
    const content = block.config.content || block.config.text || '';
    const bullets: string[] = block.config.bullets || block.config.lines || [];
    const isBullet = block.config.bulletMode && bullets.length > 0;
    return (
      <div
        key={idx}
        style={{
          fontSize: '11px',
          fontStyle:
            block.config.isItalic !== false ? 'italic' : 'normal',
          color: '#222',
          marginBottom: '6px',
          lineHeight: 1.5,
        }}
      >
        {block.config.prefix && <strong>{block.config.prefix} </strong>}
        {isBullet ? (
          <ul style={{ paddingLeft: '16px', margin: '2px 0' }}>
            {bullets.map((b: string, i: number) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        ) : (
          <span dangerouslySetInnerHTML={{ __html: content }} />
        )}
      </div>
    );
  };

  const renderImage = (block: any, idx: number) => {
    const align = block.config.align || 'center';
    const justifyMap: Record<string, string> = {
      left: 'flex-start',
      center: 'center',
      right: 'flex-end',
    };
    return (
      <div
        key={idx}
        style={{
          display: 'flex',
          justifyContent: justifyMap[align] || 'center',
          marginBottom: '6px',
        }}
      >
        {block.config.url && (
          <img
            src={block.config.url}
            alt=""
            style={{
              width: block.config.width || '200px',
              height: 'auto',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        )}
      </div>
    );
  };

  const renderDateRange = (block: any, idx: number) => (
    <div key={idx} style={{ fontSize: '12px', marginBottom: '6px' }}>
      <strong>{block.config.label || 'Valid'}: </strong>
      {block.config.startDate && block.config.endDate
        ? `${block.config.startDate} to ${block.config.endDate}`
        : block.config.startDate || block.config.endDate || '—'}
    </div>
  );

  const renderFooter = (block: any, idx: number) => (
    <div key={idx} style={{ marginTop: '20px' }}>
      {block.config.showDivider && (
        <hr style={{ border: '0.5px solid #888', marginBottom: '10px' }} />
      )}
      <div style={{ fontSize: '12px' }}>
        <div style={{ marginBottom: '4px' }}>
          {block.config.closingText || 'Thanks & Regards,'}
        </div>
        <div style={{ whiteSpace: 'pre-line', fontWeight: 'bold' }}>
          {block.config.signOff || ''}
        </div>
      </div>
    </div>
  );

  // ── In-Bill Table ─────────────────────────────────────────────────────────
  const renderInBillTable = (section: any, idx: number) => {
    const rows = (section.config?.rows || []).filter(rowVisibleForScope);
    const title = section.config?.title || section.title;
    const mode = section.config?.mode || 'overall';
    const isDateWise = mode === 'date-wise';
    const catMap = new Map<string, any[]>();
    rows.forEach((r: any) => {
      if (!catMap.has(r.categoryId)) catMap.set(r.categoryId, []);
      catMap.get(r.categoryId)!.push(r);
    });
    const orderedGroups = categories
      .map(cat => ({ catId: cat.id, catRows: catMap.get(cat.id) || [] }))
      .filter(group => group.catRows.length > 0);
    return (
      <div key={idx} style={{ marginBottom: '10px' }}>
        {title && (
          <div
            style={{
              fontWeight: 'bold',
              fontSize: '12px',
              marginBottom: '4px',
              color: '#7030a0',
              textDecoration: 'underline',
            }}
          >
            {title}
          </div>
        )}
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '11px',
            fontFamily: 'Arial,sans-serif',
            tableLayout: 'fixed',
          }}
        >
          <thead>
            {isDateWise ? (
              <tr>
                <th style={{ ...TH, width: '20%' }}>Category</th>
                <th style={{ ...TH, width: '52%' }}>Product(s)</th>
                <th style={{ ...TH, width: '9%' }}>1-9th</th>
                <th style={{ ...TH, width: '9%' }}>10-20th</th>
                <th style={{ ...TH, width: '9%' }}>21-30th</th>
              </tr>
            ) : (
              <tr>
                <th style={{ ...TH, width: '16%' }}>Category</th>
                <th style={{ ...TH, width: '12%' }}>Subtype</th>
                <th style={{ ...TH, width: '60%' }}>Product(s)</th>
                <th style={{ ...TH, width: '12%' }}>In-bill</th>
              </tr>
            )}
          </thead>
          <tbody>
            {orderedGroups.map(({ catId, catRows }) =>
              catRows.map((row: any, ri: number) => {
                const prodNames = getProdDisplay(row.productIds || []);
                const periods = Array.isArray(row.benefits?.periods) ? row.benefits.periods : [];
                const formatBenefit = (value: any) => {
                  if (value == null || value === '') return '—';
                  const numeric = Number(value);
                  return Number.isFinite(numeric) ? `${numeric.toFixed(1)}%` : `${value}%`;
                };
                return (
                  <tr key={`${catId}-${ri}`}>
                    {ri === 0 && (
                      <td
                        rowSpan={catRows.length}
                        style={{
                          ...TD,
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          fontWeight: 'bold',
                          backgroundColor: '#f5f5f5',
                          lineHeight: 1.2,
                        }}
                      >
                        {getCatName(catId)}
                      </td>
                    )}
                    {isDateWise ? (
                      <>
                        <td style={{ ...TD, wordBreak: 'break-word' }}>
                          {prodNames.map((name, ni) => (
                            <span key={ni}>
                              {ni > 0 && <span style={{ color: '#666' }}>, </span>}
                              {name}
                            </span>
                          ))}
                          {row.metadata?.note && (
                            <div style={{ fontSize: '10px', color: '#666', fontStyle: 'italic' }}>
                              {row.metadata.note}
                            </div>
                          )}
                        </td>
                        {[0, 1, 2].map((periodIndex) => (
                          <td key={`${catId}-${ri}-${periodIndex}`} style={{ ...TD, textAlign: 'center', fontWeight: 'bold' }}>
                            {formatBenefit(periods[periodIndex] ?? row.benefits?.percentage)}
                          </td>
                        ))}
                      </>
                    ) : (
                      <>
                        <td style={{ ...TD, textAlign: 'center', fontStyle: 'italic', color: '#555' }}>
                          {row.subtype || '—'}
                        </td>
                        <td style={{ ...TD, wordBreak: 'break-word' }}>
                          {prodNames.map((name, ni) => (
                            <span key={ni}>
                              {ni > 0 && <span style={{ color: '#666' }}>, </span>}
                              {name}
                            </span>
                          ))}
                          {row.metadata?.note && (
                            <div style={{ fontSize: '10px', color: '#666', fontStyle: 'italic' }}>
                              {row.metadata.note}
                            </div>
                          )}
                        </td>
                        <td style={{ ...TD, textAlign: 'center', fontWeight: 'bold' }}>
                          {row.benefits?.percentage != null
                            ? `${Number(row.benefits.percentage).toFixed(1)}%`
                            : row.benefits?.amount != null
                            ? `₹${row.benefits.amount}`
                            : '—'}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    );
  };

  // ── Value Slabs ───────────────────────────────────────────────────────────
  const renderValueSlabs = (section: any, idx: number) => {
    const cfg = section.config || {};
    const tables: any[] = (cfg.tables || []).map((tbl: any) => ({
      ...tbl,
      rows: (tbl.rows || []).filter(rowVisibleForScope),
    }));
    const title = cfg.title || section.title;
    return (
      <div key={idx} style={{ marginBottom: '10px' }}>
        {title && (
          <div
            style={{
              fontWeight: 'bold',
              fontSize: '13px',
              color: '#7030a0',
              textDecoration: 'underline',
              marginBottom: '4px',
            }}
          >
            {title}
          </div>
        )}
        {cfg.description && (
          <div
            style={{
              fontSize: '11px',
              fontStyle: 'italic',
              marginBottom: '5px',
              color: '#333',
            }}
            dangerouslySetInnerHTML={{ __html: cfg.description }}
          />
        )}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {tables.map((tbl: any, ti: number) => (
            <div key={ti} style={{ flex: '1 1 160px', minWidth: '140px' }}>
              {tbl.title && (
                <div
                  style={{
                    fontWeight: 'bold',
                    fontSize: '11px',
                    textAlign: 'center',
                    marginBottom: '3px',
                  }}
                >
                  {tbl.title}
                </div>
              )}
              <table
                style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}
              >
                <thead>
                  <tr>
                    <th style={TH}>GSR Value (₹)</th>
                    <th style={TH}>Benefit</th>
                  </tr>
                </thead>
                <tbody>
                  {(tbl.rows || []).map((row: any, ri: number) => (
                    <tr
                      key={ri}
                      style={{ backgroundColor: ri % 2 === 0 ? '#fff' : '#f9f9f9' }}
                    >
                      <td style={{ ...TD, textAlign: 'center' }}>{fmt(row.range)}</td>
                      <td
                        style={{
                          ...TD,
                          textAlign: 'center',
                          fontWeight: 'bold',
                        }}
                      >
                        {fmt(row.benefit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── Early Bird ────────────────────────────────────────────────────────────
  const renderEarlyBird = (section: any, idx: number) => {
    const cfg = section.config || {};
    const tables: any[] = (cfg.tables || []).map((tbl: any) => ({
      ...tbl,
      rows: (tbl.rows || []).filter(rowVisibleForScope),
    }));
    const title = cfg.title || section.title;
    return (
      <div key={idx} style={{ marginBottom: '10px' }}>
        {title && (
          <div
            style={{
              fontWeight: 'bold',
              fontSize: '13px',
              color: '#7030a0',
              textDecoration: 'underline',
              marginBottom: '3px',
            }}
          >
            {title}
          </div>
        )}
        {(cfg.startDate || cfg.endDate) && (
          <div
            style={{ fontSize: '11px', color: '#555', marginBottom: '5px', fontStyle: 'italic' }}
          >
            {cfg.startDate && cfg.endDate
              ? `${cfg.startDate} – ${cfg.endDate}`
              : cfg.startDate || cfg.endDate}
          </div>
        )}
        <table
          style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', marginBottom: '4px' }}
        >
          <thead>
            <tr>
              <th style={{ ...TH, width: '30%' }}>Purchase Window</th>
              <th style={{ ...TH, width: '35%' }}>GSR Slab (₹)</th>
              <th style={{ ...TH, width: '35%' }}>Additional Benefit</th>
            </tr>
          </thead>
          <tbody>
            {tables.map((tbl: any, ti: number) =>
              (tbl.rows || []).map((row: any, ri: number) => (
                <tr
                  key={`${ti}-${ri}`}
                  style={{ backgroundColor: (ti + ri) % 2 === 0 ? '#fff' : '#f9f9f9' }}
                >
                  {ri === 0 && (
                    <td
                      rowSpan={tbl.rows.length}
                      style={{
                        ...TD,
                        textAlign: 'center',
                        fontWeight: 'bold',
                        verticalAlign: 'middle',
                        backgroundColor: '#f5f5f5',
                      }}
                    >
                      {tbl.label || `Window ${ti + 1}`}
                    </td>
                  )}
                  <td style={{ ...TD, textAlign: 'center' }}>{fmt(row.range)}</td>
                  <td
                    style={{
                      ...TD,
                      textAlign: 'center',
                      fontWeight: 'bold',
                      color: '#1a5c1a',
                    }}
                  >
                    {fmt(row.benefit)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  // ── Bonanza ───────────────────────────────────────────────────────────────
  const renderBonanza = (section: any, idx: number) => {
    const cfg = section.config || {};
    const rows: any[] = (cfg.rows || []).filter(rowVisibleForScope);
    const title = cfg.title || section.title;
    return (
      <div key={idx} style={{ marginBottom: '10px' }}>
        {title && (
          <div
            style={{
              fontWeight: 'bold',
              fontSize: '13px',
              color: '#7030a0',
              textDecoration: 'underline',
              marginBottom: '3px',
            }}
          >
            {title}
          </div>
        )}
        {(cfg.startDate || cfg.endDate) && (
          <div style={{ fontSize: '11px', color: '#555', marginBottom: '4px', fontStyle: 'italic' }}>
            {cfg.startDate && cfg.endDate
              ? `${cfg.startDate} – ${cfg.endDate}`
              : cfg.startDate || cfg.endDate}
          </div>
        )}
        {cfg.introText && (
          <div
            style={{ fontSize: '11px', marginBottom: '6px' }}
            dangerouslySetInnerHTML={{ __html: cfg.introText }}
          />
        )}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <thead>
            <tr>
              <th style={{ ...TH, width: '45%' }}>Billing Threshold (GSR)</th>
              <th style={{ ...TH, width: '55%' }}>Gift / Reward</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any, ri: number) => (
              <tr key={ri} style={{ backgroundColor: ri % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                <td style={{ ...TD, textAlign: 'center', fontWeight: 'bold' }}>
                  {fmt(row.gsrValue)}
                </td>
                <td style={{ ...TD, textAlign: 'center', fontWeight: 'bold', color: '#7030a0' }}>
                  {fmt(row.benefit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // ── Horizontal Row (side-by-side) ─────────────────────────────────────────
  const renderHorizontalRow = (block: any, idx: number) => {
    const children = block.config?.children || [];
    return (
      <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
        {children.map((child: any, ci: number) => (
          <div key={ci} style={{ flex: '1 1 180px', minWidth: 0 }}>
            {renderBlock(child, ci)}
          </div>
        ))}
      </div>
    );
  };

  // ── Custom Table ──────────────────────────────────────────────────────────
  const renderTable = (block: any, idx: number) => {
    const cols = block.config?.columns || [];
    const rows = (block.config?.rows || []).filter(rowVisibleForScope);
    if (!cols.length) return null;

    const getWidth = (col: any) => {
      switch (col.dataType) {
        case 'category-selector':
          return '18%';
        case 'subtype-selector':
          return '14%';
        case 'product-multi-select':
          return '40%';
        case 'applicability-selector':
          return '14%';
        case 'percentage':
          return '12%';
        case 'currency':
          return '15%';
        case 'range':
          return cols.length === 2 ? '68%' : '28%';
        default:
          return cols.length === 2 ? '70%' : undefined;
      }
    };

    const categoryColIndex = cols.findIndex((c: any) => c.dataType === 'category-selector');
    const categoryCol = categoryColIndex >= 0 ? cols[categoryColIndex] : null;
    const categoryOrder = new Map(categories.map((cat, index) => [cat.id, index]));

    const groupedRows = categoryCol
      ? (() => {
          const grouped = new Map<string, { categoryId: string; categoryLabel: string; rows: any[] }>();

          rows.forEach((row: any) => {
            const rawCategory = row?.values?.[categoryCol.id] ?? row?.[categoryCol.id] ?? row?.[categoryCol.label] ?? row?.categoryId ?? '';
            const categoryId = String(rawCategory || '__uncategorized__');
            const categoryLabel = categoryId === '__uncategorized__'
              ? 'Uncategorized'
              : getCatName(categoryId);

            if (!grouped.has(categoryId)) {
              grouped.set(categoryId, { categoryId, categoryLabel, rows: [] });
            }
            grouped.get(categoryId)!.rows.push(row);
          });

          return [...grouped.values()].sort((a, b) => {
            const aIdx = categoryOrder.has(a.categoryId) ? categoryOrder.get(a.categoryId)! : Number.MAX_SAFE_INTEGER;
            const bIdx = categoryOrder.has(b.categoryId) ? categoryOrder.get(b.categoryId)! : Number.MAX_SAFE_INTEGER;
            if (aIdx !== bIdx) return aIdx - bIdx;
            return a.categoryLabel.localeCompare(b.categoryLabel);
          });
        })()
      : null;

    return (
      <table
        key={idx}
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '11px',
          marginBottom: '8px',
          tableLayout: 'fixed',
        }}
      >
        <thead>
          <tr>
            {cols.map((c: any, ci: number) => (
              <th
                key={ci}
                style={{
                  ...TH,
                  width: getWidth(c),
                  padding: '3px 4px',
                  fontSize: '10px',
                  lineHeight: 1.2,
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groupedRows
            ? groupedRows.flatMap(group =>
                group.rows.map((row: any, ri: number) => (
                  <tr key={row.id || `${group.categoryId}-${ri}`} style={{ backgroundColor: ri % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                    {cols.map((c: any, ci: number) => {
                      if (c.dataType === 'category-selector') {
                        if (ri !== 0) return null;
                        return (
                          <td
                            key={ci}
                            rowSpan={group.rows.length}
                            style={{
                              ...TD,
                              textAlign: 'center',
                              verticalAlign: 'middle',
                              fontWeight: 'bold',
                              backgroundColor: '#f5f5f5',
                              lineHeight: 1.2,
                              padding: '4px 4px',
                              wordBreak: 'break-word',
                            }}
                          >
                            {group.categoryLabel}
                          </td>
                        );
                      }

                      const align = c.dataType === 'product-multi-select' ? 'left' : 'center';
                      return (
                        <td
                          key={ci}
                          style={{
                            ...TD,
                            textAlign: align,
                            wordBreak: 'break-word',
                            overflowWrap: 'anywhere',
                            whiteSpace: 'normal',
                            padding: '4px 5px',
                          }}
                        >
                          {formatTableValue(c, row)}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )
            : rows.map((row: any, ri: number) => (
                <tr key={row.id || ri} style={{ backgroundColor: ri % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                  {cols.map((c: any, ci: number) => (
                    <td
                      key={ci}
                      style={{
                        ...TD,
                        textAlign: c.dataType === 'percentage' || c.dataType === 'currency' || c.dataType === 'number' ? 'right' : 'center',
                        wordBreak: 'break-word',
                        overflowWrap: 'anywhere',
                        whiteSpace: 'normal',
                        padding: '4px 5px',
                      }}
                    >
                      {formatTableValue(c, row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    );
  };

  // ── Composite / Header ────────────────────────────────────────────────────
  const renderComposite = (section: any, idx: number) => {
    const blocks: any[] = section.config?.blocks || [];
    return (
      <div key={idx} style={{ marginBottom: '6px' }}>
        {blocks.map((b, bi) => renderBlock(b, bi))}
      </div>
    );
  };

  // ── Grid Table ────────────────────────────────────────────────────────────
  const renderGridTable = (block: any, idx: number) => {
    const cfg = block.config || {};
    const headers: string[] = cfg.headers || [];
    const allowedColumnTypes = new Set(['text', 'number', 'percentage', 'currency', 'range', 'date']);
    const columnTypes: string[] = headers.map((_, idx) => allowedColumnTypes.has(cfg.columnTypes?.[idx]) ? cfg.columnTypes[idx] : 'text');
    // Support both old string[][] and new GridRow[] ({ id, values, scopeIds? }) formats
    const rows: string[][] = (cfg.rows || []).map((r: any) => Array.isArray(r) ? r : (r.values || []));
    const formatCell = (value: string, colIdx: number) => {
      const type = columnTypes[colIdx] || 'text';
      if (value === '' || value == null) return '—';
      if (type === 'currency') return `₹${value}`;
      if (type === 'percentage') return `${value}%`;
      return value;
    };
    return (
      <div key={idx} style={{ marginBottom: '10px' }}>
        {cfg.title && (
          <div style={{ fontWeight: 'bold', fontSize: '12px', color: '#7030a0', textDecoration: 'underline', marginBottom: '4px' }}>
            {cfg.title}
          </div>
        )}
        {cfg.note && (
          <div style={{ fontSize: '11px', fontStyle: 'italic', color: '#333', marginBottom: '5px' }}>
            {cfg.note}
          </div>
        )}
        {headers.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', fontFamily: 'Arial,sans-serif' }}>
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th key={i} style={{ ...TH, textAlign: i === 0 ? 'left' : 'center' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} style={{ backgroundColor: ri % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      style={{
                        ...TD,
                        textAlign: columnTypes[ci] === 'currency' || columnTypes[ci] === 'percentage' || columnTypes[ci] === 'number' ? 'right' : ci === 0 ? 'left' : 'center',
                        fontWeight: ci === 0 ? 'bold' : 'normal',
                      }}
                    >
                      {formatCell(cell, ci)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  // ── Smart Paging Logic ───────────────────────────────────────────────────
  const [paginatedPages, setPaginatedPages] = useState<any[][]>([]);
  const [isMeasuring, setIsMeasuring] = useState(true);
  const measureRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!measureRef.current) return;

    // A4 dimensions in pixels (roughly 96 DPI)
    // 297mm = ~1122px, 210mm = ~794px
    // We'll use mm directly in our threshold for accuracy.
    const PAGE_HEIGHT_MM = 297;
    const MARGIN_TOP_MM = 20;
    const MARGIN_BOTTOM_MM = 20;
    const USABLE_HEIGHT_MM = PAGE_HEIGHT_MM - MARGIN_TOP_MM - MARGIN_BOTTOM_MM;

    // Convert MM to PX for measurement
    const mmToPx = (mm: number) => (mm * 96) / 25.4;
    const usableHeightPx = mmToPx(USABLE_HEIGHT_MM);

    const sectionElements = measureRef.current.children;
    const pages: any[][] = [[]];
    let currentPageHeight = 0;

    for (let i = 0; i < sectionElements.length; i++) {
      const el = sectionElements[i] as HTMLElement;
      const sectionHeight = el.offsetHeight;
      const sectionData = scheme.sections[i];

      // If adding this section exceeds usable height, move to new page
      // (Unless it's the first section on a page, then we must put it there)
      if (currentPageHeight + sectionHeight > usableHeightPx && pages[pages.length - 1].length > 0) {
        pages.push([sectionData]);
        currentPageHeight = sectionHeight;
      } else {
        pages[pages.length - 1].push(sectionData);
        currentPageHeight += sectionHeight;
      }
    }

    setPaginatedPages(pages);
    setIsMeasuring(false);
  }, [scheme.sections]);

  // ── Master dispatcher ─────────────────────────────────────────────────────
  const renderBlock = (block: any, idx: number): React.ReactNode => {
    if (!block) return null;
    switch (block.type as string) {
      case 'section-title':    return renderSectionTitle(block, idx);
      case 'rich-text':        return renderRichText(block, idx);
      case 'note':             return renderNote(block, idx);
      case 'image':            return renderImage(block, idx);
      case 'date-range':       return renderDateRange(block, idx);
      case 'footer':           return renderFooter(block, idx);
      case 'horizontal-row':   return renderHorizontalRow(block, idx);
      case 'in-bill-table':    return renderInBillTable(block, idx);
      case 'value-slabs':      return renderValueSlabs(block, idx);
      case 'early-bird':       return renderEarlyBird(block, idx);
      case 'bonanza':          return renderBonanza(block, idx);
      case 'table':            return renderTable(block, idx);
      case 'grid-table':       return renderGridTable(block, idx);
      case 'spacer':           return <div key={idx} style={{ height: '8px' }} />;
      case 'bullet-list':
        return (
          <ul key={idx} style={{ fontSize: '11px', paddingLeft: '18px', marginBottom: '6px', lineHeight: 1.6 }}>
            {(block.config?.items || []).map((item: string, i: number) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
      case 'header':
      case 'composite-preset': return renderComposite(block, idx);
      default:                 return null;
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '40px',
        alignItems: 'center',
        paddingBottom: '80px',
      }}
    >
      {/* Hidden container for measuring heights and for printing */}
      <div
        ref={measureRef}
        id="scheme-letter-content"
        style={{
          position: 'absolute',
          top: -9999,
          left: -9999,
          width: '210mm',
          padding: '20mm 22mm', // Matching A4 margins
          boxSizing: 'border-box',
          visibility: 'hidden',
        }}
      >
        {scheme.sections.map((section, si) => (
          <div key={`measure-${si}`} style={{ width: '100%' }}>
            {renderBlock(section, si)}
          </div>
        ))}
      </div>

      {isMeasuring ? (
        <div style={{ padding: '40px', color: '#888', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Preparing Smart Preview...
        </div>
      ) : (
        paginatedPages.map((pageSections, pi) => (
          <div
            key={`page-${pi}`}
            style={{
              width: '210mm',
              height: '297mm',
              backgroundColor: '#fff',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0,0,0,0.05)',
              position: 'relative',
              overflow: 'hidden',
              boxSizing: 'border-box',
              padding: '20mm 22mm',
              display: 'flex',
              flexDirection: 'column',
            }}
            className="document-sheet"
          >
            {/* Watermark */}
            <div
              className="letter-watermark-preview"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                zIndex: 0,
              }}
            >
              <img
                src="/logo.png"
                alt=""
                style={{ width: '80%', opacity: 0.04, transform: 'translateY(-60px)' }}
              />
            </div>

            {/* Page Number */}
            <div style={{
              position: 'absolute',
              bottom: '12mm',
              right: '22mm',
              fontSize: '10px',
              color: '#bbb',
              zIndex: 10,
              fontWeight: 800,
              fontFamily: 'monospace'
            }}>
              {pi + 1} / {paginatedPages.length}
            </div>

            {/* Content (Visual only, not used for printing) */}
            <div
              style={{
                position: 'relative',
                zIndex: 1,
                fontFamily: 'Arial, sans-serif',
                fontSize: '12px',
                color: '#000',
                lineHeight: 1.45,
              }}
            >
              {pageSections.map((section, si) => (
                <React.Fragment key={section.uiKey || section.sourceBlockId || section.id || si}>
                  {renderBlock(section, si)}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
