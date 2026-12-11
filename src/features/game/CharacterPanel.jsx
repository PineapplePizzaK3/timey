import { getClassInfo, getLevelProgress, QUEST_TYPE_LABELS } from '../../game';

const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : '');

export default function CharacterPanel({ character, rewardHistory, balance }) {
  const progress = getLevelProgress(character, balance);
  const classInfo = getClassInfo(character.classId, balance);

  return (
    <aside className="game-panel character-panel" aria-label="Character">
      <header className="character-header">
        <div className="character-level" aria-label={`Level ${character.level}`}>
          <span>LV</span>
          <strong data-testid="character-level">{character.level}</strong>
        </div>
        <div>
          <h2>{character.name}</h2>
          <p className="game-muted">{classInfo ? classInfo.name : character.classId}</p>
        </div>
      </header>

      <div className="xp-meter">
        <div className="xp-meter-label">
          <span>XP</span>
          <span data-testid="character-xp">
            {progress.isMaxLevel ? 'MAX' : `${progress.xp} / ${progress.xpToNext}`}
          </span>
        </div>
        <div
          className="xp-meter-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={progress.xpToNext}
          aria-valuenow={progress.xp}
        >
          <div className="xp-meter-fill" style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
        </div>
        <p className="game-muted small">Total XP earned: {character.totalXp}</p>
      </div>

      <dl className="wallet">
        <div className="wallet-item gold">
          <dt>Gold</dt>
          <dd data-testid="character-gold">{character.gold}</dd>
        </div>
        <div className="wallet-item tokens">
          <dt>Tokens</dt>
          <dd data-testid="character-tokens">{character.tokens}</dd>
        </div>
      </dl>

      <section className="reward-history">
        <h3>Recent rewards</h3>
        {rewardHistory.length === 0 ? (
          <p className="game-muted small">No rewards yet. Complete a quest and claim it to earn XP and Gold.</p>
        ) : (
          <ul>
            {rewardHistory.slice(0, 8).map((entry) => (
              <li key={entry.id} title={formatDate(entry.claimedAt)}>
                <span className="reward-quest">{entry.questTitle}</span>
                <span className="reward-values">
                  +{entry.xp} XP · +{entry.gold} Gold{entry.tokens > 0 ? ` · +${entry.tokens} Tokens` : ''}
                  {entry.levelAfter > entry.levelBefore ? ` · LV ${entry.levelAfter}!` : ''}
                </span>
                <span className="game-muted small">{QUEST_TYPE_LABELS[entry.questType] || ''}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
