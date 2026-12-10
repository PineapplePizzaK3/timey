import { useState } from 'react';

export default function CharacterCreation({ balance, onCreate }) {
  const [name, setName] = useState('');
  const [classId, setClassId] = useState(balance.classes[0].id);
  const [error, setError] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onCreate({ name, classId });
    if (!result.ok) setError(result.error);
  };

  return (
    <form className="game-panel character-creation" onSubmit={handleSubmit}>
      <h2>Create your adventurer</h2>
      <p className="game-muted">
        Your character grows only from quests you complete in real life. Pick a class for flavor — any class can take on any quest.
      </p>

      <label className="game-field">
        <span>Name</span>
        <input
          type="text"
          value={name}
          maxLength={balance.limits.maxCharacterNameLength}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adventurer name"
          autoFocus
        />
      </label>

      <fieldset className="class-picker">
        <legend>Class</legend>
        {balance.classes.map((c) => (
          <label key={c.id} className={`class-option ${classId === c.id ? 'selected' : ''}`}>
            <input
              type="radio"
              name="character-class"
              value={c.id}
              checked={classId === c.id}
              onChange={() => setClassId(c.id)}
            />
            <strong>{c.name}</strong>
            <span>{c.focus.join(' · ')}</span>
          </label>
        ))}
      </fieldset>

      {error && <p className="game-error" role="alert">{error}</p>}

      <button type="submit" className="game-btn primary">Begin adventure</button>
    </form>
  );
}
