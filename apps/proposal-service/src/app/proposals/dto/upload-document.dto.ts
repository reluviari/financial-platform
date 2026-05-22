import { IsIn, IsInt, IsString, Min } from 'class-validator';

const VEHICLE_DOC_TYPES = ['RG', 'CNH'] as const;

export class UploadDocumentDto {
  @IsIn(VEHICLE_DOC_TYPES)
  documentType!: (typeof VEHICLE_DOC_TYPES)[number];

  @IsString()
  fileName!: string;

  @IsString()
  mimeType!: string;

  @IsInt()
  @Min(1)
  sizeBytes!: number;

  /** Base64 file content (walking skeleton; production uses multipart + presigned URL). */
  @IsString()
  contentBase64!: string;
}
