window.MASTER_DEVICE = {
  id: "master-00",
  label: "Master Mobile",
  imei: "354892108470001",
  ip: "103.145.72.100",
  gmail: "prakash.thapa100@gmail.com"
};

const UNIQUE_DEVICE_HANDLES = [
  "aarav.karki01", "bishal.tamang02", "chandra.magar03", "dipesh.gurung04", "ekta.pandey05",
  "fanindra.rai06", "gagan.limbu07", "hemant.adhikari08", "ishan.bhandari09", "janak.poudel10",
  "kiran.basnet11", "laxman.kc12", "manoj.neupane13", "nabin.sharma14", "omkar.gyawali15",
  "pawan.pokharel16", "rajan.bhattarai17", "sagar.khanal18", "tilak.regmi19", "umesh.ghimire20",
  "vivek.oli21", "yogesh.rana22", "anjali.subedi23", "bhawana.joshi24", "deepa.acharya25",
  "garima.dahal26", "hima.parajuli27", "indira.timalsina28", "jyoti.koirala29", "kabita.rijal30",
  "lila.chapagain31", "mina.gautam32", "nisha.baral33", "pooja.lamichhane34", "radha.bista35",
  "sabina.kunwar36", "tara.khadka37", "usha.budhathoki38", "arjun.maharjan39", "binod.tuladhar40",
  "chetan.shakya41", "dinesh.pradhan42", "govinda.sapkota43", "hari.devkota44", "keshav.pant45",
  "mahesh.ojha46", "narayan.tiwari47", "ramesh.yadav48", "santosh.thakur49", "tirtha.mahato50"
];

window.SYNCED_PHONES = Array.from({ length: 50 }, (_, idx) => {
  const n = idx + 1;
  const num = String(n).padStart(2, "0");
  const subnets = ["103.145.72", "103.163.18", "110.44.116", "27.34.68", "202.51.76"];
  const subnet = subnets[idx % subnets.length];
  const host = 101 + idx;
  const suffix = String(1001 + idx * 73).padStart(4, "0");
  return {
    index: n,
    id: "phone-" + num,
    deviceNumber: "Phone " + num,
    imei: "35489210847" + suffix,
    ip: subnet + "." + host,
    gmail: UNIQUE_DEVICE_HANDLES[idx] + "@gmail.com"
  };
});

window.PLAYSTORE_CATALOG = [
  {
    pkg: "com.aqurivo.watersortpuzzle",
    name: "Water Color Puzzle",
    publisher: "Aqurivo Games",
    category: "Puzzle",
    kind: "game",
    gameEngine: "watersort",
    ageRating: "3+",
    size: "64 MB",
    rating: "4.7 ★",
    domain: "play.google.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.aqurivo.watersortpuzzle",
    bg: "linear-gradient(155deg,#121212,#1e1b4b)",
    summary: "Sort vibrant colored water into separate glass tubes until every color fills its own bottle."
  },
  {
    pkg: "com.tencent.ig",
    name: "PUBG Mobile",
    publisher: "Level Infinite",
    category: "Action Shooter",
    kind: "game",
    gameEngine: "shooter",
    size: "1.1 GB",
    rating: "4.4 ★",
    domain: "pubgmobile.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.tencent.ig",
    bg: "linear-gradient(155deg,#78350f,#1e293b)",
    summary: "Tactical battle-zone target shooter ready to download and play inside the unified mobile screen."
  },
  {
    pkg: "com.dts.freefiremax",
    name: "Free Fire MAX",
    publisher: "Garena",
    category: "Survival Shooter",
    kind: "game",
    gameEngine: "shooter",
    size: "680 MB",
    rating: "4.5 ★",
    domain: "ff.garena.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.dts.freefiremax",
    bg: "linear-gradient(155deg,#7c2d12,#312e81)",
    summary: "Fast survival arena action playable directly in Master Mobile and mirrored live across all 50 phones."
  },
  {
    pkg: "com.kiloo.subwaysurf",
    name: "Subway Surfers",
    publisher: "SYBO Games",
    category: "Endless Runner",
    kind: "game",
    gameEngine: "runner",
    size: "152 MB",
    rating: "4.6 ★",
    domain: "sybogames.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.kiloo.subwaysurf",
    bg: "linear-gradient(155deg,#0284c7,#1e3a8a)",
    summary: "3-lane dash and coin collection game running directly inside the virtual Android screen."
  },
  {
    pkg: "com.gameloft.android.ANMP.GloftA9HM",
    name: "Asphalt Legends",
    publisher: "Gameloft SE",
    category: "Arcade Racing",
    kind: "game",
    gameEngine: "racer",
    size: "1.9 GB",
    rating: "4.5 ★",
    domain: "gameloft.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.gameloft.android.ANMP.GloftA9HM",
    bg: "linear-gradient(155deg,#312e81,#9d174d)",
    summary: "High-speed highway dodging and turbo racing synced across the Master Mobile cluster."
  },
  {
    pkg: "com.king.candycrushsaga",
    name: "Candy Crush Saga",
    publisher: "King",
    category: "Puzzle Match",
    kind: "game",
    gameEngine: "match",
    size: "98 MB",
    rating: "4.6 ★",
    domain: "king.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.king.candycrushsaga",
    bg: "linear-gradient(155deg,#be185d,#4c1d95)",
    summary: "Tap colorful puzzle gems inside the virtual phone screen to clear matches and rack up combos."
  },
  {
    pkg: "com.mojang.minecraftpe",
    name: "Minecraft",
    publisher: "Mojang Studios",
    category: "Sandbox Blocks",
    kind: "game",
    gameEngine: "blocks",
    size: "740 MB",
    rating: "4.6 ★",
    domain: "minecraft.net",
    playUrl: "https://play.google.com/store/apps/details?id=com.mojang.minecraftpe",
    bg: "linear-gradient(155deg,#14532d,#365314)",
    summary: "Interactive block breaker and builder sandbox playable inside the unified mobile display."
  },
  {
    pkg: "com.activision.callofduty.shooter",
    name: "Call of Duty Mobile",
    publisher: "Activision",
    category: "FPS Action",
    kind: "game",
    gameEngine: "shooter",
    size: "2.4 GB",
    rating: "4.5 ★",
    domain: "callofduty.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter",
    bg: "linear-gradient(155deg,#422006,#0f172a)",
    summary: "Precision FPS target range playable live in the Master Mobile viewport."
  },
  {
    pkg: "com.imangi.templerun2",
    name: "Temple Run 2",
    publisher: "Imangi Studios",
    category: "Endless Runner",
    kind: "game",
    gameEngine: "runner",
    size: "118 MB",
    rating: "4.4 ★",
    domain: "imangistudios.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.imangi.templerun2",
    bg: "linear-gradient(155deg,#713f12,#14532d)",
    summary: "Classic 3-lane obstacle dash running inside the virtual mobile engine."
  },
  {
    pkg: "com.google.android.youtube",
    name: "YouTube",
    publisher: "Google LLC",
    category: "Video Player",
    kind: "app",
    actionType: "youtube",
    size: "42 MB",
    rating: "4.5 ★",
    domain: "youtube.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.google.android.youtube",
    bg: "linear-gradient(155deg,#7f1d1d,#991b1b)",
    summary: "Built-in YouTube video player — paste any YouTube link below Master Mobile to play and sync across all 50 phones."
  },
  {
    pkg: "com.whatsapp",
    name: "WhatsApp",
    publisher: "Meta Platforms",
    category: "Messaging",
    kind: "app",
    size: "48 MB",
    rating: "4.4 ★",
    domain: "whatsapp.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.whatsapp",
    bg: "linear-gradient(155deg,#064e3b,#0f766e)",
    summary: "End-to-end encrypted messaging and group communication tool."
  },
  {
    pkg: "com.openai.chatgpt",
    name: "ChatGPT",
    publisher: "OpenAI",
    category: "AI Assistant",
    kind: "app",
    size: "35 MB",
    rating: "4.8 ★",
    domain: "chatgpt.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.openai.chatgpt",
    bg: "linear-gradient(155deg,#134e4a,#1e3a8a)",
    summary: "AI assistant for coding, writing, voice queries, and image creation."
  },
  {
    pkg: "com.lemon.lvoverseas",
    name: "CapCut",
    publisher: "Bytedance",
    category: "Video Editor",
    kind: "app",
    size: "145 MB",
    rating: "4.5 ★",
    domain: "capcut.com",
    playUrl: "https://play.google.com/store/apps/details?id=com.lemon.lvoverseas",
    bg: "linear-gradient(155deg,#1e293b,#0369a1)",
    summary: "Mobile video editing suite with keyframes, captions, and 4K export."
  }
];

window.DEFAULT_INSTALLED_PKGS = [];
