(() => {
  "use strict";

  const canvas = document.querySelector("#arena");
  const ctx = canvas.getContext("2d");
  const width = 1000;
  const height = 600;
  const keys = new Set();
  const pointer = { x: null, y: null };
  const state = {};
  const palette = {
    blue: "#6cc3ec",
    blueDark: "#4389ba",
    red: "#e98275",
    redDark: "#b9514c",
    gold: "#e3d095",
    grass: "#345846",
  };
  let lastFrame = 0;
  let elapsed = 0;
  let spawnTimer = 1;
  let particles = [];
  let projectiles = [];
  let ended = false;

  function resetGame() {
    state.player = { x: 208, y: 300, hp: 100, maxHp: 100, mana: 60, maxMana: 60, speed: 205, attackCd: 0, qCd: 0, eCd: 0, facing: 1, level: 1, xp: 0, target: null, attackFlash: 0 };
    state.enemyHero = { x: 748, y: 300, hp: 180, maxHp: 180, speed: 53, attackCd: 0, respawn: 0, facing: -1 };
    state.allyTower = { x: 108, y: 300, hp: 500, maxHp: 500, attackCd: 0 };
    state.enemyTower = { x: 892, y: 300, hp: 500, maxHp: 500, attackCd: 0 };
    state.minions = [];
    state.time = 0;
    state.kills = 0;
    spawnTimer = 1;
    particles = [];
    projectiles = [];
    ended = false;
    document.querySelector("#game-overlay").classList.remove("visible");
    updateHud();
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    draw();
  }

  function addParticle(x, y, color, count = 8, speed = 75) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (.35 + Math.random() * .8);
      particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, life: .35 + Math.random() * .35, maxLife: .7, color, size: 2 + Math.random() * 3 });
    }
  }

  function spawnMinions() {
    const side = Math.random() > .5 ? 1 : -1;
    const x = side === 1 ? 156 : 844;
    const team = side === 1 ? "blue" : "red";
    const laneOffset = (Math.random() - .5) * 55;
    state.minions.push({ x, y: 300 + laneOffset, team, hp: 68, maxHp: 68, speed: 47, attackCd: Math.random() * .7, flash: 0 });
  }

  function moveToward(entity, x, y, amount) {
    const dx = x - entity.x;
    const dy = y - entity.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return true;
    const step = Math.min(distance, amount);
    entity.x += (dx / distance) * step;
    entity.y += (dy / distance) * step;
    if (Math.abs(dx) > 1) entity.facing = Math.sign(dx);
    return distance <= step + 1;
  }

  function nearestTarget(entity, targets, maxDistance) {
    let best = null;
    let bestDistance = maxDistance;
    for (const target of targets) {
      if (target.hp <= 0) continue;
      const distance = Math.hypot(target.x - entity.x, target.y - entity.y);
      if (distance < bestDistance) { best = target; bestDistance = distance; }
    }
    return best;
  }

  function targetsFor(team) {
    const enemies = state.minions.filter((unit) => unit.team !== team && unit.hp > 0);
    if (team === "blue") {
      if (state.enemyHero.hp > 0) enemies.push(state.enemyHero);
      return enemies;
    }
    if (state.player.hp > 0) enemies.push(state.player);
    return enemies;
  }

  function fireProjectile(from, to, team, damage, color) {
    projectiles.push({ x: from.x, y: from.y, target: to, team, damage, color, speed: 410, size: team === "tower" ? 5 : 4 });
  }

  function applyDamage(target, damage, sourceX, color) {
    if (target.hp <= 0) return;
    target.hp = Math.max(0, target.hp - damage);
    target.flash = .12;
    addParticle(target.x, target.y, color, 5, 48);
    if (target === state.enemyHero && target.hp <= 0) {
      state.kills += 1;
      state.player.xp += 35;
      if (state.player.xp >= state.player.level * 55) {
        state.player.xp = 0;
        state.player.level += 1;
        state.player.maxHp += 15;
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 35);
        state.player.maxMana += 5;
        state.player.mana = state.player.maxMana;
      }
      target.respawn = 6;
      target.hp = 0;
    } else if (target === state.player && target.hp <= 0) {
      target.respawn = 4;
    } else if (target === state.enemyTower && target.hp <= 0) {
      finishGame(true);
    } else if (target === state.allyTower && target.hp <= 0) {
      finishGame(false);
    }
    if (sourceX != null) target.facing = Math.sign(target.x - sourceX) || target.facing;
  }

  function updatePlayer(dt) {
    const player = state.player;
    player.attackCd = Math.max(0, player.attackCd - dt);
    player.qCd = Math.max(0, player.qCd - dt);
    player.eCd = Math.max(0, player.eCd - dt);
    player.attackFlash = Math.max(0, player.attackFlash - dt);
    player.mana = Math.min(player.maxMana, player.mana + dt * 2.2);
    if (player.hp <= 0) {
      player.respawn -= dt;
      if (player.respawn <= 0) {
        player.hp = player.maxHp;
        player.mana = player.maxMana;
        player.x = 208;
        player.y = 300;
        addParticle(player.x, player.y, palette.blue, 18, 110);
      }
      return;
    }
    let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    if (dx || dy) {
      const length = Math.hypot(dx, dy);
      player.x += (dx / length) * player.speed * dt;
      player.y += (dy / length) * player.speed * dt;
      player.target = null;
      player.facing = dx ? Math.sign(dx) : player.facing;
    } else if (player.target) {
      const reached = moveToward(player, player.target.x, player.target.y, player.speed * dt);
      if (reached) player.target = null;
    }
    player.x = Math.max(48, Math.min(952, player.x));
    player.y = Math.max(98, Math.min(502, player.y));
  }

  function updateMinions(dt) {
    const alive = state.minions.filter((unit) => unit.hp > 0);
    for (const unit of alive) {
      unit.attackCd = Math.max(0, unit.attackCd - dt);
      unit.flash = Math.max(0, unit.flash - dt);
      const enemies = targetsFor(unit.team);
      const target = nearestTarget(unit, enemies, 90);
      if (target) {
        if (unit.attackCd <= 0) {
          fireProjectile(unit, target, unit.team, 8, unit.team === "blue" ? palette.blue : palette.red);
          unit.attackCd = 1.15;
        }
      } else {
        const objective = unit.team === "blue" ? state.enemyTower : state.allyTower;
        if (Math.abs(objective.x - unit.x) < 38) {
          if (unit.attackCd <= 0) {
            applyDamage(objective, 9, unit.x, unit.team === "blue" ? palette.blue : palette.red);
            unit.attackCd = 1.2;
          }
        } else {
          unit.x += (unit.team === "blue" ? 1 : -1) * unit.speed * dt;
          unit.y += (300 - unit.y) * Math.min(1, dt * 1.4);
        }
      }
    }
    state.minions = alive;
  }

  function updateEnemy(dt) {
    const enemy = state.enemyHero;
    if (enemy.hp <= 0) {
      enemy.respawn -= dt;
      if (enemy.respawn <= 0) { enemy.hp = enemy.maxHp; enemy.x = 748; enemy.y = 300; }
      return;
    }
    enemy.attackCd = Math.max(0, enemy.attackCd - dt);
    enemy.flash = Math.max(0, enemy.flash - dt);
    const target = nearestTarget(enemy, [state.player, ...state.minions.filter((unit) => unit.team === "blue")].filter((unit) => unit.hp > 0), 180);
    if (target) {
      const distance = Math.hypot(target.x - enemy.x, target.y - enemy.y);
      if (distance > 68) moveToward(enemy, target.x, target.y, enemy.speed * dt);
      else if (enemy.attackCd <= 0) {
        fireProjectile(enemy, target, "red", target === state.player ? 11 : 9, palette.red);
        enemy.attackCd = 1.1;
      }
    } else {
      enemy.x += Math.min(0, 700 - enemy.x) * dt * .12;
      enemy.y += (300 - enemy.y) * Math.min(1, dt);
    }
  }

  function updateTowers(dt) {
    for (const tower of [state.allyTower, state.enemyTower]) {
      tower.attackCd = Math.max(0, tower.attackCd - dt);
      const team = tower === state.allyTower ? "blue" : "red";
      const target = nearestTarget(tower, targetsFor(team), 235);
      if (target && tower.attackCd <= 0) {
        fireProjectile(tower, target, "tower", 19, team === "blue" ? "#8cd9f1" : "#f1a294");
        tower.attackCd = 1.45;
      }
    }
  }

  function updateProjectiles(dt) {
    projectiles = projectiles.filter((shot) => {
      if (!shot.target || shot.target.hp <= 0) return false;
      const dx = shot.target.x - shot.x;
      const dy = shot.target.y - shot.y;
      const distance = Math.hypot(dx, dy);
      if (distance < shot.speed * dt + 7) {
        applyDamage(shot.target, shot.damage, shot.x, shot.color);
        return false;
      }
      shot.x += (dx / distance) * shot.speed * dt;
      shot.y += (dy / distance) * shot.speed * dt;
      return true;
    });
  }

  function update(dt) {
    if (ended) return;
    elapsed += dt;
    state.time += dt;
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnMinions();
      spawnTimer = 3.2;
    }
    updatePlayer(dt);
    updateMinions(dt);
    updateEnemy(dt);
    updateTowers(dt);
    updateProjectiles(dt);
    for (const particle of particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= .96;
      particle.vy *= .96;
    }
    particles = particles.filter((particle) => particle.life > 0);
    updateHud();
  }

  function roundRect(x, y, w, h, radius, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function drawMap() {
    const background = ctx.createLinearGradient(0, 0, width, height);
    background.addColorStop(0, "#355d46");
    background.addColorStop(.5, "#294c3c");
    background.addColorStop(1, "#385b43");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 145; i += 1) {
      const x = (i * 167 + (i % 7) * 41) % width;
      const y = (i * 89 + (i % 9) * 27) % height;
      const radius = 5 + (i % 4) * 2;
      ctx.fillStyle = i % 3 === 0 ? "#65905b20" : "#122f2720";
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#183d3940";
    ctx.fillRect(0, 0, width, 80);
    ctx.fillRect(0, 520, width, 80);
    ctx.fillStyle = "#28483d";
    ctx.fillRect(0, 252, width, 96);
    ctx.fillStyle = "#7b806455";
    ctx.fillRect(0, 258, width, 84);
    ctx.fillStyle = "#a9a08020";
    ctx.fillRect(0, 270, width, 60);
    ctx.strokeStyle = "#d3c99a22";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(width, 300); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i += 1) {
      const x = i * 91 + 18;
      const y = i % 2 ? 236 : 364;
      ctx.fillStyle = "#233e31";
      ctx.beginPath(); ctx.ellipse(x, y, 22, 14, .3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#52714b";
      ctx.beginPath(); ctx.ellipse(x - 3, y - 3, 14, 8, -.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#d6c99955";
    ctx.font = "700 10px 'DM Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("THE CROSSING", width / 2, 286);
  }

  function drawHealthBar(x, y, w, hp, maxHp, color) {
    roundRect(x - w / 2, y, w, 5, 3, "#0b151acc");
    if (hp > 0) roundRect(x - w / 2, y, w * Math.max(0, hp / maxHp), 5, 3, color);
  }

  function drawTower(tower, team) {
    const color = team === "blue" ? palette.blue : palette.red;
    const glow = team === "blue" ? "#4cbbe044" : "#e9766844";
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(tower.x, tower.y, 43, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#17242b";
    ctx.beginPath(); ctx.ellipse(tower.x, tower.y + 16, 29, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = team === "blue" ? "#416c7d" : "#7f4a45";
    ctx.beginPath(); ctx.moveTo(tower.x - 20, tower.y + 8); ctx.lineTo(tower.x - 14, tower.y - 20); ctx.lineTo(tower.x, tower.y - 32); ctx.lineTo(tower.x + 14, tower.y - 20); ctx.lineTo(tower.x + 20, tower.y + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(tower.x - 8, tower.y - 15); ctx.lineTo(tower.x, tower.y - 29); ctx.lineTo(tower.x + 8, tower.y - 15); ctx.lineTo(tower.x, tower.y - 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d4d7c57a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tower.x, tower.y - 24); ctx.lineTo(tower.x, tower.y + 5); ctx.stroke();
    drawHealthBar(tower.x, tower.y - 44, 58, tower.hp, tower.maxHp, color);
  }

  function drawMinion(unit) {
    const blue = unit.team === "blue";
    const color = blue ? palette.blue : palette.red;
    ctx.fillStyle = "#101b1ca0";
    ctx.beginPath(); ctx.ellipse(unit.x, unit.y + 11, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = unit.flash > 0 ? "#fff" : (blue ? "#438ab2" : "#a94e49");
    ctx.beginPath(); ctx.arc(unit.x, unit.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(unit.x, unit.y - 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e9e0c4aa"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(unit.x + (blue ? 8 : -8), unit.y - 4); ctx.lineTo(unit.x + (blue ? 14 : -14), unit.y + 5); ctx.stroke();
    drawHealthBar(unit.x, unit.y - 17, 22, unit.hp, unit.maxHp, color);
  }

  function drawHero(hero, team, isPlayer) {
    if (!isPlayer && hero.hp <= 0) return;
    if (isPlayer && hero.hp <= 0) {
      ctx.fillStyle = "#cae9f444";
      ctx.beginPath(); ctx.arc(hero.x, hero.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d7e5e5"; ctx.font = "10px 'Noto Sans KR', sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`부활 ${Math.ceil(hero.respawn)}`, hero.x, hero.y - 26);
      return;
    }
    const color = team === "blue" ? palette.blue : palette.red;
    ctx.fillStyle = "#101b1caa";
    ctx.beginPath(); ctx.ellipse(hero.x, hero.y + 16, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = team === "blue" ? "#335f72" : "#783f3d";
    ctx.beginPath(); ctx.arc(hero.x, hero.y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hero.flash > 0 ? "#fff" : (team === "blue" ? "#73d8e9" : "#f29b82");
    ctx.beginPath(); ctx.arc(hero.x, hero.y - 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e5e2c7";
    ctx.beginPath(); ctx.arc(hero.x + hero.facing * 3, hero.y - 5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isPlayer ? "#e5d797" : "#f2b1a3";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hero.x + hero.facing * 7, hero.y + 2); ctx.lineTo(hero.x + hero.facing * 20, hero.y - 10); ctx.stroke();
    if (isPlayer && hero.attackFlash > 0) {
      ctx.strokeStyle = "#f4e2a8";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(hero.x, hero.y, 31, -1.1, 1.1); ctx.stroke();
    }
    if (isPlayer && hero.target) {
      ctx.strokeStyle = "#d7cf9c88"; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.arc(hero.target.x, hero.target.y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    drawHealthBar(hero.x, hero.y - 27, isPlayer ? 42 : 38, hero.hp, hero.maxHp, color);
    ctx.fillStyle = "#e1e6dd"; ctx.font = "8px 'Noto Sans KR', sans-serif"; ctx.textAlign = "center";
    ctx.fillText(isPlayer ? "별빛 검객" : "그림자 기사", hero.x, hero.y - 33);
  }

  function draw() {
    if (!ctx || !canvas.width) return;
    ctx.clearRect(0, 0, width, height);
    drawMap();
    if (state.allyTower) {
      drawTower(state.allyTower, "blue");
      drawTower(state.enemyTower, "red");
      state.minions.forEach(drawMinion);
      drawHero(state.enemyHero, "red", false);
      drawHero(state.player, "blue", true);
      for (const shot of projectiles) {
        ctx.fillStyle = shot.color;
        ctx.shadowBlur = 12; ctx.shadowColor = shot.color;
        ctx.beginPath(); ctx.arc(shot.x, shot.y, shot.size, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      for (const particle of particles) {
        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        ctx.fillStyle = particle.color;
        ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function updateHud() {
    if (!state.player) return;
    const player = state.player;
    document.querySelector("#health-text").textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    document.querySelector("#health-bar").style.width = `${Math.max(0, player.hp / player.maxHp) * 100}%`;
    document.querySelector("#mana-text").textContent = `${Math.floor(player.mana)} / ${player.maxMana}`;
    document.querySelector("#mana-bar").style.width = `${player.mana / player.maxMana * 100}%`;
    document.querySelector("#player-level").textContent = player.level;
    document.querySelector("#enemy-tower-text").textContent = Math.ceil(state.enemyTower.hp);
    document.querySelector("#enemy-tower-bar").style.width = `${state.enemyTower.hp / state.enemyTower.maxHp * 100}%`;
    document.querySelector("#ally-tower-text").textContent = Math.ceil(state.allyTower.hp);
    document.querySelector("#ally-tower-bar").style.width = `${state.allyTower.hp / state.allyTower.maxHp * 100}%`;
    for (const [id, cooldown] of [["q", player.qCd], ["e", player.eCd]]) {
      const element = document.querySelector(`#${id}-cooldown`);
      element.textContent = cooldown > 0 ? `${cooldown.toFixed(1)}초` : "준비";
      element.classList.toggle("cooling", cooldown > 0);
    }
    const seconds = Math.floor(state.time);
    document.querySelector("#match-clock").textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function finishGame(won) {
    if (ended) return;
    ended = true;
    document.querySelector("#overlay-emblem").textContent = won ? "✦" : "◇";
    document.querySelector("#overlay-title").textContent = won ? "승리!" : "패배";
    document.querySelector("#overlay-copy").textContent = won ? "적 수정탑을 무너뜨렸어요. 전장의 영웅이에요!" : "아군 수정탑이 파괴됐어요. 다시 도전해볼까요?";
    document.querySelector("#game-overlay").classList.add("visible");
  }

  function getWorldPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width * width, y: (event.clientY - rect.top) / rect.height * height };
  }

  function attack() {
    const player = state.player;
    if (ended || player.hp <= 0 || player.attackCd > 0) return;
    const target = nearestTarget(player, [...targetsFor("blue"), state.enemyTower], 115);
    if (!target) return;
    fireProjectile(player, target, "blue", target === state.enemyTower ? 22 : 27, "#dce9ac");
    player.attackCd = .48;
    player.attackFlash = .18;
  }

  function castQ() {
    const player = state.player;
    if (ended || player.hp <= 0 || player.qCd > 0 || player.mana < 18) return;
    player.mana -= 18;
    player.qCd = 5.5;
    ctx.save();
    ctx.globalAlpha = .35;
    ctx.fillStyle = "#96e6ed";
    ctx.beginPath(); ctx.arc(player.x, player.y, 112, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    addParticle(player.x, player.y, "#a9ecf0", 26, 160);
    for (const enemy of [...targetsFor("blue"), state.enemyTower]) {
      if (Math.hypot(enemy.x - player.x, enemy.y - player.y) <= (enemy === state.enemyTower ? 122 : 112)) {
        applyDamage(enemy, enemy === state.enemyTower ? 34 : 58, player.x, "#a9ecf0");
      }
    }
  }

  function castE() {
    const player = state.player;
    if (ended || player.hp <= 0 || player.eCd > 0 || player.mana < 14 || player.hp >= player.maxHp) return;
    player.mana -= 14;
    player.eCd = 8;
    player.hp = Math.min(player.maxHp, player.hp + 38);
    addParticle(player.x, player.y, "#98e8c1", 16, 95);
  }

  function handleKey(event, pressed) {
    const key = event.key.toLowerCase();
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
    if (pressed) keys.add(key);
    else keys.delete(key);
    if (!pressed || event.repeat) return;
    if (key === " ") attack();
    if (key === "q") castQ();
    if (key === "e") castE();
  }

  canvas.addEventListener("pointermove", (event) => {
    const pos = getWorldPosition(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (ended || event.button !== 0 || state.player.hp <= 0) return;
    const pos = getWorldPosition(event);
    state.player.target = { x: Math.max(48, Math.min(952, pos.x)), y: Math.max(98, Math.min(502, pos.y)) };
  });
  document.querySelector(".mobile-controls").addEventListener("click", (event) => {
    const action = event.target.closest("[data-mobile-action]")?.dataset.mobileAction;
    if (action === "attack") attack();
    if (action === "q") castQ();
    if (action === "e") castE();
  });
  window.addEventListener("keydown", (event) => handleKey(event, true));
  window.addEventListener("keyup", (event) => handleKey(event, false));
  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", resizeCanvas);
  document.querySelector("#restart-button").addEventListener("click", resetGame);

  function frame(timestamp) {
    const dt = Math.min((timestamp - (lastFrame || timestamp)) / 1000, .04);
    lastFrame = timestamp;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  resetGame();
  resizeCanvas();
  requestAnimationFrame(frame);
})();
