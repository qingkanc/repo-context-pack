export interface ScannedFile {
  relativePath: string;
  size: number;
  content?: string;
}

export interface ScanResult {
  root: string;
  generatedAt: Date;
  files: ScannedFile[];
}

export interface ProjectInfo {
  name: string;
  packageManager?: string;
  languages: string[];
  commands: string[];
  keyFiles: string[];
}

export interface FileWithContent {
  relativePath: string;
  content: string;
}

export interface DetectInput {
  root: string;
  files: FileWithContent[];
}

export interface RenderInput extends ScanResult {
  project: ProjectInfo;
}
