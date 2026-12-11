#!/usr/bin/env node
// The old name of cuppa.mjs, kept so older projects' docs and check scripts still work. Use cuppa.mjs.
import { main } from "./cuppa.mjs";
process.exitCode = main(process.argv.slice(2));
