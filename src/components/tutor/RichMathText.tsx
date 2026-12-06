import { Fragment } from 'react';
import {
  parseTutorStructuredBlocks,
  tokenizeMathRuns,
  type InlineRun,
} from '../../../lib/tutor-ui';

function MathInlineRuns({ runs }: { runs: InlineRun[] }) {
  return (
    <>
      {runs.map((run, idx) =>
        run.kind === 'math' ? (
          <bdi
            key={idx}
            dir="ltr"
            className="mx-0.5 inline-block rounded-[var(--radius-2xs)] bg-[var(--surface-muted)] px-1 font-bold text-[var(--ink-dark)] tabular-nums"
          >
            {run.value}
          </bdi>
        ) : (
          <Fragment key={idx}>{run.value}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Renders inline Arabic text while isolating embedded LTR numeric runs, equations,
 * signed values, and comparisons inside `<bdi dir="ltr">` with tabular numerals.
 */
export function MathInlineText({ text }: { text: string }) {
  const runs = tokenizeMathRuns(text);
  return <MathInlineRuns runs={runs} />;
}

/**
 * Renders multi-line structured educational copy into semantic paragraphs, ordered step lists,
 * and bullet lists with bidirectional math isolation and emoji stripping.
 */
export function RichMathText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const blocks = parseTutorStructuredBlocks(text);
  if (blocks.length === 0) return null;

  return (
    <div className={`space-y-2 leading-[1.7] ${className}`.trim()}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'ordered-list') {
          return (
            <ol
              key={bIdx}
              className="list-decimal space-y-1.5 ps-5 text-[var(--ink-dark)] marker:font-extrabold marker:text-[var(--brand-primary)]"
            >
              {block.items.map((itemRuns, iIdx) => (
                <li key={iIdx}>
                  <MathInlineRuns runs={itemRuns} />
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === 'unordered-list') {
          return (
            <ul
              key={bIdx}
              className="list-disc space-y-1 ps-5 text-[var(--ink-dark)] marker:text-[var(--brand-primary)]"
            >
              {block.items.map((itemRuns, iIdx) => (
                <li key={iIdx}>
                  <MathInlineRuns runs={itemRuns} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bIdx} className="text-[var(--ink-dark)]">
            {block.items.map((itemRuns, iIdx) => (
              <MathInlineRuns key={iIdx} runs={itemRuns} />
            ))}
          </p>
        );
      })}
    </div>
  );
}
