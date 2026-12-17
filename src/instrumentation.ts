export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureRealtimePushSchedulerStarted } = await import(
      './lib/realtime-push-scheduler'
    );
    ensureRealtimePushSchedulerStarted();
  }
}
