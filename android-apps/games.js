(() => {
  let activeCleanup = null;

  function unmount() {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
  }

  function mount(container, gameMeta, onStateChange, onFrameRender) {
    unmount();
    if (!container) return;

    const engineType = (gameMeta && gameMeta.gameEngine) || "shooter";
    const wrap = document.createElement("div");
    wrap.className = "vgame-wrap";

    const hud = document.createElement("div");
    hud.className = "vgame-hud";
    const titleEl = document.createElement("strong");
    titleEl.textContent = (gameMeta && gameMeta.name) || "Arcade Game";
    const scoreEl = document.createElement("span");
    scoreEl.className = "vgame-score";
    scoreEl.textContent = "Score: 0";
    hud.append(titleEl, scoreEl);

    const canvas = document.createElement("canvas");
    canvas.className = "vgame-canvas";
    canvas.width = 276;
    canvas.height = 300;

    const controls = document.createElement("div");
    controls.className = "vgame-controls";

    const hint = document.createElement("small");
    hint.className = "vgame-hint";

    wrap.append(hud, canvas, controls, hint);
    container.append(wrap);

    const ctx = canvas.getContext("2d");
    let score = 0;
    let rafId = 0;
    let stopped = false;
    let lastMirrorAt = 0;

    function emitFrame(force) {
      if (typeof onFrameRender !== "function") return;
      const now = performance.now();
      if (force || now - lastMirrorAt >= 65) {
        lastMirrorAt = now;
        onFrameRender(canvas);
      }
    }

    function reportScore(nextScore, statusText) {
      score = nextScore;
      scoreEl.textContent = "Score: " + score;
      if (typeof onStateChange === "function") {
        onStateChange({ score, status: statusText || "Playing (" + score + " pts)" });
      }
    }

    function addControlBtn(label, onClick) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "vgame-btn";
      b.textContent = label;
      b.addEventListener("click", onClick);
      controls.append(b);
      return b;
    }

    let keyHandler = null;

    if (engineType === "runner" || engineType === "racer") {
      const isRacer = engineType === "racer";
      hint.textContent = isRacer
        ? "Steer Left / Right (or A/D arrows) to dodge traffic & collect boost."
        : "Switch lanes (Left / Right or tap canvas) to dodge barriers & grab coins.";

      let lane = 1; // 0, 1, 2
      let speed = 2.8;
      let items = [];
      let tick = 0;
      let gameOver = false;

      const laneX = l => 46 + l * 92;

      function moveLeft() {
        if (gameOver) return restart();
        lane = Math.max(0, lane - 1);
      }
      function moveRight() {
        if (gameOver) return restart();
        lane = Math.min(2, lane + 1);
      }
      function restart() {
        lane = 1;
        speed = 2.8;
        items = [];
        tick = 0;
        gameOver = false;
        reportScore(0, "Playing (0 pts)");
      }

      addControlBtn("◀ Left", moveLeft);
      addControlBtn("↻ Reset", restart);
      addControlBtn("Right ▶", moveRight);

      canvas.addEventListener("click", e => {
        if (gameOver) return restart();
        const rect = canvas.getBoundingClientRect();
        const rx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        if (rx < canvas.width / 2) moveLeft();
        else moveRight();
      });

      keyHandler = e => {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLeft();
        else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveRight();
      };
      window.addEventListener("keydown", keyHandler);

      function step() {
        if (stopped) return;
        tick++;
        if (!gameOver) {
          if (tick % 38 === 0) {
            const l = Math.floor(Math.random() * 3);
            const isCoin = Math.random() < 0.58;
            items.push({ lane: l, y: -18, kind: isCoin ? "coin" : "hazard" });
          }
          if (tick % 240 === 0) speed = Math.min(6.4, speed + 0.25);

          items.forEach(it => {
            it.y += speed;
          });

          const playerY = 250;
          items = items.filter(it => {
            if (Math.abs(it.y - playerY) < 22 && it.lane === lane) {
              if (it.kind === "coin") {
                reportScore(score + 10);
                return false;
              }
              gameOver = true;
              reportScore(score, "Crashed · Score " + score);
              return false;
            }
            return it.y < canvas.height + 24;
          });
        }

        // Draw track
        ctx.fillStyle = isRacer ? "#0f172a" : "#0b2447";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "rgba(148,197,255,0.3)";
        ctx.setLineDash([12, 12]);
        ctx.lineDashOffset = -(tick * speed) % 24;
        ctx.lineWidth = 2;
        [92, 184].forEach(x => {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        });
        ctx.setLineDash([]);

        // Items
        items.forEach(it => {
          const cx = laneX(it.lane);
          if (it.kind === "coin") {
            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.arc(cx, it.y, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#854d0e";
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("$", cx, it.y + 4);
          } else {
            ctx.fillStyle = "#ef4444";
            ctx.fillRect(cx - 17, it.y - 12, 34, 24);
            ctx.fillStyle = "#fee2e2";
            ctx.font = "bold 10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(isRacer ? "CAR" : "STOP", cx, it.y + 3);
          }
        });

        // Player
        const px = laneX(lane);
        ctx.fillStyle = isRacer ? "#38bdf8" : "#22c55e";
        ctx.fillRect(px - 16, 236, 32, 32);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isRacer ? "YOU" : "RUN", px, 256);

        if (gameOver) {
          ctx.fillStyle = "rgba(2,6,23,0.78)";
          ctx.fillRect(24, 108, 228, 76);
          ctx.fillStyle = "#fca5a5";
          ctx.font = "bold 16px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Game Over! Score: " + score, 138, 140);
          ctx.fillStyle = "#93c5fd";
          ctx.font = "12px sans-serif";
          ctx.fillText("Tap screen or Reset to play again", 138, 165);
        }

        emitFrame(false);
        rafId = requestAnimationFrame(step);
      }
      step();
    } else if (engineType === "match") {
      hint.textContent = "Tap any tile matching adjacent same-color tiles to clear & score!";
      const cols = 6;
      const rows = 6;
      const colors = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7"];
      let board = [];

      function fillBoard() {
        board = Array.from({ length: rows }, () =>
          Array.from({ length: cols }, () => Math.floor(Math.random() * colors.length))
        );
      }
      fillBoard();

      function flood(r, c, target, visited) {
        const key = r + "," + c;
        if (r < 0 || r >= rows || c < 0 || c >= cols || visited.has(key)) return [];
        if (board[r][c] !== target) return [];
        visited.add(key);
        return [
          [r, c],
          ...flood(r + 1, c, target, visited),
          ...flood(r - 1, c, target, visited),
          ...flood(r, c + 1, target, visited),
          ...flood(r, c - 1, target, visited)
        ];
      }

      function drawBoard() {
        ctx.fillStyle = "#0b1933";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const pad = 12;
        const cell = 42;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const val = board[r][c];
            ctx.fillStyle = colors[val];
            ctx.beginPath();
            ctx.roundRect(pad + c * cell, pad + r * cell + 10, cell - 5, cell - 5, 8);
            ctx.fill();
          }
        }
        emitFrame(true);
      }

      canvas.addEventListener("click", e => {
        const rect = canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * canvas.width - 12;
        const y = ((e.clientY - rect.top) / rect.height) * canvas.height - 22;
        const c = Math.floor(x / 42);
        const r = Math.floor(y / 42);
        if (r < 0 || r >= rows || c < 0 || c >= cols) return;
        const group = flood(r, c, board[r][c], new Set());
        if (group.length >= 2) {
          group.forEach(([gr, gc]) => {
            board[gr][gc] = Math.floor(Math.random() * colors.length);
          });
          reportScore(score + group.length * 10);
        }
        drawBoard();
      });

      addControlBtn("↻ Shuffle Gems", () => {
        fillBoard();
        drawBoard();
      });
      drawBoard();
    } else if (engineType === "watersort") {
      hint.textContent = "Sort every color into its own glass flask! Next Level unlocks ONLY after solving this level.";
      const allColors = ["#ef4444", "#0ea5e9", "#facc15", "#a855f7", "#22c55e", "#f97316"];
      let level = 1;
      let moves = 0;
      let tubes = [];
      let initialSnapshot = [];
      let selected = -1;
      let won = false;
      let undoStack = [];
      let nextBtnRef = null;

      function createLevel(lv) {
        const colorCount = Math.min(6, 3 + lv); // Lv1=4 colors, Lv2=5 colors, Lv3+=6 colors
        const activeColors = allColors.slice(0, colorCount);
        let generated = [];
        // Ensure puzzle starts mixed (never already solved!)
        for (let attempt = 0; attempt < 8; attempt++) {
          const pool = [];
          activeColors.forEach(c => {
            for (let k = 0; k < 4; k++) pool.push(c);
          });
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = pool[i];
            pool[i] = pool[j];
            pool[j] = tmp;
          }
          generated = [];
          for (let b = 0; b < colorCount; b++) {
            generated.push(pool.slice(b * 4, (b + 1) * 4));
          }
          generated.push([], []);
          const alreadySolved = generated.every(
            t => t.length === 0 || t.every(c => c === t[0])
          );
          if (!alreadySolved) break;
        }
        tubes = generated;
        initialSnapshot = tubes.map(t => [...t]);
        selected = -1;
        won = false;
        moves = 0;
        undoStack = [];
        syncButtons();
      }

      function syncButtons() {
        scoreEl.textContent = "Lv." + level + " · " + moves + " Moves · " + score + " pts";
        if (nextBtnRef) {
          nextBtnRef.disabled = !won;
          nextBtnRef.textContent = won ? "▶ Level " + (level + 1) : "🔒 Solve Lv." + level;
          nextBtnRef.classList.toggle("is-unlocked", won);
        }
      }

      function checkWon() {
        return tubes.every(
          t => t.length === 0 || (t.length === 4 && t.every(c => c === t[0]))
        );
      }

      function getPositions() {
        const count = tubes.length;
        const colsTop = Math.ceil(count / 2);
        const colsBot = count - colsTop;
        const pos = [];
        const tubeW = count > 6 ? 44 : 48;
        const topGap = (canvas.width - colsTop * tubeW) / (colsTop + 1);
        for (let i = 0; i < colsTop; i++) {
          pos.push({ x: topGap + i * (tubeW + topGap), y: 26, w: tubeW, h: 112 });
        }
        const botGap = (canvas.width - colsBot * tubeW) / (colsBot + 1);
        for (let j = 0; j < colsBot; j++) {
          pos.push({ x: botGap + j * (tubeW + botGap), y: 164, w: tubeW, h: 112 });
        }
        return pos;
      }

      function drawTubes() {
        // Rich dark gradient backdrop
        const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGrad.addColorStop(0, "#0f172a");
        bgGrad.addColorStop(1, "#1e1b4b");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const positions = getPositions();
        tubes.forEach((tube, idx) => {
          const p = positions[idx];
          const isSel = idx === selected;
          const isDone = tube.length === 4 && tube.every(c => c === tube[0]);
          const liftY = isSel ? -11 : 0;

          // Glass lip / neck rim at top
          ctx.fillStyle = isSel ? "#a8c7fa" : "rgba(226,232,240,0.45)";
          ctx.beginPath();
          ctx.roundRect(p.x - 3, p.y + liftY - 4, p.w + 6, 6, 3);
          ctx.fill();

          // Glossy glass body
          const glassGrad = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
          glassGrad.addColorStop(0, "rgba(255,255,255,0.18)");
          glassGrad.addColorStop(0.3, "rgba(255,255,255,0.05)");
          glassGrad.addColorStop(1, "rgba(255,255,255,0.11)");
          ctx.fillStyle = glassGrad;
          ctx.strokeStyle = isSel ? "#a8c7fa" : isDone ? "#34d399" : "rgba(203,213,225,0.55)";
          ctx.lineWidth = isSel || isDone ? 2.5 : 1.8;
          ctx.beginPath();
          ctx.roundRect(p.x, p.y + liftY + 2, p.w, p.h - 2, [4, 4, 18, 18]);
          ctx.fill();
          ctx.stroke();

          // Liquid segments
          const segH = 23;
          tube.forEach((color, sIdx) => {
            const sy = p.y + liftY + p.h - 8 - (sIdx + 1) * segH;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(
              p.x + 4,
              sy,
              p.w - 8,
              segH - 1.5,
              sIdx === 0 ? [3, 3, 14, 14] : 3
            );
            ctx.fill();

            // Meniscus highlight on top surface of top layer
            if (sIdx === tube.length - 1) {
              ctx.fillStyle = "rgba(255,255,255,0.32)";
              ctx.fillRect(p.x + 6, sy + 1, p.w - 12, 3);
            }
          });

          // Specular vertical glass gleam
          ctx.fillStyle = "rgba(255,255,255,0.22)";
          ctx.fillRect(p.x + 5, p.y + liftY + 10, 3, p.h - 26);

          if (isDone) {
            ctx.fillStyle = "#10b981";
            ctx.beginPath();
            ctx.arc(p.x + p.w - 6, p.y + liftY + 8, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("✓", p.x + p.w - 6, p.y + liftY + 11.5);
          }
        });

        if (won) {
          ctx.fillStyle = "rgba(2, 6, 23, 0.86)";
          ctx.beginPath();
          ctx.roundRect(22, 98, 232, 94, 14);
          ctx.fill();
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#6ee7b7";
          ctx.font = "bold 17px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Level " + level + " Complete! ★", 138, 134);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "12px sans-serif";
          ctx.fillText("Solved in " + moves + " moves", 138, 156);
          ctx.fillStyle = "#a8c7fa";
          ctx.font = "bold 12px sans-serif";
          ctx.fillText("Tap ▶ Level " + (level + 1) + " below", 138, 176);
        }
        emitFrame(true);
      }

      canvas.addEventListener("click", e => {
        if (won) return;
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
        const positions = getPositions();
        const hitIdx = positions.findIndex(
          p => cx >= p.x - 5 && cx <= p.x + p.w + 5 && cy >= p.y - 14 && cy <= p.y + p.h + 8
        );
        if (hitIdx < 0) return;

        if (selected < 0) {
          if (tubes[hitIdx].length > 0) {
            selected = hitIdx;
          }
        } else if (selected === hitIdx) {
          selected = -1;
        } else {
          const src = tubes[selected];
          const dst = tubes[hitIdx];
          const topColor = src[src.length - 1];
          if (dst.length < 4 && (dst.length === 0 || dst[dst.length - 1] === topColor)) {
            undoStack.push(tubes.map(t => [...t]));
            let poured = 0;
            while (src.length > 0 && dst.length < 4 && src[src.length - 1] === topColor) {
              dst.push(src.pop());
              poured++;
            }
            if (poured > 0) {
              moves++;
              let pts = score + poured * 5;
              if (dst.length === 4 && dst.every(c => c === dst[0])) {
                pts += 25;
              }
              if (checkWon()) {
                won = true;
                pts += 100;
              }
              score = pts;
              reportScore(pts, won ? "Lv." + level + " Complete!" : "Lv." + level + " (" + moves + " moves)");
              syncButtons();
            }
          }
          selected = -1;
        }
        drawTubes();
      });

      addControlBtn("↶ Undo", () => {
        if (!undoStack.length || won) return;
        tubes = undoStack.pop();
        moves = Math.max(0, moves - 1);
        selected = -1;
        syncButtons();
        drawTubes();
      });

      addControlBtn("↻ Restart", () => {
        if (!initialSnapshot.length) return;
        tubes = initialSnapshot.map(t => [...t]);
        moves = 0;
        selected = -1;
        won = false;
        undoStack = [];
        syncButtons();
        drawTubes();
      });

      nextBtnRef = addControlBtn("🔒 Solve Lv.1", () => {
        if (!won) return;
        level++;
        createLevel(level);
        reportScore(score, "Playing Level " + level);
        drawTubes();
      });

      createLevel(1);
      drawTubes();
    } else if (engineType === "blocks") {
      hint.textContent = "Move paddle (Left/Right or tap) to bounce energy block & mine bricks!";
      let paddleX = 104;
      let bx = 138;
      let by = 220;
      let vx = 2.4;
      let vy = -2.6;
      const bw = 38;
      const bh = 16;
      let bricks = [];

      function buildBricks() {
        bricks = [];
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 6; c++) {
            bricks.push({ x: 14 + c * 42, y: 22 + r * 24, alive: true, row: r });
          }
        }
      }
      buildBricks();

      function restart() {
        paddleX = 104;
        bx = 138;
        by = 220;
        vx = 2.4;
        vy = -2.6;
        buildBricks();
        reportScore(0, "Mining Blocks (0 pts)");
      }

      addControlBtn("◀ Left", () => { paddleX = Math.max(8, paddleX - 28); });
      addControlBtn("↻ Reset", restart);
      addControlBtn("Right ▶", () => { paddleX = Math.min(canvas.width - 76, paddleX + 28); });

      canvas.addEventListener("click", e => {
        const rect = canvas.getBoundingClientRect();
        const rx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        paddleX = Math.max(8, Math.min(canvas.width - 76, rx - 34));
      });

      keyHandler = e => {
        if (e.key === "ArrowLeft" || e.key === "a") paddleX = Math.max(8, paddleX - 24);
        else if (e.key === "ArrowRight" || e.key === "d") paddleX = Math.min(canvas.width - 76, paddleX + 24);
      };
      window.addEventListener("keydown", keyHandler);

      const rowCols = ["#22c55e", "#84cc16", "#a16207", "#64748b"];
      function step() {
        if (stopped) return;
        bx += vx;
        by += vy;
        if (bx < 8 || bx > canvas.width - 8) vx = -vx;
        if (by < 8) vy = -vy;

        if (by >= 262 && by <= 274 && bx >= paddleX && bx <= paddleX + 68 && vy > 0) {
          vy = -Math.abs(vy);
          vx = ((bx - (paddleX + 34)) / 34) * 3.2;
        }
        if (by > canvas.height + 12) {
          bx = 138;
          by = 220;
          vy = -2.6;
        }

        bricks.forEach(br => {
          if (br.alive && bx >= br.x && bx <= br.x + bw && by >= br.y && by <= br.y + bh) {
            br.alive = false;
            vy = -vy;
            reportScore(score + 15);
          }
        });
        if (bricks.every(b => !b.alive)) buildBricks();

        ctx.fillStyle = "#0b1e38";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        bricks.forEach(br => {
          if (!br.alive) return;
          ctx.fillStyle = rowCols[br.row];
          ctx.fillRect(br.x, br.y, bw, bh);
        });

        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(paddleX, 268, 68, 10);

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();

        emitFrame(false);
        rafId = requestAnimationFrame(step);
      }
      step();
    } else {
      // Tactical Target Shooter (PUBG / Free Fire / CODM)
      hint.textContent = "Tap targets directly inside the Master Mobile screen to score hits!";
      let targets = [];
      let tick = 0;

      function spawnTarget() {
        targets.push({
          x: 28 + Math.random() * (canvas.width - 56),
          y: 32 + Math.random() * (canvas.height - 64),
          r: 18,
          life: 130
        });
      }
      spawnTarget();
      spawnTarget();

      canvas.addEventListener("click", e => {
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
        let hit = false;
        targets = targets.filter(t => {
          if (!hit && Math.hypot(t.x - cx, t.y - cy) <= t.r + 6) {
            hit = true;
            return false;
          }
          return true;
        });
        if (hit) {
          reportScore(score + 25);
          spawnTarget();
        }
      });

      addControlBtn("🎯 Spawn Target", spawnTarget);
      addControlBtn("↻ Reset Score", () => {
        targets = [];
        spawnTarget();
        spawnTarget();
        reportScore(0, "Playing (0 pts)");
      });

      function step() {
        if (stopped) return;
        tick++;
        if (tick % 75 === 0 && targets.length < 4) spawnTarget();
        targets = targets.filter(t => {
          t.life--;
          return t.life > 0;
        });
        if (!targets.length) spawnTarget();

        ctx.fillStyle = "#081c36";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Tactical radar rings
        ctx.strokeStyle = "rgba(56,189,248,0.16)";
        ctx.lineWidth = 1;
        [50, 100, 150].forEach(rad => {
          ctx.beginPath();
          ctx.arc(138, 150, rad, 0, Math.PI * 2);
          ctx.stroke();
        });

        targets.forEach(t => {
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r * 0.22, 0, Math.PI * 2);
          ctx.fill();
        });

        emitFrame(false);
        rafId = requestAnimationFrame(step);
      }
      step();
    }

    activeCleanup = () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (keyHandler) window.removeEventListener("keydown", keyHandler);
    };
  }

  window.VirtualGameEngine = { mount, unmount };
})();
