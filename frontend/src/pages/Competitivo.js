import { strategies } from "../data.js";

export default function Competitivo() {
  return (
    <section className="view on" id="v-competitivo">
      <h1>Competitivo</h1>
      <div className="strat">
        {strategies.map((s) => (
          <article className="card" key={s.id}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
