let token = localStorage.getItem("secureConnectToken");
let currentUser = null;
let socket = null;
let editingNoteId = null;

const $ = (id) => document.getElementById(id);
const authPanel = $("authPanel");
const appPanel = $("appPanel");

function showMessage(id, message) { $(id).textContent = message; }

async function api(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

async function authenticate(endpoint, form) {
  try {
    const data = await api(`/api/auth/${endpoint}`, {
      method: "POST",
      body: JSON.stringify(formData(form))
    });
    token = data.token;
    localStorage.setItem("secureConnectToken", token);
    await loadApplication();
    showMessage("authMessage", data.message);
  } catch (error) {
    showMessage("authMessage", error.message);
  }
}

$("signupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  authenticate("signup", event.currentTarget);
});
$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  authenticate("login", event.currentTarget);
});

async function loadApplication() {
  const data = await api("/api/auth/me");
  currentUser = data.user;
  $("username").textContent = currentUser.username;
  $("role").textContent = `Role: ${currentUser.role}`;
  authPanel.classList.add("hidden");
  appPanel.classList.remove("hidden");
  await loadNotes();
  connectChat();
}

async function loadNotes() {
  const notes = await api("/api/notes");
  const list = $("notesList");
  list.replaceChildren();
  if (!notes.length) {
    list.textContent = "No notes yet. Create your first note above.";
    return;
  }
  notes.forEach((note) => {
    const card = document.createElement("article");
    card.className = "note";
    const title = document.createElement("h4");
    title.textContent = note.title;
    const content = document.createElement("p");
    content.textContent = note.content;
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.type = "button";
    edit.addEventListener("click", () => {
      editingNoteId = note._id;
      $("noteForm").elements.title.value = note.title;
      $("noteForm").elements.content.value = note.content;
    });
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.type = "button";
    remove.className = "secondary";
    remove.addEventListener("click", async () => {
      try {
        await api(`/api/notes/${note._id}`, { method: "DELETE" });
        await loadNotes();
      } catch (error) { showMessage("appMessage", error.message); }
    });
    card.append(title, content, edit, remove);
    list.append(card);
  });
}

$("noteForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    const method = editingNoteId ? "PUT" : "POST";
    const url = editingNoteId ? `/api/notes/${editingNoteId}` : "/api/notes";
    await api(url, { method, body: JSON.stringify(formData(form)) });
    editingNoteId = null;
    form.reset();
    await loadNotes();
    showMessage("appMessage", "Note saved successfully");
  } catch (error) { showMessage("appMessage", error.message); }
});

function connectChat() {
  if (socket) socket.disconnect();
  socket = io({ auth: { token } });
  socket.on("connect", () => $("chatStatus").textContent = "Connected to general chat");
  socket.on("connect_error", (error) => $("chatStatus").textContent = error.message);
  socket.on("disconnect", () => $("chatStatus").textContent = "Chat disconnected");
  socket.on("chat:system", (data) => addChatLine("System", data.message));
  socket.on("chat:message", (data) => addChatLine(data.username, data.message));
}

function addChatLine(username, message) {
  const line = document.createElement("div");
  line.className = "chatLine";
  const name = document.createElement("strong");
  name.textContent = `${username}: `;
  const text = document.createTextNode(message);
  line.append(name, text);
  $("chatMessages").append(line);
  $("chatMessages").scrollTop = $("chatMessages").scrollHeight;
}

$("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.elements.message;
  const message = input.value.trim();
  if (message && socket && socket.connected) {
    socket.emit("chat:message", { message });
    input.value = "";
  }
});

$("logoutButton").addEventListener("click", () => {
  if (socket) socket.disconnect();
  localStorage.removeItem("secureConnectToken");
  token = null;
  currentUser = null;
  appPanel.classList.add("hidden");
  authPanel.classList.remove("hidden");
  $("chatMessages").replaceChildren();
  showMessage("authMessage", "Logged out successfully");
});

if (token) {
  loadApplication().catch(() => {
    localStorage.removeItem("secureConnectToken");
    token = null;
    authPanel.classList.remove("hidden");
    appPanel.classList.add("hidden");
  });
}
