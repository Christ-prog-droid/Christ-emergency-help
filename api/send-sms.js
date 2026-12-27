export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { numbers, message } = req.body || {};

  if (!Array.isArray(numbers) || numbers.length === 0 || !message) {
    return res.status(400).json({ error: "numbers and message required" });
  }

  const phones = numbers.map((n) => {
    let p = String(n).replace(/\D/g, "");
    if (p.startsWith("0")) p = "234" + p.slice(1);
    if (!p.startsWith("234")) p = "234" + p;
    return "+" + p;
  });
  const message = `🚨 ${name} dey danger! I dey danger, abeg come help me!
  My location:
  https://www.google.com/maps?q=${lat},${lng}
  Call me: ${phone}`;
  try {
    const response = await fetch(
      "https://androidtexter.com/api/messages/broadcast",
      {
        method: "POST",
        headers: {
          "X-API-Key": process.env.ANDROIDTEXTER_API_KEY,
          body: JSON.stringify({ phones, message: fixedMessage }),
        },
        body: JSON.stringify({ phones, message }),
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
