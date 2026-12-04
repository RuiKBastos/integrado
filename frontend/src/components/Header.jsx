import { leafPaths } from "./LogoPaths.jsx";

export default function Header() {
  return (
    <header className="head">
      <a className="brand" href="#inicio">POKE-BAG</a>
      <div className="logo-slot">
        <svg viewBox="0 0 65.00 87.25" role="img" aria-label="Logo POKE-BAG" id="hlogo">
          {leafPaths.map((d, i) => (
            <path key={i} d={d} fill="url(#gg)" />
          ))}
          <circle cx="23.94" cy="54.49" r="6.74" fill="#e6e2dc" />
        </svg>
      </div>
      <div className="head-fade" />
    </header>
  );
}
