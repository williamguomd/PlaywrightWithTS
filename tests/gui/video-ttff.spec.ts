import * as path from 'path';
import { test, expect } from '../../src/fixtures/video.fixture';
import { DEFAULT_VIDEO_THRESHOLDS } from '../../src/models/video-metrics.models';

/**
 * TTFF (Time to First Frame) Tests
 *
 * Measures how long it takes from calling play() to the first video frame
 * being rendered. This is the single most important metric for perceived
 * video startup quality.
 *
 * Breakdown captured:
 *   play() → loadedmetadata (network + server response)
 *   loadedmetadata → first frame (decode + render)
 *
 * Swap TEST_STREAMS with your own video URLs (MP4, HLS, DASH).
 */

const HARNESS_PATH = path.resolve(__dirname, '../../src/data/video-test-harness.html');

// Public test streams — replace with your own CDN URLs
const TEST_STREAMS = {
  mp4_small: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
  mp4_hd: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_5MB.mp4',
};

test.describe('TTFF — Time to First Frame', () => {

  test('should measure TTFF for a small MP4 stream',
    { tag: ['@performance', '@video'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_small);

      const metrics = await videoPlayer.measureTTFF();

      // Assert playback started
      expect(metrics.didPlay).toBe(true);

      // Assert TTFF is within threshold
      expect(metrics.ttffMs).toBeGreaterThan(0);
      expect(metrics.ttffMs).toBeLessThan(DEFAULT_VIDEO_THRESHOLDS.maxTTFFMs);

      // Log breakdown for analysis
      console.log(`\n--- TTFF Results (${TEST_STREAMS.mp4_small}) ---`);
      console.log(`  Total TTFF:          ${metrics.ttffMs}ms`);
      console.log(`  Time to metadata:    ${metrics.timeToMetadataMs}ms`);
      console.log(`  Metadata → frame:    ${metrics.metadataToFirstFrameMs}ms`);
      console.log(`  Final readyState:    ${metrics.finalReadyState}`);
    },
  );

  test('should measure TTFF for an HD MP4 stream',
    { tag: ['@performance', '@video'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_hd);

      const metrics = await videoPlayer.measureTTFF();

      expect(metrics.didPlay).toBe(true);
      expect(metrics.ttffMs).toBeGreaterThan(0);

      // HD stream may be slower — use a relaxed threshold
      expect(metrics.ttffMs).toBeLessThan(DEFAULT_VIDEO_THRESHOLDS.maxTTFFMs * 2);

      console.log(`\n--- TTFF Results (HD stream) ---`);
      console.log(`  Total TTFF:          ${metrics.ttffMs}ms`);
      console.log(`  Time to metadata:    ${metrics.timeToMetadataMs}ms`);
      console.log(`  Metadata → frame:    ${metrics.metadataToFirstFrameMs}ms`);
    },
  );

  test('should detect slow TTFF (threshold comparison)',
    { tag: ['@performance', '@video', '@regression'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_small);

      const metrics = await videoPlayer.measureTTFF();

      expect(metrics.didPlay).toBe(true);

      // Breakdown analysis — if metadata is fast but frame is slow,
      // the issue is decode/render. If metadata is slow, it's network/CDN.
      if (metrics.timeToMetadataMs > DEFAULT_VIDEO_THRESHOLDS.maxTTFFMs * 0.7) {
        console.warn(`WARNING: Metadata fetch is slow (${metrics.timeToMetadataMs}ms) — likely a CDN or network issue`);
      }
      if (metrics.metadataToFirstFrameMs > DEFAULT_VIDEO_THRESHOLDS.maxTTFFMs * 0.5) {
        console.warn(`WARNING: First frame decode is slow (${metrics.metadataToFirstFrameMs}ms) — check codec/resolution`);
      }

      expect(metrics.ttffMs).toBeLessThan(DEFAULT_VIDEO_THRESHOLDS.maxTTFFMs);
    },
  );
});
