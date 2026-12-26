export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { numbers, message } = req.body;
  if (!numbers || !message) return res.status(400).json({ error: "numbers and message needed" });

  const to = numbers.map(n => n.replace(/\D/g, ""));

  const response = await fetch("https://api.sendchamp.com/api/v1/sms/send", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Authorization": "Bearer " + process.env.SENDCHAMP_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      to: to,
      message: message,
      sender_name: process.env.SENDCHAMP_SENDER || "Sendchamp",
      route: "dnd"
    })
  });

  const data = await response.json();
  return res.status(response.status).json(data);
}
