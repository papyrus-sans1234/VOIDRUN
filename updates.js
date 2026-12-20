
/*
==================================================
VOIDRUN: FRACTURED REALITY
UPDATES.JS
Central expansion hub for new game systems.
==================================================

Current systems:
1. Enemy ranged attacks
2. Fracture Guardian projectile patterns

Future systems can be added here without editing
the original script.js.
*/

(() => {

    // ==========================================
    // UPDATE SYSTEM
    // ==========================================

    const Updates = {
        version: "1.0",
        name: "VOIDRUN EXPANSION SYSTEM"
    };

    // ==========================================
    // ENEMY PROJECTILES
    // ==========================================

    const enemyProjectiles = [];

    function createEnemyProjectile(enemy, angleOffset = 0) {

        const boss = enemy.boss;

        const color = boss ? 0xb52dff : 0xff7045;

        const radius = boss ? 0.48 : 0.22;

        const material = new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 3,
            roughness: 0.2
        });

        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 12, 12),
            material
        );

        const origin = enemy.group.position.clone();

        origin.y += enemy.size * 1.2;

        mesh.position.copy(origin);

        scene.add(mesh);

        const target = player.position.clone();

        target.y += 1.2;

        const direction = target.sub(origin).normalize();

        direction.applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            angleOffset
        );

        enemyProjectiles.push({
            mesh,
            direction,
            speed: boss ? 17 : 13,
            damage: boss ? 15 : 8 + wave * 0.5,
            life: 5,
            radius
        });
    }

    // ==========================================
    // ENEMY ATTACK AI
    // ==========================================

    function updateEnemyAttacks(dt) {

        for (const enemy of enemies) {

            const distance = enemy.group.position.distanceTo(
                player.position
            );

            if (enemy.rangedCooldown === undefined) {
                enemy.rangedCooldown = Math.random() * 1.5 + 0.5;
            }

            enemy.rangedCooldown -= dt;

            // Keep ranged attacks within a sensible distance.
            if (distance < 4 || distance > 38) continue;

            if (enemy.rangedCooldown > 0) continue;

            if (enemy.boss) {

                // FRACTURE GUARDIAN:
                // Three projectiles in a spread pattern.

                createEnemyProjectile(enemy, -0.24);
                createEnemyProjectile(enemy, 0);
                createEnemyProjectile(enemy, 0.24);

                enemy.rangedCooldown = 2.0;

            } else {

                // NORMAL ENEMIES:
                // One aimed energy projectile.

                createEnemyProjectile(enemy);

                enemy.rangedCooldown = 2.8;
            }
        }
    }

    // ==========================================
    // PROJECTILE MOVEMENT AND COLLISION
    // ==========================================

    function updateEnemyProjectiles(dt) {

        for (const projectile of [...enemyProjectiles]) {

            projectile.life -= dt;

            projectile.mesh.position.addScaledVector(
                projectile.direction,
                projectile.speed * dt
            );

            // Small rotation for visual movement.
            projectile.mesh.rotation.x += dt * 4;
            projectile.mesh.rotation.y += dt * 5;

            const distance = projectile.mesh.position.distanceTo(
                player.position.clone().add(
                    new THREE.Vector3(0, 1.2, 0)
                )
            );

            if (distance < projectile.radius + 0.65) {

                takeDamage(projectile.damage);

                removeProjectile(projectile);
                continue;
            }

            if (projectile.life <= 0) {
                removeProjectile(projectile);
            }
        }
    }

    function removeProjectile(projectile) {

        scene.remove(projectile.mesh);

        const index = enemyProjectiles.indexOf(projectile);

        if (index !== -1) {
            enemyProjectiles.splice(index, 1);
        }
    }

    // ==========================================
    // CONNECT TO EXISTING GAME LOOP
    // ==========================================

    const originalUpdateEnemies = updateEnemies;

    updateEnemies = function(dt) {

        // Preserve the original enemy movement and melee AI.
        originalUpdateEnemies(dt);

        // Add the new ranged combat system.
        updateEnemyAttacks(dt);

        updateEnemyProjectiles(dt);
    };

    // ==========================================
    // PUBLIC UPDATE API
    // ==========================================

    Updates.getProjectileCount = function() {
        return enemyProjectiles.length;
    };

    Updates.clearProjectiles = function() {

        for (const projectile of [...enemyProjectiles]) {
            removeProjectile(projectile);
        }

    };

    window.Updates = Updates;

    console.log(
        "VOIDRUN UPDATES.JS LOADED",
        Updates.version
    );

})();
