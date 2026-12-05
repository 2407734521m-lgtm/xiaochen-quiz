import { useReducer, useEffect, useRef } from 'react';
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

    case 'NEXT_QUESTION':
      if (state.questionIndex < questions.length - 1) {
        return {
          ...state,
          questionIndex: state.questionIndex + 1,
        };
      }
      return {
        ...state,
        step: 'score',
      };

    case 'PREVIOUS_QUESTION':
      if (state.questionIndex > 0) {
        return {
          ...state,
          questionIndex: state.questionIndex - 1,
        };
      }
      return state;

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

    case 'NAVIGATE_TO':
      return {
        ...state,
        step: action.step,
        questionIndex: action.questionIndex,
      };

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

  useEffect(() => {
    if (state.step === 'question') {
      questionEnteredAtRef.current = Date.now();
    }
  }, [state.step, state.questionIndex]);

  /** 离开当前题时累加停留秒数 */
  const recordDwell = () => {
    if (state.step === 'question' && questionEnteredAtRef.current !== null) {
      const seconds = (Date.now() - questionEnteredAtRef.current) / 1000;
      dispatch({ type: 'RECORD_DWELL', index: state.questionIndex, seconds });
      questionEnteredAtRef.current = Date.now();
    }
  };

  // 每答一题（或停留更新）就存一次进度，模拟「未答完也可查」
  useEffect(() => {
    if (!state.startedAt) return;
    if (state.step !== 'question') return;
    const { recipientName, senderName } = getNames();
    saveProgress(
      buildPayload({
        to: recipientName,
        from: senderName,
        startedAt: state.startedAt,
        questions,
        rawAnswers: state.rawAnswers,
        dwellSeconds: state.dwellSeconds,
      }),
      state.questionIndex,
    );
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
    if (state.reachedEnd) {
      // Already completed the quiz — navigate without resetting progress
      dispatch({ type: 'NAVIGATE_TO', step: 'question', questionIndex: 0 });
    } else {
      resetSessionId();
      dispatch({ type: 'START_QUIZ' });
    }
  };

  const handleAnswer = (letterSegment: string, raw: string) => {
    dispatch({ type: 'ANSWER_QUESTION', letterSegment, raw });
  };

  const handleBack = () => {
    recordDwell();
    dispatch({ type: 'PREVIOUS_QUESTION' });
  };

  const handleAdvance = () => {
    recordDwell();
    dispatch({ type: 'NEXT_QUESTION' });
  };

  const handleJourneyNavigate = (step: 'intro' | 'question' | 'score' | 'letter' | 'valentine') => {
    recordDwell();
    if (step === 'question') {
      dispatch({ type: 'NAVIGATE_TO', step: 'question', questionIndex: questions.length - 1 });
    } else {
      dispatch({ type: 'NAVIGATE_TO', step, questionIndex: 0 });
    }
  };

  const journeyNav = state.reachedEnd ? handleJourneyNavigate : undefined;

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
        <JourneyIndicator currentStep={state.step} onNavigate={journeyNav} progress={{ current: state.questionIndex + 1, total: questions.length }} />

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
