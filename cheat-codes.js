/*
==================================================
VOIDRUN: FRACTURED REALITY
CHEAT CODES SYSTEM
==================================================
*/

(() => {

    let input = "";
    let inputTimer = null;
    let godMode = false;

    // ==========================================
    // CHEAT NOTIFICATION
    // ==========================================

    const notification = document.createElement("div");

    notification.style.cssText = `
        position: fixed;
        top: 15%;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(10, 15, 35, 0.95);
        border: 2px solid #55dfff;
        color: #ffffff;
        padding: 14px 24px;
        border-radius: 10px;
        font-family: monospace;
        font-size: 15px;
        text-align: center;
        z-index: 99999;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.2s;
        box-shadow: 0 0 20px #168cff66;
    `;

    document.body.appendChild(notification);

    function announce(message) {
        notification.textContent = "CHEAT ACTIVATED:\n" + message;
        notification.style.whiteSpace = "pre-line";
        notification.style.opacity = "1";

        clearTimeout(notification.hideTimer);

        notification.hideTimer = setTimeout(() => {
            notification.style.opacity = "0";
        }, 2500);
    }

    // ==========================================
    // CHEAT CODES
    // ==========================================

    const cheats = {

        "1111": {
            name: "FULL RESTORATION",
            activate() {
                health = maxHealth;
            }
        },

        "2222": {
            name: "WEAPON OVERDRIVE",
            activate() {
                damage += 50;
            }
        },

        "3333": {
            name: "PHASE ENGINE",
            activate() {
                speed += 3;
            }
        },

        "4444": {
            name: "SHARD CACHE",
            activate() {
                shards += 100;
                inventory["Energy Shard"] = shards;
            }
        },

        "5555": {
            name: "ENEMY PURGE",
            activate() {
                for (const enemy of [...enemies]) {
                    damageEnemy(enemy, enemy.hp + 1);
                }
            }
        },

        "7777": {
            name: "GOD MODE",
            activate() {
                godMode = !godMode;

                if (godMode) {
                    takeDamage = function(amount) {
                        if (!running || paused) return;
                    };
                } else {
                    takeDamage = originalTakeDamage;
                }

                announce(
                    godMode ? "GOD MODE ENABLED" :
                    "GOD MODE DISABLED"
                );

                return true;
            }
        },

        "8888": {
            name: "FRACTURE GUARDIAN SUMMON",
            activate() {
                createEnemy(true);
            }
        }

    };

    // ==========================================
    // GOD MODE BACKUP
    // ==========================================

    const originalTakeDamage = takeDamage;

    // ==========================================
    // CHEAT HELP
    // ==========================================

    function showCheatList() {
        notification.innerHTML = `
            <strong>VOIDRUN CHEAT CODES</strong><br><br>
            1111 - Full Restoration<br>
            2222 - Weapon Overdrive<br>
            3333 - Phase Engine<br>
            4444 - Shard Cache<br>
            5555 - Enemy Purge<br>
            7777 - God Mode Toggle<br>
            8888 - Guardian Summon
        `;

        notification.style.whiteSpace = "normal";
        notification.style.opacity = "1";

        clearTimeout(notification.hideTimer);

        notification.hideTimer = setTimeout(() => {
            notification.style.opacity = "0";
        }, 6000);
    }

    // ==========================================
    // CODE ACTIVATION
    // ==========================================

    function activateCode(code) {

        if (code === "0000") {
            showCheatList();
            return;
        }

        const cheat = cheats[code];

        if (!cheat) return;

        const handled = cheat.activate();

        if (handled !== true) {
            announce(cheat.name);
        }

        console.log("[VOIDRUN CHEAT]", code, cheat.name);
    }

    // ==========================================
    // NUMBER INPUT
    // ==========================================

    document.addEventListener("keydown", event => {

        if (!running || paused) return;
        if (!/^[0-9]$/.test(event.key)) return;

        event.preventDefault();

        input += event.key;

        if (input.length > 4) {
            input = input.slice(-4);
        }

        clearTimeout(inputTimer);

        if (input.length === 4) {
            activateCode(input);
            input = "";
        } else {
            inputTimer = setTimeout(() => {
                input = "";
            }, 1800);
        }

    });

    // ==========================================
    // PUBLIC API
    // ==========================================

    window.CheatCodes = {

        reset() {
            input = "";
            clearTimeout(inputTimer);
        },

        activate(code) {
            activateCode(String(code));
        },

        isGodModeActive() {
            return godMode;
        }

    };

    console.log("VOIDRUN CHEAT SYSTEM READY.");

})();