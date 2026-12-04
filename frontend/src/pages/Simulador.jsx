import { useState } from "react";
import TeamForm from "../components/TeamForm.jsx";
import { presetTeams } from "../data/fallback.js";
import { teamScore } from "../services/team.js";

// Props: mons (Pokédex carregada), teams (equipes salvas), setTeams (atualiza equipes salvas)
export default function Simulador({ mons, teams, setTeams }) {
  const [panel, setPanel] = useState("list"); // "list" | "create"
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState({ text: "Escolha uma equipe e toque em jogar." });

  const allTeams = [...presetTeams, ...teams];
  const selected = allTeams.find((t) => t.id === selectedId) || null;

  function saveTeam(team) {
    setTeams((current) => [...(Array.isArray(current) ? current : []), team]);
    setSelectedId(team.id);
    setPanel("list");
    setMessage({ text: `Equipe "${team.name}" salva e selecionada.` });
  }

  function removeTeam(id) {
    setTeams((current) => current.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
    setMessage({ text: "Equipe removida." });
  }

  function play() {
    if (!selected) {
      setMessage({ text: "Selecione uma equipe antes de jogar." });
      return;
    }
    const rivals = presetTeams.filter((t) => t.id !== selected.id);
    const rival = rivals[Math.floor(Math.random() * rivals.length)];
    const mine = teamScore(selected.members);
    const theirs = teamScore(rival.members);
    const verdict = mine > theirs ? "Vitória!" : mine < theirs ? "Derrota." : "Empate!";
    setMessage({
      text: verdict,
      detail: `${selected.name} (${mine} pts) x ${rival.name} (${theirs} pts)`,
    });
  }

  return (
    <section className="view on" id="v-simulador">
      <h1>Simulador</h1>
      <div className="sim">
        <div className="pills">
          <button className="pill" type="button" aria-pressed={panel === "list"} onClick={() => setPanel("list")}>
            Suas equipes
          </button>
          <button className="pill" type="button" aria-pressed={panel === "create"} onClick={() => setPanel("create")}>
            Adicionar equipe
          </button>
          <button className="pill" type="button" onClick={play}>
            jogar
          </button>
        </div>

        <div className="sim-main">
          <div className="arena">
            {panel === "create" ? (
              <TeamForm mons={mons} onSave={saveTeam} />
            ) : (
              <div className="team-list">
                {allTeams.map((team) => {
                  const on = team.id === selectedId;
                  return (
                    <div className={`team-item box${on ? " on" : ""}`} key={team.id}>
                      <button
                        type="button"
                        className="team-pick"
                        aria-pressed={on}
                        onClick={() => setSelectedId(team.id)}
                      >
                        <strong>{team.name}</strong>
                        <small>
                          {team.members.map((m) => m.displayName).join(", ")} · {teamScore(team.members)} pts
                        </small>
                      </button>
                      {!team.preset && (
                        <button className="mini" type="button" onClick={() => removeTeam(team.id)}>
                          Excluir
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="feedback box" role="status" aria-live="polite">
            {message.text}
            {message.detail && (
              <>
                <br />
                <small>{message.detail}</small>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
