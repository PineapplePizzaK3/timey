import { useCallback, useEffect, useRef, useState } from 'react';
import { game as gameStorage } from '../../utils/storage';
import { DEFAULT_BALANCE, normalizeGameState, refreshQuests } from '../../game';

const STORAGE_KEY = 'state';

/**
 * Loads the persisted game state, saves every accepted change and exposes
 * `run(operation, payload)` to execute engine operations against it.
 * Returns `state === null` while loading.
 */
export function useGameState({ balance = DEFAULT_BALANCE } = {}) {
  const [state, setState] = useState(null);
  const stateRef = useRef(null);

  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
    gameStorage.set(STORAGE_KEY, next).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    gameStorage.get(STORAGE_KEY).then((raw) => {
      if (cancelled) return;
      const loaded = normalizeGameState(raw);
      commit(refreshQuests(loaded, { balance }).state);
    });
    return () => {
      cancelled = true;
    };
  }, [balance, commit]);

  // Repeatable quests reset when a new day/week starts, even if the app stayed open.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || !stateRef.current) return;
      const result = refreshQuests(stateRef.current, { balance });
      if (result.state !== stateRef.current) commit(result.state);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [balance, commit]);

  const run = useCallback(
    (operation, payload) => {
      if (!stateRef.current) return { ok: false, error: 'Game data is still loading.' };
      const result = operation(stateRef.current, payload, { balance });
      if (result.ok && result.state !== stateRef.current) commit(result.state);
      return result;
    },
    [balance, commit],
  );

  return { state, run, balance };
}
