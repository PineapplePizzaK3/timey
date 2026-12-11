import { useState } from 'react';
import { QUEST_STATUS, QUEST_TYPES, QUEST_TYPE_LABELS } from '../../game';
import QuestCard from './QuestCard';

const SECTIONS = [
  { status: QUEST_STATUS.COMPLETED, title: 'Ready to claim' },
  { status: QUEST_STATUS.ACTIVE, title: 'Active' },
  { status: QUEST_STATUS.AVAILABLE, title: 'Available' },
  { status: QUEST_STATUS.LOCKED, title: 'Locked' },
  { status: QUEST_STATUS.CLAIMED, title: 'Claimed' },
];

export default function QuestLog({ quests, sessions, timer, onAction, onNewQuest }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const visible = typeFilter === 'all' ? quests : quests.filter((q) => q.type === typeFilter);
  const countFor = (type) => quests.filter((q) => q.type === type).length;

  return (
    <section className="game-panel quest-log" aria-label="Quest log">
      <header className="quest-log-header">
        <h2>Quest Log</h2>
        <button type="button" className="game-btn primary" onClick={onNewQuest}>New quest</button>
      </header>

      <div className="quest-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={typeFilter === 'all'}
          className={typeFilter === 'all' ? 'active' : ''}
          onClick={() => setTypeFilter('all')}
        >
          All ({quests.length})
        </button>
        {QUEST_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={typeFilter === type}
            className={typeFilter === type ? 'active' : ''}
            onClick={() => setTypeFilter(type)}
          >
            {QUEST_TYPE_LABELS[type].replace(' Quest', '')} ({countFor(type)})
          </button>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="game-muted quest-empty">
          {quests.length === 0
            ? 'Your quest log is empty. Create a quest for something you want to accomplish in real life.'
            : 'No quests of this type yet.'}
        </p>
      )}

      {SECTIONS.map(({ status, title }) => {
        const items = visible.filter((q) => q.status === status);
        if (items.length === 0) return null;
        return (
          <div key={status} className="quest-section">
            <h3 className="quest-section-title">{title} ({items.length})</h3>
            <div className="quest-grid">
              {items.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  quests={quests}
                  sessions={sessions}
                  timer={timer}
                  onAction={onAction}
                />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
