
if (!window.THREE) {
  document.getElementById("message").textContent =
    "THREE.JS FAILED TO LOAD. CHECK INTERNET.";
  throw new Error("Three.js unavailable");
}

// =====================================
// INITIALIZATION
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10182e);
scene.fog = new THREE.Fog(0x10182e, 45, 180);

const camera = new THREE.PerspectiveCamera(
  70, innerWidth / innerHeight, 0.1, 400
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9bcaff, 0x252039, 1.8));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(30, 60, 30);
scene.add(sun);

const clock = new THREE.Clock();

// =====================================
// GAME STATE
// =====================================

const keys = {};

let running = false;
let paused = false;
let menuOpen = false;
let upgradeOpen = false;

let yaw = 0;
let pitch = 0.18;

let wave = 1;
let level = 1;
let xp = 0;
let nextXP = 100;

let shards = 0;
let kills = 0;

let health = 100;
let maxHealth = 100;

let damage = 25;
let speed = 8;

let jumpVelocity = 0;
let shootCooldown = 0;
let spawnBreak = 0;
let toastTimer = 0;
let gameTime = 0;

let enemies = [];
let pickups = [];
let bullets = [];
let effects = [];

const inventory = {
  "Void Pistol": 1,
  "Energy Shard": 0
};

// =====================================
// HELPERS
// =====================================

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function makeBox(x, y, z, sx, sy, sz, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85
    })
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// =====================================
// WORLD
// =====================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(250, 250),
  new THREE.MeshStandardMaterial({
    color: 0x303b52,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(
  250, 100, 0x5479a5, 0x364765
);
grid.position.y = 0.01;
scene.add(grid);

function makeWorld() {
  for (let i = 0; i < 65; i++) {
    const x = random(-100, 100);
    const z = random(-100, 100);

    if (Math.hypot(x, z) < 15) continue;

    const h = random(3, 13);

    const rock = makeBox(
      x, h / 2, z,
      random(2, 5), h, random(2, 5),
      Math.random() > 0.5 ? 0x53617b : 0x343e59
    );

    rock.rotation.y = random(0, Math.PI);
  }

  for (let i = 0; i < 45; i++) {
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(random(1, 2.5)),
      new THREE.MeshStandardMaterial({
        color: Math.random() > 0.5 ? 0x30baff : 0x9d51ff,
        emissive: 0x263caa,
        emissiveIntensity: 1.5
      })
    );

    crystal.position.set(
      random(-95, 95),
      random(4, 12),
      random(-95, 95)
    );

    crystal.rotation.set(
      random(0, 3),
      random(0, 3),
      random(0, 3)
    );

    scene.add(crystal);
  }

  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    const x = Math.cos(angle) * 75;
    const z = Math.sin(angle) * 75;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(7, 0.4, 12, 40),
      new THREE.MeshStandardMaterial({
        color: 0x38baff,
        emissive: 0x086aff,
        emissiveIntensity: 2
      })
    );

    ring.position.set(x, 8, z);
    scene.add(ring);

    makeBox(x, 4, z, 1, 8, 1, 0x516d9b);
  }
}

makeWorld();

// =====================================
// PLAYER
// =====================================

const player = new THREE.Group();
scene.add(player);

const body = new THREE.Group();

const bodyMat = new THREE.MeshStandardMaterial({
  color: 0x28aaff,
  roughness: 0.45,
  emissive: 0x063b75,
  emissiveIntensity: 0.3
});

const torso = new THREE.Mesh(
  new THREE.CylinderGeometry(0.48, 0.58, 1.1, 12),
  bodyMat
);
torso.position.y = 1.3;
body.add(torso);

const upper = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 12, 10),
  bodyMat
);
upper.position.y = 1.85;
body.add(upper);

const lower = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 12, 10),
  bodyMat
);
lower.position.y = 0.75;
body.add(lower);

player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.42, 16, 12),
  new THREE.MeshStandardMaterial({ color: 0xe1edff })
);
head.position.y = 2.35;
player.add(head);

const eyeMat = new THREE.MeshBasicMaterial({ color: 0x152b65 });

for (const i of [-1, 1]) {
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    eyeMat
  );

  eye.position.set(i * 0.16, 2.4, -0.37);
  player.add(eye);
}

// Starting gun
const gun = new THREE.Group();

const gunMat = new THREE.MeshStandardMaterial({
  color: 0x8ceaff,
  emissive: 0x268bff,
  emissiveIntensity: 1.5,
  metalness: 0.6,
  roughness: 0.3
});

const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.22, 0.22, 0.8),
  gunMat
);
gun.add(gunBody);

const barrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07, 0.07, 0.65, 10),
  gunMat
);
barrel.rotation.x = Math.PI / 2;
barrel.position.z = -0.62;
gun.add(barrel);

const grip = new THREE.Mesh(
  new THREE.BoxGeometry(0.14, 0.3, 0.2),
  new THREE.MeshStandardMaterial({ color: 0x293b5c })
);
grip.position.set(0, -0.22, 0.12);
gun.add(grip);

gun.position.set(0.65, 1.35, -0.65);
player.add(gun);

const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.7, 20),
  new THREE.MeshBasicMaterial({
    color: 0x050b20,
    transparent: true,
    opacity: 0.5
  })
);

shadow.rotation.x = -Math.PI / 2;
shadow.position.y = 0.025;
player.add(shadow);

player.position.set(0, 0, 0);

// =====================================
// CAMERA
// =====================================

function updateCamera(dt) {
  const target = new THREE.Vector3(
    player.position.x,
    player.position.y + 2,
    player.position.z
  );

  const distance = 7;

  const offset = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch) * distance,
    Math.sin(pitch) * distance + 2,
    Math.cos(yaw) * Math.cos(pitch) * distance
  );

  camera.position.lerp(
    target.clone().add(offset),
    1 - Math.pow(0.001, dt)
  );

  camera.lookAt(target);
}

camera.position.set(0, 5, 10);
camera.lookAt(0, 1, 0);

// =====================================
// INPUT
// =====================================

document.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();

  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    e.preventDefault();
  }

  keys[key] = true;

  if (e.repeat) return;

  if (e.code === "Space") jump();

  if (key === "z" || key === "enter") interact();
  if (key === "x") cancelAction();
  if (key === "c") toggleMenu();
  if (key === "e") shoot();
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

document.querySelectorAll("[data-key]").forEach(btn => {
  const key = btn.dataset.key;

  btn.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[key] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
    btn.addEventListener(event, () => {
      keys[key] = false;
    });
  });
});

function actionButton(action) {
  if (action === "interact") interact();
  if (action === "shoot") shoot();
  if (action === "menu") toggleMenu();
  if (action === "cancel") cancelAction();
  if (action === "jump") jump();
}

document.querySelectorAll("[data-action]").forEach(btn => {
  btn.addEventListener("click", () => {
    actionButton(btn.dataset.action);
  });
});

document.getElementById("startButton").addEventListener("click", startGame);
document.getElementById("closeMenu").addEventListener("click", cancelAction);

renderer.domElement.addEventListener("click", () => {
  if (running && !paused && matchMedia("(pointer:fine)").matches) {
    renderer.domElement.requestPointerLock?.();
  }
});

document.addEventListener("mousemove", e => {
  if (document.pointerLockElement === renderer.domElement) {
    yaw -= e.movementX * 0.003;
    pitch = THREE.MathUtils.clamp(
      pitch + e.movementY * 0.003,
      -0.5, 0.85
    );
  }
});

renderer.domElement.addEventListener("contextmenu", e => e.preventDefault());

// Touch-drag camera control
let touchLook = null;

renderer.domElement.addEventListener("pointerdown", e => {
  if (e.pointerType === "touch") {
    touchLook = { x: e.clientX, y: e.clientY };
  }
});

renderer.domElement.addEventListener("pointermove", e => {
  if (e.pointerType === "touch" && touchLook && running && !paused) {
    yaw -= (e.clientX - touchLook.x) * 0.008;
    pitch = THREE.MathUtils.clamp(
      pitch + (e.clientY - touchLook.y) * 0.008,
      -0.5, 0.85
    );

    touchLook = { x: e.clientX, y: e.clientY };
  }
});

renderer.domElement.addEventListener("pointerup", () => {
  touchLook = null;
});

// =====================================
// MOVEMENT
// =====================================

function movePlayer(dt) {
  const forward = new THREE.Vector3(
    -Math.sin(yaw), 0, -Math.cos(yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(yaw), 0, -Math.sin(yaw)
  );

  const direction = new THREE.Vector3();

  if (keys.w) direction.add(forward);
  if (keys.s) direction.sub(forward);
  if (keys.d) direction.add(right);
  if (keys.a) direction.sub(right);

  if (direction.lengthSq() > 0) {
    direction.normalize();

    player.position.addScaledVector(direction, speed * dt);

    player.rotation.y = Math.atan2(
      -direction.x, -direction.z
    );
  }

  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -115, 115
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -115, 115
  );

  jumpVelocity -= 20 * dt;
  player.position.y += jumpVelocity * dt;

  if (player.position.y < 0) {
    player.position.y = 0;
    jumpVelocity = 0;
  }

  body.position.y = direction.lengthSq() > 0
    ? Math.sin(gameTime * 12) * 0.08
    : 0;
}

function jump() {
  if (running && !paused && player.position.y <= 0.01) {
    jumpVelocity = 9;
  }
}

// =====================================
// ENEMIES
// =====================================

function createEnemy(boss = false) {
  const group = new THREE.Group();

  const colors = [0xff496f, 0xff9a35, 0x55eaff, 0x9c69ff];
  const color = boss
    ? 0xb52dff
    : colors[Math.floor(random(0, colors.length))];

  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.45
  });

  const size = boss ? 2.8 : 1;

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(size, 1),
    mat
  );
  core.position.y = size;
  group.add(core);

  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(size * 0.22, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  eye.position.set(0, size * 1.1, -size * 0.8);
  group.add(eye);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(size * 1.3, 0.1, 8, 30),
    new THREE.MeshBasicMaterial({ color: 0x64caff })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = size;
  group.add(ring);

  const angle = random(0, Math.PI * 2);
  const distance = random(25, 45);

  group.position.set(
    player.position.x + Math.cos(angle) * distance,
    0,
    player.position.z + Math.sin(angle) * distance
  );

  scene.add(group);

  const hp = boss ? 500 + wave * 100 : 45 + wave * 12;

  enemies.push({
    group,
    core,
    ring,
    hp,
    maxHP: hp,
    damage: boss ? 20 : 7 + wave,
    speed: boss ? 3 : random(2, 4) + wave * 0.08,
    size,
    boss,
    attackCooldown: 0,
    phase: random(0, 6)
  });
}

function spawnWave() {
  const boss = wave % 5 === 0;
  const count = boss ? 1 : Math.min(4 + wave * 2, 35);

  for (let i = 0; i < count; i++) {
    createEnemy(boss);
  }

  showToast(boss ? "FRACTURE GUARDIAN" : "WAVE " + wave);
}

function damageEnemy(enemy, amount) {
  if (!enemy || enemy.hp <= 0) return;

  enemy.hp -= amount;
  enemy.core.material.emissiveIntensity = 2;

  setTimeout(() => {
    if (enemy.core) {
      enemy.core.material.emissiveIntensity = 0.45;
    }
  }, 90);

  if (enemy.hp <= 0) {
    const pos = enemy.group.position.clone();

    scene.remove(enemy.group);
    enemies = enemies.filter(e => e !== enemy);

    kills++;
    addXP(enemy.boss ? 100 : 20);

    const reward = enemy.boss ? 5 : 1;
    createPickup(pos, reward);

    if (enemy.boss) {
      showToast("GUARDIAN DEFEATED!");
      health = Math.min(maxHealth, health + 35);
    }
  }
}

function updateEnemies(dt) {
  for (const enemy of [...enemies]) {
    const g = enemy.group;
    const distance = g.position.distanceTo(player.position);

    enemy.phase += dt * 3;
    g.position.y = Math.sin(enemy.phase) * 0.3;
    g.rotation.y += dt;

    if (distance > 2.5) {
      const dir = new THREE.Vector3().subVectors(
        player.position, g.position
      );

      dir.y = 0;
      dir.normalize();

      g.position.addScaledVector(dir, enemy.speed * dt);
      g.lookAt(player.position.x, 0, player.position.z);
    } else {
      enemy.attackCooldown -= dt;

      if (enemy.attackCooldown <= 0) {
        enemy.attackCooldown = 1.1;
        takeDamage(enemy.damage);
      }
    }
  }
}

// =====================================
// GUN AND PROJECTILES
// =====================================

function shoot() {
  if (!running || paused || shootCooldown > 0) return;

  shootCooldown = 0.28;

  const direction = new THREE.Vector3(
    -Math.sin(yaw), 0, -Math.cos(yaw)
  ).normalize();

  const bullet = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshBasicMaterial({
      color: 0x7ceaff
    })
  );

  const start = player.position.clone();
  start.y += 1.5;
  start.addScaledVector(direction, 1.1);

  bullet.position.copy(start);
  scene.add(bullet);

  bullets.push({
    mesh: bullet,
    direction,
    life: 2,
    damage: damage
  });

  gun.position.z = -0.85;

  showToast("VOID SHOT");
}

function updateBullets(dt) {
  for (const bullet of [...bullets]) {
    bullet.life -= dt;
    bullet.mesh.position.addScaledVector(
      bullet.direction, 35 * dt
    );

    let hit = false;

    for (const enemy of [...enemies]) {
      const distance = bullet.mesh.position.distanceTo(
        enemy.group.position.clone().add(
          new THREE.Vector3(0, enemy.size, 0)
        )
      );

      if (distance < enemy.size + 0.5) {
        damageEnemy(enemy, bullet.damage);
        createHitEffect(bullet.mesh.position.clone());
        hit = true;
        break;
      }
    }

    if (hit || bullet.life <= 0) {
      scene.remove(bullet.mesh);
      bullets = bullets.filter(b => b !== bullet);
    }
  }
}

// =====================================
// PLAYER DAMAGE
// =====================================

function takeDamage(amount) {
  if (!running || paused) return;

  health -= amount;

  if (health <= 0) {
    health = 0;
    endGame();
  }
}

// =====================================
// EFFECTS
// =====================================

function createHitEffect(pos) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 8, 8),
    new THREE.MeshBasicMaterial({
      color: 0x65dfff,
      transparent: true,
      opacity: 0.9
    })
  );

  mesh.position.copy(pos);
  scene.add(mesh);

  effects.push({ mesh, life: 0.25 });
}

function updateEffects(dt) {
  for (const e of [...effects]) {
    e.life -= dt;
    e.mesh.scale.multiplyScalar(1 + dt * 5);
    e.mesh.material.opacity = Math.max(0, e.life * 3);

    if (e.life <= 0) {
      scene.remove(e.mesh);
      effects = effects.filter(x => x !== e);
    }
  }
}

// =====================================
// PICKUPS
// =====================================

function createPickup(pos, amount) {
  const mesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55),
    new THREE.MeshStandardMaterial({
      color: 0x40caff,
      emissive: 0x159aff,
      emissiveIntensity: 2
    })
  );

  mesh.position.copy(pos);
  mesh.position.y = 1;

  scene.add(mesh);
  pickups.push({ mesh, amount });
}

function collectPickup(pickup) {
  if (!pickup) return;

  shards += pickup.amount * 10;
  inventory["Energy Shard"] = shards;

  addXP(pickup.amount * 10);

  scene.remove(pickup.mesh);
  pickups = pickups.filter(p => p !== pickup);

  showToast("ENERGY ABSORBED");
}


function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];

    // Floating animation
    p.mesh.rotation.y += dt * 2;
    p.mesh.position.y = 1 + Math.sin(gameTime * 3) * 0.3;

    // Check horizontal distance from player
    const dx = p.mesh.position.x - player.position.x;
    const dz = p.mesh.position.z - player.position.z;

    const distance = Math.sqrt(dx * dx + dz * dz);

    // Automatically collect nearby shards
    if (distance < 2.8) {
      collectPickup(p);
    }
  }
}


// =====================================
// LEVELS AND UPGRADES
// =====================================

function addXP(amount) {
  xp += amount;

  if (xp >= nextXP) {
    xp -= nextXP;
    level++;
    nextXP = Math.floor(nextXP * 1.4);
    showUpgrade();
  }
}

function showUpgrade() {
  paused = true;
  upgradeOpen = true;
  document.exitPointerLock?.();

  const upgrades = [
    ["POWER CORE", "Increase gun damage by 35%", () => {
      damage = Math.floor(damage * 1.35);
    }],
    ["REINFORCED BODY", "Increase maximum HP by 30", () => {
      maxHealth += 30;
      health = maxHealth;
    }],
    ["PHASE ENGINE", "Increase movement speed", () => {
      speed += 1.2;
    }],
    ["ENERGY ABSORPTION", "Recover 45 HP", () => {
      health = Math.min(maxHealth, health + 45);
    }],
    ["VOID WEAPON", "Increase gun damage by 15", () => {
      damage += 15;
    }]
  ];

  const chosen = [];

  while (chosen.length < 3) {
    const upgrade = upgrades[
      Math.floor(Math.random() * upgrades.length)
    ];

    if (!chosen.includes(upgrade)) chosen.push(upgrade);
  }

  const overlay = document.getElementById("overlay");
  const box = document.getElementById("box");

  overlay.style.display = "flex";

  box.innerHTML = `
    <h1>LEVEL UP</h1>
    <h2>EVOLUTION AVAILABLE</h2>
    <p>Choose one upgrade.</p>
    <div id="upgradeList"></div>
  `;

  const list = document.getElementById("upgradeList");

  chosen.forEach(upgrade => {
    const div = document.createElement("div");
    div.className = "upgrade";

    const title = document.createElement("h3");
    title.textContent = upgrade[0];

    const description = document.createElement("p");
    description.textContent = upgrade[1];

    const button = document.createElement("button");
    button.textContent = "SELECT";

    button.onclick = () => {
      upgrade[2]();

      upgradeOpen = false;
      paused = false;
      overlay.style.display = "none";

      showToast("UPGRADE INSTALLED");
      updateUI();
    };

    div.append(title, description, button);
    list.appendChild(div);
  });
}

// =====================================
// INTERACTION
// =====================================

function interact() {
  if (!running || paused) return;

  let nearest = null;
  let nearestDistance = 4;

  for (const p of pickups) {
    const distance = p.mesh.position.distanceTo(player.position);

    if (distance < nearestDistance) {
      nearest = p;
      nearestDistance = distance;
    }
  }

  if (nearest) {
    collectPickup(nearest);
  } else {
    showToast("NOTHING NEARBY");
  }
}

// =====================================
// MENU
// =====================================

function updateInventory() {
  document.getElementById("menuShards").textContent =
    Math.floor(shards);

  document.getElementById("menuLevel").textContent = level;
}

function toggleMenu() {
  if (!running || upgradeOpen) return;

  menuOpen = !menuOpen;
  paused = menuOpen;

  document.getElementById("gameMenu").style.display =
    menuOpen ? "flex" : "none";

  if (menuOpen) {
    updateInventory();
    document.exitPointerLock?.();
  }
}

function cancelAction() {
  if (menuOpen) {
    menuOpen = false;
    paused = false;
    document.getElementById("gameMenu").style.display = "none";
    return;
  }

  showToast("ACTION CANCELLED");
}

// =====================================
// UI
// =====================================

function showToast(message) {
  document.getElementById("toast").textContent = message;
  toastTimer = 1.6;
}

function updateUI() {
  document.getElementById("hp").textContent = Math.ceil(health);
  document.getElementById("maxhp").textContent = maxHealth;

  document.getElementById("healthFill").style.width =
    health / maxHealth * 100 + "%";

  document.getElementById("level").textContent = level;

  document.getElementById("xpFill").style.width =
    xp / nextXP * 100 + "%";

  document.getElementById("shards").textContent =
    Math.floor(shards);

  document.getElementById("waveNum").textContent = wave;
  document.getElementById("enemyNum").textContent = enemies.length;

  const boss = enemies.find(e => e.boss);

  document.getElementById("bossbar").style.display =
    boss ? "block" : "none";

  if (boss) {
    document.getElementById("bossFill").style.width =
      Math.max(0, boss.hp / boss.maxHP * 100) + "%";
  }

  if (menuOpen) updateInventory();
}

// =====================================
// START AND END
// =====================================

function startGame() {
  document.getElementById("overlay").style.display = "none";

  running = true;
  paused = false;

  spawnWave();
  updateUI();

  showToast("WELCOME TO THE FRACTURE");
}

// =====================================
// START MENU CONNECTION
// =====================================

window.addEventListener("voidrun:new-game", () => {
    console.log("VOIDRUN: NEW GAME EVENT RECEIVED");
    startGame();
});

function endGame() {
  running = false;
  paused = true;

  document.exitPointerLock?.();

  document.getElementById("gameMenu").style.display = "none";

  const overlay = document.getElementById("overlay");
  const box = document.getElementById("box");

  overlay.style.display = "flex";

  box.innerHTML = `
    <h1>VOID LOST</h1>
    <h2>THE FRACTURE CONSUMED YOU</h2>
    <p>Waves survived: ${wave}</p>
    <p>Enemies defeated: ${kills}</p>
    <p>Level reached: ${level}</p>
    <p>Shards collected: ${Math.floor(shards)}</p>
    <button onclick="location.reload()">TRY AGAIN</button>
  `;
}

// =====================================
// MAIN LOOP
// =====================================

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  if (running && !paused) {
    gameTime += dt;

    movePlayer(dt);
    updateCamera(dt);
    updateEnemies(dt);
    updatePickups(dt);
    updateBullets(dt);
    updateEffects(dt);

    shootCooldown = Math.max(0, shootCooldown - dt);

    gun.position.z = THREE.MathUtils.lerp(
      gun.position.z, -0.65, dt * 12
    );

    if (enemies.length === 0) {
      spawnBreak += dt;

      if (spawnBreak >= 3) {
        wave++;
        spawnBreak = 0;
        spawnWave();
      }
    } else {
      spawnBreak = 0;
    }

    if (toastTimer > 0) {
      toastTimer -= dt;

      if (toastTimer <= 0) {
        document.getElementById("toast").textContent = "";
      }
    }

    updateUI();
  } else {
    updateCamera(dt);
  }

  renderer.render(scene, camera);
}

updateCamera(0.1);
animate();

// =====================================
// RESIZE
// =====================================

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});


/* =====================================
   VOIDRUN GAME BRIDGE
   ===================================== */

window.VoidRunGame = {

    startNewRun(config) {
        // Clear previous run objects
        enemies.forEach(e => scene.remove(e.group));
        pickups.forEach(p => scene.remove(p.mesh));
        bullets.forEach(b => scene.remove(b.mesh));
        effects.forEach(f => scene.remove(f.mesh));

        enemies = [];
        pickups = [];
        bullets = [];
        effects = [];

        // Apply run settings
        runDifficulty = config.difficulty || "normal";
        runCheatsEnabled = !!config.cheatsEnabled;

        // Reset player progression
        wave = 1;
        level = 1;
        xp = 0;
        nextXP = 100;
        shards = 0;
        kills = 0;

        health = 100;
        maxHealth = 100;
        damage = 25;
        speed = 8;

        gameTime = 0;
        spawnBreak = 0;
        jumpVelocity = 0;

        player.position.set(0, 0, 0);

        yaw = 0;
        pitch = 0.18;

        // Close old menus
        menuOpen = false;
        upgradeOpen = false;

        document.getElementById("gameMenu").style.display = "none";
        document.getElementById("overlay").style.display = "none";

        // START THE ACTUAL GAME
        running = true;
        paused = false;

        spawnWave();
        updateUI();

        showToast("RUN STARTED: " + config.name);

        if (window.Soundtrack) {
            window.Soundtrack.start();
        }

        console.log("VOIDRUN RUN STARTED");
    },

    pause() {
        if (!running) return false;

        paused = true;
        document.exitPointerLock?.();

        return true;
    },

    resume() {
        if (!running) return;

        paused = false;
        menuOpen = false;
    },

    stopToTitle() {
        running = false;
        paused = true;

        document.exitPointerLock?.();
        document.getElementById("gameMenu").style.display = "none";
    },

    isRunning() {
        return running;
    },

    cheatsEnabled() {
        return runCheatsEnabled;
    }
};


/* ==========================================
   VOIDRUN COMPLETE RUN SYSTEM BRIDGE
   ========================================== */

window.VoidRunGame = {

    startNewRun(config = {}) {

        // Clear existing objects
        enemies.forEach(e => scene.remove(e.group));
        pickups.forEach(p => scene.remove(p.mesh));
        bullets.forEach(b => scene.remove(b.mesh));
        effects.forEach(f => scene.remove(f.mesh));

        enemies = [];
        pickups = [];
        bullets = [];
        effects = [];

        // Run settings
        runDifficulty = config.difficulty || "normal";
        runCheatsEnabled = !!config.cheatsEnabled;

        // Reset progression
        wave = 1;
        level = 1;
        xp = 0;
        nextXP = 100;

        shards = 0;
        kills = 0;

        health = 100;
        maxHealth = 100;
        damage = 25;
        speed = 8;

        gameTime = 0;
        spawnBreak = 0;
        jumpVelocity = 0;

        player.position.set(0, 0, 0);

        yaw = 0;
        pitch = 0.18;

        inventory["Energy Shard"] = 0;

        menuOpen = false;
        upgradeOpen = false;

        document.getElementById("gameMenu").style.display = "none";
        document.getElementById("overlay").style.display = "none";

        running = true;
        paused = false;

        spawnWave();
        updateUI();

        showToast("RUN STARTED: " + config.name);

        console.log("NEW RUN:", config.name);
    },

    getState() {

        return {
            player: {
                x: player.position.x,
                y: player.position.y,
                z: player.position.z
            },

            yaw,
            pitch,

            wave,
            level,
            xp,
            nextXP,

            shards,
            kills,

            health,
            maxHealth,

            damage,
            speed,

            gameTime,
            spawnBreak,

            difficulty: runDifficulty,
            cheatsEnabled: runCheatsEnabled,

            enemies: enemies.map(e => ({
                boss: e.boss,
                hp: e.hp,
                maxHP: e.maxHP,
                x: e.group.position.x,
                y: e.group.position.y,
                z: e.group.position.z,
                phase: e.phase,
                attackCooldown: e.attackCooldown
            })),

            pickups: pickups.map(p => ({
                amount: p.amount,
                x: p.mesh.position.x,
                y: p.mesh.position.y,
                z: p.mesh.position.z
            }))
        };
    },

    loadRun(data) {

        if (!data || !data.state) return false;

        const d = data.state;

        // Clear current objects
        enemies.forEach(e => scene.remove(e.group));
        pickups.forEach(p => scene.remove(p.mesh));
        bullets.forEach(b => scene.remove(b.mesh));
        effects.forEach(f => scene.remove(f.mesh));

        enemies = [];
        pickups = [];
        bullets = [];
        effects = [];

        runDifficulty = data.difficulty || d.difficulty || "normal";
        runCheatsEnabled = data.cheatsEnabled !== false;

        player.position.set(d.player.x, d.player.y, d.player.z);

        yaw = d.yaw || 0;
        pitch = d.pitch || 0.18;

        wave = d.wave || 1;
        level = d.level || 1;
        xp = d.xp || 0;
        nextXP = d.nextXP || 100;

        shards = d.shards || 0;
        kills = d.kills || 0;

        health = d.health || 100;
        maxHealth = d.maxHealth || 100;

        damage = d.damage || 25;
        speed = d.speed || 8;

        gameTime = d.gameTime || 0;
        spawnBreak = d.spawnBreak || 0;

        inventory["Energy Shard"] = shards;

        // Restore enemies
        (d.enemies || []).forEach(saved => {

            createEnemy(!!saved.boss);

            const enemy = enemies[enemies.length - 1];

            enemy.group.position.set(saved.x, saved.y, saved.z);
            enemy.hp = saved.hp;
            enemy.maxHP = saved.maxHP;
            enemy.phase = saved.phase || 0;
            enemy.attackCooldown = saved.attackCooldown || 0;

        });

        // Restore pickups
        (d.pickups || []).forEach(saved => {

            createPickup(
                new THREE.Vector3(saved.x, saved.y, saved.z),
                saved.amount
            );

        });

        menuOpen = false;
        upgradeOpen = false;

        running = true;
        paused = false;

        document.getElementById("gameMenu").style.display = "none";
        document.getElementById("overlay").style.display = "none";

        updateUI();

        showToast("RUN RESTORED");

        return true;
    },

    pause() {

        if (!running || upgradeOpen) return false;

        paused = true;
        document.exitPointerLock?.();

        return true;
    },

    resume() {

        if (!running) return;

        paused = false;
        menuOpen = false;

    },

    stopToTitle() {

        running = false;
        paused = true;

        document.exitPointerLock?.();

    },

    isRunning() {
        return running;
    },

    cheatsEnabled() {
        return runCheatsEnabled;
    }

};

console.log("VOIDRUN RUN SYSTEM READY");


