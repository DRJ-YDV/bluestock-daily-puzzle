import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled, { ThemeProvider } from 'styled-components';
import { PUZZLES } from './data/puzzles';
import {
  CELL_STATE,
  evaluateBoard,
  getAutoXIndices,
  getDailyPuzzleMeta,
  getSmartHint,
} from './engine/puzzleLogic';
import { useLocalStorage } from './hooks/useLocalStorage';
import { darkTheme, lightTheme, breakpoints } from './styles/theme';
import { GlobalStyles } from './styles/GlobalStyles';
import { Header } from './components/Header';
import { GameStatusBar } from './components/GameStatusBar';
import { PuzzleBoard } from './components/PuzzleBoard';
import { ControlBar } from './components/ControlBar';
import { RulesStrip } from './components/RulesStrip';
import { Footer } from './components/Footer';

// Lazy-load secondary modals to keep initial page load fast (~40% smaller initial chunk)
const VictoryModal = lazy(() => import('./components/VictoryModal'));
const ArchiveModal = lazy(() => import('./components/ArchiveModal'));
const StatsModal = lazy(() => import('./components/StatsModal'));
const HowToPlayModal = lazy(() => import('./components/HowToPlayModal'));

const PageShell = styled.div`
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.main`
  flex: 1;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 1rem 1rem 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;

  @media (min-width: ${breakpoints.md}) {
    padding: 1.5rem 1.25rem 1rem;
    gap: 0.9rem;
  }
`;

function createEmptyBoard(size) {
  return new Array(size * size).fill(CELL_STATE.EMPTY);
}

export default function App() {
  const [themeMode, setThemeMode] = useLocalStorage('cg_theme', 'light');
  const [autoX, setAutoX] = useLocalStorage('cg_auto_x', true);
  const [solvedRecords, setSolvedRecords] = useLocalStorage('cg_solved', {});
  const [stats, setStats] = useLocalStorage('cg_stats', {
    currentStreak: 0,
    bestStreak: 0,
    lastDailyDate: null,
  });

  const dailyMeta = useMemo(() => getDailyPuzzleMeta(PUZZLES.length), []);
  const dailyPuzzle = PUZZLES[dailyMeta.puzzleIndex];

  const [activePuzzleId, setActivePuzzleId] = useState(dailyPuzzle.id);
  const [isDailyMode, setIsDailyMode] = useState(true);

  const activePuzzle = useMemo(
    () => PUZZLES.find((p) => p.id === activePuzzleId) || dailyPuzzle,
    [activePuzzleId, dailyPuzzle]
  );

  const [board, setBoard] = useState(() => createEmptyBoard(activePuzzle.size));
  const [history, setHistory] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintMessage, setHintMessage] = useState('');
  const [hintedIdx, setHintedIdx] = useState(null);
  const [isVictoryOpen, setIsVictoryOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'archive' | 'stats' | 'help' | null
  const [hasCompletedCurrentRun, setHasCompletedCurrentRun] = useState(false);

  const dragSnapshotRef = useRef(null);
  const dragChangedRef = useRef(false);

  const evaluation = useMemo(() => evaluateBoard(activePuzzle, board), [activePuzzle, board]);

  const loadPuzzle = useCallback((puzzleId, dailyFlag = false) => {
    const target = PUZZLES.find((p) => p.id === puzzleId) || PUZZLES[0];
    setActivePuzzleId(target.id);
    setIsDailyMode(dailyFlag);
    setBoard(createEmptyBoard(target.size));
    setHistory([]);
    setElapsedSeconds(0);
    setHintsUsed(0);
    setHintMessage('');
    setHintedIdx(null);
    setHasCompletedCurrentRun(false);
    setIsVictoryOpen(false);
    setActiveModal(null);
  }, []);

  // Game timer (pauses when solved or modal open)
  useEffect(() => {
    if (hasCompletedCurrentRun || isVictoryOpen || activeModal !== null) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasCompletedCurrentRun, isVictoryOpen, activeModal]);

  const handleVictoryIfSolved = useCallback(
    (nextBoard, nextHintsUsed) => {
      if (hasCompletedCurrentRun) return;
      const result = evaluateBoard(activePuzzle, nextBoard);
      if (!result.isSolved) return;

      setHasCompletedCurrentRun(true);
      setHintMessage('');

      setSolvedRecords((prev) => {
        const existing = prev[activePuzzle.id];
        const bestTime = existing ? Math.min(existing.bestTime, elapsedSeconds) : elapsedSeconds;
        const bestHints = existing ? Math.min(existing.hintsUsed, nextHintsUsed) : nextHintsUsed;
        return {
          ...prev,
          [activePuzzle.id]: {
            bestTime,
            hintsUsed: bestHints,
            solvedAt: Date.now(),
          },
        };
      });

      if (isDailyMode) {
        setStats((prev) => {
          if (prev.lastDailyDate === dailyMeta.dateKey) return prev;
          const nextStreak = prev.currentStreak + 1;
          return {
            currentStreak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            lastDailyDate: dailyMeta.dateKey,
          };
        });
      }

      window.setTimeout(() => {
        setIsVictoryOpen(true);
      }, 280);
    },
    [
      activePuzzle,
      dailyMeta.dateKey,
      elapsedSeconds,
      hasCompletedCurrentRun,
      isDailyMode,
      setSolvedRecords,
      setStats,
    ]
  );

  const commitBoardUpdate = useCallback(
    (nextBoard, previousBoardSnapshot) => {
      setHistory((prev) => [...prev.slice(-49), previousBoardSnapshot]);
      setBoard(nextBoard);
      setHintedIdx(null);
      setHintMessage('');
      handleVictoryIfSolved(nextBoard, hintsUsed);
    },
    [handleVictoryIfSolved, hintsUsed]
  );

  const handleCycleCell = useCallback(
    (idx) => {
      if (hasCompletedCurrentRun) return;
      const prevSnapshot = [...board];
      const current = board[idx];
      const next = (current + 1) % 3; // EMPTY -> MARKED_X -> CROWN -> EMPTY
      const updated = [...board];
      updated[idx] = next;

      if (next === CELL_STATE.CROWN && autoX) {
        const row = Math.floor(idx / activePuzzle.size);
        const col = idx % activePuzzle.size;
        const xIndices = getAutoXIndices(activePuzzle, updated, row, col);
        for (const xIdx of xIndices) {
          updated[xIdx] = CELL_STATE.MARKED_X;
        }
      }

      commitBoardUpdate(updated, prevSnapshot);
    },
    [activePuzzle, autoX, board, commitBoardUpdate, hasCompletedCurrentRun]
  );

  const handleDirectCrown = useCallback(
    (idx) => {
      if (hasCompletedCurrentRun) return;
      const prevSnapshot = [...board];
      const updated = [...board];
      const placingCrown = updated[idx] !== CELL_STATE.CROWN;
      updated[idx] = placingCrown ? CELL_STATE.CROWN : CELL_STATE.EMPTY;

      if (placingCrown && autoX) {
        const row = Math.floor(idx / activePuzzle.size);
        const col = idx % activePuzzle.size;
        const xIndices = getAutoXIndices(activePuzzle, updated, row, col);
        for (const xIdx of xIndices) {
          updated[xIdx] = CELL_STATE.MARKED_X;
        }
      }

      commitBoardUpdate(updated, prevSnapshot);
    },
    [activePuzzle, autoX, board, commitBoardUpdate, hasCompletedCurrentRun]
  );

  const handleStartDragSession = useCallback(
    (startIdx) => {
      dragSnapshotRef.current = [...board];
      dragChangedRef.current = false;
      setBoard((prev) => {
        if (prev[startIdx] !== CELL_STATE.EMPTY) return prev;
        dragChangedRef.current = true;
        const copy = [...prev];
        copy[startIdx] = CELL_STATE.MARKED_X;
        return copy;
      });
    },
    [board]
  );

  const handleDragPaintX = useCallback((idx) => {
    setBoard((prev) => {
      if (prev[idx] !== CELL_STATE.EMPTY) return prev;
      dragChangedRef.current = true;
      const copy = [...prev];
      copy[idx] = CELL_STATE.MARKED_X;
      return copy;
    });
  }, []);

  const handleEndDragSession = useCallback(() => {
    if (dragChangedRef.current && dragSnapshotRef.current) {
      const snap = dragSnapshotRef.current;
      setHistory((prev) => [...prev.slice(-49), snap]);
    }
    dragSnapshotRef.current = null;
    dragChangedRef.current = false;
  }, []);

  const handleUndo = useCallback(() => {
    if (history.length === 0 || hasCompletedCurrentRun) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setBoard(previous);
    setHintedIdx(null);
    setHintMessage('');
  }, [history, hasCompletedCurrentRun]);

  const handleReset = useCallback(() => {
    if (hasCompletedCurrentRun) return;
    const hasProgress = board.some((cell) => cell !== CELL_STATE.EMPTY);
    if (!hasProgress) return;
    commitBoardUpdate(createEmptyBoard(activePuzzle.size), [...board]);
  }, [activePuzzle.size, board, commitBoardUpdate, hasCompletedCurrentRun]);

  const handleHint = useCallback(() => {
    if (hasCompletedCurrentRun) return;
    const hint = getSmartHint(activePuzzle, board);
    if (!hint) return;

    const prevSnapshot = [...board];
    const updated = [...board];

    if (hint.type === 'remove') {
      updated[hint.idx] = CELL_STATE.MARKED_X;
    } else {
      updated[hint.idx] = CELL_STATE.CROWN;
      if (autoX) {
        const xIndices = getAutoXIndices(activePuzzle, updated, hint.row, hint.col);
        for (const xIdx of xIndices) {
          updated[xIdx] = CELL_STATE.MARKED_X;
        }
      }
    }

    const nextHints = hintsUsed + 1;
    setHistory((prev) => [...prev.slice(-49), prevSnapshot]);
    setBoard(updated);
    setHintsUsed(nextHints);
    setHintedIdx(hint.idx);
    setHintMessage(hint.message);
    handleVictoryIfSolved(updated, nextHints);
  }, [activePuzzle, autoX, board, handleVictoryIfSolved, hasCompletedCurrentRun, hintsUsed]);

  const handleNextPuzzle = useCallback(() => {
    const idx = PUZZLES.findIndex((p) => p.id === activePuzzle.id);
    const nextPuzzle = PUZZLES[(idx + 1) % PUZZLES.length];
    loadPuzzle(nextPuzzle.id, nextPuzzle.id === dailyPuzzle.id);
  }, [activePuzzle.id, dailyPuzzle.id, loadPuzzle]);

  const currentTheme = themeMode === 'light' ? lightTheme : darkTheme;
  const canReset = board.some((cell) => cell !== CELL_STATE.EMPTY);

  return (
    <ThemeProvider theme={currentTheme}>
      <GlobalStyles />
      <PageShell>
        <Header
          themeMode={themeMode}
          onToggleTheme={() => setThemeMode((m) => (m === 'light' ? 'dark' : 'light'))}
          onOpenArchive={() => setActiveModal('archive')}
          onOpenStats={() => setActiveModal('stats')}
          onOpenHelp={() => setActiveModal('help')}
          onGoDaily={() => loadPuzzle(dailyPuzzle.id, true)}
          isDailyMode={isDailyMode}
        />

        <MainContent>
          <GameStatusBar
            puzzle={activePuzzle}
            isDailyMode={isDailyMode}
            dailyNumber={dailyMeta.dailyNumber}
            elapsedSeconds={elapsedSeconds}
            crownsCount={evaluation.crownsCount}
            isAlreadySolved={Boolean(solvedRecords[activePuzzle.id])}
            autoX={autoX}
            onToggleAutoX={() => setAutoX((v) => !v)}
          />

          <PuzzleBoard
            puzzle={activePuzzle}
            board={board}
            conflicts={evaluation.conflicts}
            hintedIdx={hintedIdx}
            isSolved={hasCompletedCurrentRun}
            onCycleCell={handleCycleCell}
            onDragPaintX={handleDragPaintX}
            onDirectCrown={handleDirectCrown}
            onStartDragSession={handleStartDragSession}
            onEndDragSession={handleEndDragSession}
          />

          <ControlBar
            canUndo={history.length > 0}
            canReset={canReset}
            isSolved={hasCompletedCurrentRun}
            onUndo={handleUndo}
            onReset={handleReset}
            onHint={handleHint}
            onNextPuzzle={handleNextPuzzle}
          />

          <RulesStrip conflictReasons={evaluation.conflictReasons} hintMessage={hintMessage} />
        </MainContent>

        <Footer />
      </PageShell>

      <Suspense fallback={null}>
        {isVictoryOpen && (
          <VictoryModal
            puzzle={activePuzzle}
            isDailyMode={isDailyMode}
            dailyNumber={dailyMeta.dailyNumber}
            elapsedSeconds={elapsedSeconds}
            hintsUsed={hintsUsed}
            streak={stats.currentStreak}
            onNextPuzzle={handleNextPuzzle}
            onClose={() => setIsVictoryOpen(false)}
          />
        )}

        {activeModal === 'archive' && (
          <ArchiveModal
            puzzles={PUZZLES}
            currentPuzzleId={activePuzzle.id}
            dailyNumber={dailyMeta.dailyNumber}
            dailyPuzzleId={dailyPuzzle.id}
            solvedRecords={solvedRecords}
            onSelectPuzzle={(id) => loadPuzzle(id, id === dailyPuzzle.id)}
            onSelectDaily={() => loadPuzzle(dailyPuzzle.id, true)}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'stats' && (
          <StatsModal
            puzzles={PUZZLES}
            solvedRecords={solvedRecords}
            stats={stats}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'help' && <HowToPlayModal onClose={() => setActiveModal(null)} />}
      </Suspense>
    </ThemeProvider>
  );
}
