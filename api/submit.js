
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      ok: false,
      error: "Method not allowed"
    });
  }

  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbxw6rz0GpCYcyHL8uXUfiEtt4-3FwKYUitsQxR2wJGgyUJYXdyv7EkaaouZC2UOz4ir1Q/exec";

  try {
    const payload =
      typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body;

    if (!payload || payload.action !== "submit") {
      return res.status(400).json({
        ok: false,
        error: "Invalid submission."
      });
    }

    // Send the submission to Google Apps Script.
    const upstream = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload),
      redirect: "manual"
    });

    let response = upstream;

    // Google Apps Script may redirect its response.
    if ([301, 302, 303, 307, 308].includes(upstream.status)) {
      const location = upstream.headers.get("location");

      if (!location) {
        throw new Error("Google returned a redirect without a location.");
      }

      response = await fetch(location, {
        method: "GET",
        redirect: "follow"
      });
    }

    const resultText = await response.text();
    const result = JSON.parse(resultText);

    return res.status(200).json(result);

  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: error.message || "Could not submit the exam."
    });
  }
}
