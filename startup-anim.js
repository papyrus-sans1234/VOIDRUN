
// ==========================================
// VOIDRUN - CINEMATIC STARTUP ANIMATION
// SILENT EDITION
// ==========================================

(() => {

    const VIDEO_PATH = "VOIDRUN_STARTUP_ANIMATION.mp4";

    let hasPlayed = false;
    let startupActive = false;

    function playStartup() {

        if (hasPlayed || startupActive) return;

        hasPlayed = true;
        startupActive = true;

        const overlay = document.createElement("div");
        overlay.id = "voidrunStartup";

        Object.assign(overlay.style, {
            position: "fixed",
            inset: "0",
            width: "100%",
            height: "100%",
            background: "#000",
            zIndex: "999999",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
        });

        const video = document.createElement("video");

        video.src = VIDEO_PATH;
        video.autoplay = true;
        video.muted = true;
        video.defaultMuted = true;
        video.volume = 0;
        video.playsInline = true;
        video.preload = "auto";

        // Make absolutely sure the video stays silent.
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");

        Object.assign(video.style, {
            width: "100%",
            height: "100%",
            objectFit: "cover"
        });

        overlay.appendChild(video);
        document.body.appendChild(overlay);

        function finishStartup() {

            if (!startupActive) return;

            startupActive = false;

            video.pause();
            overlay.remove();

            console.log("VOIDRUN: SILENT STARTUP COMPLETE");
        }

        video.addEventListener("ended", finishStartup);

        video.addEventListener("error", () => {
            console.error("VOIDRUN: STARTUP VIDEO FAILED");
            finishStartup();
        });

        video.play().catch(error => {
            console.error("VOIDRUN: VIDEO PLAYBACK FAILED", error);
            finishStartup();
        });
    }

    window.VoidrunStartup = {
        play: playStartup
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", playStartup);
    } else {
        playStartup();
    }

})();
