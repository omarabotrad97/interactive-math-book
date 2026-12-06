import { createRoot, type Root } from 'react-dom/client';
import { ConceptAnimation } from '../components/visuals/ConceptAnimation';
import type { ConceptAnimConfig } from '../components/visuals/conceptAnimDrawers';

export interface BookConceptAnimMountOpts {
  compact?: boolean;
  hideControls?: boolean;
  hideHeader?: boolean;
  initialStep?: number;
  lesson?: number;
  onValueChange?: (absVal: number, signedVal: number) => void;
  onStepChange?: (stepIdx: number) => void;
}

export interface BookConceptAnimHandle {
  update: (nextCfg: Partial<ConceptAnimConfig>) => void;
  setStep: (stepIdx: number) => void;
  destroy: () => void;
  pause: () => void;
}

/**
 * Exposes React `<ConceptAnimation />` via legacy `window.BookConceptAnim.mount(cfg, container, opts)`
 * contract so Grade 5 stations reuse the unified React SVG animation engine without duplicate code.
 */
export function ensureBookConceptAnimBridge() {
  const win = window as Window & {
    BookConceptAnim?: {
      mount: (
        cfg: ConceptAnimConfig,
        container: HTMLElement | null,
        opts?: BookConceptAnimMountOpts,
      ) => BookConceptAnimHandle | null;
    };
  };

  win.BookConceptAnim = {
    mount(cfg, container, opts = {}) {
      if (!container || !cfg) return null;
      let activeCfg: ConceptAnimConfig = { ...cfg };
      let activeStep = opts.initialStep;
      let root: Root | null = createRoot(container);

      const render = () => {
        if (!root) return;
        root.render(
          <ConceptAnimation
            cfg={activeCfg}
            compact={Boolean(opts.compact)}
            hideControls={Boolean(opts.hideControls)}
            hideHeader={Boolean(opts.hideHeader)}
            initialStep={opts.initialStep}
            externalStep={activeStep}
            onValueChange={opts.onValueChange}
            onStepChange={opts.onStepChange}
          />,
        );
      };

      render();

      return {
        update(nextCfg) {
          activeCfg = { ...activeCfg, ...nextCfg };
          render();
        },
        setStep(stepIdx) {
          activeStep = stepIdx;
          render();
        },
        pause() {
          // Motion and CSS ambient state respect global reduced-motion / calm prefs automatically
        },
        destroy() {
          if (root) {
            const r = root;
            root = null;
            queueMicrotask(() => r.unmount());
          }
        },
      };
    },
  };
}
