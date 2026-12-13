export function germanVoices(
  voices: readonly SpeechSynthesisVoice[],
  online: boolean,
) {
  return voices
    .filter(
      (voice) =>
        /^de(?:[-_][a-z0-9]+)*$/i.test(voice.lang.trim()) &&
        (online || voice.localService),
    )
    .sort(
      (a, b) =>
        Number(/^de[-_]DE$/i.test(b.lang.trim())) -
          Number(/^de[-_]DE$/i.test(a.lang.trim())) ||
        Number(b.localService) - Number(a.localService),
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
