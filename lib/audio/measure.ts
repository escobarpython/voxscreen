import type { WorkerReply, WorkerRequest } from "@/lib/audio/analysis.worker";
import type { SampleKind, SampleLang } from "@/lib/audio/samples";

let worker: Worker | null = null;
let nextId = 0;

function ask(request: Omit<WorkerRequest, "id">, transfer: Transferable[] = []): Promise<WorkerReply> {
  worker ??= new Worker(new URL("./analysis.worker.ts", import.meta.url), { type: "module" });
  const own = worker;
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const stop = () => {
      own.removeEventListener("message", done);
      own.removeEventListener("error", failed);
    };
    const done = (event: MessageEvent<WorkerReply>) => {
      if (event.data.id !== id) return;
      stop();
      resolve(event.data);
    };
    const failed = () => {
      stop();
      if (worker === own) worker = null; // the next call starts a fresh one
      own.terminate();
      reject(new Error("audio analysis failed"));
    };
    own.addEventListener("message", done);
    own.addEventListener("error", failed);
    own.postMessage({ ...request, id }, transfer);
  });
}

/** Measures loudness, pauses and pitch off the main thread. `mono` is handed over: do not use it afterwards. */
export const measureSignal = (mono: Float32Array<ArrayBuffer>, sampleRate: number) =>
  ask({ mono, sampleRate }, [mono.buffer]);

/** Builds and measures a demo voice off the main thread. */
export const makeSample = (lang: SampleLang, kind: SampleKind) => ask({ lang, kind });
