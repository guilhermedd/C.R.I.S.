const MUTED_KEY = "dice-muted";
const SOUND_URL = "/sounds/dice-roll.mp3"; // origem e licença em public/sounds/CREDITS.txt

let sound: HTMLAudioElement | undefined;

export const isDiceMuted = () => localStorage.getItem(MUTED_KEY) === "1";
export const setDiceMuted = (muted: boolean) =>
  localStorage.setItem(MUTED_KEY, muted ? "1" : "0");

// Rolar de novo antes do fim recomeça o som
export function playDiceSound() {
  if (isDiceMuted()) return;

  sound ??= new Audio(SOUND_URL);
  sound.currentTime = 0;
  sound.play().catch((err) => {
    if (err instanceof DOMException && err.name === "AbortError") return;
    console.warn("Não foi possível tocar o som dos dados:", err); // a rolagem continua valendo
  });
}
