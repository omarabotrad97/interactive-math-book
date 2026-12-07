import { PositionalSceneSlide } from '../lesson1/PositionalSceneSlide';

export interface PositionAbovePilotSlideProps {
  onExit: () => void;
  onContinueToNextSlide: () => void;
}

/**
 * Compatibility wrapper preserving existing imports for Pilot Slide 1 (`slide-01-above`)
 * backed by the generalized `<PositionalSceneSlide />` engine.
 */
export function PositionAbovePilotSlide({
  onExit,
  onContinueToNextSlide,
}: PositionAbovePilotSlideProps) {
  return (
    <PositionalSceneSlide
      slideId="slide-01-above"
      onExit={onExit}
      onGoToSlide={(idx) => {
        if (idx === 1) onContinueToNextSlide();
      }}
    />
  );
}
