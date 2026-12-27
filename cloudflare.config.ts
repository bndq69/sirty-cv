import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "seerty",
    compatibilityDate: "2026-12-27",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    triggers: [
      // Cleanup expired & abandoned orders every hour
      triggers.scheduled({ schedule: "0 * * * *" }),
    ],
    observability: {
      enabled: true,
      redactQueryString: true,
      logs: { enabled: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.1 },
    },
    env: {
      DB: bindings.d1({ name: "seerty-db" }),
      ADMIN_PASSWORD: bindings.secret(),
    },
  },
});
