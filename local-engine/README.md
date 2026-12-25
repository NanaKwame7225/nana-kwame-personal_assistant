NanaCore Local Engine

This is the local inference bridge for NanaAI. It binds only to 127.0.0.1 and forwards requests to Ollama on the same PC. It does not expose Ollama or the bridge to the LAN or public internet.

Windows installation:
Set-ExecutionPolicy -Scope Process Bypass
irm https://raw.githubusercontent.com/NanaKwame7225/nana-kwame-personal_assistant/main/local-engine/install-windows.ps1 | iex

The installer checks available RAM and NVIDIA VRAM, installs Ollama and Node.js when needed, selects a Qwen 2.5 model sized for the machine, downloads it, and registers the local bridge to start at Windows sign-in.

Local endpoints:
GET http://127.0.0.1:3210/health
POST http://127.0.0.1:3210/v1/chat/completions

The bridge is loopback-only. It allows the NanaAI GitHub Pages origin and local development origins. Do not change the bind address to 0.0.0.0 or expose port 3210 publicly.

Model sizing:
The installer selects Qwen 2.5 14B for 32 GB RAM / 16 GB NVIDIA VRAM, 7B for 16 GB RAM / 8 GB VRAM, 3B for 8 GB RAM, and 1.5B for smaller systems. Actual speed depends on CPU, GPU, memory bandwidth and available disk space.


Browser desktop workspace

The web workspace includes a user-picked folder workflow (`desktop-workspace.js`). In supported Chrome/Edge browsers, the user explicitly selects a folder and grants read/write permission. The feature can create one-level folders and `.txt`, `.md`, `.csv`, or `.json` files inside that selected folder. Existing files require an explicit overwrite confirmation. It does not provide arbitrary filesystem access, background access, deletion, process control, sleep, restart, or shutdown. Folder handles are kept in page memory only and must be selected again after a reload.
