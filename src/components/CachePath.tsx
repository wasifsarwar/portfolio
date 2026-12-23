type PathProps = {
  path?: 'hit' | 'miss';
  image?: string;
  saved: string[];
  pending: boolean;
};

// The dot follows the request. A miniature of the actual artwork carries the reply.
export default function CachePath({ path, image, saved, pending }: PathProps) {
  const hit = path === 'hit';
  return (
    <div className="cachePath" data-path={path} aria-hidden="true">
      <svg viewBox="0 0 600 162" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="rack" x2="0" y2="1">
            <stop stopColor="#34363a" />
            <stop offset="1" stopColor="#1b1c20" />
          </linearGradient>
          <linearGradient id="folder" x2="0" y2="1">
            <stop stopColor="#ff9a60" />
            <stop offset="1" stopColor="#d86325" />
          </linearGradient>
        </defs>

        <g className="wire" strokeDasharray="2 6" strokeWidth="2">
          <path d="M154 91H240" />
          <path className="remote" d="M360 91H462" />
        </g>

        <g stroke="#9fa1a6" strokeWidth="1.5">
          <rect x="7" y="32" width="150" height="110" rx="9" fill="#1d1e22" />
          <path d="M7 54H157" stroke="#616268" />
          <path d="M20 43h18" strokeDasharray="0.1 8" strokeWidth="4" stroke="var(--accent)" />
          <rect x="15" y="62" width="134" height="72" rx="3" stroke="none" fill="#101113" />
          {image ? (
            <image className="received" href={image} x="15" y="62" width="134" height="72" />
          ) : (
            <g strokeWidth="2.5">
              <rect x="65" y="84" width="34" height="28" rx="4" />
              <circle cx="75" cy="93" r="2.5" />
              <path d="m66 108 9-8 6 5 9-11 9 10" />
            </g>
          )}
        </g>

        <g stroke="#f59a64" strokeWidth="1.6">
          <path d="M236 132V54Q236 46 244 46H274L286 57H355Q364 57 364 66V132Z" fill="#4b2c1c" />
          {saved.map((src, i) => {
            const depth = saved.length - 1 - i;
            return (
              <g
                key={src}
                className={depth === 0 && path === 'miss' ? 'stored' : undefined}
                transform={`translate(${250 - depth * 6} ${24 - depth * 4}) rotate(${-depth * 8} 50 55)`}
              >
                <rect width="100" height="59" rx="4" fill="#faf8f5" stroke="none" />
                <image href={src} x="3" y="4" width="94" height="50" />
              </g>
            );
          })}
          <path
            d="M232 81Q231 74 240 74H360Q369 74 368 81L363 135Q362 142 354 142H246Q238 142 237 135Z"
            fill={saved.length ? 'url(#folder)' : '#30231e'}
          />
          <path d="M285 94H315" strokeWidth="4" stroke={saved.length ? '#642d13' : '#ff995a'} />
        </g>

        <g className="remote" stroke="#9fa1a6" strokeWidth="1.5">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(461 ${31 + i * 39})`}>
              <rect width="128" height="33" rx="6" fill="url(#rack)" />
              <path d="M14 12v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9" strokeWidth="2" />
              <path d="M96 16h18" stroke="var(--accent)" strokeWidth="5" strokeDasharray="0.1 9" />
            </g>
          ))}
        </g>

        {path && image && (
          <g className="transfer">
            <circle className="outgoing" cx="158" cy="91" r="6" fill="var(--hot)" />
            <g className="incoming">
              <rect x="62" y="87" width="40" height="24" rx="3" fill="var(--ink)" />
              <image href={image} x="64" y="89" width="36" height="20" />
            </g>
          </g>
        )}
      </svg>
      <div className="pathLabels">
        <div>
          Browser<small>{pending ? 'Waiting' : image ? 'Received' : 'Ready'}</small>
        </div>
        <div>
          Cache
          <small>
            {saved.length ? saved.length + (saved.length === 1 ? ' image' : ' images') : 'Empty'}
          </small>
        </div>
        <div>
          Server
          <small>{pending ? 'Sending' : hit ? 'Skipped' : path ? 'Sent' : 'Ready'}</small>
        </div>
      </div>
    </div>
  );
}
