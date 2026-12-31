import { useId } from "react";
import { officialBadgeUrl } from "./badges";
import { COLOURS, type Badge, type Club, type Colour, type Kit } from "./clubs";

const hex = (colour: Colour) => COLOURS[colour].hex;
const OUTLINE = "#2a2118";
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

// React ids hold characters that are not safe inside url(#...).
function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

const SHIRT =
  "M40 6 L22 11 L4 32 L17 46 L29 38 L29 80 L91 80 L91 38 L103 46 L116 32 L98 11 L80 6 C76 15 69 19 60 19 C51 19 44 15 40 6 Z";
const NECK = "M40 6 C44 15 51 19 60 19 C69 19 76 15 80 6";
const SHORTS = "M31 84 H89 L93 118 H65 L60 102 L55 118 H27 Z";

export function KitPicture({ kit, label, className }: { kit: Kit; label?: string; className?: string }) {
  const clip = useSvgId("shirt");
  const [first, second = first] = kit.colours;
  return (
    <svg
      className={className}
      viewBox="0 0 120 124"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={clip}>
          <path d={SHIRT} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="120" height="124" fill={hex(kit.pattern === "diagonal" ? second : first)} />
        {kit.pattern === "stripes" &&
          [-12, 4, 20, 36, 52, 68, 84, 100].map((x) => <rect key={x} x={x} width="8" height="90" fill={hex(second)} />)}
        {kit.pattern === "hoops" &&
          [15, 33, 51, 69].map((y) => <rect key={y} y={y} width="120" height="9" fill={hex(second)} />)}
        {kit.pattern === "halves" && <rect x="60" width="60" height="90" fill={hex(second)} />}
        {kit.pattern === "sleeves" && (
          <>
            <rect width="29" height="90" fill={hex(second)} />
            <rect x="91" width="29" height="90" fill={hex(second)} />
          </>
        )}
        {kit.pattern === "band" && (
          <>
            {kit.edge && <rect x="46" width="28" height="90" fill={hex(kit.edge)} />}
            <rect x="49" width="22" height="90" fill={hex(second)} />
          </>
        )}
        {kit.pattern === "diagonal" && <polygon points="0,0 110,0 0,110" fill={hex(first)} />}
      </g>
      <path d={NECK} fill="none" stroke={hex(kit.trim)} strokeWidth="5" />
      <path d="M4 32 L17 46 M103 46 L116 32" stroke={hex(kit.trim)} strokeWidth="5" />
      <path d={SHIRT} fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
      <path d={SHORTS} fill={hex(kit.shorts)} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function ClubBadge({ club, label, className }: { club: Club; label: string; className?: string }) {
  const url = officialBadgeUrl(club.id);
  if (url) return <img className={className ? `${className} official-badge` : "official-badge"} src={url} alt={label} />;
  return <BadgePicture className={className} badge={club.badge} label={label} />;
}

const SHAPES: Record<Badge["shape"], string> = {
  shield: "M12 10 H108 V62 C108 96 86 116 60 126 C34 116 12 96 12 62 Z",
  circle: "M4 66 A56 56 0 1 0 116 66 A56 56 0 1 0 4 66 Z",
  diamond: "M60 6 L116 66 L60 126 L4 66 Z",
};

// Odd rows of a diamond lattice, which alternate with the background like a checkerboard.
const LOZENGES = Array.from({ length: 7 }, (_, row) => row * 2 + 1).flatMap((row) =>
  Array.from({ length: 9 }, (_, column) => {
    const x = column * 16 + 8;
    const y = row * 10;
    return `${x},${y - 10} ${x + 8},${y} ${x},${y + 10} ${x - 8},${y}`;
  }),
);

const LETTER_SIZE = [0, 52, 40, 30, 23];
const BAND_LETTER_SIZE = [0, 20, 20, 18, 16];

export function BadgePicture({ badge, label, className }: { badge: Badge; label?: string; className?: string }) {
  const clip = useSvgId("badge");
  const [first, second = first] = badge.colours;
  const outline = SHAPES[badge.shape];
  const topped = Boolean(badge.emblem || badge.mark);
  const count = Math.min(badge.letters.length, 4);
  return (
    <svg
      className={className}
      viewBox="0 0 120 132"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={clip}>
          <path d={outline} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="120" height="132" fill={hex(first)} />
        {badge.pattern === "stripes" &&
          [6, 30, 54, 78, 102].map((x) => <rect key={x} x={x} width="12" height="132" fill={hex(second)} />)}
        {badge.pattern === "halves" && <rect x="60" width="60" height="132" fill={hex(second)} />}
        {badge.pattern === "lozenges" && LOZENGES.map((points) => <polygon key={points} points={points} fill={hex(second)} />)}
        {topped ? (
          <>
            {badge.emblem && (
              <text x="60" y="52" fontSize="42" textAnchor="middle" dominantBaseline="central" fontFamily={EMOJI_FONT}>
                {badge.emblem}
              </text>
            )}
            {badge.mark && <Mark mark={badge.mark} colour={badge.mark === "cannon" ? "gold" : "white"} />}
            <rect x="18" y="78" width="84" height="24" rx="6" fill={hex(badge.ring)} />
            <text
              x="60"
              y="90.5"
              fontSize={BAND_LETTER_SIZE[count]}
              fontWeight="800"
              textAnchor="middle"
              dominantBaseline="central"
              fill={hex(badge.ink)}
            >
              {badge.letters}
            </text>
          </>
        ) : (
          <>
            <circle cx="60" cy="66" r="34" fill={hex(badge.plate ?? first)} />
            <text
              x="60"
              y="67"
              fontSize={LETTER_SIZE[count]}
              fontWeight="800"
              textAnchor="middle"
              dominantBaseline="central"
              fill={hex(badge.ink)}
            >
              {badge.letters}
            </text>
          </>
        )}
      </g>
      <path d={outline} fill="none" stroke={hex(badge.ring)} strokeWidth="7" strokeLinejoin="round" />
      <path d={outline} fill="none" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function Mark({ mark, colour }: { mark: NonNullable<Badge["mark"]>; colour: Colour }) {
  const fill = hex(colour);
  if (mark === "cannon") {
    return (
      <g fill={fill} stroke={OUTLINE} strokeWidth="1.5">
        <path d="M28 54 L86 38 L90 50 L32 66 Z" />
        <rect x="86" y="35" width="7" height="18" rx="2" transform="rotate(-15 89 44)" />
        <circle cx="44" cy="64" r="9" />
      </g>
    );
  }
  if (mark === "hammers") {
    return (
      <g fill={fill} stroke={OUTLINE} strokeWidth="1.5">
        {[35, -35].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 60 54)`}>
            <rect x="57" y="34" width="6" height="40" rx="2" />
            <rect x="48" y="28" width="24" height="10" rx="2" />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g fill={fill} stroke={OUTLINE} strokeWidth="1.5">
      <rect x="50" y="40" width="20" height="32" />
      <polygon points="47,40 60,24 73,40" />
      <path d="M56 72 V62 A4 4 0 0 1 64 62 V72 Z" fill={OUTLINE} />
    </g>
  );
}

export function describeKit(kit: Kit): string {
  const [first, second = first] = kit.colours.map((colour) => COLOURS[colour].name);
  const lead = first[0].toUpperCase() + first.slice(1);
  const shirt: Record<Kit["pattern"], string> = {
    plain: `${lead} shirt`,
    stripes: `${lead} and ${second} striped shirt`,
    hoops: `${lead} and ${second} hooped shirt`,
    halves: `${lead} and ${second} halved shirt`,
    sleeves: `${lead} shirt with ${second} sleeves`,
    band: `${lead} shirt with a ${second} band`,
    diagonal: `${lead} and ${second} diagonal shirt`,
  };
  return `${shirt[kit.pattern]}, ${COLOURS[kit.shorts].name} shorts`;
}
