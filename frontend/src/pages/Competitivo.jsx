import StrategyCard from "../components/StrategyCard.jsx";
import { strategies } from "../data/strategies.js";

export default function Competitivo() {
  return (
    <section className="view on" id="v-competitivo">
      <h1>Competitivo</h1>
      <div className="strat">
        {strategies.map((s) => (
          <StrategyCard key={s.id} title={s.title} text={s.text} />
        ))}
      </div>
    </section>
  );
}
