export enum ModuleType {
  WATERMARK = 'WATERMARK',
  TEXT_TO_VIDEO = 'TEXT_TO_VIDEO',
  SYNTHESIS = 'SYNTHESIS'
}

export interface VideoFile {
  id: string;
  file: File;
  previewUrl: string;
  base64?: string;
  mimeType?: string;
}

export interface GeneratedVideo {
  uri: string;
  mimeType: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  progress?: number;
  statusMessage?: string;
  error?: string;
}