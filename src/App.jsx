import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled, { ThemeProvider } from 'styled-components';
import { Crown, Route } from 'lucide-react';
import { PUZZLES } from './data/puzzles';
import { PATHLINK_PUZZLES } from './data/pathlinkPuzzles';
import {
  CELL_STATE,
  evaluateBoard,
  getAutoXIndices,
  getDailyPuzzleMeta,
  getSmartHint,
} from './engine/puzzleLogic';
import { evaluatePath, getPathHint } from './engine/pathlinkLogic';
import { useLocalStorage } from './hooks/useLocalStorage';
import { darkTheme, lightTheme, breakpoints } from './styles/theme';
import { GlobalStyles } from './styles/GlobalStyles';
import { Header } from './components/Header';
import { GameStatusBar } from './components/GameStatusBar';
import { PuzzleBoard } from './components/PuzzleBoard';
import { PathLinkBoard } from './components/PathLinkBoard';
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
  padding: 0.85rem 1rem 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.72rem;

  @media (min-width: ${breakpoints.md}) {
    padding: 1.25rem 1.25rem 1rem;
    gap: 0.85rem;
  }
`;

const GameSwitcher = styled.div`
  width: 100%;
  max-width: 460px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.35rem;
  padding: 0.28rem;
  border-radius: 14px;
  background: ${({ theme }) => theme.surfaceMuted};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
`;

const GameTab = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.48rem 0.75rem;
  border-radius: 10px;
  font-size: 0.8125rem;
  font-weight: 700;
  background: ${({ theme, $active }) => ($active ? theme.surfaceElevated : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.textPrimary : theme.textSecondary)};
  box-shadow: ${({ theme, $active }) => ($active ? theme.shadowSm : 'none')};
  transition: all 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.textPrimary};
  }
`;

function createEmptyCrownBoard(size) {
  return new Array(size * size).fill(CELL_STATE.EMPTY);
}

export default function App() {
  const [themeMode, setThemeMode] = useLocalStorage('cg_theme', 'light');
  const [autoX, setAutoX] = useLocalStorage('cg_auto_x', true);
  const [gameType, setGameType] = useLocalStorage('cg_active_game', 'crowngrid');

  const [crownSolved, setCrownSolved] = useLocalStorage('cg_solved', {});
  const [crownStats, setCrownStats] = useLocalStorage('cg_stats', {
    currentStreak: 0,
    bestStreak: 0,
    lastDailyDate: null,
  });

  const [pathSolved, setPathSolved] = useLocalStorage('pl_solved', {});
  const [pathStats, setPathStats] = useLocalStorage('pl_stats', {
    currentStreak: 0,
    bestStreak: 0,
    lastDailyDate: null,
  });

  const activePuzzles = gameType === 'crowngrid' ? PUZZLES : PATHLINK_PUZZLES;
  const solvedRecords = gameType === 'crowngrid' ? crownSolved : pathSolved;
  const setSolvedRecords = gameType === 'crowngrid' ? setCrownSolved : setPathSolved;
  const stats = gameType === 'crowngrid' ? crownStats : pathStats;
  const setStats = gameType === 'crowngrid' ? setCrownStats : setPathStats;

  const dailyMeta = useMemo(
    () => getDailyPuzzleMeta(activePuzzles.length),
    [activePuzzles.length]
  );
  const dailyPuzzle = activePuzzles[dailyMeta.puzzleIndex];

  const [activePuzzleId, setActivePuzzleId] = useState(dailyPuzzle.id);
  const [isDailyMode, setIsDailyMode] = useState(true);

  const activePuzzle = useMemo(
    () => activePuzzles.find((p) => p.id === activePuzzleId) || dailyPuzzle,
    [activePuzzleId, activePuzzles, dailyPuzzle]
  );

  // CrownGrid state
  const [board, setBoard] = useState(() => createEmptyCrownBoard(activePuzzle.size));
  // PathLink state (starts at checkpoint 1)
  const [path, setPath] = useState(() =>
    gameType === 'pathlink' ? [activePuzzle.checkpoints[0]] : []
  );

  const [history, setHistory] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintMessage, setHintMessage] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  const [hintedIdx, setHintedIdx] = useState(null);
  const [isVictoryOpen, setIsVictoryOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'archive' | 'stats' | 'help' | null
  const [hasCompletedCurrentRun, setHasCompletedCurrentRun] = useState(false);

  const dragSnapshotRef = useRef(null);
  const dragChangedRef = useRef(false);

  const crownEval = useMemo(
    () => (gameType === 'crowngrid' ? evaluateBoard(activePuzzle, board) : null),
    [activePuzzle, board, gameType]
  );
  const pathEval = useMemo(
    () => (gameType === 'pathlink' ? evaluatePath(activePuzzle, path) : null),
    [activePuzzle, gameType, path]
  );

  const loadPuzzle = useCallback(
    (puzzleId, dailyFlag = false, nextGameType = gameType) => {
      const pool = nextGameType === 'crowngrid' ? PUZZLES : PATHLINK_PUZZLES;
      const target = pool.find((p) => p.id === puzzleId) || pool[0];
      setActivePuzzleId(target.id);
      setIsDailyMode(dailyFlag);
      if (nextGameType === 'crowngrid') {
        setBoard(createEmptyCrownBoard(target.size));
        setPath([]);
      } else {
        setPath([target.checkpoints[0]]);
        setBoard([]);
      }
      setHistory([]);
      setElapsedSeconds(0);
      setHintsUsed(0);
      setHintMessage('');
      setBlockedReason('');
      setHintedIdx(null);
      setHasCompletedCurrentRun(false);
      setIsVictoryOpen(false);
      setActiveModal(null);
    },
    [gameType]
  );

  const handleSwitchGame = useCallback(
    (nextType) => {
      if (nextType === gameType) return;
      setGameType(nextType);
      const pool = nextType === 'crowngrid' ? PUZZLES : PATHLINK_PUZZLES;
      const meta = getDailyPuzzleMeta(pool.length);
      const nextDaily = pool[meta.puzzleIndex];
      loadPuzzle(nextDaily.id, true, nextType);
    },
    [gameType, loadPuzzle, setGameType]
  );

  // Game timer (pauses when solved or modal open)
  useEffect(() => {
    if (hasCompletedCurrentRun || isVictoryOpen || activeModal !== null) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasCompletedCurrentRun, isVictoryOpen, activeModal]);

  const recordVictory = useCallback(
    (nextHintsUsed) => {
      if (hasCompletedCurrentRun) return;
      setHasCompletedCurrentRun(true);
      setHintMessage('');
      setBlockedReason('');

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
      activePuzzle.id,
      dailyMeta.dateKey,
      elapsedSeconds,
      hasCompletedCurrentRun,
      isDailyMode,
      setSolvedRecords,
      setStats,
    ]
  );

  // CrownGrid handlers
  const commitCrownBoardUpdate = useCallback(
    (nextBoard, previousBoardSnapshot) => {
      setHistory((prev) => [...prev.slice(-49), previousBoardSnapshot]);
      setBoard(nextBoard);
      setHintedIdx(null);
      setHintMessage('');
      if (evaluateBoard(activePuzzle, nextBoard).isSolved) {
        recordVictory(hintsUsed);
      }
    },
    [activePuzzle, hintsUsed, recordVictory]
  );

  const handleCycleCell = useCallback(
    (idx) => {
      if (hasCompletedCurrentRun) return;
      const prevSnapshot = [...board];
      const next = (board[idx] + 1) % 3;
      const updated = [...board];
      updated[idx] = next;

      if (next === CELL_STATE.CROWN && autoX) {
        const row = Math.floor(idx / activePuzzle.size);
        const col = idx % activePuzzle.size;
        for (const xIdx of getAutoXIndices(activePuzzle, updated, row, col)) {
          updated[xIdx] = CELL_STATE.MARKED_X;
        }
      }
      commitCrownBoardUpdate(updated, prevSnapshot);
    },
    [activePuzzle, autoX, board, commitCrownBoardUpdate, hasCompletedCurrentRun]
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
        for (const xIdx of getAutoXIndices(activePuzzle, updated, row, col)) {
          updated[xIdx] = CELL_STATE.MARKED_X;
        }
      }
      commitCrownBoardUpdate(updated, prevSnapshot);
    },
    [activePuzzle, autoX, board, commitCrownBoardUpdate, hasCompletedCurrentRun]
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

  // PathLink handler
  const handlePathChange = useCallback(
    (nextPath, dragStartSnapshot, finalizeHistory) => {
      setPath(nextPath);
      setHintMessage('');
      if (finalizeHistory && dragStartSnapshot) {
        const changed =
          nextPath.length !== dragStartSnapshot.length ||
          nextPath.some((v, i) => v !== dragStartSnapshot[i]);
        if (changed) {
          setHistory((prev) => [...prev.slice(-49), dragStartSnapshot]);
        }
      }
      if (evaluatePath(activePuzzle, nextPath).isSolved) {
        recordVictory(hintsUsed);
      }
    },
    [activePuzzle, hintsUsed, recordVictory]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || hasCompletedCurrentRun) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    if (gameType === 'crowngrid') {
      setBoard(previous);
      setHintedIdx(null);
    } else {
      setPath(previous);
      setBlockedReason('');
    }
    setHintMessage('');
  }, [gameType, history, hasCompletedCurrentRun]);

  const handleReset = useCallback(() => {
    if (hasCompletedCurrentRun) return;
    if (gameType === 'crowngrid') {
      const hasProgress = board.some((cell) => cell !== CELL_STATE.EMPTY);
      if (!hasProgress) return;
      commitCrownBoardUpdate(createEmptyCrownBoard(activePuzzle.size), [...board]);
    } else {
      if (path.length <= 1) return;
      const prevSnap = [...path];
      setHistory((prev) => [...prev.slice(-49), prevSnap]);
      setPath([activePuzzle.checkpoints[0]]);
      setBlockedReason('');
      setHintMessage('');
    }
  }, [activePuzzle, board, commitCrownBoardUpdate, gameType, hasCompletedCurrentRun, path]);

  const handleHint = useCallback(() => {
    if (hasCompletedCurrentRun) return;
    if (gameType === 'crowngrid') {
      const hint = getSmartHint(activePuzzle, board);
      if (!hint) return;

      const prevSnapshot = [...board];
      const updated = [...board];
      if (hint.type === 'remove') {
        updated[hint.idx] = CELL_STATE.MARKED_X;
      } else {
        updated[hint.idx] = CELL_STATE.CROWN;
        if (autoX) {
          for (const xIdx of getAutoXIndices(activePuzzle, updated, hint.row, hint.col)) {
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
      if (evaluateBoard(activePuzzle, updated).isSolved) {
        recordVictory(nextHints);
      }
    } else {
      const hint = getPathHint(activePuzzle, path);
      const prevSnap = [...path];
      const nextHints = hintsUsed + 1;
      setHistory((prev) => [...prev.slice(-49), prevSnap]);
      setPath(hint.nextPath);
      setHintsUsed(nextHints);
      setBlockedReason('');
      setHintMessage(hint.message);
      if (evaluatePath(activePuzzle, hint.nextPath).isSolved) {
        recordVictory(nextHints);
      }
    }
  }, [activePuzzle, autoX, board, gameType, hasCompletedCurrentRun, hintsUsed, path, recordVictory]);

  const handleNextPuzzle = useCallback(() => {
    const idx = activePuzzles.findIndex((p) => p.id === activePuzzle.id);
    const nextPuzzle = activePuzzles[(idx + 1) % activePuzzles.length];
    loadPuzzle(nextPuzzle.id, nextPuzzle.id === dailyPuzzle.id);
  }, [activePuzzle.id, activePuzzles, dailyPuzzle.id, loadPuzzle]);

  const currentTheme = themeMode === 'light' ? lightTheme : darkTheme;
  const canReset =
    gameType === 'crowngrid'
      ? board.some((cell) => cell !== CELL_STATE.EMPTY)
      : path.length > 1;
  const conflictReasons =
    gameType === 'crowngrid'
      ? crownEval?.conflictReasons || []
      : blockedReason
      ? [blockedReason]
      : [];

  return (
    <ThemeProvider theme={currentTheme}>
      <GlobalStyles />
      <PageShell>
        <Header
          gameType={gameType}
          themeMode={themeMode}
          onToggleTheme={() => setThemeMode((m) => (m === 'light' ? 'dark' : 'light'))}
          onOpenArchive={() => setActiveModal('archive')}
          onOpenStats={() => setActiveModal('stats')}
          onOpenHelp={() => setActiveModal('help')}
          onGoDaily={() => loadPuzzle(dailyPuzzle.id, true)}
          isDailyMode={isDailyMode}
        />

        <MainContent>
          <GameSwitcher role="tablist" aria-label="Choose puzzle game">
            <GameTab
              type="button"
              role="tab"
              aria-selected={gameType === 'crowngrid'}
              $active={gameType === 'crowngrid'}
              onClick={() => handleSwitchGame('crowngrid')}
            >
              <Crown size={15} />
              <span>CrownGrid (120)</span>
            </GameTab>
            <GameTab
              type="button"
              role="tab"
              aria-selected={gameType === 'pathlink'}
              $active={gameType === 'pathlink'}
              onClick={() => handleSwitchGame('pathlink')}
            >
              <Route size={15} />
              <span>PathLink (100)</span>
            </GameTab>
          </GameSwitcher>

          <GameStatusBar
            gameType={gameType}
            puzzle={activePuzzle}
            isDailyMode={isDailyMode}
            dailyNumber={dailyMeta.dailyNumber}
            elapsedSeconds={elapsedSeconds}
            crownsCount={crownEval?.crownsCount || 0}
            visitedCount={pathEval?.visitedCount || 1}
            totalCells={pathEval?.totalCells || activePuzzle.size * activePuzzle.size}
            nextCheckpoint={pathEval?.nextCheckpoint || 2}
            isAlreadySolved={Boolean(solvedRecords[activePuzzle.id])}
            autoX={autoX}
            onToggleAutoX={() => setAutoX((v) => !v)}
          />

          {gameType === 'crowngrid' ? (
            <PuzzleBoard
              puzzle={activePuzzle}
              board={board}
              conflicts={crownEval?.conflicts || new Set()}
              hintedIdx={hintedIdx}
              isSolved={hasCompletedCurrentRun}
              onCycleCell={handleCycleCell}
              onDragPaintX={handleDragPaintX}
              onDirectCrown={handleDirectCrown}
              onStartDragSession={handleStartDragSession}
              onEndDragSession={handleEndDragSession}
            />
          ) : (
            <PathLinkBoard
              puzzle={activePuzzle}
              path={path}
              nextCheckpoint={pathEval?.nextCheckpoint || 2}
              isSolved={hasCompletedCurrentRun}
              onPathChange={handlePathChange}
              onBlockedReason={setBlockedReason}
            />
          )}

          <ControlBar
            canUndo={history.length > 0}
            canReset={canReset}
            isSolved={hasCompletedCurrentRun}
            onUndo={handleUndo}
            onReset={handleReset}
            onHint={handleHint}
            onNextPuzzle={handleNextPuzzle}
          />

          <RulesStrip
            gameType={gameType}
            conflictReasons={conflictReasons}
            hintMessage={hintMessage}
          />
        </MainContent>

        <Footer />
      </PageShell>

      <Suspense fallback={null}>
        {isVictoryOpen && (
          <VictoryModal
            gameType={gameType}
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
            gameType={gameType}
            puzzles={activePuzzles}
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
            gameType={gameType}
            puzzles={activePuzzles}
            solvedRecords={solvedRecords}
            stats={stats}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'help' && (
          <HowToPlayModal initialGameType={gameType} onClose={() => setActiveModal(null)} />
        )}
      </Suspense>
    </ThemeProvider>
  );
}
