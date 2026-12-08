
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      ok: false,
      error: "Método no permitido"
    });
  }

  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbxw6rz0GpCYcyHL8uXUfiEtt4-3FwKYUitsQxR2wJGgyUJYXdyv7EkaaouZC2UOz4ir1Q/exec";

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "GET",
      redirect: "follow"
    });

    const data = await response.json();

    return res.status(response.ok ? 200 : 502).json(data);
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: "No se pudo conectar con el servidor del examen."
    });
  }
}
