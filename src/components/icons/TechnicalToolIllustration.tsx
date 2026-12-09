interface TechnicalToolIllustrationProps {
  kind?: string;
  className?: string;
}

export function TechnicalToolIllustration({ kind = 'wrench', className = 'w-full h-full' }: TechnicalToolIllustrationProps) {
  const renderShape = () => {
    switch (kind) {
      case 'drill':
      case 'rotary':
        return (
          <g>
            <rect x="52" y="54" width="76" height="32" rx="6" fill="#111214" />
            <rect x="28" y="60" width="24" height="20" rx="3" fill="#5F636B" />
            <path d="M12 70H28" stroke="#111214" strokeWidth="4" strokeLinecap="round" />
            <path d="M74 86L66 138H88L94 86Z" fill="#F5C400" />
            <rect x="58" y="138" width="44" height="14" rx="4" fill="#111214" />
            <circle cx="96" cy="70" r="6" fill="#F7F7F5" opacity="0.25" />
          </g>
        );
      case 'grinder':
      case 'sander':
      case 'heatgun':
        return (
          <g>
            <circle cx="58" cy="108" r="32" fill="none" stroke="#111214" strokeWidth="6" />
            <circle cx="58" cy="108" r="14" fill="#F5C400" />
            <path d="M40 76A28 28 0 0 1 88 92L58 108Z" fill="#111214" opacity="0.18" />
            <rect x="64" y="70" width="84" height="22" rx="10" transform="rotate(-12 64 70)" fill="#111214" />
            <rect x="44" y="52" width="12" height="32" rx="4" transform="rotate(-18 44 52)" fill="#F5C400" />
          </g>
        );
      case 'hammer':
        return (
          <g>
            <rect x="74" y="64" width="14" height="84" rx="5" fill="#F5C400" />
            <path d="M46 42H106C116 42 122 50 124 58C114 54 104 54 96 58V64H46V42Z" fill="#111214" />
            <rect x="38" y="44" width="10" height="18" rx="2" fill="#5F636B" />
          </g>
        );
      case 'screwdriver':
        return (
          <g>
            <rect x="72" y="88" width="16" height="58" rx="7" fill="#F5C400" />
            <rect x="75" y="102" width="10" height="34" rx="3" fill="#111214" />
            <rect x="78" y="34" width="4" height="54" fill="#111214" />
            <path d="M76 34L80 24L84 34Z" fill="#5F636B" />
          </g>
        );
      case 'pliers':
      case 'pruner':
        return (
          <g>
            <path d="M72 34L80 78L64 142" stroke="#F5C400" strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M88 34L80 78L96 142" stroke="#F5C400" strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M72 34L77 74M88 34L83 74" stroke="#111214" strokeWidth="8" strokeLinecap="round" />
            <circle cx="80" cy="76" r="8" fill="#111214" />
          </g>
        );
      case 'wrench':
        return (
          <g>
            <rect x="73" y="48" width="14" height="68" rx="4" fill="#111214" />
            <circle cx="80" cy="44" r="17" fill="#111214" />
            <rect x="74" y="25" width="12" height="18" fill="#ECEEEF" />
            <circle cx="80" cy="120" r="15" fill="#111214" />
            <circle cx="80" cy="120" r="8" fill="#ECEEEF" />
          </g>
        );
      case 'saw':
      case 'blade':
        return (
          <g>
            <path d="M36 112L122 44L132 58L52 126Z" fill="#5F636B" />
            <rect x="26" y="106" width="26" height="30" rx="6" transform="rotate(-15 26 106)" fill="#F5C400" />
          </g>
        );
      case 'measure':
        return (
          <g>
            <rect x="34" y="64" width="66" height="60" rx="14" fill="#111214" />
            <rect x="46" y="76" width="42" height="36" rx="8" fill="#F5C400" />
            <rect x="100" y="106" width="38" height="14" rx="2" fill="#ECEEEF" stroke="#111214" strokeWidth="2" />
            <path d="M110 106V113M120 106V113M130 106V113" stroke="#111214" strokeWidth="2" />
          </g>
        );
      case 'bit':
        return (
          <g>
            {[46, 68, 90, 112].map((x, idx) => (
              <g key={x}>
                <rect x={x - 4} y={36 + idx * 6} width="8" height={96 - idx * 6} rx="2" fill="#111214" />
                <path d={`M${x - 4} ${54 + idx * 6}L${x + 4} ${62 + idx * 6}M${x - 4} ${72 + idx * 6}L${x + 4} ${80 + idx * 6}`} stroke="#ECEEEF" strokeWidth="2" />
              </g>
            ))}
          </g>
        );
      case 'disc':
      case 'sandpaper':
        return (
          <g>
            <circle cx="80" cy="80" r="46" fill="#111214" />
            <circle cx="80" cy="80" r="36" fill="none" stroke="#F5C400" strokeWidth="4" strokeDasharray="10 6" />
            <circle cx="80" cy="80" r="10" fill="#ECEEEF" />
          </g>
        );
      case 'screw':
      case 'anchor':
      case 'bolt':
        return (
          <g>
            <rect x="64" y="34" width="32" height="14" rx="3" fill="#111214" />
            <rect x="74" y="48" width="12" height="74" rx="2" fill="#5F636B" />
            {[58, 68, 78, 88, 98, 108].map((y) => (
              <line key={y} x1="70" y1={y} x2="90" y2={y + 4} stroke="#111214" strokeWidth="3" strokeLinecap="round" />
            ))}
            <path d="M74 122L80 134L86 122Z" fill="#111214" />
          </g>
        );
      case 'clamp':
        return (
          <g>
            <circle cx="80" cy="84" r="36" fill="none" stroke="#111214" strokeWidth="10" />
            <rect x="96" y="42" width="26" height="16" rx="3" fill="#F5C400" />
          </g>
        );
      case 'cable':
      case 'hose':
        return (
          <g>
            <circle cx="80" cy="80" r="42" fill="none" stroke="#111214" strokeWidth="12" />
            <circle cx="80" cy="80" r="28" fill="none" stroke="#F5C400" strokeWidth="6" />
            <circle cx="80" cy="80" r="14" fill="none" stroke="#5F636B" strokeWidth="4" />
          </g>
        );
      case 'outlet':
      case 'breaker':
        return (
          <g>
            <rect x="44" y="34" width="72" height="92" rx="6" fill="#FFFFFF" stroke="#111214" strokeWidth="4" />
            <rect x="60" y="52" width="40" height="20" rx="3" fill="#111214" />
            <rect x="68" y="84" width="24" height="18" rx="3" fill="#F5C400" />
          </g>
        );
      case 'lamp':
        return (
          <g>
            <rect x="34" y="44" width="92" height="62" rx="6" fill="#111214" />
            <rect x="44" y="54" width="72" height="42" rx="3" fill="#F7F7F5" />
            <path d="M52 106L44 128H116L108 106" fill="none" stroke="#5F636B" strokeWidth="5" />
          </g>
        );
      case 'pipe':
      case 'elbow':
      case 'valve':
      case 'teflon':
        return (
          <g>
            <path d="M44 116V68C44 54 54 44 68 44H116V66H70C67 66 66 67 66 70V116H44Z" fill="#111214" />
            <rect x="38" y="112" width="34" height="12" rx="2" fill="#F5C400" />
            <rect x="112" y="38" width="12" height="34" rx="2" fill="#F5C400" />
          </g>
        );
      case 'paint':
      case 'bucket':
        return (
          <g>
            <path d="M46 54H114L106 128H54L46 54Z" fill="#111214" />
            <rect x="42" y="44" width="76" height="12" rx="3" fill="#5F636B" />
            <rect x="58" y="76" width="44" height="24" rx="2" fill="#F5C400" />
          </g>
        );
      case 'roller':
      case 'brush':
      case 'spatula':
        return (
          <g>
            <rect x="36" y="36" width="76" height="26" rx="8" fill="#F5C400" />
            <path d="M112 49H126V76L80 90V108" fill="none" stroke="#111214" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="72" y="106" width="16" height="36" rx="5" fill="#111214" />
          </g>
        );
      case 'epoxy':
      case 'silicone':
      case 'foam':
        return (
          <g>
            <rect x="64" y="56" width="32" height="84" rx="5" fill="#111214" />
            <rect x="64" y="82" width="32" height="26" fill="#F5C400" />
            <path d="M74 56L80 26L86 56Z" fill="#5F636B" />
          </g>
        );
      case 'trowel':
      case 'shovel':
      case 'wheelbarrow':
      case 'rake':
        return (
          <g>
            <path d="M46 96L80 34L114 96Z" fill="#5F636B" />
            <path d="M80 96V116" stroke="#111214" strokeWidth="6" />
            <rect x="72" y="114" width="16" height="30" rx="5" fill="#F5C400" />
          </g>
        );
      case 'helmet':
      case 'goggles':
      case 'gloves':
      case 'earmuffs':
        return (
          <g>
            <path d="M36 96C36 62 56 42 80 42C104 42 124 62 124 96H36Z" fill="#111214" />
            <rect x="28" y="94" width="104" height="12" rx="4" fill="#F5C400" />
            <rect x="68" y="38" width="24" height="12" rx="4" fill="#5F636B" />
          </g>
        );
      case 'padlock':
      case 'lock':
      case 'hinge':
      case 'handle':
        return (
          <g>
            <path d="M56 76V56C56 42 66 32 80 32C94 32 104 42 104 56V76" fill="none" stroke="#5F636B" strokeWidth="10" strokeLinecap="round" />
            <rect x="44" y="74" width="72" height="58" rx="8" fill="#F5C400" />
            <circle cx="80" cy="99" r="7" fill="#111214" />
            <rect x="77" y="102" width="6" height="14" rx="2" fill="#111214" />
          </g>
        );
      default:
        return (
          <g>
            <rect x="46" y="46" width="68" height="68" rx="12" fill="none" stroke="#111214" strokeWidth="5" />
            <circle cx="80" cy="80" r="14" fill="#F5C400" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="160" height="160" fill="#ECEEEF" />
      <line x1="16" y1="142" x2="144" y2="142" stroke="#E2E3E7" strokeWidth="1" />
      {renderShape()}
    </svg>
  );
}
