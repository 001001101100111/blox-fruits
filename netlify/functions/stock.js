const FRUITS = [
  "Rocket","Spin","Blade","Spring","Bomb","Smoke","Spike",
  "Flame","Ice","Sand","Dark","Eagle","Diamond",
  "Light","Rubber","Ghost","Magma",
  "Quake","Buddha","Love","Creation","Spider","Sound","Phoenix","Portal","Lightning","Pain","Blizzard",
  "Gravity","Mammoth","T-Rex","Dough","Shadow","Venom","Gas","Spirit","Yeti","Tiger","Magnet","Kitsune","Control","Dragon"
];

const SOURCES = [
  { name: "BloxFruitsValues", url: "https://bloxfruitsvalues.com/stock" },
  { name: "Gamersberg", url: "https://www.gamersberg.com/blox-fruits/stock" },
  { name: "FandomWiki", url: "https://blox-fruits.fandom.com/wiki/Blox_Fruits_%22Stock%22" }
];

function extractFruits(html) {
  const found = [];
  for (const fruit of FRUITS) {
    const regex = new RegExp(`(>\\s*|["'])${fruit}(\\s*<|["'])`, "i");
    if (regex.test(html) && !found.includes(fruit)) {
      found.push(fruit);
    }
  }
  return found;
}

exports.handler = async function () {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  };

  const errors = [];

  for (const src of SOURCES) {
    try {
      const res = await fetch(src.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml"
        }
      });

      if (!res.ok) {
        errors.push(`${src.name}: estado ${res.status}`);
        continue;
      }

      const html = await res.text();
      const parts = html.split(/mirage/i);
      const normal = extractFruits(parts[0] || html);
      const mirage = parts[1] ? extractFruits(parts[1]) : [];

      if (normal.length || mirage.length) {
        const payload = {};
        if (normal.length) payload["Stock Normal"] = normal;
        if (mirage.length) payload["Stock Mirage"] = mirage;
        return { statusCode: 200, headers, body: JSON.stringify(payload) };
      } else {
        errors.push(`${src.name}: cargó sin frutas visibles en HTML`);
      }
    } catch (e) {
      errors.push(`${src.name}: error de red`);
    }
  }

  return {
    statusCode: 502,
    headers,
    body: JSON.stringify({ error: "Ninguna fuente permitió lectura directa.", detalle: errors })
  };
};
