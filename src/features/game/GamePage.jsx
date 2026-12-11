import { useState } from 'react';
import {
  abandonQuest,
  activateQuest,
  claimQuest,
  completeQuest,
  createCharacter,
  createQuest,
  deleteQuest,
  toggleObjective,
} from '../../game';
import CharacterCreation from './CharacterCreation';
import CharacterPanel from './CharacterPanel';
import QuestForm from './QuestForm';
import QuestLog from './QuestLog';
import './GamePage.css';

const OPERATIONS = {
  activate: activateQuest,
  toggleObjective,
  complete: completeQuest,
  claim: claimQuest,
  abandon: abandonQuest,
  delete: deleteQuest,
};

function describeEvents(events, quests) {
  const titleOf = (id) => quests.find((q) => q.id === id)?.title ?? 'Quest';
  return events.flatMap((event) => {
    switch (event.type) {
      case 'questClaimed': {
        const { xp, gold, tokens } = event.rewards;
        const parts = [`+${xp} XP`, `+${gold} Gold`];
        if (tokens > 0) parts.push(`+${tokens} Tokens`);
        return [{ kind: 'reward', text: `${titleOf(event.questId)} claimed: ${parts.join(', ')}` }];
      }
      case 'levelUp':
        return [{ kind: 'level', text: `Level up! You reached level ${event.to}.` }];
      case 'questUnlocked':
        return [{ kind: 'unlock', text: `New quest unlocked: ${titleOf(event.questId)}` }];
      case 'questCompleted':
        return [{ kind: 'info', text: `${titleOf(event.questId)} completed. Claim your rewards!` }];
      default:
        return [];
    }
  });
}

/**
 * `game` comes from useGameState(); `sessions` are the focus-timer records used
 * to verify timed objectives; `timer` exposes which quest the timer tracks.
 */
export default function GamePage({ game, sessions = [], timer }) {
  const { state, run, balance } = game;
  const [showForm, setShowForm] = useState(false);
  const [notices, setNotices] = useState([]);
  const [error, setError] = useState(null);

  if (!state) {
    return <div className="page game-page"><p className="game-muted">Loading your adventure…</p></div>;
  }

  const handleAction = (action, payload) => {
    if (action === 'track') {
      timer?.onTrack(payload.questId);
      return { ok: true };
    }
    const result = run(OPERATIONS[action], action === 'complete' ? { ...payload, sessions } : payload);
    if (!result.ok) {
      setError(result.error);
      return result;
    }
    setError(null);
    const messages = describeEvents(result.events, result.state.quests);
    if (messages.length > 0) setNotices(messages);
    return result;
  };

  const handleCreateQuest = (input) => {
    const result = run(createQuest, input);
    if (result.ok) {
      setShowForm(false);
      setError(null);
    }
    return result;
  };

  return (
    <div className="page game-page">
      {!state.character ? (
        <CharacterCreation balance={balance} onCreate={(input) => run(createCharacter, input)} />
      ) : (
        <>
          {notices.length > 0 && (
            <div className="game-notices" role="status">
              {notices.map((n, i) => (
                <p key={i} className={`game-notice ${n.kind}`}>{n.text}</p>
              ))}
              <button type="button" className="game-btn subtle" onClick={() => setNotices([])} aria-label="Dismiss">
                ✕
              </button>
            </div>
          )}
          {error && (
            <p className="game-error" role="alert">
              {error}
            </p>
          )}

          <div className="game-layout">
            <CharacterPanel character={state.character} rewardHistory={state.rewardHistory} balance={balance} />
            <div className="game-main">
              {showForm && (
                <QuestForm
                  balance={balance}
                  quests={state.quests}
                  onSubmit={handleCreateQuest}
                  onCancel={() => setShowForm(false)}
                />
              )}
              <QuestLog
                quests={state.quests}
                sessions={sessions}
                timer={timer}
                onAction={handleAction}
                onNewQuest={() => setShowForm(true)}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
