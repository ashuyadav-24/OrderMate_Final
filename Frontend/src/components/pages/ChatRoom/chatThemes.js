const encodeSvg = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

const whatsappDoodleSvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'>
  <g fill='none' stroke='rgba(255,255,255,0.065)' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>
    <path d='M25 32h18l-2 12H28z'/><circle cx='30' cy='50' r='2'/><circle cx='40' cy='50' r='2'/>
    <path d='M95 22c9 0 16 6 16 13s-7 13-16 13c-3 0-6-.7-8-2l-6 3 2-6c-2-2-4-5-4-8 0-7 7-13 16-13z'/>
    <path d='M165 26l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z'/>
    <path d='M36 92l-6 14h8l-4 14 14-18h-8l6-10z'/>
    <circle cx='115' cy='102' r='12'/><path d='M110 99h1m9 0h1m-9 6c2 2 6 2 8 0'/>
    <path d='M172 92h20v16a10 10 0 0 1-20 0z'/><path d='M192 96h4a3 3 0 0 1 0 6h-4'/>
    <path d='M24 156l14 14m0-14l-14 14'/>
    <path d='M86 164c0-7 6-12 12-12 4 0 7 2 9 5 2-3 5-5 9-5 6 0 12 5 12 12 0 10-21 20-21 20s-21-10-21-20z'/>
    <path d='M166 154l18 8-18 8 4-8z'/>
    <circle cx='66' cy='72' r='3'/><circle cx='148' cy='62' r='2.5'/><circle cx='144' cy='138' r='3'/><circle cx='62' cy='194' r='2.5'/>
  </g>
</svg>`);

const wavesSvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='160' height='80' viewBox='0 0 160 80'>
  <path d='M0 20 Q 40 0 80 20 T 160 20' fill='none' stroke='rgba(255,255,255,0.07)' stroke-width='1.6'/>
  <path d='M0 60 Q 40 40 80 60 T 160 60' fill='none' stroke='rgba(255,255,255,0.05)' stroke-width='1.6'/>
</svg>`);

const cyberGridSvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'>
  <path d='M48 0H0v48' fill='none' stroke='rgba(56,189,248,0.09)' stroke-width='1'/>
</svg>`);

const starsSvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'>
  <g fill='rgba(255,255,255,0.16)'>
    <circle cx='24' cy='30' r='1.5'/><circle cx='78' cy='18' r='1'/><circle cx='142' cy='46' r='1.8'/>
    <circle cx='48' cy='96' r='1.2'/><circle cx='116' cy='112' r='1.5'/><circle cx='164' cy='148' r='1.2'/>
    <circle cx='22' cy='154' r='1.6'/><circle cx='94' cy='162' r='1'/>
  </g>
  <path d='M105 64l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' fill='rgba(165,180,252,0.18)'/>
</svg>`);

const matchaSvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'>
  <g fill='none' stroke='rgba(110,231,183,0.08)' stroke-width='1.6'>
    <path d='M30 40c10-12 24-12 30 0-6 12-20 12-30 0z'/>
    <path d='M86 92c10-12 24-12 30 0-6 12-20 12-30 0z'/>
    <circle cx='105' cy='32' r='6'/><circle cx='35' cy='108' r='4'/>
  </g>
</svg>`);

const candySvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'>
  <g fill='none' stroke='rgba(244,114,182,0.1)' stroke-width='2' stroke-linecap='round'>
    <circle cx='32' cy='36' r='8'/><rect x='106' y='24' width='14' height='14' rx='4' transform='rotate(20 113 31)'/>
    <path d='M32 120l14-8-4 16z'/><path d='M104 114q10-10 20 0t20 0'/>
  </g>
</svg>`);

export const CHAT_THEMES = [
  {
    id: "whatsapp-doodle",
    name: "WhatsApp Funky",
    emoji: "💬",
    preview: "linear-gradient(135deg, #0b141a, #13312d)",
    bgColor: "#0b141a",
    bgImage: `${whatsappDoodleSvg}, radial-gradient(circle at 20% 20%, rgba(16,185,129,0.12), transparent 55%), radial-gradient(circle at 80% 80%, rgba(6,95,70,0.18), transparent 60%)`,
    bgSize: "220px 220px, 100% 100%, 100% 100%",
    bubbleMine: "linear-gradient(135deg, #059669, #047857)",
  },
  {
    id: "insta-sunset",
    name: "Insta Sunset",
    emoji: "🌅",
    preview: "linear-gradient(135deg, #4c1d95, #be185d, #ea580c)",
    bgColor: "#14091b",
    bgImage: `${wavesSvg}, radial-gradient(circle at 15% 15%, rgba(236,72,153,0.22), transparent 50%), radial-gradient(circle at 85% 85%, rgba(249,115,22,0.2), transparent 55%)`,
    bgSize: "160px 80px, 100% 100%, 100% 100%",
    bubbleMine: "linear-gradient(135deg, #db2777, #f97316)",
  },
  {
    id: "neon-cyber",
    name: "Neon Cyber",
    emoji: "⚡",
    preview: "linear-gradient(135deg, #1e1b4b, #0e7490)",
    bgColor: "#090a1a",
    bgImage: `${cyberGridSvg}, radial-gradient(circle at 80% 20%, rgba(6,182,212,0.18), transparent 50%), radial-gradient(circle at 20% 85%, rgba(124,58,237,0.22), transparent 55%)`,
    bgSize: "48px 48px, 100% 100%, 100% 100%",
    bubbleMine: "linear-gradient(135deg, #7c3aed, #06b6d4)",
  },
  {
    id: "midnight-matcha",
    name: "Midnight Matcha",
    emoji: "🍃",
    preview: "linear-gradient(135deg, #064e3b, #15803d)",
    bgColor: "#07140f",
    bgImage: `${matchaSvg}, radial-gradient(circle at 50% 0%, rgba(16,185,129,0.16), transparent 60%)`,
    bgSize: "140px 140px, 100% 100%",
    bubbleMine: "linear-gradient(135deg, #059669, #10b981)",
  },
  {
    id: "cosmic-aurora",
    name: "Cosmic Aurora",
    emoji: "🌌",
    preview: "linear-gradient(135deg, #0f172a, #4338ca, #0284c7)",
    bgColor: "#060b19",
    bgImage: `${starsSvg}, radial-gradient(circle at 25% 20%, rgba(79,70,229,0.25), transparent 50%), radial-gradient(circle at 75% 75%, rgba(14,165,233,0.18), transparent 55%)`,
    bgSize: "180px 180px, 100% 100%, 100% 100%",
    bubbleMine: "linear-gradient(135deg, #4f46e5, #0ea5e9)",
  },
  {
    id: "candy-pop",
    name: "Candy Pop",
    emoji: "🍬",
    preview: "linear-gradient(135deg, #701a75, #5b21b6)",
    bgColor: "#14081c",
    bgImage: `${candySvg}, radial-gradient(circle at 20% 30%, rgba(217,70,239,0.2), transparent 50%), radial-gradient(circle at 80% 70%, rgba(139,92,246,0.22), transparent 55%)`,
    bgSize: "160px 160px, 100% 100%, 100% 100%",
    bubbleMine: "linear-gradient(135deg, #c026d3, #7c3aed)",
  },
];

const whatsappLightSvg = encodeSvg(`
<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'>
  <g fill='none' stroke='rgba(15,23,42,0.06)' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>
    <path d='M25 32h18l-2 12H28z'/><circle cx='30' cy='50' r='2'/><circle cx='40' cy='50' r='2'/>
    <path d='M95 22c9 0 16 6 16 13s-7 13-16 13c-3 0-6-.7-8-2l-6 3 2-6c-2-2-4-5-4-8 0-7 7-13 16-13z'/>
    <path d='M165 26l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z'/>
    <path d='M36 92l-6 14h8l-4 14 14-18h-8l6-10z'/>
    <circle cx='115' cy='102' r='12'/><path d='M110 99h1m9 0h1m-9 6c2 2 6 2 8 0'/>
    <path d='M172 92h20v16a10 10 0 0 1-20 0z'/><path d='M192 96h4a3 3 0 0 1 0 6h-4'/>
    <path d='M24 156l14 14m0-14l-14 14'/>
    <path d='M86 164c0-7 6-12 12-12 4 0 7 2 9 5 2-3 5-5 9-5 6 0 12 5 12 12 0 10-21 20-21 20s-21-10-21-20z'/>
    <path d='M166 154l18 8-18 8 4-8z'/>
    <circle cx='66' cy='72' r='3'/><circle cx='148' cy='62' r='2.5'/><circle cx='144' cy='138' r='3'/><circle cx='62' cy='194' r='2.5'/>
  </g>
</svg>`);

export const getThemeById = (id, isDark = true) => {
  const found = CHAT_THEMES.find((t) => t.id === id) || CHAT_THEMES[0];
  if (found.id === "whatsapp-doodle" && !isDark) {
    return {
      ...found,
      bgColor: "#EFEAE2",
      bgImage: `${whatsappLightSvg}, radial-gradient(circle at 20% 20%, rgba(15,118,110,0.06), transparent 55%)`,
      bgSize: "220px 220px, 100% 100%",
      bubbleMine: "linear-gradient(135deg, #0F766E, #0D9488)",
      isLightWallpaper: true,
    };
  }
  return { ...found, isLightWallpaper: false };
};
