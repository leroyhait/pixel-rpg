import { Howl, Howler } from 'howler';

class SoundManager {
    private sounds: Map<string, Howl> = new Map();
    private currentMusic: Howl | null = null;
    private currentMusicSrc: string | null = null;

    loadSound(key: string, src: string, loop = false, volume = 0.5) {
        const sound = new Howl({ src: [src], loop, volume });
        this.sounds.set(key, sound);
    }

    playSound(key: string) {
        const sound = this.sounds.get(key);
        if (sound) sound.play();
    }

    playMusic(src: string, volume = 0.5, loop = true) {
        if (this.currentMusic && this.currentMusicSrc === src) return;
        if (this.currentMusic) this.currentMusic.stop();
        const newMusic = new Howl({ src: [src], loop, volume });
        this.currentMusic = newMusic;
        this.currentMusicSrc = src;
        newMusic.play();
    }

    setMasterVolume(volume: number) {
        Howler.volume(volume);
    }
}

export default new SoundManager();