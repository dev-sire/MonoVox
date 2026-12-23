// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://8a290582b131f3bcd4baabc9a3d703c4@o4510953522528256.ingest.de.sentry.io/4510953551298640",

  integrations: [
    Sentry.replayIntegration(),
    // No floating widget: our own buttons open the form (see lib/feedback.ts)
    Sentry.feedbackIntegration({
      autoInject: false,
      colorScheme: "light",
      showBranding: false,
    }),
  ],

  // ~10% of requests — plenty for debugging, saves span quota
  tracesSampleRate: 0.1,

  // Don't record random happy-path sessions (only 50/month free)
  replaysSessionSampleRate: 0,

  // Still capture a full replay when something actually errors
  replaysOnErrorSampleRate: 1.0,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;