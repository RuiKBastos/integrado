import { useState } from "react";

const IMG_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/";
const TOTAL = 1025;
const COUNT = 20;

const draw = () => Math.floor(Math.random() * TOTAL) + 1;
const randomSprite = () => ({
  id: draw(),
  top: 4 + Math.random() * 82,
  size: 70 + Math.random() * 90,
});

// Uma silhueta que anda pela tela; ao terminar a volta sorteia outro Pokémon
function Sprite() {
  const [sprite, setSprite] = useState(randomSprite);
  const [timing] = useState(() => ({
    duration: 22 + Math.random() * 26,
    delay: -Math.random() * 48,
  }));

  return (
    <img
      className="sil"
      alt=""
      src={`${IMG_BASE}${sprite.id}.png`}
      style={{
        top: `${sprite.top}%`,
        "--tam": `${sprite.size}px`,
        animationDuration: `${timing.duration}s`,
        animationDelay: `${timing.delay}s`,
      }}
      onAnimationIteration={() => setSprite(randomSprite())}
    />
  );
}

export default function SpriteBackground() {
  return (
    <div className="simbg" aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <Sprite key={i} />
      ))}
    </div>
  );
}
