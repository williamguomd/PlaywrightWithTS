import { Page, Locator } from '@playwright/test';
import { logger } from '../utils/logger';
import {
  TTFFMetrics,
  CDNPerformanceMetrics,
  ReadyStateTransition,
  READY_STATE_LABELS,
} from '../models/video-metrics.models';

export interface VideoPlayerOptions {
  /** CSS selector for the <video> element. Defaults to 'video'. */
  videoSelector?: string;

  /** Max time (ms) to wait for playback to start. */
  playbackTimeout?: number;

  /** Duration (ms) to monitor after playback starts (for buffering stalls). */
  monitorDuration?: number;
}

const DEFAULT_OPTIONS: Required<VideoPlayerOptions> = {
  videoSelector: 'video',
  playbackTimeout: 30_000,
  monitorDuration: 10_000,
};

/**
 * Video Player Page Object — instruments an HTML5 <video> element
 * to measure TTFF, readyState transitions, and CDN performance.
 *
 * Works with any page that contains a <video> element — your own
 * video player, a test harness page, or a third-party player.
 */
export class VideoPlayerPage {
  private readonly options: Required<VideoPlayerOptions>;
  readonly videoElement: Locator;

  constructor(
    private readonly page: Page,
    options: VideoPlayerOptions = {},
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.videoElement = page.locator(this.options.videoSelector).first();
  }

  /**
   * Navigate to a page and set the video source.
   * If the page already has a video with a src, just pass the page URL.
   * Otherwise, pass a videoSrc to inject into the <video> element.
   */
  async loadVideo(pageUrl: string, videoSrc?: string): Promise<void> {
    logger.info(`Loading video page: ${pageUrl}`);
    await this.page.goto(pageUrl, { waitUntil: 'domcontentloaded' });

    if (videoSrc) {
      logger.info(`Setting video source: ${videoSrc}`);
      await this.page.evaluate(
        ({ selector, src }) => {
          const video = document.querySelector(selector) as HTMLVideoElement;
          if (!video) throw new Error(`No video element found for selector: ${selector}`);
          video.src = src;
          video.load();
        },
        { selector: this.options.videoSelector, src: videoSrc },
      );
    }
  }

  /**
   * Measure accurate Time to First Frame (TTFF).
   *
   * Instruments the video element to capture:
   *  - play() call timestamp
   *  - loadedmetadata event (readyState 1 → 2)
   *  - First frame rendered (via loadeddata + timeupdate)
   *
   * Returns detailed breakdown of where time was spent.
   */
  async measureTTFF(): Promise<TTFFMetrics> {
    logger.info('Measuring TTFF...');

    const metrics = await this.page.evaluate(
      ({ selector, timeout }) => {
        return new Promise<TTFFMetrics>((resolve, reject) => {
          const video = document.querySelector(selector) as HTMLVideoElement;
          if (!video) {
            reject(new Error(`No video element found: ${selector}`));
            return;
          }

          const sourceUrl = video.src || video.currentSrc || '(unknown)';
          let playStart = 0;
          let metadataTime = 0;
          let firstFrameTime = 0;
          let didPlay = false;

          const timer = setTimeout(() => {
            resolve({
              ttffMs: -1,
              timeToMetadataMs: -1,
              metadataToFirstFrameMs: -1,
              finalReadyState: video.readyState,
              didPlay: false,
              sourceUrl,
              timestamp: new Date().toISOString(),
            });
          }, timeout);

          // Listen for metadata loaded
          video.addEventListener('loadedmetadata', () => {
            metadataTime = performance.now();
          }, { once: true });

          // Listen for first frame — 'playing' event fires when playback
          // actually starts rendering frames after being paused/buffering
          video.addEventListener('playing', () => {
            if (!didPlay) {
              didPlay = true;
              firstFrameTime = performance.now();
              clearTimeout(timer);

              const ttff = firstFrameTime - playStart;
              const timeToMetadata = metadataTime > 0
                ? metadataTime - playStart
                : ttff;
              const metadataToFrame = metadataTime > 0
                ? firstFrameTime - metadataTime
                : 0;

              resolve({
                ttffMs: Math.round(ttff),
                timeToMetadataMs: Math.round(timeToMetadata),
                metadataToFirstFrameMs: Math.round(metadataToFrame),
                finalReadyState: video.readyState,
                didPlay: true,
                sourceUrl,
                timestamp: new Date().toISOString(),
              });
            }
          }, { once: true });

          // Initiate playback
          playStart = performance.now();
          video.play().catch((err) => {
            clearTimeout(timer);
            reject(new Error(`play() failed: ${err.message}`));
          });
        });
      },
      {
        selector: this.options.videoSelector,
        timeout: this.options.playbackTimeout,
      },
    );

    logger.info(`TTFF: ${metrics.ttffMs}ms (metadata: ${metrics.timeToMetadataMs}ms, metadata→frame: ${metrics.metadataToFirstFrameMs}ms)`);
    return metrics;
  }

  /**
   * Measure CDN performance by tracking readyState transitions.
   *
   * Polls readyState at high frequency from play() through the
   * monitoring window to build a complete transition timeline.
   * Time spent at readyState 2 indicates CDN/segment-size issues.
   */
  async measureCDNPerformance(): Promise<CDNPerformanceMetrics> {
    logger.info('Measuring CDN performance...');

    const metrics = await this.page.evaluate(
      ({ selector, timeout, monitorMs }) => {
        return new Promise<CDNPerformanceMetrics>((resolve, reject) => {
          const video = document.querySelector(selector) as HTMLVideoElement;
          if (!video) {
            reject(new Error(`No video element found: ${selector}`));
            return;
          }

          const sourceUrl = video.src || video.currentSrc || '(unknown)';
          const transitions: Array<{
            state: number;
            label: string;
            enteredAtMs: number;
            durationMs: number;
          }> = [];

          let playStart = 0;
          let playingTime = 0;
          let readyState4Time = 0;
          let bufferingStalls = 0;
          let totalBufferingMs = 0;
          let lastBufferStart = 0;
          let isBuffering = false;

          // readyState tracking
          let lastState = -1;
          let lastStateStart = 0;
          let pollInterval: ReturnType<typeof setInterval>;

          const stateLabels: Record<number, string> = {
            0: 'HAVE_NOTHING',
            1: 'HAVE_METADATA',
            2: 'HAVE_CURRENT_DATA',
            3: 'HAVE_FUTURE_DATA',
            4: 'HAVE_ENOUGH_DATA',
          };

          function recordTransition(now: number) {
            const currentState = video.readyState;
            if (currentState !== lastState) {
              if (lastState >= 0) {
                transitions[transitions.length - 1].durationMs =
                  Math.round(now - lastStateStart);
              }
              transitions.push({
                state: currentState,
                label: stateLabels[currentState] || `UNKNOWN(${currentState})`,
                enteredAtMs: Math.round(now - playStart),
                durationMs: 0, // will be filled when next transition happens
              });
              lastState = currentState;
              lastStateStart = now;

              if (currentState === 4 && readyState4Time === 0) {
                readyState4Time = now;
              }
            }
          }

          // Track buffering stalls via 'waiting' and 'playing' events.
          // Only count stalls AFTER initial playback starts — the first
          // 'waiting' event during initial load is not a rebuffering stall.
          let hasStartedPlaying = false;

          video.addEventListener('waiting', () => {
            if (hasStartedPlaying && !isBuffering) {
              isBuffering = true;
              bufferingStalls++;
              lastBufferStart = performance.now();
            }
          });

          video.addEventListener('playing', () => {
            if (playingTime === 0) {
              playingTime = performance.now();
            }
            hasStartedPlaying = true;
            if (isBuffering) {
              isBuffering = false;
              totalBufferingMs += performance.now() - lastBufferStart;
            }
          });

          const failTimer = setTimeout(() => {
            clearInterval(pollInterval);
            finalize();
          }, timeout);

          function finalize() {
            clearTimeout(failTimer);
            clearInterval(pollInterval);

            // Close the last transition
            const now = performance.now();
            if (transitions.length > 0) {
              transitions[transitions.length - 1].durationMs =
                Math.round(now - lastStateStart);
            }
            if (isBuffering) {
              totalBufferingMs += now - lastBufferStart;
            }

            // Sum time at readyState 2 and 3
            const timeAt2 = transitions
              .filter((t) => t.state === 2)
              .reduce((sum, t) => sum + t.durationMs, 0);
            const timeAt3 = transitions
              .filter((t) => t.state === 3)
              .reduce((sum, t) => sum + t.durationMs, 0);

            resolve({
              transitions,
              timeAtReadyState2Ms: timeAt2,
              timeAtReadyState3Ms: timeAt3,
              timeToReadyState4Ms: readyState4Time > 0
                ? Math.round(readyState4Time - playStart) : -1,
              timeToPlayingMs: playingTime > 0
                ? Math.round(playingTime - playStart) : -1,
              bufferingStalls,
              totalBufferingMs: Math.round(totalBufferingMs),
              sourceUrl,
              timestamp: new Date().toISOString(),
            });
          }

          // Start playback and polling
          playStart = performance.now();
          lastStateStart = playStart;
          recordTransition(playStart);

          // Poll readyState every 50ms for accurate tracking
          pollInterval = setInterval(() => {
            recordTransition(performance.now());
          }, 50);

          // After playback starts, monitor for the configured duration
          video.addEventListener('playing', () => {
            setTimeout(() => {
              finalize();
            }, monitorMs);
          }, { once: true });

          video.play().catch((err) => {
            clearInterval(pollInterval);
            clearTimeout(failTimer);
            reject(new Error(`play() failed: ${err.message}`));
          });
        });
      },
      {
        selector: this.options.videoSelector,
        timeout: this.options.playbackTimeout,
        monitorMs: this.options.monitorDuration,
      },
    );

    logger.info(`CDN Performance: readyState2=${metrics.timeAtReadyState2Ms}ms, toPlaying=${metrics.timeToPlayingMs}ms, stalls=${metrics.bufferingStalls}`);
    for (const t of metrics.transitions) {
      logger.info(`  readyState ${t.state} (${t.label}): entered at ${t.enteredAtMs}ms, stayed ${t.durationMs}ms`);
    }

    return metrics;
  }

  /** Get the current readyState of the video element. */
  async getReadyState(): Promise<number> {
    return this.page.evaluate(
      (selector) => {
        const video = document.querySelector(selector) as HTMLVideoElement;
        return video?.readyState ?? -1;
      },
      this.options.videoSelector,
    );
  }

  /** Get current playback position in seconds. */
  async getCurrentTime(): Promise<number> {
    return this.page.evaluate(
      (selector) => {
        const video = document.querySelector(selector) as HTMLVideoElement;
        return video?.currentTime ?? 0;
      },
      this.options.videoSelector,
    );
  }

  /** Check if the video is currently paused. */
  async isPaused(): Promise<boolean> {
    return this.page.evaluate(
      (selector) => {
        const video = document.querySelector(selector) as HTMLVideoElement;
        return video?.paused ?? true;
      },
      this.options.videoSelector,
    );
  }

  /** Get the buffered time ranges. */
  async getBufferedRanges(): Promise<Array<{ start: number; end: number }>> {
    return this.page.evaluate(
      (selector) => {
        const video = document.querySelector(selector) as HTMLVideoElement;
        if (!video) return [];
        const ranges: Array<{ start: number; end: number }> = [];
        for (let i = 0; i < video.buffered.length; i++) {
          ranges.push({ start: video.buffered.start(i), end: video.buffered.end(i) });
        }
        return ranges;
      },
      this.options.videoSelector,
    );
  }
}
