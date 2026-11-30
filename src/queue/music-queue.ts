
export interface Track {
  title: string;
  artist: string;
  album: string;
  duration: number;
  filePath: string;
  requestedBy?: string;
}

export class MusicQueue {
  private tracks: Track[] = [];
  private currentTrack: Track | null = null;

  add(track: Track): void {
    this.tracks.push(track);
    console.log(`Adicionada: ${track.title}`);
  }

  addMany(tracks: Track[]): void {
    this.tracks.push(...tracks);
  }

  next(): Track | null {
    this.currentTrack = this.tracks.shift() ?? null;
    return this.currentTrack;
  }

  current(): Track | null {
    return this.currentTrack;
  }

  list(): Track[] {
    return [...this.tracks];
  }

  remove(position: number): Track | null {
    if (position < 1 || position > this.tracks.length) {
      return null;
    }

    return this.tracks.splice(position - 1, 1)[0] ?? null;
  }

  clear(): void {
    this.tracks = [];
  }

  get size(): number {
    return this.tracks.length;
  }
}
