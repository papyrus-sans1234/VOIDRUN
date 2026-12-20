
/* =====================================
   VOIDRUN: FUN SYSTEM
   File: fun.js
   ===================================== */

const Fun = (() => {

    let scene = null;
    let player = null;

    let shards = 0;
    let shardDrops = [];

    let collectDistance = 2.2;
    let shardValue = 1;

    let onShardChange = () => {};
    let onMessage = () => {};

    // ---------- INITIALIZATION ----------

    function init(options = {}) {
        scene = options.scene;
        player = options.player;

        onShardChange = options.onShardChange || (() => {});
        onMessage = options.onMessage || (() => {});

        console.log("VOIDRUN FUN SYSTEM ONLINE");
    }

    // ---------- SHARD DROPPING ----------

    function dropShards(position, amount = 1) {
        if (!scene || !position || !window.THREE) return;

        for (let i = 0; i < amount; i++) {

            const geometry = new THREE.OctahedronGeometry(0.22);
            const material = new THREE.MeshStandardMaterial({
                color: 0x00ffff,
                emissive: 0x007777,
                metalness: 0.6,
                roughness: 0.2
            });

            const shard = new THREE.Mesh(geometry, material);

            shard.position.copy(position);
            shard.position.x += (Math.random() - 0.5) * 1.5;
            shard.position.z += (Math.random() - 0.5) * 1.5;
            shard.position.y += 0.5 + Math.random();

            scene.add(shard);

            shardDrops.push({
                mesh: shard,
                baseY: shard.position.y,
                age: Math.random() * 10
            });
        }
    }

    // ---------- SHARD COLLECTION ----------

    function update(delta = 0.016) {
        if (!player) return;

        for (let i = shardDrops.length - 1; i >= 0; i--) {

            const drop = shardDrops[i];
            const mesh = drop.mesh;

            drop.age += delta;

            mesh.rotation.y += delta * 2;
            mesh.rotation.x += delta;
            mesh.position.y = drop.baseY + Math.sin(drop.age * 2) * 0.15;

            const distance = player.position.distanceTo(mesh.position);

            if (distance < collectDistance) {

                shards += shardValue;

                scene.remove(mesh);
                mesh.geometry.dispose();
                mesh.material.dispose();

                shardDrops.splice(i, 1);

                onShardChange(shards);
                onMessage("+1 SHARD");

            }
        }
    }

    // ---------- SHARD DATA ----------

    function getShards() {
        return shards;
    }

    function addShards(amount) {
        shards += amount;
        onShardChange(shards);
        onMessage("+" + amount + " SHARDS");
    }

    // ---------- FUTURE FUN FEATURES ----------

    function secretMessage(message) {
        onMessage(message);
    }

    function chaosEvent() {
        const events = [
            "THE VOID IS WATCHING.",
            "UNKNOWN SOUL DETECTED.",
            "REALITY INSTABILITY: 12%",
            "SOMETHING HAS CHANGED.",
            "YOU WERE NOT SUPPOSED TO FIND THIS."
        ];

        const message = events[
            Math.floor(Math.random() * events.length)
        ];

        onMessage(message);
    }

    return {
        init,
        update,
        dropShards,
        getShards,
        addShards,
        secretMessage,
        chaosEvent
    };

})();

window.Fun = Fun;
