/* ==========================================================================
   Lesson 4 Templates (Part 2): Screens 7-13
   Textbook Source: Student Book p. 15
   - S7: Check Ex 1 - Empty maroon orange bowl (0 oranges) + Faded Write 0
   - S8: Check Ex 2 - Maroon orange bowl (4 oranges) + Faded Write 4
   - S9: Check Ex 3 - Glass fishbowl (1 fish) + Faded Write 1
   - S10: Check Ex 4 - Empty glass fishbowl (0 fish) + Faded Write 0
   - S11: Solve Ex 5 (الحس العددي) - 4 peach branches (1, 0, 2, 5):
          Each branch enforces sequential Count -> Faded Write Digit -> Read Aloud
   - S12: Independent Mastery Exit Ticket (noHints: true - zero auto-hints)
   - S13: Home Activity (p. 15: ما عدد الأسود في بيتنا؟) -> 2 Sequential Stages:
          Stage 0 (Home Question) -> Stage 1 (Independent Write 0) -> Finish
   ========================================================================== */

(function attachG1ZeroTemplates2(global) {
  const P1 = () => global.G1ZeroTemplates1;
  const ART = () => global.G1ZeroArt;

  function buildCheckEx1OrangesZeroSlide() {
    return P1().createZeroCounterActivitySlide({
      id: 'l4_check_ex1_oranges_zero',
      title: 'أتحقق من فهمي 1: وعاء البرتقال الفارغ',
      prompt: 'تمرين 1: أَعُدُّ حَبّاتِ الْبُرْتُقالِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
      targetCount: 0,
      choiceOrder: [0, 1, 2, 4],
      idleMessage: 'انظر داخل الوعاء الأحمر وحدد عدد البرتقالات ثم اضغط تحقّق.',
      err1Diagnostic: 'الوعاء خالٍ تماماً ولا توجد فيه أي برتقالة! عدد البرتقالات هو صِفْرٌ (0).',
      err2Diagnostic: 'لا توجد برتقالات داخل الوعاء. اختر البطاقة 0 صِفْرٌ.',
      helperTitle: 'التحقق البصري: الوعاء فارغ = 0.',
      solvedMessage: 'أحسنت! عدد حبات البرتقال صِفْرٌ (0) وقد قرأته وكتبته بنجاح.',
      renderScene: (_val, helperOpen) => ART().renderOrangeBowlScene(0, helperOpen),
      writeStage: {
        digit: '0',
        tier: 'faded',
        headerLabel: 'اكتب عدد حبات البرتقال واقرأه:',
        title: 'اكتب العدد 0 على المسار الباهت ثم اضغط تحقّق',
        prompt: 'تمرين 1: أَكْتُبُ الْعَدَدَ صِفْرًا (0) ثُمَّ أَقْرَأُهُ:'
      }
    });
  }

  function buildCheckEx2OrangesFourSlide() {
    return P1().createZeroCounterActivitySlide({
      id: 'l4_check_ex2_oranges_four',
      title: 'أتحقق من فهمي 2: وعاء البرتقال الممتلئ',
      prompt: 'تمرين 2: أَعُدُّ حَبّاتِ الْبُرْتُقالِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
      targetCount: 4,
      tapCount: true,
      choiceOrder: [0, 2, 4, 5],
      idleMessage: 'اضغط على كل برتقالة لوضع الرقم فوقها وعدّها، ثم اختر العدد.',
      err1Diagnostic: 'هذا الوعاء غير فارغ! عدّ الأرقام فوق البرتقالات: 1، 2، 3، 4.',
      err2Diagnostic: 'في الوعاء 4 حبات برتقال. اختر البطاقة 4 أَرْبَعَةٌ.',
      helperTitle: 'شاهد الترقيم على حبات البرتقال في الصورة: <bdi dir="ltr">1, 2, 3, 4</bdi>.',
      solvedMessage: 'ممتاز! عدد حبات البرتقال أَرْبَعَةٌ (4).',
      renderScene: (_val, helperOpen, tappedIds) => ART().renderOrangeBowlScene(4, helperOpen, tappedIds),
      writeStage: {
        digit: '4',
        tier: 'faded',
        headerLabel: 'اكتب عدد حبات البرتقال واقرأه:',
        title: 'اكتب العدد 4 ثم اضغط تحقّق',
        prompt: 'تمرين 2: أَكْتُبُ الْعَدَدَ أَرْبَعَةً (4) ثُمَّ أَقْرَأُهُ:'
      }
    });
  }

  function buildCheckEx3FishOneSlide() {
    return P1().createZeroCounterActivitySlide({
      id: 'l4_check_ex3_fish_one',
      title: 'أتحقق من فهمي 3: حوض السمكة الواحدة',
      prompt: 'تمرين 3: أَعُدُّ السَّمَكاتِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
      targetCount: 1,
      tapCount: true,
      choiceOrder: [0, 1, 2, 3],
      idleMessage: 'اضغط على السمكة لترقيمها وعدّها، ثم اختر العدد.',
      err1Diagnostic: 'توجد سمكة واحدة تسبح داخل الحوض! إذن العدد ليس صفراً بل واحِدٌ (1).',
      err2Diagnostic: 'في الحوض سمكة واحدة. اختر البطاقة 1 واحِدٌ.',
      helperTitle: 'توجد سمكة واحدة ظاهرة داخل الماء: <bdi dir="ltr">1</bdi>.',
      solvedMessage: 'رائع! في الحوض سمكة واحدة (1).',
      renderScene: (_val, helperOpen, tappedIds) => ART().renderFishbowlScene(1, helperOpen, tappedIds),
      writeStage: {
        digit: '1',
        tier: 'faded',
        headerLabel: 'اكتب عدد السمكات واقرأه:',
        title: 'اكتب العدد 1 ثم اضغط تحقّق',
        prompt: 'تمرين 3: أَكْتُبُ الْعَدَدَ واحِدًا (1) ثُمَّ أَقْرَأُهُ:'
      }
    });
  }

  function buildCheckEx4FishZeroSlide() {
    return P1().createZeroCounterActivitySlide({
      id: 'l4_check_ex4_fish_zero',
      title: 'أتحقق من فهمي 4: حوض السمك الفارغ',
      prompt: 'تمرين 4: أَعُدُّ السَّمَكاتِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
      targetCount: 0,
      choiceOrder: [0, 1, 3, 4],
      idleMessage: 'تأمّل هذا الحوض الزجاجي جيداً، ثم اختر عدد السمكات فيه.',
      err1Diagnostic: 'لا توجد أي سمكة داخل الحوض الزجاجي! الحوض الفارغ يساوي صِفْرٌ (0).',
      err2Diagnostic: 'الحوض فارغ تماماً. اختر البطاقة 0 صِفْرٌ.',
      helperTitle: 'الماء خالٍ من الأسماك: العدد صِفْرٌ (0).',
      solvedMessage: 'أحسنت! لا توجد سمكات في الحوض فعددها صِفْرٌ (0).',
      renderScene: (_val, helperOpen) => ART().renderFishbowlScene(0, helperOpen),
      writeStage: {
        digit: '0',
        tier: 'faded',
        headerLabel: 'اكتب عدد السمكات واقرأه:',
        title: 'اكتب العدد 0 على المسار ثم اضغط تحقّق',
        prompt: 'تمرين 4: أَكْتُبُ الْعَدَدَ صِفْرًا (0) ثُمَّ أَقْرَأُهُ:'
      }
    });
  }

  /* ========================================================================
     SCREEN 11: Textbook p. 15 Solve Ex 5 (الحس العددي - 4 Peach Branches)
     Sequential Count -> DigitTracer Write -> Spoken Reading for Each Branch
     ======================================================================== */
  function buildSolvePeachesBranchesSlide() {
    const BRANCHES = [
      {
        label: 'الأوّل',
        target: 1,
        err1: 'الغصن المظلّل الأيمن العلوي عليه خوخة واحدة (1).',
        err2: 'اختر البطاقة 1 واحِدٌ.'
      },
      {
        label: 'الثاني',
        target: 0,
        err1: 'الغصن المظلّل السفلي فارغ تماماً! عدده صِفْرٌ (0).',
        err2: 'اختر البطاقة 0 صِفْرٌ.'
      },
      {
        label: 'الثالث',
        target: 2,
        err1: 'الغصن المظلّل الأوسط عليه حبتا خوخ (1، 2).',
        err2: 'اختر البطاقة 2 اثْنانِ.'
      },
      {
        label: 'الرابع',
        target: 5,
        err1: 'عدّ الحبات المرقّمة على الغصن الأيسر: 1، 2، 3، 4، 5.',
        err2: 'اختر البطاقة 5 خَمْسَةٌ.'
      }
    ];

    return {
      id: 'l4_solve_peaches_branches',
      title: 'أحل المسألة: حبات الخوخ على الأغصان',
      mount(ctx) {
        const bag = P1().createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};

        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let branchIdx = solved ? 3 : Math.min(3, Math.max(0, Number(savedData.branchIdx) || 0));
        let subPhase = solved
          ? 'done'
          : savedData.subPhase === 'write'
            ? 'write'
            : 'count';
        let branchResults = Array.isArray(savedData.branchResults)
          ? savedData.branchResults.slice()
          : solved
            ? [1, 0, 2, 5]
            : [null, null, null, null];
        let branchTappedIds = Array.isArray(savedData.branchTappedIds)
          ? savedData.branchTappedIds.slice()
          : [];
        let lastCompletionNote = '';
        let writeCtrl = null;

        const scaffold = global.G1CountScaffoldActivity.createScaffoldController(ctx, {
          id: 'l4_branch',
          words: P1().NUM_WORDS_ZERO,
          minVal: 0,
          maxVal: 5,
          noHints: false,
          domIds: {
            minusId: 'g1z-br-minus',
            plusId: 'g1z-br-plus',
            readoutId: 'g1z-br-readout',
            helpBtnId: 'g1z-branch-help-btn',
            helperBoxId: 'g1z-branch-helper',
            cardsDockId: 'g1z-branch-cards',
            helperLabel: 'تلميح'
          }
        });

        function cleanupTracer() {
          if (writeCtrl && typeof writeCtrl.cleanup === 'function') writeCtrl.cleanup();
          writeCtrl = null;
        }

        function persist() {
          scaffold.persist({
            branchIdx,
            subPhase,
            branchResults,
            branchTappedIds
          });
        }

        function renderSlotsHtml(isWriting) {
          return BRANCHES.map((br, i) => {
            const val = branchResults[i];
            const isDone = val !== null;
            const isCur = !solved && i === branchIdx;
            const slotContent = isDone ? String(val) : isCur && isWriting ? String(br.target) + ' ..' : '؟';
            return (
              '<div class="g1z-branch-slot" data-active="' +
              String(isCur) +
              '" data-done="' +
              String(isDone) +
              '">' +
              '<span>الغصن <bdi dir="ltr">' +
              String(i + 1) +
              '</bdi></span>' +
              '<span class="g1z-branch-num"><bdi dir="ltr">' +
              slotContent +
              '</bdi></span>' +
              '</div>'
            );
          }).join('');
        }

        function render(speakPrompt) {
          bag.reset();
          cleanupTracer();
          ctx.setSteps(4, branchIdx);

          const isWriting = !solved && subPhase === 'write';
          ctx.setStageSceneKind(isWriting ? 'tracer' : 'default');

          if (isWriting) {
            const target = BRANCHES[branchIdx].target;
            const wordObj = P1().NUM_WORDS_ZERO[target] || { ar: String(target) };
            const writePrompt =
              'الغصن ' +
              BRANCHES[branchIdx].label +
              ': أَكْتُبُ الْعَدَدَ ' +
              String(target) +
              ' (' +
              wordObj.ar +
              ') ثُمَّ أَقْرَأُهُ:';
            ctx.setPrompt(writePrompt, { speak: speakPrompt, speakText: writePrompt });

            ctx.stageEl.innerHTML =
              '<div class="g1z-layout is-branch-compact is-tracer-compact">' +
              '<div class="g1z-branch-slots">' +
              renderSlotsHtml(true) +
              '</div>' +
              '<div id="g1z-branch-tracer-mount"></div>' +
              '</div>';

            const mountEl = ctx.stageEl.querySelector('#g1z-branch-tracer-mount');
            writeCtrl = global.G1WriteStage.mountController(mountEl, ctx, {
              digit: String(target),
              tier: 'faded',
              label: String(target),
              title: 'اكتب العدد ' + target + ' ثم اضغط تحقّق',
              timers: bag,
              idleMessage: 'اكتب العدد ' + target + ' باتجاه السّهم ثم اضغط تحقّق.',
              fallbackErrorMessage: 'مرّر قلمك بوضوح على مسار العدد ثم اضغط تحقّق.',
              onPass(_res, usedTracerHelp) {
                if (usedTracerHelp) scaffold.state.usedHelp = true;
                const wordAr = P1().NUM_WORDS_ZERO[target].ar;
                branchResults[branchIdx] = target;

                if (branchIdx < 3) {
                  const doneLabel = BRANCHES[branchIdx].label;
                  branchIdx += 1;
                  subPhase = 'count';
                  branchTappedIds = [];
                  scaffold.resetStepState();
                  lastCompletionNote =
                    'أحسنت! قرأنا وكتبنا الغصن ' +
                    doneLabel +
                    ' (' +
                    wordAr +
                    '). الآن الغصن ' +
                    BRANCHES[branchIdx].label +
                    '.';
                  persist();
                  ctx.playStepHop(branchIdx);
                  ctx.speakNow('أحسنت! ' + wordAr + '. الآن عدّ الخوخ على الغصن ' + BRANCHES[branchIdx].label);
                  render(false);
                  return;
                }

                solved = true;
                subPhase = 'done';
                persist();
                ctx.markSlideCompleted({
                  independent: !scaffold.state.usedHelp,
                  assisted: scaffold.state.usedHelp
                });
                ctx.playSuccess();
                ctx.speakNow('رائع! كتبنا وقرأنا الأغصان الأربعة: واحد، صفر، اثنان، خمسة');
                render(false);
              }
            });
            return;
          }

          const promptText =
            'أَحُلُّ الْمَسْأَلَةَ: أَعُدُّ حَبّاتِ الْخَوْخِ على الغصن ' +
            BRANCHES[branchIdx].label +
            '، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          const st = scaffold.state;
          const entryZoneHtml = solved
            ? ''
            : scaffold.renderEntryHtml({
                locked: false,
                helperTitle: BRANCHES[branchIdx].err1,
                choiceOrder: [0, 1, 2, 5]
              });

          const hasScaffold = Boolean(st.visualHelperOpen || st.guidedChoicesVisible);
          ctx.stageEl.innerHTML =
            '<div class="g1z-layout is-branch-compact' +
            (hasScaffold ? ' has-scaffold' : '') +
            '">' +
            '<div class="g1z-scene-box">' +
            ART().renderPeachTreeScene(branchIdx, st.visualHelperOpen, branchTappedIds, solved) +
            '</div>' +
            '<div class="g1z-branch-slots">' +
            renderSlotsHtml(false) +
            '</div>' +
            entryZoneHtml +
            '</div>';

          if (!solved) {
            const treeSvg = ctx.stageEl.querySelector('.g1z-scene-box svg');
            if (global.G1CountScaffoldActivity && typeof global.G1CountScaffoldActivity.attachTapToCount === 'function') {
              global.G1CountScaffoldActivity.attachTapToCount(treeSvg, {
                bag,
                ctx,
                words: P1().NUM_WORDS_ZERO,
                getTappedIds: () => branchTappedIds,
                setTappedIds(nextIds) {
                  branchTappedIds = nextIds;
                },
                isLocked: () => solved,
                onChange: () => persist()
              });
            }
            scaffold.bindEntryEvents(ctx.stageEl, bag, {
              isLocked: () => solved,
              onChange: () => persist(),
              onHelp: () => {
                persist();
                ctx.setFeedback('hint', BRANCHES[branchIdx].err1);
              },
              onRender: (speak) => render(speak)
            });
          }

          if (solved) {
            ctx.setFeedback('correct', 'ممتاز! عددتَ وكتبتَ وقرأتَ حبات الخوخ: 1، 0، 2، 5.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            if (st.errCount > 0 && st.visualHelperOpen) {
              ctx.setFeedback(
                'hint',
                st.guidedChoicesVisible ? BRANCHES[branchIdx].err2 : BRANCHES[branchIdx].err1
              );
            } else if (lastCompletionNote) {
              ctx.setFeedback('correct', lastCompletionNote);
              lastCompletionNote = '';
            } else {
              ctx.setFeedback('idle', 'عدّ حبات الخوخ داخل الإطار المنقّط للغصن المحدد.');
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: st.pickedVal === null,
              onClick: verifyBranchCount
            });
          }
        }

        function verifyBranchCount() {
          if (solved || scaffold.state.pickedVal === null) return;
          const target = BRANCHES[branchIdx].target;
          scaffold.submitGuess(target, {
            onCorrect() {
              subPhase = 'write';
              scaffold.resetStepState();
              persist();
              ctx.playSuccess();
              ctx.speakNow('صحيح! الآن نكتب العدد ' + P1().NUM_WORDS_ZERO[target].ar);
              render(false);
            },
            onScaffoldError(_st, isErr2) {
              if (branchTappedIds.length > 0 && branchTappedIds.length < target) {
                branchTappedIds = [];
              }
              persist();
              ctx.playHint();
              const msg = isErr2 ? BRANCHES[branchIdx].err2 : BRANCHES[branchIdx].err1;
              ctx.setFeedback('hint', msg);
              ctx.speakNow(msg);
              render(false);
            }
          });
        }

        render(true);
        return () => {
          bag.clear();
          cleanupTracer();
        };
      }
    };
  }

  /* ========================================================================
     SCREEN 12: Independent Mastery Exit Ticket (noHints: true)
     ======================================================================== */
  function buildExitMasterySlide() {
    return P1().createZeroCounterActivitySlide({
      id: 'l4_exit_mastery',
      title: 'تذكرة الإتقان المستقل',
      prompt: 'تحقّق بمفردك: كم قلماً في الحقيبة الفارغة على الطاولة؟',
      targetCount: 0,
      noHints: true,
      choiceOrder: [0, 1, 2, 3],
      idleMessage: 'اختر العدد المناسب بنفسك دون تلميحات ثم اضغط تحقّق.',
      wrongRetryMsg: 'تأمّل الحقيبة الفارغة جيداً ثم اختر عدداً آخر.',
      solvedMessage: 'رائع! أتقنت التعبير عن المجموعة الفارغة بالعدد صِفْرٌ (0) باستقلال تام.',
      solvedSpeech: 'رائع! الإجابة صفر',
      renderScene: () => ART().renderPencilPouchScene()
    });
  }

  /* ========================================================================
     SCREEN 13: Textbook p. 15 Home Activity -> 2 Sequential Stages
     Stage 0: Family Zero Questions -> Stage 1: Independent Write 0 -> Finish
     ======================================================================== */
  function buildHomeActivitySlide() {
    const HOME_QUESTIONS = [
      {
        id: 'lions',
        html: 'ما عَدَدُ الْأُسودِ في بَيْتِنا؟ الإجابة: <bdi dir="ltr">0</bdi> (صِفْرٌ) · استمع أو بدّل',
        speak: 'ما عدد الأسود في بيتنا؟ الإجابة صفر'
      },
      {
        id: 'elephants',
        html: 'ما عدد الفيلة في مطبخنا؟ الإجابة: <bdi dir="ltr">0</bdi> (صِفْرٌ) · استمع أو بدّل',
        speak: 'ما عدد الفيلة في مطبخنا؟ الإجابة صفر'
      }
    ];
    return {
      id: 'l4_home_activity',
      title: 'النشاط المنزلي والختام',
      mount(ctx) {
        const bag = P1().createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let stageStep = solved ? 1 : Number(savedData.stageStep) === 1 ? 1 : 0;
        let qIndex = Number(savedData.qIndex) || 0;
        let writeCtrl = null;

        function cleanupTracer() {
          if (writeCtrl && typeof writeCtrl.cleanup === 'function') writeCtrl.cleanup();
          writeCtrl = null;
        }

        function persistHome() {
          ctx.saveSlideState({ stageStep, qIndex });
        }

        function render(speakPrompt) {
          bag.reset();
          cleanupTracer();
          ctx.setSteps(2, stageStep);

          if (stageStep === 0) {
            ctx.setStageSceneKind('default');
            const promptText =
              'نَشاطٌ مَنْزِلِيٌّ: أَطْرَحُ عَلى طِفْلي أَسْئِلَةً إِجاباتُها صِفْرٌ، مِثْلَ: ما عَدَدُ الْأُسودِ في بَيْتِنا؟';
            ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

            const curQ = HOME_QUESTIONS[qIndex] || HOME_QUESTIONS[0];
            ctx.stageEl.innerHTML =
              '<div class="g1z-layout">' +
              '<div class="g1z-scene-box">' +
              ART().renderHomeActivityScene() +
              '</div>' +
              '<button type="button" class="g1z-home-card" id="g1z-home-q-btn" data-hq-id="' +
              curQ.id +
              '" aria-pressed="true">' +
              '<span>' +
              curQ.html +
              '</span>' +
              '</button>' +
              '</div>';

            const qBtn = ctx.stageEl.querySelector('#g1z-home-q-btn');
            if (qBtn) {
              bag.on(qBtn, 'click', () => {
                qIndex = (qIndex + 1) % HOME_QUESTIONS.length;
                persistHome();
                ctx.playPop();
                ctx.speakNow(HOME_QUESTIONS[qIndex].speak);
                render(false);
              });
            }

            ctx.setFeedback('idle', 'اضغط السؤال لسماع الإجابة، ثم انتقل لكتابة العدد 0 بمفردك.');
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'متابعة لكتابة العدد 0',
              disabled: false,
              onClick() {
                stageStep = 1;
                persistHome();
                ctx.playStepHop(1);
                ctx.speakNow('والآن اكتب العدد صفر بمفردك');
                render(false);
              }
            });
            return;
          }

          /* Stage 1: Independent Write '0' (uncluttered canvas + all tools visible on 320x568) */
          ctx.setStageSceneKind('tracer');
          const writePrompt = 'نَشاطٌ مَنْزِلِيٌّ: أَكْتُبُ الْعَدَدَ صِفْرًا (0) بِمُفْرَدي مَعَ أُسْرَتي:';
          ctx.setPrompt(writePrompt, { speak: speakPrompt, speakText: writePrompt });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout is-tracer-compact">' +
            '<div class="g1z-trace-header">' +
            '<span>خِتامُ الدَّرْسِ: صِفْرٌ</span>' +
            '<bdi dir="ltr">0</bdi>' +
            '</div>' +
            '<div id="g1z-home-tracer-mount"></div>' +
            '</div>';

          const mountEl = ctx.stageEl.querySelector('#g1z-home-tracer-mount');
          writeCtrl = global.G1WriteStage.mountController(mountEl, ctx, {
            digit: '0',
            tier: 'independent',
            label: '0',
            title: 'اكتب العدد 0 بمفردك في ختام الدرس',
            timers: bag,
            solved,
            primaryMode: 'finish',
            primaryLabel: 'إنهاء الدرس 4',
            idleMessage: 'اكتب العدد 0 بين السطرين ثم اضغط إنهاء الدرس.',
            fallbackErrorMessage: 'اكتب العدد 0 بوضوح بين السطرين قبل إنهاء الدرس.',
            onPass(_res, usedTracerHelp) {
              solved = true;
              ctx.markSlideCompleted({
                independent: !usedTracerHelp,
                assisted: usedTracerHelp
              });
              ctx.playFanfare();
              ctx.setFeedback('correct', 'مبارك! أنهيت درس العدد صِفْرٌ (0) بنجاح!');
              ctx.speakNow('أحسنت! أنهيت درس العدد صفر بنجاح');
              ctx.finishLesson();
            }
          });

          if (solved) {
            ctx.setFeedback('correct', 'مبارك! أنهيت درس العدد صِفْرٌ بنجاح.');
            ctx.setPrimaryAction({
              mode: 'finish',
              label: 'العودة إلى الدروس',
              disabled: false,
              onClick: () => ctx.finishLesson()
            });
          }
        }

        render(true);
        return () => {
          bag.clear();
          cleanupTracer();
        };
      }
    };
  }

  global.G1ZeroTemplates2 = {
    buildAllPart2Slides() {
      return [
        buildCheckEx1OrangesZeroSlide(),
        buildCheckEx2OrangesFourSlide(),
        buildCheckEx3FishOneSlide(),
        buildCheckEx4FishZeroSlide(),
        buildSolvePeachesBranchesSlide(),
        buildExitMasterySlide(),
        buildHomeActivitySlide()
      ];
    }
  };
})(window);
