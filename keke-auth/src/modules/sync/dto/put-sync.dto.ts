import { IsInt, IsObject, Min } from 'class-validator';

export class PutSyncDto {
  @IsInt()
  @Min(0)
  baseRevision: number;

  @IsObject()
  state: Record<string, unknown>;

  @IsObject()
  meta: Record<string, unknown>;
}
