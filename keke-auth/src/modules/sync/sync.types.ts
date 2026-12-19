export interface SyncView {
  revision: number;
  updatedAt: string | null;
  state: Record<string, unknown> | null;
  meta: Record<string, unknown> | null;
}
