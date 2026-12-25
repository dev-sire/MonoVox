// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://4bed1d4c90a9649d7c40899a417d9dd8@o4512635887353856.ingest.us.sentry.io/4512635892137984",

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