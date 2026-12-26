export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { numbers, message } = req.body;
  if (!numbers || !message) return res.status(400).json({ error: "numbers and message needed" });

  const to = numbers.map(n => {
    let num = n.replace(/\D/g, "");
    if (num.startsWith("0")) num = num.slice(1);
    if (!num.startsWith("234")) num = "234" + num;
    return num;
  });

  const base = process.env.TERMII_BASE_URL || "https://api.ng.termii.com";

  const response = await fetch(base + "/api/sms/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to: to,
      from: process.env.TERMII_SENDER || "N-Alert",
      sms: message,
      type: "plain",
      channel: "dnd",
      api_key: process.env.TERMII_API_KEY
    })
  });

  const data = await response.json();
  return res.status(response.status).json(data);
}
