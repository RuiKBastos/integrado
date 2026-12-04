import { useRef } from "react";

// Props: items = lista de notícias [{ id, image, title, text }]
export default function NewsCarousel({ items }) {
  const trackRef = useRef(null);

  const scroll = (dir) => {
    const track = trackRef.current;
    track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="carousel">
      <button className="arrow" type="button" aria-label="Anterior" onClick={() => scroll(-1)}>‹</button>
      <div className="track" ref={trackRef}>
        {items.map(({ id, image, title, text }) => (
          <article className="box news" key={id}>
            <img src={image} alt={title} />
            <b>{title}</b>
            <span>{text}</span>
          </article>
        ))}
      </div>
      <button className="arrow" type="button" aria-label="Próxima" onClick={() => scroll(1)}>›</button>
    </div>
  );
}
