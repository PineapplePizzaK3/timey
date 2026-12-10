import { useState } from 'react';
import { QUEST_STATUS, QUEST_TYPE_LABELS, getQuestProgress, isOverdue } from '../../game';

const STATUS_LABELS = {
  locked: 'Locked',
  available: 'Available',
  active: 'Active',
  completed: 'Ready to claim',
  claimed: 'Claimed',
};

export default function QuestCard({ quest, quests, onAction }) {
  const [evidence, setEvidence] = useState('');
  const progress = getQuestProgress(quest);
  const isActive = quest.status === QUEST_STATUS.ACTIVE;
  const canComplete = isActive && progress.done === progress.total && (!quest.requiresEvidence || evidence.trim());
  const prerequisiteTitles = quest.prerequisites
    .map((id) => quests.find((q) => q.id === id))
    .filter(Boolean)
    .map((q) => q.title);

  const handleDelete = () => {
    if (window.confirm(`Delete quest "${quest.title}"? Rewards already claimed are kept.`)) {
      onAction('delete', { questId: quest.id });
    }
  };

  return (
    <article className={`quest-card status-${quest.status} type-${quest.type}`} data-testid={`quest-${quest.id}`}>
      <header className="quest-card-header">
        <div>
          <span className="quest-type">{QUEST_TYPE_LABELS[quest.type]}</span>
          <h3>{quest.title}</h3>
          <p className="game-muted small">
            {quest.difficulty}
            {quest.category && ` · ${quest.category}`}
            {quest.deadline && ` · due ${quest.deadline}`}
            {isOverdue(quest, new Date()) && ' (past due — still completable)'}
          </p>
        </div>
        <span className={`quest-status status-${quest.status}`}>{STATUS_LABELS[quest.status]}</span>
      </header>

      {quest.description && <p className="quest-description">{quest.description}</p>}
      {quest.lore && <p className="quest-lore">{quest.lore}</p>}

      <ul className="quest-objectives">
        {quest.objectives.map((o) => (
          <li key={o.id}>
            <label className={o.done ? 'done' : ''}>
              <input
                type="checkbox"
                checked={o.done}
                disabled={!isActive}
                onChange={() => onAction('toggleObjective', { questId: quest.id, objectiveId: o.id })}
              />
              {o.label}
            </label>
          </li>
        ))}
      </ul>

      <div className="quest-progress" aria-label={`Progress ${progress.done} of ${progress.total}`}>
        <div className="quest-progress-fill" style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
      </div>

      <p className="quest-rewards">
        <span className="reward-xp">+{quest.rewards.xp} XP</span>
        <span className="reward-gold">+{quest.rewards.gold} Gold</span>
        {quest.rewards.tokens > 0 && <span className="reward-tokens">+{quest.rewards.tokens} Tokens</span>}
      </p>

      {quest.status === QUEST_STATUS.LOCKED && prerequisiteTitles.length > 0 && (
        <p className="game-muted small">Requires: {prerequisiteTitles.join(', ')}</p>
      )}

      {isActive && (
        <label className="game-field">
          <span>{quest.requiresEvidence ? 'Evidence (required)' : 'Evidence note (optional)'}</span>
          <input
            type="text"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            placeholder="Link, file name or short note"
          />
        </label>
      )}

      {quest.evidence && !isActive && <p className="game-muted small">Evidence: {quest.evidence}</p>}

      {quest.status === QUEST_STATUS.CLAIMED && (quest.type === 'daily' || quest.type === 'weekly') && (
        <p className="game-muted small">Available again {quest.type === 'daily' ? 'tomorrow' : 'next week'}.</p>
      )}

      <div className="game-actions">
        {quest.status === QUEST_STATUS.AVAILABLE && (
          <button type="button" className="game-btn primary" onClick={() => onAction('activate', { questId: quest.id })}>
            Accept quest
          </button>
        )}
        {isActive && (
          <>
            <button
              type="button"
              className="game-btn primary"
              disabled={!canComplete}
              title={canComplete ? '' : 'Finish every objective first'}
              onClick={() => onAction('complete', { questId: quest.id, evidence })}
            >
              Complete quest
            </button>
            <button type="button" className="game-btn" onClick={() => onAction('abandon', { questId: quest.id })}>
              Abandon
            </button>
          </>
        )}
        {quest.status === QUEST_STATUS.COMPLETED && (
          <button type="button" className="game-btn claim" onClick={() => onAction('claim', { questId: quest.id })}>
            Claim rewards
          </button>
        )}
        <button type="button" className="game-btn subtle" onClick={handleDelete} aria-label={`Delete ${quest.title}`}>
          Delete
        </button>
      </div>
    </article>
  );
}
