import axios from "axios";
const base = "https://api.clickup.com/api/v2";
const auth = (token) => ({ Authorization: token });

export async function fetchListTasks(listId, token) {
  const { data } = await axios.get(`${base}/list/${listId}/task`, {
    headers: auth(token),
    params: { subtasks: true, include_closed: true }
  });
  return data.tasks || [];
}

export async function createWebhook(teamId, url, secret, token) {
  const { data } = await axios.post(`${base}/team/${teamId}/webhook`, {
    endpoint: url,
    events: ["taskCreated", "taskUpdated"],
    secret
  }, { headers: auth(token) });
  return data;
}
