import { correctSound, incorrectSound, clickSound, startSound } from './sounds';

export enum SoundType {
    Correct = 'correct',
    Incorrect = 'incorrect',
    Click = 'click',
    Start = 'start'
}

const audioMap: Record<SoundType, HTMLAudioElement> = {
    [SoundType.Correct]: new Audio(correctSound),
    [SoundType.Incorrect]: new Audio(incorrectSound),
    [SoundType.Click]: new Audio(clickSound),
    [SoundType.Start]: new Audio(startSound),
};

// Set volumes to be subtle and not overpowering
audioMap[SoundType.Correct].volume = 0.5;
audioMap[SoundType.Incorrect].volume = 0.4;
audioMap[SoundType.Click].volume = 0.3;
audioMap[SoundType.Start].volume = 0.6;


export const playSound = (sound: SoundType) => {
    const audio = audioMap[sound];
    if (audio) {
        // Reset the audio to the beginning in case it's still playing from a rapid previous event
        audio.currentTime = 0;
        audio.play().catch(error => console.error(`Error playing sound: ${sound}`, error));
    }
};
