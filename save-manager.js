// VOIDRUN - SINGLE SAVE MANAGER

(() => {
    const SAVE_KEY = "VOIDRUN_SAVE_DATA";

    window.VoidRunSave = {

        // Save current game data
        save(data) {
            if (!data || typeof data !== "object") {
                console.error("VOIDRUN: Invalid save data.");
                return false;
            }

            try {
                const saveData = {
                    version: 1,
                    savedAt: Date.now(),
                    data: data
                };

                localStorage.setItem(
                    SAVE_KEY,
                    JSON.stringify(saveData)
                );

                console.log("VOIDRUN: Game saved.");
                return true;

            } catch (error) {
                console.error("VOIDRUN: Save failed.", error);
                return false;
            }
        },

        // Load saved game data
        load() {
            try {
                const raw = localStorage.getItem(SAVE_KEY);

                if (!raw) return null;

                const saveData = JSON.parse(raw);

                if (
                    !saveData ||
                    saveData.version !== 1 ||
                    !saveData.data
                ) {
                    return null;
                }

                return saveData.data;

            } catch (error) {
                console.error("VOIDRUN: Save corrupted.", error);
                return null;
            }
        },

        // Check whether a save exists
        exists() {
            return this.load() !== null;
        },

        // Delete the current save
        clear() {
            localStorage.removeItem(SAVE_KEY);
            console.log("VOIDRUN: Save deleted.");
        }
    };

})();