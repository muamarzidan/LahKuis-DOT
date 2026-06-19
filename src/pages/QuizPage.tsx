import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Brain, User, Settings, BookOpen, Play, AlertCircle } from 'lucide-react';

import { useQuizStore } from '../store/quizStore';
import { useTimer } from '../hooks/useTimer';
import { useQuizResume } from '../hooks/useQuizResume';
import { fetchQuestions } from '../services/triviaApi';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { Timer } from '../components/ui/Timer';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { cn, formatTime } from '../lib/utils';
import type { QuizConfig, AnswerRecord } from '../types';


// Quiz Config Options
const AMOUNT_OPTIONS = [5, 10, 15];
const TIME_OPTIONS = [
  { label: '3 Menit', value: 180 },
  { label: '5 Menit', value: 300 },
  { label: '10 Menit', value: 600 },
];

export default function QuizPage() {
  const navigate = useNavigate();
  const user = useQuizStore((s) => s.user);
  const session = useQuizStore((s) => s.session);
  const initSession = useQuizStore((s) => s.initSession);
  const recordAnswer = useQuizStore((s) => s.recordAnswer);
  const nextQuestion = useQuizStore((s) => s.nextQuestion);
  const tickTimer = useQuizStore((s) => s.tickTimer);
  const setStatus = useQuizStore((s) => s.setStatus);
  const clearSession = useQuizStore((s) => s.clearSession);
  const getCurrentQuestion = useQuizStore((s) => s.getCurrentQuestion);
  // Resume State
  const { hasResumableSession, resumableSession, resumeQuiz, startFresh } = useQuizResume();
  const [showResumeModal, setShowResumeModal] = useState(false);
  useEffect(() => {
    if (hasResumableSession) {
      setShowResumeModal(true);
    }
  }, [hasResumableSession]);
  // Quiz Config State
  const [config, setConfig] = useState<QuizConfig>({
    amount: 10,
    type: 'multiple',
    timeLimit: 300,
  });
  const [showConfig, setShowConfig] = useState(
    !session || session.status === 'idle' || session.status === 'completed' || session.status === 'timeout',
  );
  const [shouldFetch, setShouldFetch] = useState(false);
  // Answer State
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | undefined>();



  const {
    data: questions,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['questions', config.amount, config.type],
    queryFn: () => fetchQuestions({ amount: config.amount, type: config.type }),
    retry: (failureCount, err) => {
      if (err instanceof Error && err.message === 'RATE_LIMIT') return failureCount < 1;
      return false;
    },
    retryDelay: 5000,
    staleTime: Infinity,
    enabled: shouldFetch,
  });

  // Initialize Session when questions are fetched
  useEffect(() => {
    if (questions && questions.length > 0 && shouldFetch) {
      initSession(questions, config);
      setShouldFetch(false);
      setShowConfig(false);
    }
  }, [questions, shouldFetch, initSession, config]);

  const timerActive = session?.status === 'active';
  useTimer({
    onTick: tickTimer,
    autoStart: timerActive,
  });

  const timeRemaining = session?.timeRemaining ?? config.timeLimit;

  useEffect(() => {
    if (session?.status === 'completed' || session?.status === 'timeout') {
      navigate('/result', { replace: true });
    }
  }, [session?.status, navigate]);

  const handleAnswer = useCallback(
    (answer: string) => {
      if (!session || isAnswered) return;

      const currentQ = getCurrentQuestion();
      if (!currentQ) return;

      setIsAnswered(true);
      setSelectedAnswer(answer);

      const answerRecord: AnswerRecord = {
        questionId: currentQ.id,
        selectedAnswer: answer,
        isCorrect: answer === currentQ.correctAnswer,
        answeredAt: new Date().toISOString(),
      };

      recordAnswer(answerRecord);

      setTimeout(() => {
        nextQuestion();
        setIsAnswered(false);
        setSelectedAnswer(undefined);
      }, 3000);
    },
    [session, isAnswered, getCurrentQuestion, recordAnswer, nextQuestion],
  );
  const handleStartQuiz = () => {
    setShouldFetch(true);
  };
  const handleResume = () => {
    resumeQuiz();
    setShowResumeModal(false);
    setShowConfig(false);
  };
  const handleStartFresh = () => {
    startFresh();
    setShowResumeModal(false);
    setShowConfig(true);
  };

  const currentQuestion = getCurrentQuestion();
  const questionNumber = session ? session.currentIndex + 1 : 0;
  const totalQuestions = session?.questions.length ?? 0;
  const answeredCount = session?.answers.length ?? 0;



  // Render: Resume Modal
  if (showResumeModal && resumableSession) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative overflow-hidden">
        {/* Editorial Header */}
        <div className="absolute top-0 left-0 w-full h-14 bg-canvas border-b border-hairline flex items-center px-6 justify-between z-20">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <span className="font-sans font-bold text-lg tracking-tight text-ink">LahKuizzz</span>
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.54px] text-ink/40">
            SESSION_RESUME
          </span>
        </div>

        <Modal isOpen={true} title="Lanjutkan Kuis?">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-ink/65 text-sm">
              <BookOpen className="w-4 h-4" />
              <span>Kamu memiliki kuis yang belum selesai.</span>
            </div>
            <div className="bg-canvas border border-hairline rounded-md p-4 space-y-2">
              <div className="flex justify-between font-mono text-xs uppercase tracking-[0.54px]">
                <span className="text-ink/60">Soal ke-</span>
                <span className="text-ink font-bold">
                  {resumableSession.currentIndex + 1} dari{' '}
                  {resumableSession.questions.length}
                </span>
              </div>
              <div className="flex justify-between font-mono text-xs uppercase tracking-[0.54px]">
                <span className="text-ink/60">Sisa waktu</span>
                <span className="text-accent-magenta font-bold">
                  {formatTime(resumableSession.timeRemaining)}
                </span>
              </div>
              <div className="flex justify-between font-mono text-xs uppercase tracking-[0.54px]">
                <span className="text-ink/60">Dijawab</span>
                <span className="text-ink font-bold">
                  {resumableSession.answers.length} Soal
                </span>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                variant="secondary"
                size="md"
                className="flex-1"
                onClick={handleStartFresh}
              >
                Mulai Baru
              </Button>
              <Button
                variant="primary"
                size="md"
                className="flex-1"
                onClick={handleResume}
              >
                Lanjutkan
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }
  // Render: Config Screen
  if (showConfig) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative overflow-hidden">
        {/* Sticky top bar */}
        <div className="absolute top-0 left-0 w-full h-14 bg-canvas border-b border-hairline flex items-center px-6 justify-between z-20">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <span className="font-sans font-bold text-lg tracking-tight text-ink">LahKuizzz</span>
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.54px] text-ink/40">
            CONFIG_STAGE
          </span>
        </div>

        <div className="w-full max-w-md bg-block-cream border border-primary/10 rounded-lg p-8 sm:p-10 animate-scale-in relative z-10 mt-14 shadow-sm">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-canvas border border-hairline rounded-full mb-3 text-ink">
              <Settings className="w-6 h-6" />
            </div>
            <h1 className="font-sans text-2xl font-extrabold text-ink tracking-tight">
              Konfigurasi Kuis
            </h1>
            <p className="font-sans text-ink/60 text-sm mt-1">
              Halo, <span className="text-primary font-bold underline">{user?.username}</span>! Atur kuis-mu.
            </p>
          </div>

          <div className="space-y-6">
            {/* Number of Questions */}
            <div>
              <label className="block font-mono text-xs uppercase tracking-[0.54px] text-ink mb-2">
                Jumlah Soal
              </label>
              <div className="flex gap-2">
                {AMOUNT_OPTIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, amount: amt }))}
                    className={cn(
                      'flex-1 py-2.5 rounded-pill font-mono text-sm tracking-[0.54px] transition-all duration-200',
                      'border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                      config.amount === amt
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-hairline bg-canvas text-ink hover:border-primary/50',
                    )}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Limit */}
            <div>
              <label className="block font-mono text-xs uppercase tracking-[0.54px] text-ink mb-2">
                Batas Waktu
              </label>
              <div className="flex gap-2">
                {TIME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, timeLimit: opt.value }))}
                    className={cn(
                      'flex-1 py-2.5 rounded-pill font-mono text-xs uppercase tracking-[0.54px] transition-all duration-200',
                      'border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                      config.timeLimit === opt.value
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-hairline bg-canvas text-ink hover:border-primary/50',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <Button
              variant="primary"
              size="lg"
              className="w-full !mt-10"
              onClick={handleStartQuiz}
              isLoading={isLoading}
              leftIcon={<Play className="w-5 h-5" />}
            >
              Mulai Kuis
            </Button>

            {/* Error State */}
            {isError && (
              <div className="bg-block-pink border border-accent-magenta/30 rounded-md p-4 text-center flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.54px] text-accent-magenta">
                  <AlertCircle className="w-4 h-4" />
                  <span>
                    {error instanceof Error && error.message === 'RATE_LIMIT'
                      ? 'Sedang memuat soal, mohon tunggu...'
                      : error instanceof Error && error.message === 'NO_RESULTS'
                        ? 'Tidak ada soal tersedia.'
                        : error instanceof Error && error.message === 'NETWORK_ERROR'
                          ? 'Koneksi bermasalah. Periksa internet Anda.'
                          : 'Gagal memuat soal.'}
                  </span>
                </div>
                <Button variant="danger" size="sm" onClick={() => refetch()}>
                  Coba Lagi
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
  // Render: Loading State
  if (isLoading || !session || !currentQuestion) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="font-mono text-xs uppercase tracking-[0.6px] text-ink/60">
            Memuat Soal...
          </p>
        </div>
      </div>
    );
  }
  // Render: Quiz Active
  return (
    <div className="min-h-screen bg-canvas relative overflow-hidden pt-20">
      {/* Header */}
      <div className="absolute top-0 left-0 w-full h-14 bg-canvas border-b border-hairline flex items-center px-6 justify-between z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-hairline pr-4">
            <Brain className="w-5 h-5 text-primary" />
            <span className="font-sans font-bold text-lg tracking-tight text-ink">LahKuizzz</span>
          </div>
          <div className="flex items-center gap-2 text-ink/65">
            <User className="w-4 h-4" />
            <span className="font-mono text-xs uppercase tracking-[0.54px] font-bold">
              {user?.username}
            </span>
          </div>
        </div>

        <Timer
          timeRemaining={timeRemaining}
          timeLimit={session.timeLimit}
        />
      </div>
      {/* Main Content */}
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-6 sm:py-8">
        {/* Question Progress */}
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs uppercase tracking-[0.54px] text-ink/60">Progres</span>
          <span className="font-mono text-xs uppercase tracking-[0.6px] font-bold text-ink/75">
            Pertanyaan {questionNumber}/{totalQuestions}
          </span>
        </div>
        <ProgressBar
          value={answeredCount}
          max={totalQuestions}
          className="mb-6"
        />
        {/* Question Card */}
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          onAnswer={handleAnswer}
          isAnswered={isAnswered}
          selectedAnswer={selectedAnswer}
        />
      </div>
    </div>
  );
}
