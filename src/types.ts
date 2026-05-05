export interface Transcript {
  id: string;
  timestamp: number;
  duration: number;
  text: string;
  source: 'microphone'| 'system';
  blobUrl?: string;
}
