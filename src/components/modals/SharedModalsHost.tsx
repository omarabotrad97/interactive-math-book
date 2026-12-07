import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useModalStore } from '../../stores/useModalStore';
import { BadgeUnlockModal } from './BadgeUnlockModal';
import { CurriculumInfoModal } from './CurriculumInfoModal';
import { CurriculumSearchSheet } from './CurriculumSearchSheet';
import { DisplayPrefsDialog } from './DisplayPrefsDialog';
import { FinishReportDialog } from './FinishReportDialog';
import { LessonPickerSheet } from './LessonPickerSheet';
import { MoreSheet } from './MoreSheet';
import { ResetDialog } from './ResetDialog';
import { StationInfoSheet } from './StationInfoSheet';

/**
 * Mounts whichever global modal or bottom sheet is currently active in `useModalStore`.
 * Automatically dismisses route-bound overlays when navigating (e.g. browser Back/Forward),
 * while preserving post-navigation celebration/report dialogs (`badge`, `report`).
 */
export function SharedModalsHost() {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);
  const active = useModalStore((s) => s.active);
  const closeModal = useModalStore((s) => s.closeModal);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      const current = useModalStore.getState().active;
      if (current && current.type !== 'badge' && current.type !== 'report') {
        closeModal();
      }
    }
  }, [pathname, closeModal]);

  return (
    <>
      <DisplayPrefsDialog open={active?.type === 'prefs'} onClose={closeModal} />
      <ResetDialog open={active?.type === 'reset'} onClose={closeModal} />
      <MoreSheet open={active?.type === 'more'} onClose={closeModal} />
      <CurriculumSearchSheet open={active?.type === 'catalogSearch'} onClose={closeModal} />
      <LessonPickerSheet open={active?.type === 'lessonPicker'} onClose={closeModal} />
      <FinishReportDialog
        open={active?.type === 'report'}
        lessonKeyOverride={active?.type === 'report' ? active.lessonKey : undefined}
        onClose={closeModal}
      />
      <BadgeUnlockModal
        open={active?.type === 'badge'}
        badge={active?.type === 'badge' ? active.badge : null}
        isPreview={active?.type === 'badge' ? active.isPreview : false}
        onClose={closeModal}
      />
      {active?.type === 'stationInfo' ? (
        <StationInfoSheet
          open
          lessonKey={active.lessonKey}
          nodeId={active.nodeId}
          onClose={closeModal}
        />
      ) : null}
      {active?.type === 'curriculumInfo' ? (
        <CurriculumInfoModal
          open
          item={active.item}
          locked={active.locked}
          upcoming={active.upcoming}
          unlockMessage={active.unlockMessage}
          onClose={closeModal}
        />
      ) : null}
    </>
  );
}
