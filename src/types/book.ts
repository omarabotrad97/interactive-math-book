export type GradeId = 'grades' | 'grade1' | 'grade5';

export type MapSubView =
  | 'grades'
  | 'g1_units'
  | 'g1_u0_sections'
  | 'units'
  | 'sections'
  | 'lesson1'
  | 'lesson2'
  | 'lesson3'
  | 'lesson4'
  | 'lesson5'
  | 'unit1_exam'
  | 'u2_sections'
  | 'u2_lesson1';

export type Grade1LessonKey =
  | 'u0Lesson1'
  | 'u0Lesson2'
  | 'u0Lesson3'
  | 'u0Lesson4'
  | 'u0Lesson5';

export type Grade5LessonKey =
  | 'lesson1'
  | 'lesson2'
  | 'lesson3'
  | 'lesson4'
  | 'lesson5'
  | 'u2_lesson1';

export type SkillKey = 'place' | 'verbal' | 'standard' | 'expanded';

export interface DisplayPrefs {
  zi: number;
  hc: boolean;
  calm: boolean;
  tour: boolean;
  voiceWarned: boolean;
}
