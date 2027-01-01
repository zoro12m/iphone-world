import { BlobSource, BufferTarget, canEncodeVideo, CanvasSink, Conversion, Input, MATROSKA, MP4, Mp4OutputFormat, Output, QTFF, Quality, WEBM } from 'mediabunny';
import { bitsFor, FILM, sizeFor, SOFT } from '~/lib/video';
import { type Film, wrong } from './film';
import { SendError } from './send';

/**
 * Makes a film of a phone small, on the device itself. A minute from a camera has 100 MB and more, and every customer would wait for that. What the
 * film says about where and when it was taken stays behind.
 */
export async function makeFilm(file: File, tell: (part: number) => void, off: AbortSignal): Promise<Film> {
  const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM, MATROSKA] });
  let run: Conversion | null = null;
  const stop = () => void run?.cancel().catch(() => {});
  off.addEventListener('abort', stop);
  try {
    const track = await input.getPrimaryVideoTrack().catch(() => null);
    if (!track) throw wrong('That file is not a video we can open. Choose another one.');
    if (!await track.canDecode()) throw wrong('This device cannot open that video. Add it from the phone that filmed it.');
    const seconds = await input.computeDuration(), long = Math.min(seconds, FILM.long), notes: string[] = [];
    if (!(seconds > 0)) throw wrong('There is nothing in that video. Choose another one.');
    const wide = await track.getDisplayWidth(), high = await track.getDisplayHeight(), { width, height } = sizeFor(wide, high);
    if (seconds < 1) notes.push('This video is shorter than a second. It plays again and again.');
    if (Math.min(wide, high) < SOFT) notes.push('This video is small, so it looks a little soft. You can use it, and change it when you have a sharper one.');
    let bits = bitsFor(long);
    if (!await canEncodeVideo('avc', { width, height, quality: new Quality({ bitrate: bits }) })) throw wrong('This device cannot make videos small. Try it on your phone with Chrome or Safari.');
    if (seconds > FILM.long + 0.5) notes.push('The shop shows the first minute of it.');

    const still = await (async () => {
      // Not the very first moment: it is often dark, or still moving.
      const shot = await new CanvasSink(track, { width, height, fit: 'fill' }).getCanvas(Math.min(1, long / 3) + await track.getFirstTimestamp());
      if (!shot) return null;
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      canvas.getContext('2d')!.drawImage(shot.canvas, 0, 0, width, height);
      const as = (quality: number) => new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
      let blob = await as(0.8);
      for (let q = 0.65; blob && blob.size > FILM.still && q > 0.2; q -= 0.15) blob = await as(q);
      return blob;
    })();
    if (!still) throw wrong('That video could not be opened. Choose another one.');
    if (off.aborted) throw wrong('Stopped.');

    const { averagePacketRate } = await track.computePacketStats(120), sound = await input.getPrimaryAudioTrack();
    // Some phones write more than they were asked for. Then it is made once more with less, instead of asking somebody for another video.
    for (let go = 1; ; go++) {
      const target = new BufferTarget(), output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
      run = await Conversion.init({
        input, output, tracks: 'primary', showWarnings: false, tags: () => ({}), ...(seconds > FILM.long && { trim: { start: 0, end: FILM.long } }),
        video: { codec: 'avc', width, height, fit: 'fill', quality: new Quality({ bitrate: bits }), keyFrameInterval: 2, allowTransformationMetadata: false, forceTranscode: true, ...(averagePacketRate > 31 && { frameRate: 30 }) },
        // The sound of nearly every phone goes along as it is. Another kind is written anew, where the device can.
        audio: { codec: 'aac' },
      });
      if (!run.isValid || run.discardedTracks.some((t) => t.track === track)) throw wrong('This device cannot open that video. Add it from the phone that filmed it.');
      if (go === 1 && sound && run.discardedTracks.some((t) => t.track === sound)) notes.push('The sound could not go along on this device. If it matters, add the video from the phone that filmed it.');
      run.onProgress = tell;
      if (off.aborted) throw wrong('Stopped.');
      await run.execute();
      const video = new Blob([target.buffer!], { type: 'video/mp4' });
      if (video.size <= FILM.most) return { video, still, width, height, notes };
      if (go === 3) throw wrong('That video stays too large for the shop. Choose a shorter one.');
      bits = Math.round(bits * Math.min(0.7, (FILM.most * 0.8) / video.size));
    }
  } catch (error) {
    if (error instanceof SendError) throw error;
    console.warn('film', error);
    throw wrong('That video could not be made ready. Try again, or choose another one.');
  } finally {
    off.removeEventListener('abort', stop);
    input.dispose();
  }
}
