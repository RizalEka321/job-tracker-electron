const { contextBridge, ipcRenderer, shell } = require("electron");

contextBridge.exposeInMainWorld("api", {
  minimize: () => ipcRenderer.send("window-minimize"),
  close: () => ipcRenderer.send("window-close"),

  getJobs: () => ipcRenderer.invoke("jobs:get"),
  getJobById: (id) => ipcRenderer.invoke("jobs:getById", id),
  addJob: (job) => ipcRenderer.invoke("jobs:add", job),
  updateJob: (id, job) => ipcRenderer.invoke("jobs:update", id, job),
  updateStatus: (id, status) => ipcRenderer.invoke("jobs:updateStatus", id, status),
  deleteJob: (id) => ipcRenderer.invoke("jobs:delete", id),

  openExternal: (url) => ipcRenderer.invoke("open-external", url),
});
