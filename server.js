const express = require("express");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DB_FILE = path.join(__dirname, "apps.json");

// Simpan data app: { id, name, command, cwd }
function loadApps() {
  if (!fs.existsSync(DB_FILE)) return [];
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}
function saveApps(apps) {
  fs.writeFileSync(DB_FILE, JSON.stringify(apps, null, 2));
}

// Menyimpan proses yang sedang berjalan (di memori, bukan disimpan ke file)
// key: app id -> { proc, logs: [] }
const runningProcesses = {};

const MAX_LOG_LINES = 200;

function addLog(appId, line) {
  if (!runningProcesses[appId]) return;
  runningProcesses[appId].logs.push(line);
  if (runningProcesses[appId].logs.length > MAX_LOG_LINES) {
    runningProcesses[appId].logs.shift();
  }
}

// ==== API: List semua app ====
app.get("/api/apps", (req, res) => {
  const apps = loadApps();
  const result = apps.map((a) => ({
    ...a,
    status: runningProcesses[a.id] ? "running" : "stopped",
  }));
  res.json(result);
});

// ==== API: Tambah app baru ====
app.post("/api/apps", (req, res) => {
  const { name, command, cwd } = req.body;
  if (!name || !command) {
    return res.status(400).json({ error: "name dan command wajib diisi" });
  }
  const apps = loadApps();
  const newApp = {
    id: Date.now().toString(),
    name,
    command,
    cwd: cwd || ".",
  };
  apps.push(newApp);
  saveApps(apps);
  res.json(newApp);
});

// ==== API: Hapus app ====
app.delete("/api/apps/:id", (req, res) => {
  const { id } = req.params;
  if (runningProcesses[id]) {
    return res.status(400).json({ error: "Stop dulu sebelum menghapus" });
  }
  let apps = loadApps();
  apps = apps.filter((a) => a.id !== id);
  saveApps(apps);
  res.json({ ok: true });
});

// ==== API: Start app ====
app.post("/api/apps/:id/start", (req, res) => {
  const { id } = req.params;
  const apps = loadApps();
  const appData = apps.find((a) => a.id === id);
  if (!appData) return res.status(404).json({ error: "App tidak ditemukan" });
  if (runningProcesses[id]) {
    return res.status(400).json({ error: "App sudah berjalan" });
  }

  // Pisahkan command jadi program + argumen, jalankan via shell
  const proc = spawn(appData.command, {
    cwd: path.resolve(__dirname, appData.cwd || "."),
    shell: true,
  });

  runningProcesses[id] = { proc, logs: [] };

  proc.stdout.on("data", (data) => {
    addLog(id, data.toString());
  });
  proc.stderr.on("data", (data) => {
    addLog(id, "[stderr] " + data.toString());
  });
  proc.on("close", (code) => {
    addLog(id, `\n[Proses berhenti dengan kode ${code}]`);
    delete runningProcesses[id];
  });
  proc.on("error", (err) => {
    addLog(id, `\n[Gagal menjalankan: ${err.message}]`);
    delete runningProcesses[id];
  });

  res.json({ ok: true, status: "running" });
});

// ==== API: Stop app ====
app.post("/api/apps/:id/stop", (req, res) => {
  const { id } = req.params;
  const running = runningProcesses[id];
  if (!running) {
    return res.status(400).json({ error: "App tidak sedang berjalan" });
  }
  running.proc.kill();
  delete runningProcesses[id];
  res.json({ ok: true, status: "stopped" });
});

// ==== API: Ambil log ====
app.get("/api/apps/:id/logs", (req, res) => {
  const { id } = req.params;
  const running = runningProcesses[id];
  if (!running) {
    return res.json({ logs: [], status: "stopped" });
  }
  res.json({ logs: running.logs, status: "running" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Mini Panel jalan di http://localhost:${PORT}`);
});
