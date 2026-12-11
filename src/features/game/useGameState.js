import { useCallback, useEffect, useRef, useState } from 'react';
import { game as gameStorage, userData } from '../../utils/storage';
import {
  DEFAULT_BALANCE,
  LEGACY_CURRENCY_MIGRATION,
  createInitialGameState,
  migrateLegacyCurrency,
  normalizeGameState,
  refreshQuests,
} from '../../game';

const STORAGE_KEY = 'state';

/**
 * Loads the persisted game state (running one-time migrations from the legacy
 * economy), saves every accepted change and exposes `run(operation, payload)`
 * to execute engine operations against it. `state` is null while loading.
 */
export function useGameState({ balance = DEFAULT_BALANCE } = {}) {
  const [state, setState] = useState(null);
  const [migrationNotice, setMigrationNotice] = useState(null);
  const stateRef = useRef(null);

  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
    gameStorage.set(STORAGE_KEY, next).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([gameStorage.get(STORAGE_KEY), userData.get('userProfile'), userData.get('shopSettings')]).then(
      ([raw, legacyProfile, shopSettings]) => {
        if (cancelled) return;
        const migration = migrateLegacyCurrency(normalizeGameState(raw), {
          coins: legacyProfile?.coins,
          gems: legacyProfile?.gems,
          gemRate: shopSettings?.gemsPerCoinExchange,
        });
        commit(refreshQuests(migration.state, { balance }).state);
        if (migration.migrated && migration.gold > 0) {
          const { coins, gems, gold } = migration.state.migrations[LEGACY_CURRENCY_MIGRATION];
          setMigrationNotice({ coins, gems, gold });
        }
      },
    );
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

  const reset = useCallback(() => {
    setMigrationNotice(null);
    commit(createInitialGameState());
  }, [commit]);

  const dismissMigrationNotice = useCallback(() => setMigrationNotice(null), []);

  return { state, run, reset, balance, migrationNotice, dismissMigrationNotice };
}
