const initialFiles = [
  { path: "README.md", kind: "file", message: "Initial commit", age: "now" },
  { path: "LICENSE", kind: "file", message: "Add license", age: "2 days ago" },
  { path: "docs", kind: "folder", message: "Add documentation", age: "2 days ago" },
];

const fileList = document.querySelector("#file-list");
const folderInput = document.querySelector("#folder-input");
const uploadBanner = document.querySelector("#upload-banner");
const toast = document.querySelector("#toast");
let stagedFiles = [];
let files = [...initialFiles];
let commitCount = 1;
let toastTimer;

function renderFiles() {
  fileList.replaceChildren();
  for (const file of files) {
    const row = document.createElement("div");
    row.className = "file-row";

    const name = document.createElement("a");
    name.className = "file-name";
    name.href = "#";
    const icon = document.createElement("span");
    icon.className = "file-icon";
    icon.textContent = file.kind === "folder" ? "▰" : "▤";
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.textContent = file.path;
    name.append(icon, label);
    name.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(`${file.path} is shown in this local demo.`);
    });

    const message = document.createElement("span");
    message.className = "file-message";
    message.textContent = file.message;
    const age = document.createElement("span");
    age.className = "file-age";
    age.textContent = file.age;
    row.append(name, message, age);
    fileList.append(row);
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function openFolderPicker() {
  folderInput.click();
}

document.querySelector("#add-file-button").addEventListener("click", openFolderPicker);
document.querySelector("#code-button").addEventListener("click", () => {
  showToast("Folder upload is available from Add file.");
});

folderInput.addEventListener("change", () => {
  stagedFiles = Array.from(folderInput.files ?? [])
    .filter((file) => file.webkitRelativePath || file.name)
    .map((file) => ({
      path: file.webkitRelativePath || file.name,
      size: file.size,
    }))
    .sort((a, b) => a.path.localeCompare(b.path));

  if (stagedFiles.length === 0) {
    showToast("The selected folder did not contain any files.");
    return;
  }

  const totalSize = stagedFiles.reduce((sum, file) => sum + file.size, 0);
  document.querySelector("#upload-message").textContent = `Ready to upload ${stagedFiles.length} ${stagedFiles.length === 1 ? "file" : "files"}`;
  document.querySelector("#upload-detail").textContent = `${formatBytes(totalSize)} · Folder structure will be preserved`;
  uploadBanner.hidden = false;
});

document.querySelector("#commit-button").addEventListener("click", () => {
  if (stagedFiles.length === 0) return;

  const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const nextFiles = new Map(files.map((file) => [file.path, file]));

  for (const stagedFile of stagedFiles) {
    nextFiles.set(stagedFile.path, {
      path: stagedFile.path,
      kind: "file",
      message: "Upload folder from browser",
      age: "just now",
    });
  }

  files = Array.from(nextFiles.values()).sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
    return a.path.localeCompare(b.path);
  });
  commitCount += 1;
  document.querySelector("#commit-summary").textContent = "Upload folder from browser";
  document.querySelector("#commit-hash").textContent = Math.random().toString(16).slice(2, 9);
  document.querySelector("#commit-time").textContent = timestamp;
  document.querySelector("#commit-count").textContent = String(commitCount);
  renderFiles();
  stagedFiles = [];
  folderInput.value = "";
  uploadBanner.hidden = true;
  showToast("Folder added to this local preview.");
});

document.querySelector("#dismiss-upload").addEventListener("click", () => {
  stagedFiles = [];
  folderInput.value = "";
  uploadBanner.hidden = true;
});

document.querySelector("#star-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const starred = button.dataset.starred === "true";
  button.dataset.starred = String(!starred);
  button.querySelector("span").textContent = starred ? "Star" : "Unstar";
  button.querySelector("b").textContent = starred ? "0" : "1";
  button.firstChild.textContent = starred ? "☆ " : "★ ";
});

renderFiles();
