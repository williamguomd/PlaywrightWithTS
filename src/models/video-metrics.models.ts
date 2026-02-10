/**
 * Video Performance Metrics Models
 *
 * HTML5 Video readyState reference:
 *   0 - HAVE_NOTHING:      No data available
 *   1 - HAVE_METADATA:     Duration/dimensions known, no frame data
 *   2 - HAVE_CURRENT_DATA: Current frame available, but not enough for next
 *   3 - HAVE_FUTURE_DATA:  Enough data for current + at least one more frame
 *   4 - HAVE_ENOUGH_DATA:  Enough data to play through without rebuffering
 */

/** Time-to-First-Frame measurement result. */
export interface TTFFMetrics {
  /** Total ms from play() to first frame rendered. */
  ttffMs: number;

  /** Breakdown: ms from play() to first byte / metadata received. */
  timeToMetadataMs: number;

  /** Breakdown: ms from metadata to first visible frame. */
  metadataToFirstFrameMs: number;

  /** readyState when measurement completed. */
  finalReadyState: number;

  /** Whether the video started playing successfully. */
  didPlay: boolean;

  /** Video source URL that was tested. */
  sourceUrl: string;

  /** Timestamp (ISO) when the test was executed. */
  timestamp: string;
}

/** ReadyState transition — tracks how long the player stays at each state. */
export interface ReadyStateTransition {
  /** readyState value (0–4). */
  state: number;

  /** Human-readable label for the state. */
  label: string;

  /** Time spent in this state (ms). */
  durationMs: number;

  /** Absolute time this state was entered (ms since play()). */
  enteredAtMs: number;
}

/** CDN / buffering performance metrics. */
export interface CDNPerformanceMetrics {
  /** Full readyState transition history from play() to playback. */
  transitions: ReadyStateTransition[];

  /** Time spent stuck at readyState 2 (HAVE_CURRENT_DATA) — key CDN indicator. */
  timeAtReadyState2Ms: number;

  /** Time spent at readyState 3 (HAVE_FUTURE_DATA). */
  timeAtReadyState3Ms: number;

  /** Total time from play() to readyState 4 (HAVE_ENOUGH_DATA). */
  timeToReadyState4Ms: number;

  /** Total time from play() to actual playback started. */
  timeToPlayingMs: number;

  /** Number of buffering stalls during the measurement window. */
  bufferingStalls: number;

  /** Total buffering duration across all stalls (ms). */
  totalBufferingMs: number;

  /** Video source URL that was tested. */
  sourceUrl: string;

  /** Timestamp (ISO) when the test was executed. */
  timestamp: string;
}

/** Thresholds for pass/fail — configurable per environment/region. */
export interface VideoPerformanceThresholds {
  /** Max acceptable TTFF in ms. */
  maxTTFFMs: number;

  /** Max acceptable time at readyState 2 in ms (CDN indicator). */
  maxReadyState2Ms: number;

  /** Max acceptable time to reach readyState 4 in ms. */
  maxTimeToReadyState4Ms: number;

  /** Max acceptable time to playing in ms. */
  maxTimeToPlayingMs: number;

  /** Max acceptable buffering stalls. */
  maxBufferingStalls: number;
}

/** Default thresholds — tune these per your SLA. */
export const DEFAULT_VIDEO_THRESHOLDS: VideoPerformanceThresholds = {
  maxTTFFMs: 3000,
  maxReadyState2Ms: 2000,
  maxTimeToReadyState4Ms: 5000,
  maxTimeToPlayingMs: 4000,
  maxBufferingStalls: 0,
};

/** Human-readable labels for readyState values. */
export const READY_STATE_LABELS: Record<number, string> = {
  0: 'HAVE_NOTHING',
  1: 'HAVE_METADATA',
  2: 'HAVE_CURRENT_DATA',
  3: 'HAVE_FUTURE_DATA',
  4: 'HAVE_ENOUGH_DATA',
};
