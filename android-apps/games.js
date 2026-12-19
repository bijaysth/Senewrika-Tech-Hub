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
      hint.textContent = "Tap a bottle to pick up top color, then tap another bottle to pour & sort all colors!";
      const palette = ["#ef4444", "#38bdf8", "#facc15", "#a855f7"];
      let tubes = [];
      let selected = -1;
      let won = false;
      let undoStack = [];

      function newPuzzle() {
        const pool = [];
        palette.forEach(c => {
          for (let k = 0; k < 4; k++) pool.push(c);
        });
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = pool[i];
          pool[i] = pool[j];
          pool[j] = tmp;
        }
        tubes = [
          pool.slice(0, 4),
          pool.slice(4, 8),
          pool.slice(8, 12),
          pool.slice(12, 16),
          [],
          []
        ];
        selected = -1;
        won = false;
        undoStack = [];
      }
      newPuzzle();

      function checkWon() {
        return tubes.every(
          t => t.length === 0 || (t.length === 4 && t.every(c => c === t[0]))
        );
      }

      const tubePositions = [
        { x: 30, y: 24 },
        { x: 114, y: 24 },
        { x: 198, y: 24 },
        { x: 30, y: 162 },
        { x: 114, y: 162 },
        { x: 198, y: 162 }
      ];
      const tubeW = 48;
      const tubeH = 114;

      function drawTubes() {
        ctx.fillStyle = "#0b132b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        tubes.forEach((tube, idx) => {
          const pos = tubePositions[idx];
          const isSel = idx === selected;
          const liftY = isSel ? -10 : 0;

          // Glass outer shell
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          ctx.strokeStyle = isSel ? "#a8c7fa" : "rgba(148,163,184,0.55)";
          ctx.lineWidth = isSel ? 3 : 2;
          ctx.beginPath();
          ctx.roundRect(pos.x, pos.y + liftY, tubeW, tubeH, [6, 6, 18, 18]);
          ctx.fill();
          ctx.stroke();

          // Water segments bottom-up
          const segH = 24;
          tube.forEach((color, sIdx) => {
            const sy = pos.y + liftY + tubeH - 8 - (sIdx + 1) * segH;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(pos.x + 4, sy, tubeW - 8, segH - 2, sIdx === 0 ? [3, 3, 12, 12] : 4);
            ctx.fill();
          });
        });

        if (won) {
          ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
          ctx.fillRect(26, 108, 224, 80);
          ctx.fillStyle = "#6ee7b7";
          ctx.font = "bold 17px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Level Complete! 🎉", 138, 142);
          ctx.fillStyle = "#a8c7fa";
          ctx.font = "12px sans-serif";
          ctx.fillText("Tap Next Level below to continue", 138, 168);
        }
        emitFrame(true);
      }

      canvas.addEventListener("click", e => {
        if (won) {
          newPuzzle();
          drawTubes();
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
        const hitIdx = tubePositions.findIndex(
          p => cx >= p.x - 6 && cx <= p.x + tubeW + 6 && cy >= p.y - 12 && cy <= p.y + tubeH + 8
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
              let pts = score + poured * 5;
              if (dst.length === 4 && dst.every(c => c === dst[0])) {
                pts += 25;
              }
              if (checkWon()) {
                won = true;
                pts += 100;
              }
              reportScore(pts, won ? "Level Complete! (" + pts + " pts)" : "Sorting (" + pts + " pts)");
            }
          }
          selected = -1;
        }
        drawTubes();
      });

      addControlBtn("↶ Undo", () => {
        if (!undoStack.length) return;
        tubes = undoStack.pop();
        selected = -1;
        won = false;
        drawTubes();
      });
      addControlBtn("▶ Next Level", () => {
        newPuzzle();
        drawTubes();
      });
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
