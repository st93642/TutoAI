'use client';

import React, { useMemo, useState } from 'react';

const SAMPLES = [
  {
    label: 'LV Pozitīvs',
    text: 'Gudrs algoritms brīnišķīgi palīdz studentiem ātri mācīties!',
    enWords: ['Smart', 'algorithm', 'wonderfully', 'helps', 'students', 'quickly', 'learn', '!'],
    align: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    label: 'LV Jaukts / Kritisks',
    text: 'Jaunā sistēma strādā ātri, bet dažreiz rada kļūdas.',
    enWords: ['The new', 'system', 'works', 'fast', ',', 'but', 'sometimes', 'causes', 'errors', '.'],
    align: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  },
  {
    label: 'EN Paraugs',
    text: 'Modern neural networks understand natural language amazingly well.',
    enWords: ['Mūsdienīgi', 'neironu', 'tīkli', 'izprot', 'dabisko', 'valodu', 'brīnišķīgi', 'labi', '.'],
    align: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  },
];

const POSITIVE_WORDS = new Set([
  'gudrs', 'brīnišķīgi', 'palīdz', 'ātri', 'lieliski', 'labi', 'super', 'patīk', 'mīlu',
  'smart', 'wonderfully', 'helps', 'fast', 'amazingly', 'well', 'great', 'good', 'love', 'modern',
]);

const NEGATIVE_WORDS = new Set([
  'kļūdas', 'slikti', 'lēni', 'salūza', 'problēma', 'bīstami', 'nepatīk', 'grūti',
  'errors', 'bad', 'slow', 'broken', 'problem', 'wrong', 'hard', 'fail', 'bias',
]);

function guessPosTag(token: string): { tag: string; colorVar: string } {
  if (/^[!?,.;:]+$/.test(token)) return { tag: 'Pieturz.', colorVar: 'var(--text-muted)' };
  const lower = token.toLowerCase();
  if (
    ['palīdz', 'mācīties', 'strādā', 'rada', 'understand', 'works', 'helps', 'learn', 'causes', 'ir', 'mācās'].includes(lower)
  ) {
    return { tag: 'Darb.v.', colorVar: 'var(--accent-secondary)' };
  }
  if (
    ['gudrs', 'jaunā', 'ātri', 'brīnišķīgi', 'modern', 'neural', 'natural', 'smart', 'amazingly', 'well', 'fast', 'dažreiz'].includes(lower)
  ) {
    return { tag: 'Īp./Apst.v.', colorVar: 'var(--accent-warm)' };
  }
  if (['bet', 'un', 'vai', 'ka', 'jo', 'but', 'and', 'or'].includes(lower)) {
    return { tag: 'Saiklis', colorVar: 'var(--text-muted)' };
  }
  return { tag: 'Lietv.', colorVar: 'var(--accent-primary)' };
}

export function Module8Lab() {
  const [text, setText] = useState(SAMPLES[0].text);
  const [activeSampleIdx, setActiveSampleIdx] = useState<number>(0);
  const [hoveredAlign, setHoveredAlign] = useState<number | null>(null);

  const analysis = useMemo(() => {
    const rawTokens = text.match(/[\p{L}\p{N}]+|[!?,.;:]/gu) ?? [];
    let posHits = 0;
    let negHits = 0;

    const tokens = rawTokens.map((tok, idx) => {
      const lower = tok.toLowerCase();
      let sentiment: 'pos' | 'neg' | 'neu' = 'neu';
      if (POSITIVE_WORDS.has(lower)) {
        sentiment = 'pos';
        posHits++;
      } else if (NEGATIVE_WORDS.has(lower)) {
        sentiment = 'neg';
        negHits++;
      }
      const pos = guessPosTag(tok);
      return { idx, text: tok, pos, sentiment };
    });

    const totalHits = posHits + negHits;
    const score = totalHits === 0 ? 0 : Math.round(((posHits - negHits) / totalHits) * 100);
    const label =
      score > 20 ? 'Pozitīvs noskaņojums' : score < -20 ? 'Negatīvs noskaņojums' : 'Neitrāls / Jaukts';

    return { tokens, score, label, posHits, negHits };
  }, [text]);

  const sample = SAMPLES[activeSampleIdx];
  const sampleSrcTokens = sample.text.match(/[\p{L}\p{N}]+|[!?,.;:]/gu) ?? [];

  return (
    <div className="space-y-6 wrap-anywhere">
      {/* Input + Presets */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="nlp-input" className="text-xs font-semibold text-[var(--text-primary)]">
            Ievadiet latviešu vai angļu teikumu analīzei:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLES.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={activeSampleIdx === idx && text === s.text}
                onClick={() => {
                  setText(s.text);
                  setActiveSampleIdx(idx);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeSampleIdx === idx && text === s.text
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <input
          id="nlp-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="form-field bg-[var(--bg-page)] text-[var(--text-primary)]"
          placeholder="Ierakstiet teikumu..."
        />
      </div>

      {/* Stage 1 & 2: Tokenization & POS Tagging */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">1. Tokenizācija</span>
            <span className="font-mono text-[var(--text-muted)] tabular-nums">
              {analysis.tokens.length} tokeni
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {analysis.tokens.map((t) => (
              <span
                key={t.idx}
                className="inline-flex items-baseline gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono text-xs text-[var(--text-primary)]"
              >
                <span className="text-[10px] text-[var(--text-muted)]">{t.idx}</span>
                <span>{t.text}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          <span className="block text-xs font-semibold text-[var(--text-primary)]">
            2. Vārdšķiru marķēšana (POS Tagging)
          </span>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Vienkāršots piemērs. Nezināmi vārdi tiek atzīmēti kā lietvārdi.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {analysis.tokens.map((t) => (
              <div
                key={`pos-${t.idx}`}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-center"
              >
                <span className="block text-xs font-medium text-[var(--text-primary)]">
                  {t.text}
                </span>
                <span
                  className="block font-mono text-[10px] font-semibold"
                  style={{ color: t.pos.colorVar }}
                >
                  {t.pos.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stage 3: Sentiment Meter */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            3. Noskaņojuma analīze (Sentiment Analysis)
          </span>
          <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] tabular-nums">
            {analysis.label} ({analysis.score > 0 ? `+${analysis.score}` : analysis.score}%)
          </span>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${(analysis.score + 100) / 2}%`,
              backgroundColor:
                analysis.score > 20
                  ? 'var(--accent-secondary)'
                  : analysis.score < -20
                  ? 'var(--accent-error)'
                  : 'var(--accent-primary)',
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {analysis.tokens.map((t) => (
            <span
              key={`sent-${t.idx}`}
              className={`rounded px-1.5 py-0.5 ${
                t.sentiment === 'pos'
                  ? 'bg-[var(--accent-secondary-soft)] font-semibold text-[var(--accent-secondary)]'
                  : t.sentiment === 'neg'
                  ? 'bg-[var(--accent-error-soft)] font-semibold text-[var(--accent-error)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {t.text}
            </span>
          ))}
        </div>
      </div>

      {/* Stage 4: Attention-Style Translation Alignment */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
        <p className="text-xs font-semibold text-[var(--text-primary)]">
          4. Vārdu atbilstība tulkojumā (izvēlieties vārdu)
        </p>
        {text !== sample.text && (
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Tulkojums ir pieejams tikai paraugiem. Zemāk redzams pēdējais izvēlētais paraugs.
          </p>
        )}
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {sampleSrcTokens.map((w, idx) => (
              <button
                key={`src-${idx}`}
                type="button"
                aria-pressed={hoveredAlign === idx}
                onMouseEnter={() => setHoveredAlign(idx)}
                onMouseLeave={() => setHoveredAlign(null)}
                onFocus={() => setHoveredAlign(idx)}
                onClick={() => setHoveredAlign(idx)}
                onBlur={() => setHoveredAlign(null)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  hoveredAlign === idx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {sample.enWords.map((w, idx) => {
              const linked = hoveredAlign !== null && sample.align[hoveredAlign] === idx;
              return (
                <span
                  key={`tgt-${idx}`}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    linked
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[var(--on-accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                  }`}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
