import axios from "axios";

export async function pushLine(toUserId, text, channelToken) {
  if (!toUserId || !channelToken) return;
  await axios.post("https://api.line.me/v2/bot/message/push", {
    to: toUserId,
    messages: [{ type: "text", text }]
  }, {
    headers: {
      "Authorization": `Bearer ${channelToken}`,
      "Content-Type": "application/json"
    }
  });
}
