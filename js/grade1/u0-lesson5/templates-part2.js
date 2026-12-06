/* ==========================================================================
   Grade 1 Unit 0 Lesson 5: Templates Part 2
   - Slide 8: Talk Read Aloud p. 16 (6 -> 7 -> 8 sequentially before model audio)
   - Multi-Attempt Write Orchestrator (1/3, 2/3, 3/3) above G1WriteStage
   - Slides 9-11: Check Understanding p. 17 (7 apples dotted, 8 bananas blank+help, 6 cherries blank+help)
   - Slides 13-15: Independent Mastery (noHints: true) per numeral (6, 7, 8)
   - Slides 16-18: Home Activity (count 6, 7, 8 real items at home + write, separate slides)
   ========================================================================== */

(function attachG1Lesson5Part2(global) {
  'use strict';

  const P1 = () => global.G1Lesson5Part1;
  const ART = () => global.G1Lesson5Art;

  /* ========================================================================
     Orchestrator Wrapper above G1WriteStage for 3 Actual Sequential Writes
     - Rejections do NOT count; F5 resumes exact uncompleted attempt (0/1/2)
     ======================================================================== */
  function mountMultiWriteController(mountEl, ctx, cfg) {
    const bag = cfg.timers;
    const targetWrites = cfg.totalWrites || 3;
    let doneCount = Math.max(0, Math.min(targetWrites, Number(cfg.completedWrites) || 0));
    let usedHelp = Boolean(cfg.usedHelp);
    let activeWriteCtrl = null;
    let cleaned = false;

    function cleanupChild() {
      if (activeWriteCtrl && typeof activeWriteCtrl.cleanup === 'function') {
        activeWriteCtrl.cleanup();
      }
      activeWriteCtrl = null;
    }

    function renderAttemptStrip(activeIdx, isAllDone) {
      const chips = [];
      for (let i = 0; i < targetWrites; i += 1) {
        const st = i < activeIdx || isAllDone ? 'done' : i === activeIdx ? 'active' : 'pending';
        const mark = st === 'done' ? 'تم ' : '';
        chips.push(
          '<span class="g1n5-attempt-chip" data-attempt-idx="' +
            String(i + 1) +
            '" data-state="' +
            st +
            '">' +
            mark +
            '<bdi dir="ltr">' +
            String(i + 1) +
            ' / ' +
            String(targetWrites) +
            '</bdi>' +
            '</span>'
        );
      }
      return (
        '<div class="g1n5-attempts-bar" role="status" aria-live="polite" aria-label="تقدّم محاولات الكتابة">' +
        chips.join('') +
        '</div>'
      );
    }

    function mountCurrentAttempt(customIdleMsg) {
      if (cleaned || !mountEl) return;
      cleanupChild();
      const allDone = doneCount >= targetWrites || Boolean(cfg.solved);
      const attemptNum = Math.min(targetWrites, doneCount + 1);

      mountEl.innerHTML =
        '<div class="g1n5-write-wrap">' +
        renderAttemptStrip(doneCount, allDone) +
        '<div id="g1n5-tracer-mount" data-attempt-num="' +
        String(attemptNum) +
        '"></div>' +
        '</div>';

      const tracerHost = mountEl.querySelector('#g1n5-tracer-mount');
      activeWriteCtrl = global.G1WriteStage.mountController(tracerHost, ctx, {
        digit: String(cfg.digit),
        tier: cfg.tier || 'independent',
        label: String(cfg.digit),
        title: 'المحاولة ' + String(attemptNum) + ' من ' + String(targetWrites) + ': اكتب العدد ' + String(cfg.digit),
        timers: bag,
        solved: allDone,
        primaryMode: 'check',
        primaryLabel: 'تحقّق',
        idleMessage:
          customIdleMsg ||
          'المحاولة ' +
            String(attemptNum) +
            ' من ' +
            String(targetWrites) +
            ': اكتب العدد ' +
            String(cfg.digit) +
            ' ثم اضغط تحقّق.',
        fallbackErrorMessage: 'أكمل كتابة العدد ' + String(cfg.digit) + ' بوضوح ثم اضغط تحقّق.',
        onHelpToggle(opened) {
          if (opened) {
            usedHelp = true;
            if (typeof cfg.onAttemptUpdate === 'function') cfg.onAttemptUpdate(doneCount, usedHelp);
          }
        },
        onPass(_res, usedTracerHelp) {
          if (usedTracerHelp) usedHelp = true;
          doneCount = Math.min(targetWrites, doneCount + 1);
          if (typeof cfg.onAttemptUpdate === 'function') {
            cfg.onAttemptUpdate(doneCount, usedHelp);
          }
          if (doneCount < targetWrites) {
            ctx.playStepHop(doneCount);
            const nextMsg =
              'ممتاز! أكملتَ المحاولة ' +
              String(doneCount) +
              ' من ' +
              String(targetWrites) +
              '، والآن اكتب العدد ' +
              String(cfg.digit) +
              ' للمحاولة ' +
              String(doneCount + 1) +
              '.';
            ctx.setFeedback('correct', nextMsg);
            ctx.speakNow(nextMsg);
            mountCurrentAttempt(nextMsg);
          } else if (typeof cfg.onAllPassed === 'function') {
            mountEl.innerHTML =
              '<div class="g1n5-write-wrap">' +
              renderAttemptStrip(targetWrites, true) +
              '<div id="g1n5-tracer-mount" data-attempt-num="done"></div>' +
              '</div>';
            cfg.onAllPassed(usedHelp);
          }
        }
      });
    }

    mountCurrentAttempt();

    return {
      cleanup() {
        cleaned = true;
        cleanupChild();
      },
      getDoneCount: () => doneCount,
      getActiveCtrl: () => activeWriteCtrl
    };
  }

  /* ========================================================================
     SLIDE 8: أتحدث – ص16 (Sequential Read Aloud 6 -> 7 -> 8)
     - Prompts child to read aloud BEFORE playing model speech
     - No microphone dependency
     ======================================================================== */
  function buildTalkReadAloudSlide() {
    const SEQ = [6, 7, 8];
    return {
      id: 'l5_talk_read_aloud',
      title: 'أتحدث: أقرأ الأعداد 6، 7، 8',
      mount(ctx) {
        const bag = P1().createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let stepIdx = solved ? 2 : Math.max(0, Math.min(2, Number(savedData.stepIdx) || 0));
        let heardCurrent = solved || Boolean(savedData.heardCurrent);

        function persist() {
          ctx.saveSlideState({ stepIdx, heardCurrent });
        }

        function render(speakPrompt) {
          bag.reset();
          ctx.setSteps(3, stepIdx);
          ctx.setStageSceneKind('default');

          const num = SEQ[stepIdx];
          const w = P1().DEFAULT_NUM_WORDS[num];
          const pText = 'أَتَحَدَّثُ: أَقْرَأُ الْعَدَدَ بِصَوْتٍ مُرْتَفِعٍ ثُمَّ أَسْتَمِعُ لِلنُّطْقِ النَّموذَجِيِّ:';
          ctx.setPrompt(pText, { speak: speakPrompt, speakText: pText });

          ctx.stageEl.innerHTML =
            '<div class="g1n5-stack">' +
            '<div class="g1n5-top-bar">' +
            '<span class="g1n5-target-chip">القراءة الشفوية (<bdi dir="ltr">' + String(stepIdx + 1) + '/3</bdi>)</span>' +
            '<span class="g1n5-count-pill">العدد الحالي: <bdi dir="ltr">' + String(num) + '</bdi></span>' +
            '</div>' +
            '<div class="g1n5-read-card" id="g1n5-talk-card" data-speaking="false">' +
            '<div class="g1n5-read-badge-row">' +
            '<div class="g1n5-read-num"><bdi dir="ltr">' + String(num) + '</bdi></div>' +
            ART().renderSoundWaveSvg() +
            '</div>' +
            '<div class="g1n5-read-word">' + w.ar + '</div>' +
            '<p>انطق العدد <strong><bdi dir="ltr">' + String(num) + '</bdi> (' + w.plain + ')</strong> بصوتٍ مسموعٍ أولًا، ثم اضغط الزر:</p>' +
            '<button type="button" class="g1n5-btn-action" id="g1n5-talk-confirm-btn" aria-pressed="' + String(heardCurrent) + '">' +
            (heardCurrent ? 'قرأتُ العدد واستمعتُ للنطق (' + w.plain + ')' : 'قرأتُ العدد بصوت مرتفع: استمع للنطق') +
            '</button>' +
            '</div>' +
            '</div>';

          const readBtn = ctx.stageEl.querySelector('#g1n5-talk-confirm-btn');
          if (readBtn) {
            bag.on(readBtn, 'click', () => {
              heardCurrent = true;
              persist();
              ctx.playPop();
              ctx.speakNow(w.ar);
              if (stepIdx === 2 && !solved) {
                solved = true;
                persist();
                ctx.markSlideCompleted({ independent: true, assisted: false });
                ctx.playSuccess();
              }
              render(false);
              const cardEl = ctx.stageEl.querySelector('#g1n5-talk-card');
              if (cardEl) {
                cardEl.setAttribute('data-speaking', 'true');
                bag.setTimeout(() => {
                  if (cardEl) cardEl.setAttribute('data-speaking', 'false');
                }, 950);
              }
            });
          }

          if (!heardCurrent) {
            ctx.setFeedback('idle', 'اقرأ العدد ' + String(num) + ' بصوتٍ واضحٍ أولًا، ثم اضغط الزر لسماع النطق.');
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'اقرأ واستمع أولًا',
              disabled: true,
              onClick: () => {}
            });
          } else if (stepIdx < 2) {
            ctx.setFeedback('correct', 'ممتاز! هذا هو العدد ' + w.ar + '. انتقل إلى العدد التالي.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة إلى ' + String(SEQ[stepIdx + 1]),
              disabled: false,
              onClick() {
                stepIdx += 1;
                heardCurrent = false;
                persist();
                ctx.playStepHop(stepIdx);
                render(true);
              }
            });
          } else {
            ctx.setFeedback('correct', 'أحسنت! قرأتَ الأعداد 6، 7، 8 بنجاح.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          }
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  /* ========================================================================
     SLIDES 9-11: أتحقق من فهمي – ص17 (Count -> Read -> 3 Actual Writes)
     - 7 apples: writeTier = 'faded' (keeps dotted 7 trace as in textbook)
     - 8 bananas / 6 cherries: writeTier = 'independent' (blank start + help on need)
     ======================================================================== */
  function createCheckUnderstandingSlide(cfg) {
    const wordObj = P1().DEFAULT_NUM_WORDS[cfg.targetCount];
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const bag = P1().createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let stagePhase = solved ? 'done' : savedData.stagePhase || 'count';
        let tappedIds = Array.isArray(savedData.tappedIds) ? savedData.tappedIds.slice() : [];
        let completedWrites = Math.max(0, Math.min(3, Number(savedData.completedWrites) || 0));
        let multiWriteCtrl = null;

        const scaffold = global.G1CountScaffoldActivity.createScaffoldController(ctx, {
          id: cfg.id,
          minVal: 0,
          maxVal: 10,
          choiceOrder: [5, 6, 7, 8],
          words: P1().DEFAULT_NUM_WORDS,
          helperTitle: 'عُدّ ' + cfg.pluralLabel + ' بالنقر على كل حبة واحدةً واحدةً.',
          helperTokens: '<span class="g1z-helper-token">' + String(cfg.targetCount) + ' = ' + wordObj.ar + '</span>'
        });
        if (solved && scaffold.state.pickedVal === null) {
          scaffold.state.pickedVal = cfg.targetCount;
        }

        function cleanupWrite() {
          if (multiWriteCtrl && typeof multiWriteCtrl.cleanup === 'function') multiWriteCtrl.cleanup();
          multiWriteCtrl = null;
        }

        function persist() {
          scaffold.persist({ stagePhase, tappedIds, completedWrites });
        }

        function render(speakPrompt) {
          bag.reset();
          cleanupWrite();

          if (stagePhase === 'count') {
            ctx.setSteps(3, 0);
            ctx.setStageSceneKind('default');
            const pText = 'أَتَحَقَّقُ مِنْ فَهْمي: عُدَّ ' + cfg.pluralLabel + '، ثُمَّ اخْتَرِ الْعَدَدَ:';
            ctx.setPrompt(pText, { speak: speakPrompt, speakText: pText });

            const hasScaffold = Boolean(scaffold.state.visualHelperOpen || scaffold.state.guidedChoicesVisible);
            ctx.stageEl.innerHTML =
              '<div class="g1z-layout' + (hasScaffold ? ' has-scaffold' : '') + '">' +
              '<div class="g1z-scene-box">' +
              ART().renderFruitSceneSvg({
                kind: cfg.fruitKind,
                count: cfg.targetCount,
                labelNoun: cfg.itemNoun,
                tappedIds,
                helperOpen: scaffold.state.visualHelperOpen
              }) +
              '</div>' +
              scaffold.renderEntryHtml({ locked: solved }) +
              '</div>';

            const fruitSvg = ctx.stageEl.querySelector('.g1z-scene-box svg');
            global.G1CountScaffoldActivity.attachTapToCount(fruitSvg, {
              bag,
              ctx,
              words: P1().DEFAULT_NUM_WORDS,
              getTappedIds: () => tappedIds,
              setTappedIds(nextIds) {
                tappedIds = nextIds;
              },
              isLocked: () => solved,
              onChange: () => persist()
            });

            scaffold.bindEntryEvents(ctx.stageEl, bag, {
              isLocked: () => solved,
              onChange: () => persist(),
              onHelp: () => {
                persist();
                ctx.setFeedback('hint', 'تأمّل الأرقام فوق ' + cfg.pluralLabel + ' حتى ' + String(cfg.targetCount) + '.');
              },
              onRender: (spk) => render(spk)
            });

            if (scaffold.state.errCount > 0 && scaffold.state.visualHelperOpen) {
              ctx.setFeedback(
                'hint',
                scaffold.state.guidedChoicesVisible
                  ? 'استعن بالبطاقات المرشدة أسفل الشاشة واختر ' + String(cfg.targetCount) + '.'
                  : 'أعد عدّ ' + cfg.pluralLabel + ' من البداية لتجد المجموع الصحيح.'
              );
            } else {
              ctx.setFeedback('idle', 'انقر كل حبة لعدّها ثم اضبط العداد واضغط تحقّق.');
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: scaffold.state.pickedVal === null,
              onClick() {
                scaffold.submitGuess(cfg.targetCount, {
                  onCorrect() {
                    stagePhase = 'read';
                    persist();
                    ctx.playSuccess();
                    ctx.speakNow('صحيح! ' + wordObj.ar);
                    render(false);
                  },
                  onScaffoldError(_st, isErr2) {
                    persist();
                    ctx.playHint();
                    const d = isErr2
                      ? 'استعن بالبطاقات المرشدة أسفل الشاشة واختر ' + String(cfg.targetCount) + '.'
                      : 'بقي عنصر لم يُعدّ أو العدد غير مطابق! راجع عدّ ' + cfg.pluralLabel + '.';
                    ctx.setFeedback('hint', d);
                    ctx.speakNow(d);
                    render(false);
                  }
                });
              }
            });
            return;
          }

          if (stagePhase === 'read') {
            ctx.setSteps(3, 1);
            ctx.setStageSceneKind('default');
            const pRead = 'أَقْرَأُ الْعَدَدَ ' + String(cfg.targetCount) + ' قَبْلَ كِتابَتِهِ 3 مَرّاتٍ:';
            ctx.setPrompt(pRead, { speak: speakPrompt, speakText: 'اقرأ العدد ' + wordObj.plain + ' قبل كتابته ثلاث مرات' });

            ctx.stageEl.innerHTML =
              '<div class="g1n5-stack">' +
              '<div class="g1n5-read-card" id="g1n5-check-read-card" data-speaking="false">' +
              '<div class="g1n5-read-badge-row">' +
              '<div class="g1n5-read-num"><bdi dir="ltr">' + String(cfg.targetCount) + '</bdi></div>' +
              ART().renderSoundWaveSvg() +
              '</div>' +
              '<div class="g1n5-read-word">' + wordObj.ar + '</div>' +
              '<button type="button" class="g1n5-btn-action" id="g1n5-check-read-btn">قرأتُ العدد: استمع للنطق</button>' +
              '</div>' +
              '</div>';

            const btn = ctx.stageEl.querySelector('#g1n5-check-read-btn');
            const readCardEl = ctx.stageEl.querySelector('#g1n5-check-read-card');
            if (btn) {
              bag.on(btn, 'click', () => {
                ctx.playPop();
                ctx.speakNow(wordObj.ar);
                if (readCardEl) {
                  readCardEl.setAttribute('data-speaking', 'true');
                  bag.setTimeout(() => {
                    if (readCardEl) readCardEl.setAttribute('data-speaking', 'false');
                  }, 950);
                }
              });
            }

            ctx.setFeedback('idle', 'اقرأ العدد بصوت مسموع، ثم اضغط «ابدأ الكتابة (3 مرات)».');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'ابدأ الكتابة (3 مرات)',
              disabled: false,
              onClick() {
                stagePhase = 'write';
                persist();
                ctx.playStepHop(2);
                render(true);
              }
            });
            return;
          }

          /* Stage 2 & Done: Sequential 3x Writing Board (1/3, 2/3, 3/3) */
          ctx.setSteps(3, 2);
          ctx.setStageSceneKind('tracer');
          const pWrite =
            cfg.writeTier === 'faded'
              ? 'أَكْتُبُ الْعَدَدَ ' + String(cfg.targetCount) + ' (3 مَرّاتٍ على الأَثَرِ الْمُنَقَّطِ):'
              : 'أَكْتُبُ الْعَدَدَ ' + String(cfg.targetCount) + ' (3 مَرّاتٍ في اللَّوْحَةِ الْخالِيَةِ):';
          ctx.setPrompt(pWrite, {
            speak: speakPrompt,
            speakText: 'اكتب العدد ' + wordObj.plain + ' ثلاث مرات'
          });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout is-tracer-compact">' +
            '<div class="g1z-trace-header">' +
            '<span>اكتب العدد 3 مرات: ' + wordObj.ar + '</span>' +
            '<bdi dir="ltr">' + String(cfg.targetCount) + '</bdi>' +
            '</div>' +
            '<div id="g1n5-multiwrite-host"></div>' +
            '</div>';

          const hostEl = ctx.stageEl.querySelector('#g1n5-multiwrite-host');
          multiWriteCtrl = mountMultiWriteController(hostEl, ctx, {
            digit: String(cfg.targetCount),
            tier: cfg.writeTier,
            totalWrites: 3,
            completedWrites: solved ? 3 : completedWrites,
            usedHelp: scaffold.state.usedHelp,
            solved,
            timers: bag,
            onAttemptUpdate(newDone, usedTracerHelp) {
              completedWrites = newDone;
              if (usedTracerHelp) scaffold.state.usedHelp = true;
              persist();
            },
            onAllPassed(usedTracerHelp) {
              if (usedTracerHelp) scaffold.state.usedHelp = true;
              completedWrites = 3;
              solved = true;
              stagePhase = 'done';
              persist();
              ctx.markSlideCompleted({
                independent: !scaffold.state.usedHelp,
                assisted: scaffold.state.usedHelp
              });
              ctx.playSuccess();
              const finalMsg = 'أحسنت! كتبتَ العدد ' + String(cfg.targetCount) + ' ثلاث مرات بنجاح.';
              ctx.setFeedback('correct', finalMsg);
              ctx.speakNow(finalMsg);
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'التالي',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            }
          });

          if (solved) {
            ctx.setFeedback('correct', 'ممتاز! أكملتَ عدّ وقراءة وكتابة العدد ' + String(cfg.targetCount) + ' ثلاث مرات.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          }
        }

        render(true);
        return () => {
          bag.clear();
          cleanupWrite();
        };
      }
    };
  }

  /* ========================================================================
     SLIDES 13-15: Independent Mastery per Numeral (noHints: true)
     - Zero guided choices, zero writing path, zero reveal button
     ======================================================================== */
  function createMasterySlide(cfg) {
    const wordObj = P1().DEFAULT_NUM_WORDS[cfg.targetCount];
    return global.G1CountScaffoldActivity.createCountAndWriteSlide({
      id: cfg.id,
      title: cfg.title,
      targetCount: cfg.targetCount,
      minVal: 0,
      maxVal: 10,
      tapCount: false,
      noHints: true,
      words: P1().DEFAULT_NUM_WORDS,
      prompt: cfg.prompt,
      idleMessage: 'عُدّ العناصر وحدك واختر العدد بالعداد دون تلميحات ثم اضغط تحقّق.',
      wrongRetryMsg: 'أعد العدّ بهدوء من جديد ثم اختر العدد الصحيح.',
      solvedMessage: 'رائع! أتقنتَ العدد ' + String(cfg.targetCount) + ' (' + wordObj.ar + ') باستقلال تام.',
      solvedSpeech: 'ممتاز! الإجابة ' + wordObj.plain,
      renderScene: () => ART().renderMasterySceneSvg(cfg.targetCount, cfg.objectKind)
    });
  }

  /* ========================================================================
     SLIDES 16-18: Home Activity (Count 6, 7, 8 Real Objects & Write Separately)
     - Opening instructions alone does NOT mark achievement
     ======================================================================== */
  function createHomeTaskSlide(cfg) {
    const wordObj = P1().DEFAULT_NUM_WORDS[cfg.numVal];
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const bag = P1().createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let stageStep = solved ? 1 : Number(savedData.stageStep) === 1 ? 1 : 0;
        let confirmedRealCount = solved || Boolean(savedData.confirmedRealCount) || stageStep === 1;
        let writeCtrl = null;
        let usedHelp = Boolean(savedData.usedHelp || (saved && saved.assisted));

        function cleanupWrite() {
          if (writeCtrl && typeof writeCtrl.cleanup === 'function') writeCtrl.cleanup();
          writeCtrl = null;
        }

        function persist() {
          ctx.saveSlideState({ stageStep, confirmedRealCount, usedHelp });
        }

        function render(speakPrompt) {
          bag.reset();
          cleanupWrite();
          ctx.setSteps(2, stageStep);

          if (stageStep === 0) {
            ctx.setStageSceneKind('default');
            const pText =
              'نَشاطٌ مَنْزِلِيٌّ (المهمة ' +
              String(cfg.taskIndex) +
              ' من 3): عُدَّ ' +
              String(cfg.numVal) +
              ' أَشْياءَ حَقيقِيَّةٍ في الْبَيْتِ مَعَ أُسْرَتِكَ:';
            ctx.setPrompt(pText, {
              speak: speakPrompt,
              speakText: 'نشاط منزلي: عد ' + wordObj.plain + ' أشياء حقيقية في البيت مع أسرتك'
            });

            ctx.stageEl.innerHTML =
              '<div class="g1n5-stack">' +
              '<div class="g1z-scene-box">' +
              ART().renderHomeHouseSvg(cfg.numVal) +
              '</div>' +
              '<div class="g1n5-home-card">' +
              '<p>ابحث مع أسرتك عن <strong><bdi dir="ltr">' +
              String(cfg.numVal) +
              '</bdi></strong> أشياء في المنزل (مثل: ' +
              cfg.examples +
              ') وعدّها بصوت واضح، ثم أكّد إنجاز العد قبل كتابة العدد.</p>' +
              '<button type="button" class="g1n5-home-check" id="g1n5-home-confirm-btn" aria-pressed="' +
              String(confirmedRealCount) +
              '">' +
              (confirmedRealCount
                ? 'تم عدّ ' + String(cfg.numVal) + ' أشياء حقيقية في المنزل'
                : 'أؤكد أنني عددتُ ' + String(cfg.numVal) + ' أشياء في البيت') +
              '</button>' +
              '</div>' +
              '</div>';

            const chkBtn = ctx.stageEl.querySelector('#g1n5-home-confirm-btn');
            if (chkBtn) {
              bag.on(chkBtn, 'click', () => {
                confirmedRealCount = !confirmedRealCount;
                persist();
                ctx.playPop();
                if (confirmedRealCount) {
                  ctx.speakNow('رائع! الآن انتقل لكتابة العدد ' + wordObj.plain);
                }
                render(false);
              });
            }

            if (!confirmedRealCount) {
              ctx.setFeedback('idle', 'مجرّد قراءة التعليمات لا يكفي؛ عُدّ ' + String(cfg.numVal) + ' أشياء ثم اضغط زر التأكيد.');
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'أكد العدّ أولًا',
                disabled: true,
                onClick: () => {}
              });
            } else {
              ctx.setFeedback('correct', 'ممتاز! انتقل الآن إلى كتابة العدد ' + String(cfg.numVal) + '.');
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'اكتب العدد ' + String(cfg.numVal),
                disabled: false,
                onClick() {
                  stageStep = 1;
                  persist();
                  ctx.playStepHop(1);
                  render(true);
                }
              });
            }
            return;
          }

          /* Stage 1: Write digit cleanly */
          ctx.setStageSceneKind('tracer');
          const pWrite = 'نَشاطٌ مَنْزِلِيٌّ: أَكْتُبُ الْعَدَدَ ' + String(cfg.numVal) + ' (' + wordObj.ar + '):';
          ctx.setPrompt(pWrite, {
            speak: speakPrompt,
            speakText: 'اكتب العدد ' + wordObj.plain
          });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout is-tracer-compact">' +
            '<div class="g1z-trace-header">' +
            '<span>النشاط المنزلي: ' + wordObj.ar + '</span>' +
            '<bdi dir="ltr">' + String(cfg.numVal) + '</bdi>' +
            '</div>' +
            '<div id="g1n5-home-tracer-mount"></div>' +
            '</div>';

          const mountEl = ctx.stageEl.querySelector('#g1n5-home-tracer-mount');
          writeCtrl = global.G1WriteStage.mountController(mountEl, ctx, {
            digit: String(cfg.numVal),
            tier: 'independent',
            label: String(cfg.numVal),
            title: 'اكتب العدد ' + String(cfg.numVal) + ' بمفردك',
            timers: bag,
            solved,
            primaryMode: cfg.isFinal ? 'finish' : 'continue',
            primaryLabel: cfg.isFinal ? 'إنهاء الدرس 5' : 'تحقّق',
            idleMessage: 'اكتب العدد ' + String(cfg.numVal) + ' بين السطرين ثم اضغط ' + (cfg.isFinal ? 'إنهاء الدرس.' : 'تحقّق.'),
            fallbackErrorMessage: 'اكتب العدد ' + String(cfg.numVal) + ' بوضوح بين السطرين.',
            onPass(_res, usedTracerHelp) {
              if (usedTracerHelp) usedHelp = true;
              solved = true;
              persist();
              ctx.markSlideCompleted({
                independent: !usedHelp,
                assisted: usedHelp
              });
              if (cfg.isFinal) {
                ctx.playFanfare();
                ctx.setFeedback('correct', 'مبارك! أنهيتَ درس الأعداد 6، 7، 8 بنجاح!');
                ctx.speakNow('مبارك! أنهيت درس الأعداد ستة وسبعة وثمانية بنجاح');
                ctx.finishLesson();
              } else {
                ctx.playSuccess();
                ctx.setFeedback('correct', 'أحسنت! أتممتَ مهمة العدد ' + String(cfg.numVal) + ' المنزلية.');
                ctx.speakNow('أحسنت! ' + wordObj.ar);
                ctx.setPrimaryAction({
                  mode: 'continue',
                  label: 'التالي',
                  disabled: false,
                  onClick: () => ctx.goNext()
                });
              }
            }
          });

          if (solved) {
            ctx.setFeedback(
              'correct',
              cfg.isFinal
                ? 'مبارك! أنهيتَ درس الأعداد 6، 7، 8 بنجاح.'
                : 'ممتاز! أكملتَ مهمة العدد ' + String(cfg.numVal) + ' المنزلية.'
            );
            ctx.setPrimaryAction({
              mode: cfg.isFinal ? 'finish' : 'continue',
              label: cfg.isFinal ? 'العودة إلى الدروس' : 'التالي',
              disabled: false,
              onClick: () => (cfg.isFinal ? ctx.finishLesson() : ctx.goNext())
            });
          }
        }

        render(true);
        return () => {
          bag.clear();
          cleanupWrite();
        };
      }
    };
  }

  global.G1Lesson5Part2 = {
    mountMultiWriteController,
    buildTalkReadAloudSlide,
    createCheckUnderstandingSlide,
    createMasterySlide,
    createHomeTaskSlide
  };
})(window);
