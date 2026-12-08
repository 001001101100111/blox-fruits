exports.handler = async function () {
  try {
    const response = await fetch("https://blox-fruits-api.onrender.com/api/bloxfruits/stock");
    if (!response.ok) {
      return {
        statusCode: 502,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ error: "La API de stock está temporalmente caída." })
      };
    }
    const data = await response.json();
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify(data)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: "Error conectando al servidor de stock." })
    };
  }
};