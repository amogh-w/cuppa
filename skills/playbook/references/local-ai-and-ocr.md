# Local AI and OCR

Facts from running OCR, translation and vision pipelines offline on a Windows GPU. Entries use `entry-template.md`, newest first.

## Paddle on Blackwell (RTX 50 series) needs the CUDA 12.9 build

- **Found by:** the cu126 build ran but returned garbage text
- **Detail:** Use the `paddle-cu129` index. The Windows wheel does not declare its CUDA DLLs, so pin `nvidia-*-cu12` wheels explicitly and limit uv resolution to Windows with `tool.uv.environments`.

## A native crash kills the whole server: check GPU libraries in a child process

- **Found by:** the port stopped answering with no traceback; Windows logged an Application Error naming `cublasLt64_12.dll` (illegal instruction, 0xc000001d)
- **Detail:** Windows had AVX-512 switched off while the CPU still advertised it (it began after a reboot). No framework setting avoids it; the fix is on the PC (BIOS AVX-512, or Memory integrity off). Run the failing operation in a child process before loading models, so the server survives and shows the reason. Prefer an engine that avoids the failing library: PaddleOCR PP-OCRv6 models through ONNX Runtime with DirectML run in about 0.2 s per page on the GPU with no CUDA.

## Dependency clashes: one OpenCV package only

- **Detail:** `paddlex` needs `opencv-contrib-python`, so never add `opencv-python(-headless)` next to it. When another package asks for the headless one, drop it with `tool.uv.override-dependencies`. Use Python 3.12 through uv and run everything with `uv run`.

## Pick ports that other local servers do not kill

- **Detail:** A launcher script may kill whatever listens on a common port (8000 here). Check what a launcher kills before choosing a port.

## Models load lazily and reloads unload them

- **Detail:** OCR models load on the first request (about a minute of GPU warm-up), every backend reload unloads them, and the first health check is slow. Crop large images client-side before sending to an OCR server for speed and accuracy.

## Translation: cache per paragraph, never cache a failure

- **Detail:** Key the cache by engine, model, prompt hash, languages and text, shared across documents, so adding or re-cropping a page never re-translates the others. Ask the model for JSON `{id: text}` with a schema that requires every id; retry missing ids, then return nothing (show source text, cache nothing, retry next run). A block returned unchanged (a name, a number) is a real translation and is cached. Derive a page's state from the cache rather than storing it.

## Small models are steered hard by prompt examples

- **Found by:** an "Electricity ..." example made one model invent electricity
- **Detail:** Keep examples neutral. On compound-heavy German letters a 14B model sometimes leaves the subject untranslated or mistranslates it; stronger wording and a final reminder did not help, so that limit was the model, not the prompt. Never truncate silently: when text exceeds the budget give every page a fair share (page 1 double, it holds letterhead and subject).

## AI features are manual only

- **Detail:** Naming, sorting, tags and folders are suggested only when the user clicks and applied only by the user; the user removed auto-renaming on purpose. Apply sorting by copying pages into new documents so the original stays as a backup and Undo is a bulk delete. Helper services (a model server, an OCR server) never start by themselves; stopping one kills the process tree on its port only if it is ours.

## Document image pipeline

- **Detail:** Perspective correction recovers the real aspect ratio (Zhang and He whiteboard method, snapped to A4); a focal length estimated from a straight-on quad blows up and squeezes the page, so use it only within a plausible range, else a typical value. Auto filter: divide by a large max-filter background, then a per-page white point from the paper. Store a JPEG that needs no change byte for byte. Subset fonts in a PDF built with many `insert_htmlbox` calls (145 embedded fonts made 5.4 MB instead of 0.4 MB). Text in a translated render goes in its own box first, grows into free space avoiding logos and stamps, and shrinks only as a last resort.
