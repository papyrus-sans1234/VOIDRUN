
(() => {
    // ==========================================
    // VOIDRUN MOBILE CONTROLS v4.0
    // ==========================================

    if (window.VoidRunMobileControlsLoaded) return;
    window.VoidRunMobileControlsLoaded = true;

    let deviceMode = null;
    let gameActive = false;

    // ==========================================
    // CSS
    // ==========================================

    const style = document.createElement("style");

    style.textContent = `
        #vrMobile {
            position: fixed;
            inset: 0;
            z-index: 50000;
            pointer-events: none;
            display: none;
            font-family: monospace;
            user-select: none;
            -webkit-user-select: none;
            touch-action: none;
        }

        /* LEFT JOYSTICK */

        #vrJoystickArea {
            position: absolute;
            left: 22px;
            bottom: 24px;
            pointer-events: none;
            z-index: 5;
        }

        #vrJoystick {
            width: 160px;
            height: 160px;
            border: 3px solid #55dfff;
            border-radius: 50%;
            background: rgba(10,25,50,.55);
            position: relative;
            box-sizing: border-box;
            pointer-events: auto;
            touch-action: none;
        }

        #vrStick {
            width: 68px;
            height: 68px;
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%,-50%);
            border-radius: 50%;
            background: #55dfff;
            border: 3px solid white;
            box-sizing: border-box;
            pointer-events: none;
            box-shadow: 0 0 15px #168cff;
        }

        /* RIGHT CAMERA */

        #vrCameraArea {
            position: absolute;
            right: 0;
            top: 0;
            width: 52%;
            height: 100%;
            pointer-events: auto;
            touch-action: none;
            z-index: 1;
        }

        /* ACTION BUTTONS ABOVE JUMP */

        #vrButtons {
            position: absolute;
            right: 22px;
            bottom: 198px;
            display: flex;
            gap: 9px;
            pointer-events: auto;
            z-index: 10;
        }

        .vrActionButton {
            width: 66px;
            height: 58px;
            border: 2px solid #55dfff;
            border-radius: 12px;
            background: rgba(10,25,50,.95);
            color: white;
            font-family: monospace;
            font-weight: bold;
            font-size: 12px;
            touch-action: none;
            user-select: none;
            -webkit-user-select: none;
            pointer-events: auto;
        }

        /* LARGE CIRCULAR JUMP BUTTON */

        #vrJumpButton {
            position: absolute;
            right: 22px;
            bottom: 24px;
            width: 160px;
            height: 160px;
            border: 4px solid white;
            border-radius: 50%;
            background: rgba(20,155,210,.75);
            color: white;
            font-family: monospace;
            font-size: 22px;
            font-weight: bold;
            box-shadow: 0 0 20px rgba(0,180,255,.5);
            pointer-events: auto;
            touch-action: none;
            z-index: 10;
        }

        .vrActionButton:active,
        .vrActionButton.vrPressed,
        #vrJumpButton:active,
        #vrJumpButton.vrPressed {
            background: #168cff;
            transform: scale(.94);
        }

        /* PORTRAIT SCREEN */

        @media (orientation: portrait) {
            #vrJoystickArea {
                left: 12px;
                bottom: 18px;
            }

            #vrJoystick {
                width: 145px;
                height: 145px;
            }

            #vrStick {
                width: 62px;
                height: 62px;
            }

            #vrJumpButton {
                right: 12px;
                bottom: 18px;
                width: 145px;
                height: 145px;
                font-size: 19px;
            }

            #vrButtons {
                right: 12px;
                bottom: 174px;
                gap: 6px;
            }

            .vrActionButton {
                width: 55px;
                height: 50px;
                font-size: 10px;
            }
        }
    `;

    document.head.appendChild(style);

    // ==========================================
    // INTERFACE
    // ==========================================

    const hud = document.createElement("div");
    hud.id = "vrMobile";

    hud.innerHTML = `
        <div id="vrJoystickArea">
            <div id="vrJoystick">
                <div id="vrStick"></div>
            </div>
        </div>

        <div id="vrCameraArea"></div>

        <div id="vrButtons">
            <button type="button"
                class="vrActionButton"
                data-action="shoot">
                Z<br>SHOOT
            </button>

            <button type="button"
                class="vrActionButton"
                data-action="cancel">
                X<br>CLOSE
            </button>

            <button type="button"
                class="vrActionButton"
                data-action="menu">
                C<br>MENU
            </button>
        </div>

        <button type="button" id="vrJumpButton">
            JUMP
        </button>
    `;

    document.body.appendChild(hud);

    const joystick = document.getElementById("vrJoystick");
    const stick = document.getElementById("vrStick");
    const cameraArea = document.getElementById("vrCameraArea");
    const jumpButton = document.getElementById("vrJumpButton");

// ==========================================
// MENU / CAMERA TOUCH PRIORITY
// ==========================================

function updateCameraTouch() {
    const menuIsOpen =
        typeof menuOpen !== "undefined" && menuOpen;

    cameraArea.style.pointerEvents =
        menuIsOpen ? "none" : "auto";

    if (menuIsOpen) {
        cameraPointer = null;
    }
}

// Detect menu opening and closing.
const gameMenu = document.getElementById("gameMenu");

if (gameMenu) {
    const menuObserver = new MutationObserver(() => {
        updateCameraTouch();
    });

    menuObserver.observe(gameMenu, {
        attributes: true,
        attributeFilter: ["style"]
    });
}

// Also check whenever the menu state changes.
document.addEventListener("pointerdown", () => {
    updateCameraTouch();
}, true);

    // ==========================================
    // DEVICE SELECTION
    // ==========================================

    function updateVisibility() {
        hud.style.display =
            deviceMode === "mobile" && gameActive
                ? "block"
                : "none";

        if (hud.style.display === "none") {
            resetJoystick();
            cameraPointer = null;
        }
    }

    window.addEventListener("voidrun:device-selected", event => {
        deviceMode = event.detail.mode;
        updateVisibility();
        console.log("VOIDRUN DEVICE:", deviceMode);
    });

    window.addEventListener("voidrun:new-game", () => {
        gameActive = true;
        updateVisibility();
    });

    window.addEventListener("voidrun:continue-game", () => {
        gameActive = true;
        updateVisibility();
    });

    window.addEventListener("voidrun:show-menu", () => {
        gameActive = false;
        updateVisibility();
    });

    // ==========================================
    // BUTTON ACTIONS
    // ==========================================

    function pressButton(action, button) {
        button.classList.add("vrPressed");

        console.log("MOBILE BUTTON:", action);

        try {
            switch (action) {
                case "jump":
                    if (typeof jump === "function") jump();
                    break;

                case "shoot":
                    if (typeof shoot === "function") shoot();
                    break;

                case "cancel":
                    if (
                        typeof menuOpen !== "undefined" &&
                        menuOpen &&
                        typeof cancelAction === "function"
                    ) {
                        cancelAction();
                    }
                    break;

                case "menu":
                    if (
                        typeof menuOpen !== "undefined" &&
                        !menuOpen &&
                        typeof toggleMenu === "function"
                    ) {
                        toggleMenu();
                    }
                    break;
            }
        } catch (error) {
            console.error("MOBILE BUTTON ERROR:", action, error);
        }

        setTimeout(() => {
            button.classList.remove("vrPressed");
        }, 120);
    }

    hud.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
            pressButton(button.dataset.action, button);
        });

        button.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
        });

        button.addEventListener("contextmenu", event => {
            event.preventDefault();
        });
    });

    jumpButton.addEventListener("pointerdown", event => {
        event.preventDefault();
        event.stopPropagation();
        pressButton("jump", jumpButton);
    });

    jumpButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
    });

    // ==========================================
    // CAMERA CONTROL
    // ==========================================

    let cameraPointer = null;
    let lastX = 0;
    let lastY = 0;

    cameraArea.addEventListener("pointerdown", event => {
        if (!running || paused) return;

        cameraPointer = event.pointerId;
        lastX = event.clientX;
        lastY = event.clientY;

        cameraArea.setPointerCapture(event.pointerId);
    });

    cameraArea.addEventListener("pointermove", event => {
        if (event.pointerId !== cameraPointer) return;
        if (!running || paused) return;

        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;

        yaw -= dx * 0.008;

        pitch = THREE.MathUtils.clamp(
            pitch + dy * 0.008,
            -0.5,
            0.85
        );

        lastX = event.clientX;
        lastY = event.clientY;
    });

    function stopCamera(event) {
        if (event.pointerId === cameraPointer) {
            cameraPointer = null;
        }
    }

    cameraArea.addEventListener("pointerup", stopCamera);
    cameraArea.addEventListener("pointercancel", stopCamera);

    // ==========================================
    // VIRTUAL JOYSTICK
    // ==========================================

    let joystickPointer = null;

    function resetJoystick() {
        keys.w = false;
        keys.a = false;
        keys.s = false;
        keys.d = false;

        stick.style.left = "50%";
        stick.style.top = "50%";
    }

    joystick.addEventListener("pointerdown", event => {
        if (!running || paused) return;

        event.preventDefault();

        joystickPointer = event.pointerId;
        joystick.setPointerCapture(event.pointerId);

        updateJoystick(event);
    });

    joystick.addEventListener("pointermove", event => {
        if (event.pointerId !== joystickPointer) return;
        updateJoystick(event);
    });

    function updateJoystick(event) {
        if (!running || paused) {
            resetJoystick();
            return;
        }

        const rect = joystick.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        let dx = event.clientX - centerX;
        let dy = event.clientY - centerY;

        const radius = rect.width * 0.4;
        const distance = Math.hypot(dx, dy);

        if (distance > radius) {
            dx = dx / distance * radius;
            dy = dy / distance * radius;
        }

        stick.style.left = `calc(50% + ${dx}px)`;
        stick.style.top = `calc(50% + ${dy}px)`;

        const threshold = 12;

        keys.w = dy < -threshold;
        keys.s = dy > threshold;
        keys.a = dx < -threshold;
        keys.d = dx > threshold;
    }

    function releaseJoystick(event) {
        if (event.pointerId !== joystickPointer) return;

        joystickPointer = null;
        resetJoystick();
    }

    joystick.addEventListener("pointerup", releaseJoystick);
    joystick.addEventListener("pointercancel", releaseJoystick);

    // ==========================================
    // PUBLIC API
    // ==========================================

    window.VoidRunMobileControls = {
        show() {
            gameActive = true;
            updateVisibility();
        },

        hide() {
            gameActive = false;
            updateVisibility();
        },

        reset() {
            resetJoystick();
        }
    };

    console.log("VOIDRUN MOBILE CONTROLS V4 READY.");
})();
