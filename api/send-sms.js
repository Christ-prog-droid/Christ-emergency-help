export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, lat, lng, phoneNumbers } = req.body || {};

  if (!Array.isArray(phoneNumbers) || phoneNumbers.length === 0) {
    return res.status(400).json({ error: "phoneNumbers is required" });
  }

  const message =
    `Christ Danger Alert! ${name || "A user"} needs urgent help. ` +
    `Location: https://maps.google.com/?q=${lat},${lng}`;

  try {
    const response = await fetch(
      "https://androidtexter.com/api/messages/broadcast",
      {
        method: "POST",
        headers: {
          "X-API-Key": process.env.ANDROIDTEXTER_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phones: phoneNumbers,
          message,
        }),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Android Texter failed",
        details: data,
      });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
