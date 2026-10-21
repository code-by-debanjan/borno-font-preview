import { useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { runToolchainProbe } from "./data/fontApi";
import "./App.css";

export default function App() {
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function probe() {
    setError("");
    try {
      setResult(await runToolchainProbe());
    } catch (error) {
      setError(`Toolchain check failed: ${String(error)}`);
    }
  }

  return (
    <main className="spike">
      <h1>Borno Font Preview</h1>
      <p>Tauri + Rust + React toolchain spike</p>
      {isTauri() ? (
        <button onClick={probe}>Check toolchain</button>
      ) : (
        <p>Open the desktop app with npm run tauri dev to check native IPC.</p>
      )}
      <output aria-live="polite">{result}</output>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
