import React from 'react'

export default function ProjectArtwork({ variant }) {
  switch (variant) {
    case 'rag':
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <defs>
            <linearGradient id="ragGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <g stroke="rgba(167,139,250,0.22)" strokeWidth="1" fill="none">
            <path d="M52 90 L132 52 L228 90 L308 90" />
            <path d="M52 90 L132 90 L228 90" />
            <path d="M52 90 L132 128 L228 90" />
          </g>
          <rect x="24" y="72" width="56" height="36" rx="6" fill="#131624" stroke="rgba(167,139,250,0.4)" />
          <text x="52" y="94" textAnchor="middle" fill="#e5e7f0" fontSize="10" fontFamily="DM Mono, monospace">QUERY</text>

          <rect x="114" y="38" width="66" height="26" rx="4" fill="#121521" stroke="rgba(56,189,248,0.35)" />
          <text x="147" y="55" textAnchor="middle" fill="#93c5fd" fontSize="9" fontFamily="DM Mono, monospace">ONNX 384d</text>

          <rect x="114" y="77" width="66" height="26" rx="4" fill="#121521" stroke="rgba(167,139,250,0.35)" />
          <text x="147" y="94" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontFamily="DM Mono, monospace">pgvector</text>

          <rect x="114" y="116" width="66" height="26" rx="4" fill="#121521" stroke="rgba(167,139,250,0.25)" />
          <text x="147" y="133" textAnchor="middle" fill="#9ca3af" fontSize="9" fontFamily="DM Mono, monospace">HNSW RPC</text>

          <circle cx="232" cy="90" r="24" fill="rgba(139,92,246,0.14)" stroke="url(#ragGrad)" strokeWidth="1.5" />
          <text x="232" y="93" textAnchor="middle" fill="#f3f4f6" fontSize="9" fontFamily="DM Mono, monospace">RAG</text>

          <rect x="280" y="72" width="58" height="36" rx="6" fill="#131624" stroke="rgba(56,189,248,0.4)" />
          <text x="309" y="94" textAnchor="middle" fill="#bae6fd" fontSize="9" fontFamily="DM Mono, monospace">MANUAL</text>
        </svg>
      )

    case 'llm':
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <rect x="34" y="38" width="96" height="104" rx="8" fill="#121522" stroke="rgba(167,139,250,0.3)" />
          <line x1="50" y1="62" x2="114" y2="62" stroke="#a78bfa" strokeWidth="2" strokeOpacity="0.6" />
          <line x1="50" y1="78" x2="104" y2="78" stroke="#6b7280" strokeWidth="2" strokeOpacity="0.5" />
          <line x1="50" y1="94" x2="112" y2="94" stroke="#6b7280" strokeWidth="2" strokeOpacity="0.5" />
          <line x1="50" y1="110" x2="92" y2="110" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.6" />

          <path d="M142 90 L182 90" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="162" cy="90" r="14" fill="#131624" stroke="#a78bfa" strokeWidth="1.2" />
          <text x="162" y="93" textAnchor="middle" fill="#ddd6fe" fontSize="8" fontFamily="DM Mono, monospace">LLM</text>

          <rect x="196" y="42" width="130" height="30" rx="5" fill="#121522" stroke="rgba(56,189,248,0.35)" />
          <text x="210" y="61" fill="#bae6fd" fontSize="9" fontFamily="DM Mono, monospace">EVENT · EXAM .ICS</text>

          <rect x="196" y="80" width="130" height="30" rx="5" fill="#121522" stroke="rgba(167,139,250,0.3)" />
          <text x="210" y="99" fill="#ddd6fe" fontSize="9" fontFamily="DM Mono, monospace">DEADLINE · REMIND</text>

          <rect x="196" y="118" width="130" height="24" rx="5" fill="#121522" stroke="rgba(255,255,255,0.12)" />
          <text x="210" y="134" fill="#9ca3af" fontSize="8" fontFamily="DM Mono, monospace">EN / KN / HI SUMMARY</text>
        </svg>
      )

    case 'health':
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <circle cx="180" cy="90" r="62" fill="none" stroke="rgba(56,189,248,0.15)" strokeDasharray="4 4" />
          <circle cx="180" cy="90" r="34" fill="none" stroke="rgba(167,139,250,0.25)" />
          <path d="M90 120 Q135 72 180 90 T270 58" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.6" />
          <circle cx="90" cy="120" r="6" fill="#a78bfa" />
          <circle cx="180" cy="90" r="8" fill="#38bdf8" />
          <circle cx="270" cy="58" r="6" fill="#34d399" />
          <text x="90" y="140" textAnchor="middle" fill="#9ca3af" fontSize="8" fontFamily="DM Mono, monospace">CITIZEN</text>
          <text x="180" y="116" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="DM Mono, monospace">NLP ROUTER</text>
          <text x="270" y="44" textAnchor="middle" fill="#a7f3d0" fontSize="8" fontFamily="DM Mono, monospace">PHC / CHC</text>
        </svg>
      )

    case 'vision':
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <g stroke="rgba(167,139,250,0.22)" strokeWidth="1" fill="none">
            <rect x="85" y="34" width="190" height="112" rx="8" />
            <line x1="148" y1="34" x2="148" y2="146" />
            <line x1="212" y1="34" x2="212" y2="146" />
            <line x1="85" y1="90" x2="275" y2="90" />
          </g>
          <path d="M180 48 C210 62 214 106 180 132 C146 106 150 62 180 48 Z" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="1.4" />
          <line x1="180" y1="54" x2="180" y2="128" stroke="#34d399" strokeWidth="1" strokeOpacity="0.7" />
        </svg>
      )

    case 'trust':
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <path
            d="M36 90 L76 90 L94 56 L116 124 L138 72 L158 104 L180 44 L204 128 L226 80 L246 98 L266 90 L324 90"
            fill="none"
            stroke="#a78bfa"
            strokeWidth="1.8"
          />
          <circle cx="180" cy="90" r="46" fill="none" stroke="rgba(56,189,248,0.22)" strokeDasharray="3 3" />
          <text x="180" y="156" textAnchor="middle" fill="#9ca3af" fontSize="9" fontFamily="DM Mono, monospace">SIGNAL &amp; CONTENT VERIFICATION</text>
        </svg>
      )

    case 'fullstack':
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <g stroke="rgba(167,139,250,0.3)" strokeWidth="1.2">
            <line x1="115" y1="62" x2="245" y2="62" />
            <line x1="115" y1="62" x2="180" y2="122" />
            <line x1="245" y1="62" x2="180" y2="122" />
          </g>
          <rect x="65" y="44" width="90" height="34" rx="5" fill="#121522" stroke="rgba(167,139,250,0.35)" />
          <text x="110" y="65" textAnchor="middle" fill="#ddd6fe" fontSize="9" fontFamily="DM Mono, monospace">MEMBERS</text>
          <rect x="205" y="44" width="90" height="34" rx="5" fill="#121522" stroke="rgba(56,189,248,0.35)" />
          <text x="250" y="65" textAnchor="middle" fill="#bae6fd" fontSize="9" fontFamily="DM Mono, monospace">PLANS</text>
          <rect x="135" y="106" width="90" height="34" rx="5" fill="#121522" stroke="rgba(255,255,255,0.2)" />
          <text x="180" y="127" textAnchor="middle" fill="#e5e7eb" fontSize="9" fontFamily="DM Mono, monospace">MYSQL DB</text>
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 360 180" className="pf-art-svg" aria-hidden="true">
          <rect x="92" y="46" width="176" height="88" rx="8" fill="#121522" stroke="rgba(167,139,250,0.3)" />
          <circle cx="130" cy="90" r="16" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="130" y="93" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="DM Mono, monospace">JWT</text>
          <line x1="164" y1="78" x2="242" y2="78" stroke="#a78bfa" strokeWidth="2" strokeOpacity="0.65" />
          <line x1="164" y1="94" x2="226" y2="94" stroke="#6b7280" strokeWidth="2" strokeOpacity="0.55" />
          <line x1="164" y1="110" x2="210" y2="110" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.55" />
        </svg>
      )
  }
}
