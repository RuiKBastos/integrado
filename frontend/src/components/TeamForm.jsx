import { useState } from "react";
import { toMember } from "../services/team.js";

const TEAM_SIZE = 3;

// Formulário com validação. Props: mons (Pokémon disponíveis), onSave(team)
export default function TeamForm({ mons, onSave }) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const [errors, setErrors] = useState({});

  function toggle(pokemon) {
    setPicked((current) => {
      if (current.includes(pokemon.name)) return current.filter((n) => n !== pokemon.name);
      if (current.length >= TEAM_SIZE) return current;
      return [...current, pokemon.name];
    });
  }

  function validate() {
    const found = {};
    const trimmed = name.trim();
    if (trimmed.length < 3) found.name = "O nome precisa ter pelo menos 3 caracteres.";
    else if (trimmed.length > 24) found.name = "O nome pode ter no máximo 24 caracteres.";
    if (picked.length !== TEAM_SIZE) {
      found.members = `Escolha exatamente ${TEAM_SIZE} Pokémon (${picked.length} escolhido${picked.length === 1 ? "" : "s"}).`;
    }
    return found;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const members = picked
      .map((n) => mons.find((m) => m.name === n))
      .filter(Boolean)
      .map(toMember);
    onSave({ id: `team-${Date.now()}`, name: name.trim(), members });
    setName("");
    setPicked([]);
    setErrors({});
  }

  return (
    <form className="team-form" onSubmit={handleSubmit} noValidate>
      <h2>Nova equipe</h2>

      <label className="field">
        <span>Nome da equipe</span>
        <input
          value={name}
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "team-name-error" : undefined}
        />
        {errors.name && <small id="team-name-error" className="field-error">{errors.name}</small>}
      </label>

      <fieldset className="field">
        <legend>Pokémon ({picked.length}/{TEAM_SIZE})</legend>
        <div className="chips">
          {mons.map((pokemon) => {
            const on = picked.includes(pokemon.name);
            return (
              <button
                key={pokemon.name}
                type="button"
                className={`pill chip${on ? " on" : ""}`}
                aria-pressed={on}
                disabled={!on && picked.length >= TEAM_SIZE}
                onClick={() => toggle(pokemon)}
              >
                {pokemon.displayName}
              </button>
            );
          })}
        </div>
        {errors.members && <small className="field-error">{errors.members}</small>}
      </fieldset>

      <button className="pill" type="submit">Salvar equipe</button>
    </form>
  );
}
