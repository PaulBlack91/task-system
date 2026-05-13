import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

import { TaskStatus } from '../enums/task-status.enum';
import { TaskUrgency } from '../enums/task-urgency.enum';

export class UpdateTaskDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  title?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsEnum(TaskUrgency)
  @IsOptional()
  urgency?: TaskUrgency;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @IsOptional()
  estimate?: number;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;

  @IsUUID()
  @IsOptional()
  parentId?: string | null;
}
