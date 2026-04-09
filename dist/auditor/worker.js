// src/auditor/worker.ts
import { parentPort, workerData } from "worker_threads";
import { createHash } from "crypto";
import fs from "fs";
if (parentPort && workerData) {
  const { files } = workerData;
  const hashes = {};
  for (const file of files) {
    try {
      const content = fs.readFileSync(file);
      const hash = createHash("sha256").update(content).digest("hex");
      hashes[file] = hash;
    } catch {
    }
  }
  parentPort.postMessage(hashes);
}
