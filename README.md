# 🛡️ Sentinel

### **The Deterministic Development Gateway**
*Stop chasing "ghost bugs" and start building with Peer-to-Peer Environment Confidence.*

---

## 🚀 Why Sentinel?

Modern peer-to-peer development (collaborating across different machines) suffers from **"Environment Decay."** Developers pull code but forget to update dependencies, sync `.env` files, or match Node versions. This leads to hours of wasted engineering time debugging issues that aren't in the code, but in the environment.

**Sentinel is a local pre-flight orchestrator.** It sits between you and your application, ensuring your environment is computationally valid before execution. If the environment is broken, Sentinel fixes it. If it’s risky, Sentinel warns you.

---

## ✨ Key Features for Peer-to-Peer Flow

### 🚧 **The Gatekeeper (Version Enforcement)**
Never worry about a peer using a different Node or NPM version. Sentinel strictly validates system versions against `package.json` engines before allowing execution.

### 📦 **The Auditor (Dependency Sync)**
Uses a high-performance **Worker Thread** hashing system to compare your local state against the project's lockfile. If a peer added a package, Sentinel detects the mismatch and triggers an auto-install before your server even starts.

### 🔐 **The Warden (Environment Security)**
Sentinel audits your `.env` against the project's `.env.example`.
*   **Interactive Provisioning**: If a peer added a new variable, Sentinel prompts you for the value and updates your `.env` automatically.
*   **Secret Detection**: Warns you if you’ve accidentally hardcoded sensitive keys (AWS, Private Keys) locally.

### 🧹 **The Manager (Clean Slate Porting)**
Tired of "Port 3000 is already in use"? Sentinel identifies the specific process blocking your dev server and offers an interactive **"Kill & Rebind"** to clear the path.

### 🤖 **CI/CD Fail-Hard Mode**
Sentinel automatically detects non-interactive terminals. It ensures that your CI pipelines fail immediately if the environment is invalid, preventing hanging builds or mystery failures in production.

---

## 🛠️ Usage

### Installation
Sentinel is built to be used as a global CLI tool during development.

```bash
# Clone the repository
git clone https://github.com/direakanbi/sentinel.git
cd sentinel

# Build and link globally
npm install
npm run build
npm link
```

### Running your project
Replace your standard `npm run dev` with `sentinel`:

```bash
# Sentinel will orchestrate pre-flight checks and then spawn your dev server
sentinel dev
```

---

## 🏗️ Architecture

Sentinel is built with a focus on performance and reliability:
*   **TypeScript 5.x**: For robust, type-safe orchestration.
*   **Worker Threads**: Critical path hashing is parallelized to keep pre-flight checks under **1.5s**.
*   **TDD First**: covered by 30+ integration tests ensuring fail-safe execution.

---

## 🤝 Contributing to Peer-to-Peer Determinism

We believe development should be predictable. If you have ideas for new pre-flight checks (Docker, Python, System Env), feel free to open a PR!

---

*“Sentinel: Because your code is only as good as the environment it runs on.”*
