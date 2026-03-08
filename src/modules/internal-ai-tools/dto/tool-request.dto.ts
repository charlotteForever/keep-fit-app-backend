import { IsObject, IsOptional, IsString } from 'class-validator';

export class ToolRequestDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsObject()
  args?: Record<string, any>;
}
