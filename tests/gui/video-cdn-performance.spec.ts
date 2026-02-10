import * as path from 'path';
import { test, expect } from '../../src/fixtures/video.fixture';
import {
  DEFAULT_VIDEO_THRESHOLDS,
  READY_STATE_LABELS,
} from '../../src/models/video-metrics.models';

/**
 * CDN Performance Tests
 *
 * Monitors readyState transitions to detect CDN and buffering issues.
 *
 * Key insight: if the player stays at readyState 2 (HAVE_CURRENT_DATA)
 * for a long time, it means the CDN is too slow to deliver the next
 * segment, or the initial segment size is too large for the connection.
 *
 * readyState flow:
 *   0 (HAVE_NOTHING)        → no data at all
 *   1 (HAVE_METADATA)       → duration/dimensions known
 *   2 (HAVE_CURRENT_DATA)   → current frame OK, but NOT enough for next
 *   3 (HAVE_FUTURE_DATA)    → enough for current + at least next frame
 *   4 (HAVE_ENOUGH_DATA)    → enough to play through without stalling
 *
 * Stuck at 2 for a long time? → CDN problem or segment too large.
 * Swap TEST_STREAMS with your own CDN/HLS/DASH URLs.
 */

const HARNESS_PATH = path.resolve(__dirname, '../../src/data/video-test-harness.html');

const TEST_STREAMS = {
  mp4_small: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
  mp4_hd: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_5MB.mp4',
};

test.describe('CDN Performance — readyState Monitoring', () => {

  test('should track readyState transitions for a small stream',
    { tag: ['@performance', '@video'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_small);

      const metrics = await videoPlayer.measureCDNPerformance();

      // Should have reached playback
      expect(metrics.timeToPlayingMs).toBeGreaterThan(0);

      // Print full transition timeline
      console.log(`\n--- CDN Performance (small stream) ---`);
      console.log(`  Time to playing:     ${metrics.timeToPlayingMs}ms`);
      console.log(`  Time to readyState4: ${metrics.timeToReadyState4Ms}ms`);
      console.log(`  Time at readyState2: ${metrics.timeAtReadyState2Ms}ms`);
      console.log(`  Time at readyState3: ${metrics.timeAtReadyState3Ms}ms`);
      console.log(`  Buffering stalls:    ${metrics.bufferingStalls}`);
      console.log(`  Total buffering:     ${metrics.totalBufferingMs}ms`);
      console.log(`  Transitions:`);
      for (const t of metrics.transitions) {
        console.log(`    [${t.enteredAtMs}ms] → readyState ${t.state} (${t.label}), stayed ${t.durationMs}ms`);
      }
    },
  );

  test('should not stay at readyState 2 too long (CDN health check)',
    { tag: ['@performance', '@video', '@critical'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_small);

      const metrics = await videoPlayer.measureCDNPerformance();

      // readyState 2 = HAVE_CURRENT_DATA but not enough for next frame.
      // Long time here means CDN can't deliver segments fast enough.
      expect(metrics.timeAtReadyState2Ms).toBeLessThan(
        DEFAULT_VIDEO_THRESHOLDS.maxReadyState2Ms,
      );

      if (metrics.timeAtReadyState2Ms > 1000) {
        console.warn(
          `CDN WARNING: readyState 2 lasted ${metrics.timeAtReadyState2Ms}ms. ` +
          `Possible causes:\n` +
          `  - CDN edge server too far from user\n` +
          `  - Initial segment size too large\n` +
          `  - Insufficient CDN cache hit ratio`,
        );
      }
    },
  );

  test('should reach readyState 4 within threshold',
    { tag: ['@performance', '@video'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_small);

      const metrics = await videoPlayer.measureCDNPerformance();

      // readyState 4 = HAVE_ENOUGH_DATA — enough buffered to play without stalling
      expect(metrics.timeToReadyState4Ms).toBeGreaterThan(0);
      expect(metrics.timeToReadyState4Ms).toBeLessThan(
        DEFAULT_VIDEO_THRESHOLDS.maxTimeToReadyState4Ms,
      );
    },
  );

  test('should have zero buffering stalls during playback',
    { tag: ['@performance', '@video', '@critical'] },
    async ({ videoPlayer }) => {
      await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, TEST_STREAMS.mp4_small);

      const metrics = await videoPlayer.measureCDNPerformance();

      expect(metrics.bufferingStalls).toBeLessThanOrEqual(
        DEFAULT_VIDEO_THRESHOLDS.maxBufferingStalls,
      );

      if (metrics.bufferingStalls > 0) {
        console.warn(
          `BUFFERING WARNING: ${metrics.bufferingStalls} stall(s) detected, ` +
          `total ${metrics.totalBufferingMs}ms. ` +
          `This indicates the CDN cannot sustain the bitrate.`,
        );
      }
    },
  );

  test('should compare CDN performance across stream qualities',
    { tag: ['@performance', '@video', '@regression'] },
    async ({ videoPlayer, page }) => {
      const results: Array<{ label: string; toPlaying: number; atState2: number; stalls: number }> = [];

      for (const [label, url] of Object.entries(TEST_STREAMS)) {
        // Reset video for each stream
        await videoPlayer.loadVideo(`file://${HARNESS_PATH}`, url);

        const metrics = await videoPlayer.measureCDNPerformance();

        results.push({
          label,
          toPlaying: metrics.timeToPlayingMs,
          atState2: metrics.timeAtReadyState2Ms,
          stalls: metrics.bufferingStalls,
        });
      }

      // Print comparison table
      console.log('\n--- CDN Performance Comparison ---');
      console.log('Stream           | To Playing | At State 2 | Stalls');
      console.log('─────────────────|────────────|────────────|───────');
      for (const r of results) {
        console.log(
          `${r.label.padEnd(17)}| ${String(r.toPlaying + 'ms').padEnd(11)}| ${String(r.atState2 + 'ms').padEnd(11)}| ${r.stalls}`,
        );
      }

      // All streams should start playing
      for (const r of results) {
        expect(r.toPlaying).toBeGreaterThan(0);
      }
    },
  );
});
