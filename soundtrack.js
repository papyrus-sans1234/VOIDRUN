
/*
  VOIDRUN: FRACTURED REALITY
  AUTOMATIC SOUNDTRACK SYSTEM

  Normal:
  ALTER_DUNE_FINAL_BOSS_HEROIC_BASS.mp3

  Boss:
  DETERMINATION_OVERDRIVE(1).mp3

  script.js remains untouched.
*/

(() => {
    const VOLUME = 0.45;
    const FADE_DURATION = 1800;

    const normalTrack = new Audio(
        "VOIDRUN_ORIGINAL_HIGH_VOLTAGE.wav"
    );

    const bossTrack = new Audio(
        "DETERMINATION_OVERDRIVE(1).mp3"
    );

    normalTrack.loop = true;
    bossTrack.loop = true;

    normalTrack.volume = 0;
    bossTrack.volume = 0;

    let currentTrack = null;
    let started = false;
    let fadeToken = 0;

    function switchTrack(target) {
        if (!started || currentTrack === target) return;

        const previous = currentTrack;
        const token = ++fadeToken;

        const previousVolume = previous
            ? previous.volume
            : 0;

        currentTrack = target;

        target.volume = 0;

        target.play().then(() => {
            if (token !== fadeToken) return;

            let step = 0;
            const steps = 30;

            const timer = setInterval(() => {
                if (token !== fadeToken) {
                    clearInterval(timer);
                    return;
                }

                step++;

                const progress = Math.min(step / steps, 1);

                target.volume = VOLUME * progress;

                if (previous) {
                    previous.volume =
                        previousVolume * (1 - progress);
                }

                if (progress >= 1) {
                    clearInterval(timer);

                    if (previous) {
                        previous.pause();
                        previous.currentTime = 0;
                        previous.volume = 0;
                    }
                }
            }, FADE_DURATION / steps);

        }).catch(error => {
            console.warn(
                "Soundtrack playback failed:",
                error
            );
        });
    }

    function start() {
        if (started) return;

        started = true;
        switchTrack(normalTrack);
    }

    function normal() {
        switchTrack(normalTrack);
    }

    function boss() {
        switchTrack(bossTrack);
    }

    function stop() {
        started = false;
        fadeToken++;

        normalTrack.pause();
        bossTrack.pause();

        normalTrack.currentTime = 0;
        bossTrack.currentTime = 0;

        normalTrack.volume = 0;
        bossTrack.volume = 0;

        currentTrack = null;
    }

    // Detect the Guardian using the game's boss health bar.
    function detectGameState() {
        if (!started) return;

        const bossBar = document.getElementById("bossbar");

        if (!bossBar) return;

        const bossVisible =
            getComputedStyle(bossBar).display !== "none" &&
            getComputedStyle(bossBar).visibility !== "hidden";

        if (bossVisible) {
            boss();
        } else {
            normal();
        }
    }

    // Browser autoplay protection.
    function startOnInput() {
        start();
        detectGameState();
    }

    document.addEventListener(
        "pointerdown",
        startOnInput,
        { once: true }
    );

    document.addEventListener(
        "keydown",
        startOnInput,
        { once: true }
    );

    // Continuously monitor the boss health bar.
    setInterval(detectGameState, 200);

    window.Soundtrack = {
        start,
        normal,
        boss,
        stop
    };

})();
