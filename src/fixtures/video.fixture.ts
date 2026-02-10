import { test as base } from '@playwright/test';
import { VideoPlayerPage, VideoPlayerOptions } from '../pages/video-player.page';

/**
 * Video test fixtures — provides a configured VideoPlayerPage
 * for performance testing of HTML5 video elements.
 */
type VideoFixtures = {
  videoPlayer: VideoPlayerPage;
};

export const test = base.extend<VideoFixtures>({
  videoPlayer: async ({ page }, use) => {
    const options: VideoPlayerOptions = {
      videoSelector: '#test-video',
      playbackTimeout: 30_000,
      monitorDuration: 10_000,
    };
    await use(new VideoPlayerPage(page, options));
  },
});

export { expect } from '@playwright/test';
