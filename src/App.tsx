import { useReducer, useEffect, useRef, useCallback, useMemo } from 'react';
import { IntroScreen } from './components/IntroScreen';
import { QuestionCard } from './components/QuestionCard';
import { MultipleChoiceQuestion } from './components/MultipleChoiceQuestion';
import { HeartRatingQuestion } from './components/HeartRatingQuestion';
import { YesNoQuestion } from './components/YesNoQuestion';
import { EmojiReactionQuestion } from './components/EmojiReactionQuestion';
import { SliderQuestion } from './components/SliderQuestion';
import { TextQuestion } from './components/TextQuestion';
import { FinalQuestion } from './components/FinalQuestion';
import { NavigationButtons } from './components/NavigationButtons';
import { ScoreReveal } from './components/ScoreReveal';
import { LoveLetter } from './components/LoveLetter';
import { ValentinePrompt } from './components/ValentinePrompt';
import { CupidGame } from './components/CupidGame';
import { Footer } from './components/Footer';
import { JourneyIndicator } from './components/JourneyIndicator';
import { questions } from '../config/content';
import { triggerCelebration } from './utils/confetti';
import { buildPayload, resetSessionId, saveProgress, submitQuiz } from './utils/submitQuiz';
import { useQuizPersistence } from './hooks/useQuizPersistence';
import { useQuizNavigation } from './hooks/useQuizNavigation';
import { getNames } from '../config/config';
import type { QuizState, QuizAction } from './types/Quiz';

const initialState: QuizState = {
  step: 'intro',
  questionIndex: 0,
  answers: [],
  rawAnswers: [],
  dwellSeconds: [],
  startedAt: null,
  submitted: false,
  emailSent: false,
  reachedEnd: false,
  yesClicked: false,
};

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'START_QUIZ':
      sessionStorage.removeItem('quiz-state');
      return {
        ...state,
        step: 'question',
        questionIndex: 0,
        answers: [],
        rawAnswers: [],
        dwellSeconds: [],
        startedAt: new Date().toISOString(),
        submitted: false,
        emailSent: false,
        reachedEnd: false,
        yesClicked: false,
      };

    case 'ANSWER_QUESTION': {
      const newAnswers = [...state.answers];
      newAnswers[state.questionIndex] = action.letterSegment;
      const newRawAnswers = [...state.rawAnswers];
      newRawAnswers[state.questionIndex] = action.raw;

      return {
        ...state,
        answers: newAnswers,
        rawAnswers: newRawAnswers,
      };
    }

    case 'RECORD_DWELL': {
      const newDwell = [...state.dwellSeconds];
      newDwell[action.index] = (newDwell[action.index] ?? 0) + action.seconds;
      return {
        ...state,
        dwellSeconds: newDwell,
      };
    }

    case 'NEXT_QUESTION': {
      // 停留秒数随切题一次写入，避免 RECORD_DWELL + NEXT 两次 dispatch 造成两次整树渲染
      const dwell = action.dwellSeconds
        ? (() => { const d = [...state.dwellSeconds]; d[state.questionIndex] = (d[state.questionIndex] ?? 0) + action.dwellSeconds!; return d; })()
        : state.dwellSeconds;
      if (state.questionIndex < questions.length - 1) {
        return {
          ...state,
          dwellSeconds: dwell,
          questionIndex: state.questionIndex + 1,
        };
      }
      return {
        ...state,
        dwellSeconds: dwell,
        step: 'score',
      };
    }

    case 'PREVIOUS_QUESTION': {
      if (state.questionIndex > 0) {
        const dwell = action.dwellSeconds
          ? (() => { const d = [...state.dwellSeconds]; d[state.questionIndex] = (d[state.questionIndex] ?? 0) + action.dwellSeconds!; return d; })()
          : state.dwellSeconds;
        return {
          ...state,
          dwellSeconds: dwell,
          questionIndex: state.questionIndex - 1,
        };
      }
      return state;
    }

    case 'SHOW_SCORE':
      return {
        ...state,
        step: 'score',
      };

    case 'SHOW_LETTER':
      return {
        ...state,
        step: 'letter',
      };

    case 'SHOW_VALENTINE':
      return {
        ...state,
        step: 'valentine',
        reachedEnd: true,
      };

    case 'MARK_EMAIL_SENT':
      return { ...state, emailSent: true };

    case 'MARK_SUBMITTED':
      return { ...state, submitted: true };

    case 'MARK_YES_CLICKED':
      return { ...state, yesClicked: true };

    case 'SHOW_GAME':
      return { ...state, step: 'game' };

    case 'RESTORE_STATE':
      // 兼容旧版持久化状态：补齐新增字段
      return {
        ...initialState,
        ...action.state,
        rawAnswers: action.state.rawAnswers ?? [],
        dwellSeconds: action.state.dwellSeconds ?? [],
        startedAt: action.state.startedAt ?? null,
        submitted: action.state.submitted ?? false,
      };

    case 'NAVIGATE_TO': {
      const dwell = action.dwellSeconds
        ? (() => { const d = [...state.dwellSeconds]; d[state.questionIndex] = (d[state.questionIndex] ?? 0) + action.dwellSeconds!; return d; })()
        : state.dwellSeconds;
      return {
        ...state,
        dwellSeconds: dwell,
        step: action.step,
        questionIndex: action.questionIndex,
      };
    }

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(quizReducer, initialState);
  useQuizPersistence(state, dispatch);
  useQuizNavigation(state, dispatch);

  // 进入每道题的时刻（用于计算停留秒数）
  const questionEnteredAtRef = useRef<number | null>(null);

  // 性能：交互/转场期间给 <html> 加 quiz-busy（暂停极光动画、玻璃折射降级为普通毛玻璃），
  // 静止后自动恢复。指针按下/输入聚焦期间保持，转场手动续 600ms。
  const busyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerDownRef = useRef(false);
  const focusBusyRef = useRef(false);
  const scheduleBusyEnd = useCallback((delay = 300) => {
    if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
    busyTimerRef.current = setTimeout(() => {
      if (!pointerDownRef.current && !focusBusyRef.current) {
        document.documentElement.classList.remove('quiz-busy');
      }
    }, delay);
  }, []);
  const markBusy = useCallback(
    (ms = 600) => {
      document.documentElement.classList.add('quiz-busy');
      scheduleBusyEnd(ms);
    },
    [scheduleBusyEnd],
  );

  useEffect(() => {
    const root = document.documentElement;
    const onPointerDown = () => {
      pointerDownRef.current = true;
      root.classList.add('quiz-busy');
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
    };
    const onPointerUp = () => {
      pointerDownRef.current = false;
      scheduleBusyEnd(300);
    };
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && (t as HTMLInputElement).type === 'range'))) {
        focusBusyRef.current = true;
        root.classList.add('quiz-busy');
        if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      }
    };
    const onFocusOut = () => {
      focusBusyRef.current = false;
      scheduleBusyEnd(300);
    };
    const onVisibility = () => {
      root.classList.toggle('quiz-hidden', document.hidden);
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibility);
    onVisibility();
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      root.classList.remove('quiz-busy', 'quiz-hidden');
    };
  }, [scheduleBusyEnd]);

  useEffect(() => {
    if (state.step === 'question') {
      questionEnteredAtRef.current = Date.now();
    }
  }, [state.step, state.questionIndex]);

  // 每次切页/切题的转场窗口内保持 busy（折射降级 + 极光暂停），转场结束自动恢复
  useEffect(() => {
    markBusy(650);
  }, [state.step, state.questionIndex, markBusy]);

  /** 离开当前题时计算停留秒数，随切题 action 一次写入（只触发一次渲染） */
  const takeDwell = (): number | undefined => {
    if (state.step === 'question' && questionEnteredAtRef.current !== null) {
      const seconds = (Date.now() - questionEnteredAtRef.current) / 1000;
      questionEnteredAtRef.current = Date.now();
      return seconds;
    }
    return undefined;
  };

  // 每答一题（或停留更新）就存一次进度，模拟「未答完也可查」
  // 性能：700ms 防抖合并连续变化，避免打字/点选时逐次发请求
  const progressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!state.startedAt) return;
    if (state.step !== 'question') return;
    if (progressTimerRef.current) clearTimeout(progressTimerRef.current);
    const snapshot = {
      startedAt: state.startedAt,
      rawAnswers: state.rawAnswers,
      dwellSeconds: state.dwellSeconds,
      questionIndex: state.questionIndex,
    };
    progressTimerRef.current = setTimeout(() => {
      const { recipientName, senderName } = getNames();
      saveProgress(
        buildPayload({
          to: recipientName,
          from: senderName,
          startedAt: snapshot.startedAt,
          questions,
          rawAnswers: snapshot.rawAnswers,
          dwellSeconds: snapshot.dwellSeconds,
        }),
        snapshot.questionIndex,
      );
    }, 700);
    return () => {
      if (progressTimerRef.current) clearTimeout(progressTimerRef.current);
    };
  }, [state.startedAt, state.step, state.questionIndex, state.rawAnswers, state.dwellSeconds]);

  // 进入 score 步骤时提交一次最终结果（不等点「好」）
  useEffect(() => {
    if (state.step !== 'score' || state.submitted) return;
    dispatch({ type: 'MARK_SUBMITTED' });
    const { recipientName, senderName } = getNames();
    const payload = buildPayload({
      to: recipientName,
      from: senderName,
      startedAt: state.startedAt,
      finishedAt: new Date().toISOString(),
      questions,
      rawAnswers: state.rawAnswers,
      dwellSeconds: state.dwellSeconds,
    });
    submitQuiz(payload, questions.length);
  }, [state.step, state.submitted, state.startedAt, state.rawAnswers, state.dwellSeconds]);

  const handleStart = () => {
    markBusy(700);
    if (state.reachedEnd) {
      // Already completed the quiz — navigate without resetting progress
      dispatch({ type: 'NAVIGATE_TO', step: 'question', questionIndex: 0 });
    } else {
      resetSessionId();
      dispatch({ type: 'START_QUIZ' });
    }
  };

  const handleAnswer = useCallback((letterSegment: string, raw: string) => {
    dispatch({ type: 'ANSWER_QUESTION', letterSegment, raw });
  }, []);

  const handleBack = () => {
    markBusy(600);
    dispatch({ type: 'PREVIOUS_QUESTION', dwellSeconds: takeDwell() });
  };

  const handleAdvance = () => {
    markBusy(600);
    dispatch({ type: 'NEXT_QUESTION', dwellSeconds: takeDwell() });
  };

  const stepRef = useRef(state.step);
  stepRef.current = state.step;
  const handleJourneyNavigate = useCallback(
    (step: 'intro' | 'question' | 'score' | 'letter' | 'valentine') => {
      markBusy(600);
      const dwellSeconds =
        stepRef.current === 'question' && questionEnteredAtRef.current !== null
          ? (Date.now() - questionEnteredAtRef.current) / 1000
          : undefined;
      if (dwellSeconds !== undefined) questionEnteredAtRef.current = Date.now();
      if (step === 'question') {
        dispatch({ type: 'NAVIGATE_TO', step: 'question', questionIndex: questions.length - 1, dwellSeconds });
      } else {
        dispatch({ type: 'NAVIGATE_TO', step, questionIndex: 0, dwellSeconds });
      }
    },
    [markBusy],
  );

  const journeyNav = state.reachedEnd ? handleJourneyNavigate : undefined;
  const journeyProgress = useMemo(
    () => ({ current: state.questionIndex + 1, total: questions.length }),
    [state.questionIndex],
  );

  const currentQuestion = questions[state.questionIndex];
  const currentAnswer = state.answers[state.questionIndex] ?? null;
  const currentRaw = state.rawAnswers[state.questionIndex] ?? null;

  // 下一题是否禁用：文本题必填非空；滑杆/收尾题分数必有；选择题需已选
  const nextDisabled = (() => {
    if (!currentQuestion) return true;
    switch (currentQuestion.type) {
      case 'text':
        return !(currentRaw ?? '').trim();
      case 'slider':
      case 'final':
        return currentRaw === null || currentRaw === '';
      default:
        return currentAnswer === null || currentAnswer === '';
    }
  })();

  const likeScore = Number(state.rawAnswers[0]);
  const scoreValue = Number.isFinite(likeScore) ? likeScore : 100;

  // Render intro screen
  if (state.step === 'intro') {
    return (
      <div className="animate-[fadeIn_0.5s_ease-out]">
        <JourneyIndicator currentStep={state.step} onNavigate={journeyNav} />
        <IntroScreen onStart={handleStart} />
      </div>
    );
  }

  if (state.step === 'question' && currentQuestion) {
    return (
      <div className="min-h-screen flex flex-col animate-[slideUp_0.4s_ease-in] relative">
        <JourneyIndicator currentStep={state.step} onNavigate={journeyNav} progress={journeyProgress} />

        <QuestionCard
          questionText={currentQuestion.question}
          designVariant={currentQuestion.designVariant}
        >
          {currentQuestion.type === 'multipleChoice' && (
            <MultipleChoiceQuestion
              key={state.questionIndex}
              question={currentQuestion}
              selectedAnswer={currentAnswer}
              onAnswer={handleAnswer}
            />
          )}

          {currentQuestion.type === 'heartRating' && (
            <HeartRatingQuestion
              key={state.questionIndex}
              question={currentQuestion}
              selectedAnswer={currentAnswer}
              onAnswer={handleAnswer}
            />
          )}

          {currentQuestion.type === 'yesNo' && (
            <YesNoQuestion
              key={state.questionIndex}
              question={currentQuestion}
              selectedAnswer={currentAnswer}
              onAnswer={handleAnswer}
            />
          )}

          {currentQuestion.type === 'emojiReaction' && (
            <EmojiReactionQuestion
              key={state.questionIndex}
              question={currentQuestion}
              selectedAnswer={currentAnswer}
              onAnswer={handleAnswer}
            />
          )}

          {currentQuestion.type === 'slider' && (
            <SliderQuestion
              key={state.questionIndex}
              question={currentQuestion}
              rawAnswer={currentRaw}
              onAnswer={handleAnswer}
            />
          )}

          {currentQuestion.type === 'text' && (
            <TextQuestion
              key={state.questionIndex}
              question={currentQuestion}
              rawAnswer={currentRaw}
              onAnswer={handleAnswer}
            />
          )}

          {currentQuestion.type === 'final' && (
            <FinalQuestion
              key={state.questionIndex}
              question={currentQuestion}
              rawAnswer={currentRaw}
              onAnswer={handleAnswer}
            />
          )}

          <NavigationButtons
            onBack={handleBack}
            onNext={handleAdvance}
            showBack={state.questionIndex > 0}
            showNext={true}
            nextDisabled={nextDisabled}
            nextLabel={state.questionIndex === questions.length - 1 ? '答完啦' : '下一题'}
          />
        </QuestionCard>
        <Footer />
      </div>
    );
  }

  if (state.step === 'score') {
    return (
      <div className="animate-[fadeIn_0.5s_ease-out]">
        <JourneyIndicator currentStep={state.step} onNavigate={journeyNav} />
        <ScoreReveal
          score={scoreValue}
          onContinue={async () => {
            await triggerCelebration();
            dispatch({ type: 'SHOW_LETTER' });
          }}
        />
        <Footer />
      </div>
    );
  }

  if (state.step === 'letter') {
    return (
      <div className="animate-[fadeIn_0.5s_ease-out]">
        <JourneyIndicator currentStep={state.step} onNavigate={journeyNav} />
        <LoveLetter
          letterSegments={state.answers}
          onContinue={() => dispatch({ type: 'SHOW_VALENTINE' })}
        />
        <Footer />
      </div>
    );
  }

  if (state.step === 'valentine') {
    return (
      <div className="animate-[fadeIn_0.5s_ease-out]">
        <JourneyIndicator currentStep={state.step} onNavigate={journeyNav} />
        <ValentinePrompt
          hideNoButton={state.yesClicked}
          onYes={async () => {
            dispatch({ type: 'MARK_YES_CLICKED' });
            await triggerCelebration();
          }}
          onPlayGame={() => dispatch({ type: 'SHOW_GAME' })}
        />
        <Footer />
      </div>
    );
  }

  if (state.step === 'game') {
    return (
      <CupidGame
        onBack={() => dispatch({ type: 'NAVIGATE_TO', step: 'valentine', questionIndex: 0 })}
      />
    );
  }

  return null;
}
