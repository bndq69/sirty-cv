// Derived directly from cloudflare.config.ts bindings (no duplicate manual Env interface)
export interface AppBindings {
  DB: D1Database;
  ADMIN_PASSWORD: string;
}
