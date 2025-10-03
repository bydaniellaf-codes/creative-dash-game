// ===== Creative Dash — Working palette & clean text =====
// 3 rounds, 30s each, bottom color palette (click -> select), eraser + sizes,
// drawing retains strokes (canvas NOT cleared each frame), and text uses noStroke().

let state = "name";       // "name", "instructions", "category", "draw", "win"
let playerName = "";
let nameInput;

let round = 1;
const TOTAL_ROUNDS = 3;
const ROUND_SECONDS = 30;
let startTime = 0;
let hasDrawn = false;

const categories = [
  { a: "Music", b: "Movies" },
  { a: "Fashion", b: "Cars" },
  { a: "Food", b: "Video Games" }
];

const items = {
  Music: ["electric guitar","piano","drum","microphone","violin","headphones","vinyl","CD","acoustic guitar","music note"],
  Movies: ["camera","popcorn","ticket","tape","horror","screen", "romcom", "clapper","projector","scene","fantasy","adult animation","romance"],
  Fashion: ["vivenne westwood","rick owens","mowalola","maison margiela","vetements","balenciaga","ed hardy","LAbylinaalfaouri","chrome hearts","PRTCL CA"],
  Cars: ["sedan","truck","racecar","convertible","tesla","wheel","SUV","taxi","van","bus"],
  Food: ["pizza","burger","sushi","cake","apple","ice cream","salad","fries","sandwich","pasta","burrito", "jollof rice", "suya"],
  "Video Games": ["controller","console","nintendo DS","joystick","pc","headset","PSP","pacman","mario","luigi", "minecraft"]
};

// Drawing layer so UI doesn't overwrite the drawing
let drawLayer;

// Palette (bottom)
let paletteColors;
let paletteBoxes = []; // {x,y,w,h,color}
let eraserBox = null;  // {x,y,w,h}
let selected = { type: "color", value: null }; // {type: "color"|"eraser", value: p5.Color or eraserSize}
let eraserSizes = [12, 30, 60];
let eraserSizeButtons = []; // {x,y,w,h,size}
let uiPressed = false; // prevent drawing during UI clicks

// Prompt shown
let currentPrompt = "";

function preload() {
  // Load fonts 
  headingFont = loadFont("https://bydaniellaf-codes.github.io/creative-dash-assets/Brunine.ttf");
}

function setup() {
  createCanvas(800, 600);
  textAlign(CENTER, CENTER);
  noSmooth();

  // drawing layer with white background
  drawLayer = createGraphics(width, height);
  drawLayer.background(255);

  // name input DOM
  nameInput = createInput('');
  nameInput.position(width/2 - 120, height/2 + 8);
  nameInput.size(240);

  // prepare palette color objects
  paletteColors = [
    color(0,0,0),
    color(200,0,0),
    color(255,120,0),
    color(255,200,0),
    color(0,150,0),
    color(0,70,200),
    color(120,0,160),
    color(95,60,20)
  ];
  selected.value = paletteColors[0]; // default black

  // build bottom palette boxes (same layout used during testing)
  let gap = 40, w = 30, h = 30;
  let startX = 20;
  let y = height - h - 20;
  for (let i=0; i<paletteColors.length; i++){
    paletteBoxes.push({ x: startX + i*gap, y: y, w: w, h: h, color: paletteColors[i] });
  }
  // eraser box to the right
  eraserBox = { x: startX + paletteColors.length * gap, y: y, w: 30, h: 30 };

  // eraser size buttons to the right of eraser box
  let bx = eraserBox.x + eraserBox.w + 20;
  for (let i=0;i<eraserSizes.length;i++){
    eraserSizeButtons.push({ x: bx + i*40, y: y, w: 30, h: 30, size: eraserSizes[i] });
  }
}

function draw() {
  // draw the drawing layer first (strokes persist here)
  image(drawLayer, 0, 0);

  // UI: always draw thin text (no stroke) — this prevents bold text
  noStroke();
  fill(0);
  textAlign(CENTER, CENTER);

  if (state === "name") {
    // title and name input prompt
    fill(255);
    rect(0,0,width,120); // small clean area top if any artifacts from tests
    textFont(headingFont);
    fill(30);
    textSize(60);
    noStroke();
    text("Creative Dash!", width/2, height/2 - 80);
    textSize(18);
    text("Enter your name and press ENTER", width/2, height/2 - 40);
    nameInput.show();
  }
  else if (state === "instructions") {
    nameInput.hide();
    textSize(26);
    text(`Hi ${playerName}!`, width/2, 80);
    textSize(16);
    text("You will choose a category, get a random prompt, and have 30 seconds to draw it.", width/2, height/2);
    text("You have full creative freedom.", width/2, height - 270)
    textSize(14);
    text("Press ENTER to continue", width/2, height - 60);
  }
  else if (state === "category") {
    nameInput.hide();
    textSize(22);
    text(`Round ${round}: Choose a category`, width/2, 80);
    textSize(16);
    let c = categories[round-1];
    drawCategoryButton(width/2 - 150, height/2, c.a);
    drawCategoryButton(width/2 + 150, height/2, c.b);
  }
  else if (state === "draw") {
    // show small UI strip at top (do NOT clear main drawing area)
    fill(255);
    rect(0,0,width,120); // top UI band (white)
    fill(0);
    textSize(18);
    text(`Prompt: ${currentPrompt}`, width/2, 30);
    let elapsed = int((millis() - startTime) / 1000);
    let remaining = max(0, ROUND_SECONDS - elapsed);
    text(`Time left: ${remaining}s`, width/2, 60);
    text(`Round ${round} of ${TOTAL_ROUNDS}`, width/2, 90);

    // palette drawn on top (bottom)
    drawPalette(); // this draws color boxes, eraser and size buttons

    // auto-handle time up
    if (remaining <= 0) {
      if (hasDrawn) {
        // passed this round -> next
        round++;
        hasDrawn = false;
        drawLayer.background(255); // clear drawing for next round
        if (round > TOTAL_ROUNDS) {
          state = "win";
        } else {
          state = "category";
        }
      } else {
        // failed: restart from round 1 (as you requested earlier)
        round = 1;
        hasDrawn = false;
        drawLayer.background(255);
        state = "category";
      }
    }
  }
  else if (state === "win") {
    // clean win screen (no drawing visible)
    background(255);
    fill(0);
    textSize(36);
    text(`Great job, ${playerName}!`, width/2, height/2 - 20);
    textSize(16);
    text("You finished all rounds. Press R to play again.", width/2, height/2 + 30);
  }
}

// --- UI helpers ---
function drawCategoryButton(cx, cy, label) {
  push();
  rectMode(CENTER);
  fill(240);
  stroke(0);
  rect(cx, cy, 200, 64, 10);
  noStroke();
  fill(0);
  textSize(18);
  text(label, cx, cy);
  pop();
}

function drawPalette() {
  // colors bottom
  for (let b of paletteBoxes) {
    noStroke();
    fill(b.color);
    rect(b.x, b.y, b.w, b.h);
    // highlight selected color
    if (selected.type === "color" && selected.value === b.color) {
      stroke(0); strokeWeight(2);
      noFill();
      rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
      noStroke();
    }
  }
  // eraser box
  fill(240);
  stroke(0);
  rect(eraserBox.x, eraserBox.y, eraserBox.w, eraserBox.h);
  noStroke();
  fill(0);
  textSize(12);
  text("E", eraserBox.x + eraserBox.w/2, eraserBox.y + eraserBox.h/2);

  if (selected.type === "eraser") {
    stroke(0); strokeWeight(2); noFill();
    rect(eraserBox.x - 2, eraserBox.y - 2, eraserBox.w + 4, eraserBox.h + 4);
    noStroke();
  }

  // eraser size buttons (show small/med/large icons)
  for (let i=0;i<eraserSizeButtons.length;i++){
    let b = eraserSizeButtons[i];
    fill(230);
    stroke(0);
    rect(b.x, b.y, b.w, b.h);
    noStroke();
    fill(0);
    // draw dot representing size
    fill(0);
    ellipse(b.x + b.w/2, b.y + b.h/2, b.size/3);
    // highlight if active size
    if (selected.type === "eraser" && selected.value === b.size) {
      stroke(0); strokeWeight(2); noFill();
      rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
      noStroke();
    }
  }
}

// --- input handling ---
function mousePressed() {
  uiPressed = false;

  if (state === "category") {
    // check category buttons
    let leftX = width/2 - 150, rightX = width/2 + 150, y = height/2;
    if (mouseX >= leftX - 100 && mouseX <= leftX + 100 && mouseY >= y - 32 && mouseY <= y + 32) {
      pickPrompt(categories[round-1].a);
      return;
    }
    if (mouseX >= rightX - 100 && mouseX <= rightX + 100 && mouseY >= y - 32 && mouseY <= y + 32) {
      pickPrompt(categories[round-1].b);
      return;
    }
  }
  else if (state === "draw") {
    // check bottom palette first (UI)
    // colors
    for (let b of paletteBoxes) {
      if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
        selected.type = "color";
        selected.value = b.color;
        uiPressed = true;
        return;
      }
    }
    // eraser box
    if (mouseX >= eraserBox.x && mouseX <= eraserBox.x + eraserBox.w &&
        mouseY >= eraserBox.y && mouseY <= eraserBox.y + eraserBox.h) {
      selected.type = "eraser";
      selected.value = eraserSizes[1]; // default medium if not chosen
      uiPressed = true;
      return;
    }
    // eraser size buttons
    for (let b of eraserSizeButtons) {
      if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
        selected.type = "eraser";
        selected.value = b.size;
        uiPressed = true;
        return;
      }
    }
    // clicking elsewhere will be treated as drawing start (uiPressed stays false)
  }
}

function mouseDragged() {
  if (state !== "draw") return;
  if (uiPressed) return; // don't draw while interacting with UI

  // actual drawing on drawLayer (so UI overlay doesn't wipe strokes)
  if (selected.type === "eraser") {
    let s = selected.value || eraserSizes[1];
    drawLayer.noStroke();
    drawLayer.fill(255);
    drawLayer.ellipse(mouseX, mouseY, s, s);
  } else {
    drawLayer.stroke(selected.value);
    drawLayer.strokeWeight(4);
    drawLayer.line(pmouseX, pmouseY, mouseX, mouseY);
  }
  hasDrawn = true;
}

function mouseReleased() {
  uiPressed = false;
}

function keyPressed() {
  if (state === "name" && (keyCode === ENTER || keyCode === RETURN)) {
    playerName = nameInput.value().trim() || "Player";
    nameInput.hide();
    state = "instructions";
  } else if (state === "instructions" && (keyCode === ENTER || keyCode === RETURN)) {
    state = "category";
  } else if (state === "win" && (key === 'r' || key === 'R')) {
    resetGame();
  }
}

function pickPrompt(categoryKey) {
  // choose a random prompt from the category
  currentPrompt = random(items[categoryKey]);
  // prepare drawing round
  state = "draw";
  startTime = millis();
  hasDrawn = false;
  // clear drawing area for fresh round
  drawLayer.background(255);
  // default selection remains what user had (so they can keep color)
}

function resetGame() {
  round = 1;
  state = "category";
  drawLayer.background(255);
  hasDrawn = false;
  selected.type = "color";
  selected.value = paletteColors[0];
}
