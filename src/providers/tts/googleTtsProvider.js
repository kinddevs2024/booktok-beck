async function synthesizeWithGoogle(_params) {
  throw new Error("Google TTS provider is not wired in this MVP build. Set DEFAULT_TTS_PROVIDER=openai or implement OAuth flow.");
}

module.exports = {
  synthesizeWithGoogle,
};
