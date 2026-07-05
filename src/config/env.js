const envValues = {
  appName: import.meta.env.VITE_APP_NAME || "Online Voting System",
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  },
};

envValues.supabase.isConfigured = Boolean(
  envValues.supabase.url && envValues.supabase.publishableKey,
);

export const env = Object.freeze(envValues);
