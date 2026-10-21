export function germanVoices(
  voices: readonly SpeechSynthesisVoice[],
  online: boolean,
) {
  return voices
    .filter(
      (voice) =>
        /^de(?:-|$)/i.test(voice.lang) && (online || voice.localService),
    )
    .sort(
      (a, b) =>
        Number(b.localService) - Number(a.localService) ||
        Number(/^de-DE$/i.test(b.lang)) - Number(/^de-DE$/i.test(a.lang)),
    )
}
export function deviceGermanVoices(online: boolean): SpeechSynthesisVoice[] {
  try {
    return typeof speechSynthesis === 'undefined'
      ? []
      : germanVoices(speechSynthesis.getVoices(), online)
  } catch {
    return []
  }
}
