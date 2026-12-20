
// ==========================================
// VOIDRUN - VOID MENU
// ==========================================

(() => {
    const menu = document.getElementById("gameMenu");

    if (!menu) {
        console.error("VOID MENU: #gameMenu was not found.");
        return;
    }

    let activeTab = "inventory";

    const tabs = [
        ["inventory", "INVENTORY"],
        ["weapons", "WEAPONS"],
        ["cheats", "CHEATS"],
        ["abilities", "ABILITIES"],
        ["stats", "STATS"],
        ["soundtrack", "SOUNDTRACK"],
        ["spawner", "SPAWNER"],
        ["settings", "SETTINGS"]
    ];

    const cheatList = [
        ["1111", "FULL RESTORATION", "Restore all HP"],
        ["2222", "WEAPON OVERDRIVE", "+50 damage"],
        ["3333", "PHASE ENGINE", "+3 movement speed"],
        ["4444", "SHARD CACHE", "+100 shards"],
        ["5555", "ENEMY PURGE", "Remove all enemies"],
        ["7777", "GOD MODE", "Toggle invulnerability"],
        ["8888", "FRACTURE GUARDIAN", "Summon a guardian"]
    ];

    // RESET THE MENU TO ITS DEFAULT STATE
    function resetMenu() {
        activeTab = "inventory";
        refresh();
    }

    function openMenu() {
        if (!running || upgradeOpen || menuOpen) return;

        // Completely reset before opening.
        resetMenu();

        menuOpen = true;
        paused = true;
        menu.style.display = "flex";

        document.exitPointerLock?.();
    }

    function closeMenu() {
        if (!menuOpen) return;

        menuOpen = false;
        paused = false;
        menu.style.display = "none";
    }

    function renderTabs() {
        return tabs.map(([id, name]) => `
            <button class="voidTab ${activeTab === id ? "active" : ""}"
                    data-tab="${id}">
                ${name}
            </button>
        `).join("");
    }

    function renderCheats() {
        return cheatList.map(([code, name, description]) => `
            <button class="voidItem voidCheat"
                    data-cheat-code="${code}">
                <strong>${name}</strong>
                <span>${description}</span>
                <small>CODE: ${code}</small>
            </button>
        `).join("");
    }

    function renderContent() {
        switch (activeTab) {
            case "inventory":
                return `
                    <h2>INVENTORY</h2>
                    <p>Shards: ${shards}</p>
                    ${Object.entries(inventory || {}).map(([name, amount]) => `
                        <div class="voidItem">${name}: ${amount}</div>
                    `).join("")}
                `;

            case "weapons":
                return `
                    <h2>WEAPONS</h2>
                    <div class="voidItem">Current Damage: ${damage}</div>
                `;

            case "cheats":
                return `
                    <h2>CHEAT TERMINAL</h2>
                    <p>Select a cheat to activate it immediately.</p>
                    ${renderCheats()}
                `;

            case "abilities":
                return `
                    <h2>ABILITIES</h2>
                    <div class="voidItem">Movement Speed: ${speed}</div>
                    <div class="voidItem">Jump Velocity: ${jumpVelocity}</div>
                `;

            case "stats":
                return `
                    <h2>PLAYER STATISTICS</h2>
                    <div class="voidItem">HP: ${health} / ${maxHealth}</div>
                    <div class="voidItem">Level: ${level}</div>
                    <div class="voidItem">XP: ${xp} / ${nextXP}</div>
                    <div class="voidItem">Wave: ${wave}</div>
                    <div class="voidItem">Kills: ${kills}</div>
                    <div class="voidItem">Enemies: ${enemies.length}</div>
                    <div class="voidItem">Game Time: ${Math.floor(gameTime)}s</div>
                `;

            case "soundtrack":
                return `
                    <h2>SOUNDTRACK</h2>
                    <div class="voidItem">VOIDRUN Soundtrack</div>
                    <p>Soundtrack controls are managed by the game.</p>
                `;

            case "spawner":
                return `
                    <h2>SPAWNER</h2>
                    <button class="voidItem" data-action="spawn">
                        SPAWN ENEMY
                    </button>
                `;

            case "settings":
                return `
                    <h2>SETTINGS</h2>
                    <button class="voidItem" data-action="close">
                        RESUME GAME
                    </button>
                `;

            default:
                return `<h2>UNKNOWN TAB</h2>`;
        }
    }

    function refresh() {
        menu.innerHTML = `
            <div class="voidMenuPanel">
                <header class="voidMenuHeader">
                    <h1>VOID MENU</h1>
                    <button data-action="close">CLOSE</button>
                </header>

                <nav class="voidTabs">
                    ${renderTabs()}
                </nav>

                <main class="voidContent">
                    ${renderContent()}
                </main>
            </div>
        `;
    }

    menu.addEventListener("click", event => {
        const tabButton = event.target.closest("[data-tab]");

        if (tabButton) {
            activeTab = tabButton.dataset.tab;
            refresh();
            return;
        }

        const cheatButton = event.target.closest("[data-cheat-code]");

        if (cheatButton) {
            const code = cheatButton.dataset.cheatCode;

            closeMenu();

            if (window.CheatCodes &&
                typeof window.CheatCodes.activate === "function") {

                window.CheatCodes.activate(code);

            } else {
                console.error(
                    "CHEAT ERROR: CheatCodes.activate() is missing."
                );
            }

            return;
        }

        const actionButton = event.target.closest("[data-action]");

        if (actionButton) {
            const action = actionButton.dataset.action;

            if (action === "close") {
                closeMenu();
            }

            if (action === "spawn") {
                closeMenu();

                if (typeof createEnemy === "function") {
                    createEnemy();
                } else {
                    console.error("SPAWNER: createEnemy() is missing.");
                }
            }
        }
    });

    window.toggleMenu = function () {
        if (menuOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    };

    window.openVoidMenu = openMenu;
    window.closeVoidMenu = closeMenu;

    menu.style.display = "none";

    console.log("VOID MENU loaded.");
})();
