// An exploded view of the layers in a service, projected onto a 2:1 grid.
const routes = [
  'M210 183l-68 -34h-49l-56 -28', 'M205 214l-105 -52H57',
  'M350 186l100 -50V99l44 -22', 'M394 205l79 -40h45',
  'M189 315l-81 40H71l-42 21', 'M207 330l-59 30v28l-43 22',
  'M373 315l109 54h47', 'M343 330l74 37v27l40 20',
  'M208 276l-79 40H67', 'M340 251l108 54h51l41 20',
];
const terminals = [[37,121],[57,162],[494,77],[518,165],[29,376],[105,410],[529,369],[457,414],[67,316],[540,325]];
const pins = [-3,-2,-1,0,1,2,3];

export default function SystemIllustration() {
  return (
    <svg className="system" aria-hidden="true" viewBox="0 0 560 470" fill="none" strokeLinejoin="round">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#454548" />
        </pattern>
        <radialGradient id="fade">
          <stop offset=".45" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="falloff"><ellipse cx="280" cy="233" rx="280" ry="232" fill="url(#fade)" /></mask>
        <pattern id="mesh" width="42" height="21" patternUnits="userSpaceOnUse">
          <path d="M0 0L42 21M42 0L0 21" stroke="#656669" strokeWidth=".7" />
        </pattern>
        <linearGradient id="graphite" x2="1" y2="1">
          <stop stopColor="#393b3d" /><stop offset=".65" stopColor="#222426" /><stop offset="1" stopColor="#141517" />
        </linearGradient>
        <linearGradient id="copper" x2=".85" y2="1">
          <stop stopColor="#ffb370" /><stop offset=".55" stopColor="currentColor" /><stop offset="1" stopColor="#ef5314" />
        </linearGradient>
        <path id="plane" d="M-168 0L0 -84 168 0 0 84Z" />
        <g id="board">
          <path d="M-168 0v13L0 97V84Z" fill="#252729" stroke="#727477" />
          <path d="M168 0v13L0 97V84Z" fill="#191a1b" stroke="#727477" />
          <use href="#plane" fill="url(#graphite)" stroke="#acafb0" />
          <use href="#plane" fill="url(#mesh)" opacity=".62" />
          {pins.map(i => <circle key={i} cx={-125 + i * 7} cy={28 + i * 3.5} r="1.6" fill={i < 1 ? 'currentColor' : '#909192'} />)}
        </g>
        <g id="unit">
          <path d="M-37 0v17L0 35V18Z" fill="#c54913" stroke="#ff884d" />
          <path d="M37 0v17L0 35V18Z" fill="#842e0b" stroke="#ff782c" />
          <path d="M-37 0L0 -18 37 0 0 18Z" fill="url(#copper)" stroke="#ffc18a" />
        </g>
      </defs>

      <rect width="560" height="470" fill="url(#dots)" mask="url(#falloff)" />
      {routes.map((d, i) => (
        <g key={d}>
          <path d={d} stroke={i % 3 === 0 ? 'currentColor' : '#717376'} />
          <path d={d} className="pulse" pathLength="100" stroke="#ffb37e" strokeWidth="2" strokeDasharray="9 110" strokeDashoffset="10" />
          <circle cx={terminals[i][0]} cy={terminals[i][1]} r="3.5" fill="#101112" stroke={i % 3 === 0 ? 'currentColor' : '#999b9e'} />
        </g>
      ))}
      <g className="system-base" transform="translate(280 321)">
        <use href="#plane" y="25" stroke="#626466" strokeDasharray="3 5" />
        <use href="#board" />
        <use href="#plane" transform="scale(.77)" stroke="currentColor" />
      </g>
      <g className="system-guides" stroke="currentColor" strokeDasharray="3 5">
        <path d="M112 321V132M448 321V132M280 405V216" />
      </g>
      <g transform="translate(280 217)">
        <use href="#plane" y="14" fill="#1a1614" stroke="currentColor" />
        {[-1,0,1].flatMap(x => [-1,0,1].map(y => (
          <use key={x + ':' + y} href="#unit" x={(x - y) * 42} y={(x + y) * 21 - 5} />
        )))}
      </g>
      <g className="system-cover" transform="translate(280 123)">
        <use href="#board" />
        <use href="#plane" transform="scale(.75)" stroke="#a8aaab" />
        <use href="#plane" transform="scale(.42)" fill="#212325" stroke="currentColor" strokeWidth="3" />
        <g transform="matrix(1 .5 -1 .5 0 0)" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
          <path d="M-12 -10l-11 10 11 10M12 -10l11 10-11 10M4 -15l-8 30" />
        </g>
        {[-1,1].map(dir => (
          <g key={dir} transform={'scale(' + dir + ' 1)'}>
            <path d="M63 0l42 -21v-34M105 21v34l95 47" stroke="#9b9d9f" strokeDasharray="3 4" />
            <circle cx="105" cy="-55" r="3" fill="currentColor" />
            <circle cx="105" cy="21" r="3" fill="currentColor" />
          </g>
        ))}
      </g>
    </svg>
  );
}
