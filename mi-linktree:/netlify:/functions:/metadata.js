exports.handler = async (event) => {
  const targetUrl = event.queryStringParameters?.url;

  if (!targetUrl) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Falta el parámetro ?url=" }),
    };
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        // Simulamos un navegador para evitar bloqueos básicos
        "User-Agent": "Mozilla/5.0 (compatible; YourNameLinks/1.0)",
      },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const html = await response.text();

    // Buscamos la etiqueta og:image
    const imageMatch =
      html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i);

    // Buscamos la etiqueta og:title
    const titleMatch =
      html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        // Cachea la respuesta 24 horas en el CDN de Netlify para que vuele
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
      body: JSON.stringify({
        image: imageMatch ? imageMatch[1] : "",
        title: titleMatch ? titleMatch[1] : "",
      }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};