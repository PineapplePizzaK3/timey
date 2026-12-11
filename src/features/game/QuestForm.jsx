import { useMemo, useState } from 'react';
import { QUEST_TYPES, QUEST_TYPE_LABELS, getDifficulties, suggestRewards } from '../../game';

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function QuestForm({ balance, quests, onSubmit, onCancel }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lore, setLore] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('side');
  const [difficulty, setDifficulty] = useState('normal');
  const [objectivesText, setObjectivesText] = useState('');
  const [rewards, setRewards] = useState(() => suggestRewards('side', 'normal', balance));
  const [prerequisites, setPrerequisites] = useState([]);
  const [deadline, setDeadline] = useState('');
  const [focusMinutes, setFocusMinutes] = useState('');
  const [requiresEvidence, setRequiresEvidence] = useState(false);
  const [error, setError] = useState(null);

  const categories = useMemo(
    () => [...new Set(quests.map((q) => q.category).filter(Boolean))].sort(),
    [quests],
  );

  const updateTypeOrDifficulty = (nextType, nextDifficulty) => {
    setType(nextType);
    setDifficulty(nextDifficulty);
    setRewards(suggestRewards(nextType, nextDifficulty, balance));
  };

  const setRewardValue = (key, raw) => {
    const value = raw === '' ? '' : Number(raw);
    setRewards((prev) => ({ ...prev, [key]: value }));
  };

  const togglePrerequisite = (id) => {
    setPrerequisites((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onSubmit({
      title,
      description,
      lore,
      category,
      type,
      difficulty,
      objectives: [
        ...objectivesText.split('\n'),
        ...(focusMinutes === '' ? [] : [{ targetMinutes: Number(focusMinutes) }]),
      ],
      rewards: {
        xp: rewards.xp === '' ? NaN : rewards.xp,
        gold: rewards.gold === '' ? NaN : rewards.gold,
        tokens: rewards.tokens,
      },
      prerequisites,
      deadline: deadline || null,
      requiresEvidence,
    });
    if (!result.ok) setError(result.error);
  };

  return (
    <form className="game-panel quest-form" onSubmit={handleSubmit} aria-label="New quest">
      <h2>New quest</h2>

      <label className="game-field">
        <span>Title *</span>
        <input
          type="text"
          value={title}
          maxLength={balance.limits.maxTitleLength}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What will you accomplish?"
          autoFocus
        />
      </label>

      <div className="game-row">
        <label className="game-field">
          <span>Type</span>
          <select value={type} onChange={(e) => updateTypeOrDifficulty(e.target.value, difficulty)}>
            {QUEST_TYPES.map((t) => (
              <option key={t} value={t}>{QUEST_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </label>
        <label className="game-field">
          <span>Difficulty</span>
          <select value={difficulty} onChange={(e) => updateTypeOrDifficulty(type, e.target.value)}>
            {getDifficulties(balance).map((d) => (
              <option key={d} value={d}>{capitalize(d)}</option>
            ))}
          </select>
        </label>
        <label className="game-field">
          <span>Category</span>
          <input
            type="text"
            list="quest-categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Learning"
          />
          <datalist id="quest-categories">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </label>
      </div>

      <label className="game-field">
        <span>Completion objectives (one per line)</span>
        <textarea
          rows={3}
          value={objectivesText}
          onChange={(e) => setObjectivesText(e.target.value)}
          placeholder={'Concrete, verifiable steps\nOne per line'}
        />
      </label>

      <label className="game-field">
        <span>Focus time required (minutes, optional)</span>
        <input
          type="number"
          min={1}
          max={balance.limits.maxObjectiveMinutes}
          step={1}
          value={focusMinutes}
          onChange={(e) => setFocusMinutes(e.target.value)}
          placeholder="e.g. 60 — verified by focus-timer sessions linked to this quest"
        />
      </label>
      <p className="game-muted small form-hint">Add at least one objective or a focus time.</p>

      <label className="game-field">
        <span>Description</span>
        <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>

      <label className="game-field">
        <span>Lore (optional)</span>
        <textarea rows={2} value={lore} onChange={(e) => setLore(e.target.value)} placeholder="Flavor text for your quest log" />
      </label>

      <div className="game-row">
        <label className="game-field">
          <span>XP reward</span>
          <input
            type="number"
            min={0}
            max={balance.rewardLimits.xp}
            step={1}
            value={rewards.xp}
            onChange={(e) => setRewardValue('xp', e.target.value)}
          />
        </label>
        <label className="game-field">
          <span>Gold reward</span>
          <input
            type="number"
            min={0}
            max={balance.rewardLimits.gold}
            step={1}
            value={rewards.gold}
            onChange={(e) => setRewardValue('gold', e.target.value)}
          />
        </label>
        <label className="game-field">
          <span>Deadline (optional)</span>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </label>
      </div>
      <p className="game-muted small">
        Suggested from type and difficulty.
        {rewards.tokens > 0 && ` Also grants ${rewards.tokens} Token${rewards.tokens > 1 ? 's' : ''}.`}
      </p>

      {quests.length > 0 && (
        <fieldset className="prerequisite-picker">
          <legend>Prerequisites (quest chain)</legend>
          {quests.map((q) => (
            <label key={q.id}>
              <input type="checkbox" checked={prerequisites.includes(q.id)} onChange={() => togglePrerequisite(q.id)} />
              {q.title}
            </label>
          ))}
        </fieldset>
      )}

      <label className="game-check">
        <input type="checkbox" checked={requiresEvidence} onChange={(e) => setRequiresEvidence(e.target.checked)} />
        Require evidence (link or note) to complete
      </label>

      {error && <p className="game-error" role="alert">{error}</p>}

      <div className="game-actions">
        <button type="submit" className="game-btn primary">Create quest</button>
        <button type="button" className="game-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
