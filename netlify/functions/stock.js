const FRUITS = [
  "Rocket","Spin","Blade","Spring","Bomb","Smoke","Spike",
  "Flame","Ice","Sand","Dark","Eagle","Diamond",
  "Light","Rubber","Ghost","Magma",
  "Quake","Buddha","Love","Creation","Spider","Sound","Phoenix","Portal","Lightning","Pain","Blizzard",
  "Gravity","Mammoth","T-Rex","Dough","Shadow","Venom","Gas","Spirit","Yeti","Tiger","Magnet","Kitsune","Control","Dragon"
];

function extractFruits(html) {
  const found = [];
  for (const fruit of FRUITS) {
    const regex = new RegExp(`>\\s*${fruit}\\s*<`, "i");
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

  try {
    const res = await fetch("https://fruityblox.com/stock", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
      }
    });

    if (!res.ok) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({ error: `FruityBlox respondió con estado ${res.status}.` })
      };
    }

    const html = await res.text();
    const parts = html.split(/mirage/i);
    const normal = extractFruits(parts[0] || html);
    const mirage = parts[1] ? extractFruits(parts[1]) : [];

    if (!normal.length && !mirage.length) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({ error: "No se pudieron leer las frutas (la página puede estar cargando con JavaScript o bloqueada por Cloudflare)." })
      };
    }

    const payload = {};
    if (normal.length) payload["Stock Normal"] = normal;
    if (mirage.length) payload["Stock Mirage"] = mirage;

    return { statusCode: 200, headers, body: JSON.stringify(payload) };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Error conectando con la fuente de stock." })
    };
  }
};
