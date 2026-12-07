import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import {
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  normalizeArabicCatalogText,
  type CatalogLessonEntry,
  type CatalogUnitEntry,
} from '../../data/curriculumCatalog';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { LessonCard } from '../catalog';
import { Button, DialogModal, SecondaryButton, Tabs } from '../ui';

export interface CurriculumSearchSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Secondary Search, Full Curriculum Index & Topics sheet moved out of primary child screens
 * and accessible on demand from the More (`المزيد`) sheet. Preserves 100% of search & index
 * functionality without cluttering grade or unit selection views.
 */
export function CurriculumSearchSheet({ open, onClose }: CurriculumSearchSheetProps) {
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const openCurriculumInfo = useModalStore((s) => s.openCurriculumInfo);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'index' | 'topics'>('index');

  // Reset search input and tab whenever the sheet closes so reopening always starts clean
  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      setActiveTab('index');
    }
  }, [open]);

  const ov = useMemo(
    () => computeCurriculumOverview(book, testModeEnabled),
    [book, testModeEnabled],
  );
  const model = useMemo(
    () => buildUnifiedCatalogModel(book, testModeEnabled, ov),
    [book, testModeEnabled, ov],
  );

  const activateLesson = (lesson: CatalogLessonEntry) => {
    if (lesson.upcoming || lesson.locked) {
      onClose();
      openCurriculumInfo({
        item: lesson.metaItem,
        locked: lesson.locked,
        upcoming: lesson.upcoming,
        unlockMessage: lesson.metaItem.unlockReq,
      });
      return;
    }

    onClose();
    if (lesson.id.startsWith('g1_u0_l')) {
      navigate(`/g1/${lesson.id.replace('g1_u0_l', 'u0-lesson')}`);
      return;
    }
    if (lesson.id === 'project') {
      navigate('/project/u1');
      return;
    }
    if (lesson.id === 'u2_project') {
      navigate('/project/u2');
      return;
    }
    navigate(`/lesson/${lesson.id}`);
  };

  const activateUnit = (unit: CatalogUnitEntry) => {
    if (!unit.available || !unit.routePath) {
      onClose();
      openCurriculumInfo({
        item: unit.metaItem ?? {
          id: unit.id,
          kicker: unit.kicker,
          title: unit.title,
          sub: unit.upcomingMeta?.sub ?? '',
          desc: unit.upcomingMeta?.desc ?? '',
          duration: 'متعدد الدروس',
          points: unit.upcoming ? 'قريبًا' : 'محفوظة',
          kind: 'وحدة دراسية',
          unlockReq: unit.upcomingMeta?.unlockReq,
        },
        locked: unit.locked,
        upcoming: unit.upcoming,
        unlockMessage: unit.upcomingMeta?.unlockReq,
      });
      return;
    }
    onClose();
    navigate(unit.routePath);
  };

  const normQ = normalizeArabicCatalogText(searchQuery);
  const searchHits = useMemo(() => {
    if (!normQ) return [];
    const hits: Array<{
      id: string;
      gradeNum: 1 | 5;
      title: string;
      meta: string;
      available: boolean;
      pct: number;
      progressText: string;
      onClick: () => void;
    }> = [];

    for (const g of model.grades) {
      const gMatch = normalizeArabicCatalogText(g.title).includes(normQ);
      for (const u of g.units) {
        const uMatch =
          gMatch || normalizeArabicCatalogText(`${u.title} ${u.kicker}`).includes(normQ);
        if (u.lessons.length) {
          for (const l of u.lessons) {
            if (
              uMatch ||
              normalizeArabicCatalogText(`${l.title} ${l.kicker}`).includes(normQ)
            ) {
              hits.push({
                id: l.id,
                gradeNum: g.num,
                title: l.title,
                meta: `${g.title} · ${u.title}`,
                available: l.available,
                pct: l.pct,
                progressText: l.progressText,
                onClick: () => activateLesson(l),
              });
            }
          }
        } else if (uMatch) {
          hits.push({
            id: u.id,
            gradeNum: g.num,
            title: u.title,
            meta: g.title,
            available: u.available,
            pct: u.pct,
            progressText: u.upcoming ? 'قريبًا' : `${u.pct}%`,
            onClick: () => activateUnit(u),
          });
        }
      }
    }
    return hits;
  }, [normQ, model]);

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="البحث والفهرس والمواضيع"
      subtitle="ابحث عن أي صف أو وحدة أو درس أو استعرض جميع المواضيع المتاحة"
      variant="sheet"
      maxWidthClass="max-w-xl"
      footer={
        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          إغلاق
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--muted)]"
            >
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              inputMode="search"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن درس أو موضوع..."
              aria-label="ابحث عن صف أو وحدة أو درس"
              autoComplete="off"
              className="min-h-[44px] w-full rounded-xl border border-[rgba(11,96,73,0.2)] bg-[var(--surface-card)] ps-9 pe-11 py-2 text-sm font-bold text-[var(--ink-dark)] placeholder:font-normal placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute inset-y-0 end-0.5 my-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <Tabs
            ariaLabel="عرض الفهرس أو المواضيع"
            activeId={activeTab}
            onChange={(tab) => {
              setActiveTab(tab);
              setSearchQuery('');
            }}
            items={[
              { id: 'index', label: 'الفهرس' },
              { id: 'topics', label: 'المواضيع' },
            ]}
          />
        </div>

        {normQ ? (
          searchHits.length ? (
            <div className="space-y-2" role="list">
              {searchHits.map((hit) => (
                <div key={hit.id} role="listitem">
                  <LessonCard
                    title={hit.title}
                    kicker={hit.meta}
                    gradeTag={hit.gradeNum}
                    available={hit.available}
                    pct={hit.pct}
                    progressText={hit.progressText}
                    onClick={hit.onClick}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-muted)] bg-[var(--surface-soft)] p-4 text-center space-y-2.5">
              <p className="text-sm font-extrabold text-[var(--ink-dark)]">
                لم نعثر على نتائج مطابقة لـ «{searchQuery}»
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {['الموقع والاتجاه', 'الملايين', 'الضرب الذهني'].map((sug) => (
                  <SecondaryButton
                    key={sug}
                    size="sm"
                    onClick={() => setSearchQuery(sug)}
                  >
                    {sug}
                  </SecondaryButton>
                ))}
              </div>
            </div>
          )
        ) : activeTab === 'topics' ? (
          <div className="space-y-2" role="tabpanel" aria-label="قائمة المواضيع">
            {model.topics.map((t) => (
              <LessonCard
                key={t.lesson.id}
                title={t.lesson.title}
                kicker={`${t.gradeTitle} · ${t.unitTitle}`}
                gradeTag={t.gradeNum}
                available={t.lesson.available}
                pct={t.lesson.pct}
                progressText={t.lesson.progressText}
                onClick={() => activateLesson(t.lesson)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4" role="tabpanel" aria-label="فهرس الصفوف والوحدات">
            {model.grades.map((g) => (
              <section key={g.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[var(--brand-primary-dark)]">
                    {g.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(g.routePath);
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] px-3.5 text-xs font-bold text-[var(--brand-primary-dark)] cursor-pointer hover:brightness-95 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    عرض وحدات الصف
                  </button>
                </div>
                <div className="space-y-1.5">
                  {g.units.map((u) => (
                    <LessonCard
                      key={u.id}
                      title={u.title}
                      kicker={u.available ? 'وحدة متاحة' : u.upcoming ? 'قريبًا' : 'مقفلة'}
                      gradeTag={g.num}
                      available={u.available}
                      pct={u.pct}
                      progressText={u.upcoming ? 'قريبًا' : u.locked ? 'مقفلة' : `${u.pct}%`}
                      onClick={() => activateUnit(u)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </DialogModal>
  );
}
