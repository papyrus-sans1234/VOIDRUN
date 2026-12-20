
// ==========================================
// VOIDRUN - MAIN MENU + DEVICE SELECTION
// ==========================================

(() => {
    if (window.VoidRunStartMenuLoaded) return;
    window.VoidRunStartMenuLoaded = true;

    const style = document.createElement("style");

    style.textContent = `
        #voidMainMenu {
            position: fixed;
            inset: 0;
            z-index: 99999;
            background: #080808;
            color: white;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: Arial, sans-serif;
            text-align: center;
            overflow-y: auto;
        }

        #voidMainMenu h1 {
            font-size: clamp(38px, 8vw, 64px);
            letter-spacing: 8px;
            margin: 0 0 5px;
        }

        #voidMainMenu .subtitle {
            color: #888;
            letter-spacing: 5px;
            margin-bottom: 35px;
        }

        .voidMenuButton {
            width: 260px;
            max-width: 85vw;
            padding: 16px;
            margin: 7px;
            background: #171717;
            color: white;
            border: 1px solid #444;
            font-size: 17px;
            cursor: pointer;
            touch-action: manipulation;
        }

        .voidMenuButton:hover {
            background: white;
            color: black;
        }

        .voidMenuButton:disabled {
            opacity: 0.3;
            cursor: not-allowed;
        }

        .voidMenuPage {
            display: none;
            text-align: center;
            line-height: 1.7;
            color: #ccc;
        }

        .voidMenuPage h2 {
            color: white;
            letter-spacing: 3px;
        }

        .voidDeviceDescription {
            color: #888;
            font-size: 13px;
            margin: 0 auto 12px;
            max-width: 280px;
        }
    `;

    document.head.appendChild(style);

    const menu = document.createElement("div");
    menu.id = "voidMainMenu";

    menu.innerHTML = `
        <h1>VOIDRUN</h1>
        <div class="subtitle">FRACTURED REALITY</div>

        <div id="voidMainButtons">
            <button class="voidMenuButton" id="voidNewGame">
                NEW GAME
            </button>

            <button class="voidMenuButton" id="voidContinue">
                CONTINUE
            </button>

            <button class="voidMenuButton" id="voidControlsButton">
                CONTROLS
            </button>
        </div>

        <div id="voidDevicePage" class="voidMenuPage">
            <h2>SELECT DEVICE</h2>

            <p>How are you playing VOIDRUN?</p>

            <button class="voidMenuButton" id="voidPC">
                PC / KEYBOARD
            </button>
            <p class="voidDeviceDescription">
                Keyboard movement and mouse camera.
            </p>

            <button class="voidMenuButton" id="voidMobile">
                MOBILE / TOUCH
            </button>
            <p class="voidDeviceDescription">
                Virtual joystick and touch buttons.
            </p>

            <button class="voidMenuButton" id="voidDeviceBack">
                BACK
            </button>
        </div>

        <div id="voidControls" class="voidMenuPage">
            <h2>CONTROLS</h2>
            <p>WASD - Movement</p>
            <p>Mouse - Camera</p>
            <p>SPACE - Jump</p>
            <p>E - Shoot</p>
            <p>Z - Interact</p>
            <p>X - Cancel / Close</p>
            <p>C - Open Menu</p>

            <button class="voidMenuButton" id="voidBackButton">
                BACK
            </button>
        </div>
    `;

    document.body.appendChild(menu);

    const mainButtons =
        document.getElementById("voidMainButtons");

    const devicePage =
        document.getElementById("voidDevicePage");

    const controlsPage =
        document.getElementById("voidControls");

    const continueButton =
        document.getElementById("voidContinue");

    let pendingAction = null;

    function updateContinueButton() {
        continueButton.disabled =
            !window.VoidRunSave ||
            !window.VoidRunSave.exists();
    }

    function showPage(page) {
        mainButtons.style.display = "none";
        devicePage.style.display = "none";
        controlsPage.style.display = "none";

        page.style.display = "block";
    }

    function returnToMain() {
        devicePage.style.display = "none";
        controlsPage.style.display = "none";
        mainButtons.style.display = "block";

        pendingAction = null;
    }

    function selectDevice(mode) {
        window.VoidRunDeviceMode = mode;

        window.dispatchEvent(
            new CustomEvent("voidrun:device-selected", {
                detail: { mode }
            })
        );

        menu.style.display = "none";

        if (pendingAction === "new") {
            if (window.VoidRunSave) {
                window.VoidRunSave.clear();
            }

            window.dispatchEvent(
                new CustomEvent("voidrun:new-game")
            );
        }

        if (pendingAction === "continue") {
            const savedData = window.VoidRunSave?.load();

            if (!savedData) {
                menu.style.display = "flex";
                updateContinueButton();
                return;
            }

            window.dispatchEvent(
                new CustomEvent("voidrun:continue-game", {
                    detail: savedData
                })
            );
        }

        pendingAction = null;
    }

    // NEW GAME
    document.getElementById("voidNewGame")
        .addEventListener("click", () => {
            pendingAction = "new";
            showPage(devicePage);
        });

    // CONTINUE
    continueButton.addEventListener("click", () => {
        if (!window.VoidRunSave) return;

        const savedData = window.VoidRunSave.load();

        if (!savedData) {
            updateContinueButton();
            return;
        }

        pendingAction = "continue";
        showPage(devicePage);
    });

    // DEVICE SELECTION
    document.getElementById("voidPC")
        .addEventListener("click", () => {
            selectDevice("pc");
        });

    document.getElementById("voidMobile")
        .addEventListener("click", () => {
            selectDevice("mobile");
        });

    // CONTROLS
    document.getElementById("voidControlsButton")
        .addEventListener("click", () => {
            showPage(controlsPage);
        });

    // BACK BUTTONS
    document.getElementById("voidBackButton")
        .addEventListener("click", returnToMain);

    document.getElementById("voidDeviceBack")
        .addEventListener("click", returnToMain);

    // RETURN TO TITLE SCREEN
    window.addEventListener("voidrun:show-menu", () => {
        menu.style.display = "flex";
        returnToMain();
        updateContinueButton();
    });

    updateContinueButton();

    console.log("VOIDRUN MAIN MENU READY.");
})();
