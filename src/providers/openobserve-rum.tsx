'use client';

import { useEffect } from 'react';

import { baseURL } from '@/resources';

const OPENOBSERVE_RUM = {
  clientToken: 'rum9AU0PTzvywyJUkcy',
  applicationId: 'website-v2',
  site: 'logs.bhsk.dev',
  organizationIdentifier: 'default',
  service: 'website-v2',
  env: 'production',
  version: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? '0.1.0',
  insecureHTTP: false,
  apiVersion: 'v1',
} as const;

// OpenObserve only accepts RUM from these origins (ZO_CORS_ALLOWED_ORIGINS),
// so skip localhost and preview deployments instead of sending rejected requests.
// baseURL is the canonical www host, so derive the apex from it: exactly bhsk.dev and www.bhsk.dev.
const APEX_HOSTNAME = baseURL.replace(/^www\./, '');
const ALLOWED_HOSTNAMES = new Set([APEX_HOSTNAME, `www.${APEX_HOSTNAME}`]);

let isInitialized = false;

export const OpenObserveRum = () => {
  useEffect(() => {
    if (isInitialized || !ALLOWED_HOSTNAMES.has(window.location.hostname)) return;
    isInitialized = true;

    const init = async () => {
      const [{ openobserveRum }, { openobserveLogs }] = await Promise.all([
        import('@openobserve/browser-rum'),
        import('@openobserve/browser-logs'),
      ]);

      openobserveRum.init({
        ...OPENOBSERVE_RUM,
        trackResources: true,
        trackLongTasks: true,
        trackUserInteractions: true,
        sessionSampleRate: 100,
        sessionReplaySampleRate: 100,
        defaultPrivacyLevel: 'mask-user-input',
      });

      openobserveLogs.init({
        ...OPENOBSERVE_RUM,
        forwardErrorsToLogs: true,
      });

      openobserveRum.startSessionReplayRecording();
    };

    init().catch((error) => {
      console.error('OpenObserve RUM failed to start:', error);
    });
  }, []);

  return null;
};
