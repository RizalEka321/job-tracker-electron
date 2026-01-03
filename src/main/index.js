const { app, BrowserWindow, screen, ipcMain, shell } = require("electron");
const path = require("path");
const jobService = require("../service/job");

let win;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  win = new BrowserWindow({
    width,
    height,
    frame: false,
    icon: path.join(__dirname, "../../public/icon/logo.png"),
    autoHideMenuBar: true,
    show: true,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: false,
    },
  });

  win.loadFile(path.join(__dirname, "../renderer/index.html"));

  // win.webContents.openDevTools();
}

ipcMain.on("window-minimize", () => {
  if (win) win.minimize();
});

ipcMain.on("window-close", () => {
  if (win) win.close();
});

ipcMain.handle("jobs:get", async () => {
  return jobService.getJobs();
});

ipcMain.handle("jobs:getById", async (_, id) => {
  return jobService.getJobById(id);
});

ipcMain.handle("jobs:add", async (_, job) => {
  await jobService.addJob(job);
  return true;
});

ipcMain.handle("jobs:update", async (_, id, job) => {
  await jobService.updateJob(id, job);
  return true;
});

ipcMain.handle("jobs:updateStatus", async (_, id, status) => {
  await jobService.updateStatus(id, status);
  return true;
});

ipcMain.handle("jobs:delete", async (_, id) => {
  await jobService.deleteJob(id);
  return true;
});

ipcMain.handle("open-external", async (event, url) => {
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  await shell.openExternal(url);
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
