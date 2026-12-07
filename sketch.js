// ROSETTA ——「给未来的物件」
//
// 一块铭牌、一部手机、一本备忘录。铭牌上写着五句未来语言，每句里有一个词要你读出来：
// 先点手机上的标记打开那个部件，听它发出的录音，在下面的转写里找出对应的词，
// 找到了就写进右边的备忘录。五个词都读完之后，备忘录那一页会变成一位未来考古学家
// 留下的记录——同样用未来语言写，挖掉四个词，要你把它们拖回去。
//
// 用到的东西：p5 绘图、数组、if/for、自定义函数、一个 class（Phone）、mousePressed。

// ============ 一、状态变量 ============
// 手机、资源、语言表、铭牌、备忘录、记录页、当前打开的是哪一块、是否已经读完。
// 下面这段是手机和素材，可空（图片没加载到也不崩）
let phone;
let cam = null;
let camReady = false;

let photo = null;
let cover = null;
let audio = null;
let audioFailed = false;
let usingLoop = false;
let musicWanted = false;
let audioFlats = 0;
let showIntro = false;

// 语言表：0–4 是五个要读的实词，5–9 是语法词，10–11 是两个连接词，
// 12 之后是铭牌上不完全翻译的装饰词和标点
// the language: five words to be read, five grammar words,
// two connectors that only hold a line together
let wForm = [];
let wEn = [];
let gForm = [];
let gEn = [];
let cForm = [];
let xForm = [];
let xEn = [];
let givenForm = [];
let givenEn = [];

let partTarget = [];
let partCap = [];
let partName = [];
let partObs = [];
let partEn = [];
let partText = [];     // the line recovered from the recording
let partCandA = [];    // three of its words, offered as readings
let partCandB = [];
let partCandC = [];
let partAns = [];      // the one that reads this part's word
let partBadgeX = [];
let partBadgeY = [];
let partTickX = [];
let partTickY = [];

// 备忘录：读出一个词就往里加一条
// the memorandum, which grows
let memoForm = [];
let memoEn = [];
let memoObject = [];
let read = [];

let noteLines = [];
let noteAnswer = [];
let noteGap = [];
let noteGlossed = [];
let noteRect = [];
let noteSlots = [-1, -1, -1, -1];
let noteUsed = [false, false, false, false, false];
let noteHeld = -1;
let noteFlash = -1;
let noteFlashT = 0;
let noteWon = false;
let noteAlpha = 255;

let openPart = -1;

let showNote = false;
let wrongWord = [];
let solved = false;


// ============ 二、启动 ============
// 建画布、加载两张图片、把语言/铭牌/记录三张表填好，然后回到初始状态
function setup() {
  let cnv = createCanvas(1280, 800);
  cnv.style("max-width", "100%");
  cnv.style("height", "auto");
  document.body.style.margin = "0";
  document.body.style.background = "#0b1413";

  textFont("Arial");
  phone = new Phone(120, 168, 208, 384);
  loadStill("assets/photo.jpg", "photo");
  loadStill("assets/cover.jpg", "cover");
  defineLanguage();
  definePlate();
  defineNote();
  restart();
  showIntro = true;
}

// 重来一次：清空所有读过的词、备忘录和记录页，手机回到黑屏
function restart() {
  for (let i = 0; i < 5; i++) {
    read[i] = false;
  }
  for (let i = 0; i < 4; i++) {
    noteSlots[i] = -1;
  }
  memoForm = [];
  memoEn = [];
  memoObject = [];
  openPart = -1;
  noteHeld = -1;
  noteFlash = -1;
  noteFlashT = 0;
  noteWon = false;
  for (let i = 0; i < 5; i++) {
    noteUsed[i] = false;
  }
  solved = false;
  wrongWord = [];
  phone.view = 0;
  phone.on = false;
  phone.vol = 0;
  phone.volTimer = 0;
  phone.charging = false;
  phone.charge = 0.82;
  phone.sound = 0;
  phone.flash = 0;
}


// ------------------------------------------------------------
// the language
//
// Every word fuses two of four languages: English, German, French,
// Russian. None of them exists in any of them. Each one joins two
// words that already meant the same thing, the way a creole keeps
// half of each parent.
// ------------------------------------------------------------

// ============ 三、语言：造词与语法 ============
// 每个词由英/德/法/俄四个词里的两个词根拼成，四种语言里都不存在。
// 语法只保留最基本的：句首大写、句末标点、复数靠重复、否定是一个独立的词。
function defineLanguage() {
  // read: what the object's own labels let you work out
  wForm[0] = "klangzvuk";   wEn[0] = "MUSIC";
  wForm[1] = "slovomot";    wEn[1] = "MESSAGE";
  wForm[2] = "bildshot";    wEn[2] = "PICTURE";
  wForm[3] = "zarykraft";   wEn[3] = "CHARGE";
  wForm[4] = "zeitchas";    wEn[4] = "TIME";

  // given: the grammar the archive has already glossed for you
  gForm[0] = "?";           gEn[0] = "question";
  gForm[1] = "furpor";      gEn[1] = "for";
  gForm[2] = "gensmensch";  gEn[2] = "person";
  gForm[3] = "1";           gEn[3] = "one";
  gForm[4] = "nichtpas";    gEn[4] = "not";

  // connectors: never asked about
  cForm[0] = "vondes";
  cForm[1] = "istvo";

  // what the archive had already read, and hands you from the start
  givenForm[0] = "?";          givenEn[0] = "question";
  givenForm[1] = "vondes";     givenEn[1] = "of, from";
  givenForm[2] = "furpor";     givenEn[2] = "for";
  givenForm[3] = "gensmensch"; givenEn[3] = "person";
  givenForm[4] = "nichtpas";   givenEn[4] = "not";
  givenForm[5] = "istvo";      givenEn[5] = "is";
  givenForm[6] = "comviel";    givenEn[6] = "how many";
  givenForm[7] = "diesapp";    givenEn[7] = "this app";

  // the rest of their speech, left unread
  xForm[0] = "svetlum";     // light    FR lumiere + RU svet
  xForm[1] = "kleinpeu";    // small    DE klein + FR peu
  xForm[2] = "immerlong";   // always   DE immer + EN long
  xForm[3] = "stimvox";     // voice    DE Stimme + EN voice
  xForm[4] = "nuitnacht";   // night    FR nuit + DE Nacht
  xForm[5] = "mnogoviel";   // much     RU mnogo + DE viel
  xForm[6] = ",";
  xForm[7] = "\u2014";
  xForm[8] = ".";
  xForm[9] = "1h";
  xForm[10] = "1d";
  xForm[11] = "1y";
  xForm[12] = "comviel";
  xForm[13] = "diesapp";
  xForm[15] = "mogukann";     // can       RU mogu + DE kann
  xForm[16] = "siehvoir";     // to see    DE sieh + FR voir
  xForm[17] = "mussno";       // must      DE muss + RU nuzhno
  xForm[18] = "freudejoy";    // joy       DE Freude + EN joy
  xForm[19] = "teilgive";     // to share  DE teilen + EN give
  xForm[20] = "drugfreund";   // friend    RU drug + DE Freund
  xForm[21] = "sprechtel";    // phone     DE sprechen + EN tell
  xForm[22] = "kraftzell";    // battery   DE Kraft + EN cell
  xForm[23] = "waklev";       // to wake   EN wake + FR lever
  xForm[24] = "schirmform";   // app       DE Schirm + form
  xForm[25] = "spielvox";     // to play   DE spielen + vox
  xForm[26] = "hochlink";     // top left  DE hoch + links
  xForm[27] = "hochrecht";    // top right DE hoch + rechts
  xForm[28] = "balkform";     // bar       DE Balken + form
  xForm[29] = "lautmehr";     // louder    DE laut + EN more
  xForm[30] = "leisunder";    // quieter   DE leise + EN under
  xForm[31] = "sprechtausch"; // to talk   DE sprechen + tauschen
  xForm[32] = "tauschang";    // exchange  DE tauschen + EN exchange
  xForm[33] = "2";
  xForm[34] = "3";
  xForm[35] = "dingform";     // object    DE Ding + FR forme
  xForm[36] = "nimmaend";     // never ends  DE nimmer + EN end

  xEn[0] = "light";
  xEn[1] = "small";
  xEn[2] = "always";
  xEn[3] = "voice";
  xEn[4] = "night";
  xEn[5] = "much";
  xEn[6] = ",";
  xEn[7] = "";
  xEn[8] = "";
  xEn[9] = "1h";
  xEn[10] = "1d";
  xEn[11] = "1y";
  xEn[12] = "how many";
  xEn[13] = "this app";
  xEn[15] = "can";
  xEn[16] = "see";
  xEn[17] = "must";
  xEn[18] = "joy";
  xEn[19] = "share";
  xEn[20] = "friend";
  xEn[21] = "phone";
  xEn[22] = "battery";
  xEn[23] = "wake";
  xEn[24] = "app";
  xEn[25] = "play";
  xEn[26] = "top left";
  xEn[27] = "top right";
  xEn[28] = "bar";
  xEn[29] = "louder";
  xEn[30] = "quieter";
  xEn[31] = "talk";
  xEn[32] = "exchange";
  xEn[33] = "2";
  xEn[34] = "3";
  xEn[35] = "object";
  xEn[36] = "never ends";
}

// 取一个词的英文（记录页的旁注用）；all 为真时连没读过的词也给出
function glossOf(code, all) {
  if (code == 10) {
    return "of";
  }
  if (code == 11) {
    return "is";
  }
  if (code < 5) {
    if (read[code] || all) {
      return wEn[code];
    }
    return "\u2014";
  }
  if (code < 10) {
    return gEn[code - 5];
  }
  if (code == 18 || code == 19 || code == 20) {
    return "";
  }
  if (all) {
    return xEn[code - 12];
  }
  return "\u2014";
}

// 取一个词在屏幕上的写法
function formOf(code) {
  if (code < 5) {
    return wForm[code];
  }
  if (code < 10) {
    return gForm[code - 5];
  }
  if (code < 12) {
    return cForm[code - 10];
  }
  return xForm[code - 12];
}


// the object and its five parts

// ============ 四、铭牌数据：五个部件 ============
// 每个部件一行：名字、描述、它发出的声音、未来语言那一句、要读的词、
// 录音的英文转写、三个候选词里哪个才是答案、标记画在哪儿。
function definePlate() {
  partName[0] = "THE FOUR FIGURES";
  partName[1] = "THE SMALL CELL";
  partName[2] = "THE FIRST SQUARE";
  partName[3] = "THE SECOND SQUARE";
  partName[4] = "THE THIRD SQUARE";

  partEn[0] = "03:47";
  partEn[1] = "Battery 82%";
  partEn[2] = "Music";
  partEn[3] = "Messages";
  partEn[4] = "Camera";

  // what was recovered from the recording that plays at this part
  partText[0] = "what time is it, my phone is dead";
  partCandA[0] = "time";     partCandB[0] = "phone";  partCandC[0] = "dead";
  partAns[0] = "time";

  partText[1] = "don't forget to charge it or the battery will die";
  partCandA[1] = "charge";   partCandB[1] = "battery";  partCandC[1] = "die";
  partAns[1] = "charge";

  partText[2] = "turn it up, this music is the best part";
  partCandA[2] = "up";       partCandB[2] = "music";  partCandC[2] = "part";
  partAns[2] = "music";

  partText[3] = "i got your message, i'm outside, can't talk";
  partCandA[3] = "message";  partCandB[3] = "outside";  partCandC[3] = "talk";
  partAns[3] = "message";

  partText[4] = "did you get the picture? the screen is dark";
  partCandA[4] = "picture";  partCandB[4] = "screen";  partCandC[4] = "dark";
  partAns[4] = "picture";

  partObs[0] = "Four figures in the corner of the face, and two smaller ones after them. They never stop changing, and they never go backwards. Nothing else on the object asks to be read this way.";
  partObs[1] = "A small cell in the other corner, slowly emptying. Something is pushed into the slot at the base, and the cell fills again; afterwards the object works for hours without being fed.";
  partObs[2] = "The first of the squares. Touched, the object starts to sing, and the room changes although the face does not move at all.";
  partObs[3] = "The second square. Opened, it holds short lines written in another hand, answers kept in the order they arrived, each one with a figure beside it.";
  partObs[4] = "The third square. Touched, it opens a circle of dark glass that holds whatever stands in front of it, then flashes as if it had taken something in.";

  // clock -> TIME, battery -> FEED, music -> MUSIC,
  // messages -> MESSAGE, camera -> SIGHT
  // 1  people could read the time
  partCap[0] = [7, 27, 28, 4, 20];
  // 2  people had to charge it, always
  partCap[1] = [7, 29, 3, 18, 14, 20];
  // 3  music is a joy for people
  partCap[2] = [0, 11, 30, 6, 7, 20];
  // 4  people shared messages and pictures
  partCap[3] = [7, 7, 31, 1, 18, 2, 20];
  // 5  a picture is a small joy for a friend
  partCap[4] = [2, 11, 13, 30, 6, 32, 20];

  partTarget[0] = 4;
  partTarget[1] = 3;
  partTarget[2] = 0;
  partTarget[3] = 1;
  partTarget[4] = 2;

  partBadgeX[0] = 96;   partBadgeY[0] = 192;
  partTickX[0] = 138;   partTickY[0] = 189;

  partBadgeX[1] = 364;  partBadgeY[1] = 192;
  partTickX[1] = 306;   partTickY[1] = 189;

  partBadgeX[2] = 166;  partBadgeY[2] = 416;
  partTickX[2] = 166;   partTickY[2] = 444;

  partBadgeX[3] = 224;  partBadgeY[3] = 416;
  partTickX[3] = 224;   partTickY[3] = 444;

  partBadgeX[4] = 282;  partBadgeY[4] = 416;
  partTickX[4] = 282;   partTickY[4] = 444;
}


// the note the archaeologist left

// ============ 五、记录页数据：一段话，四个空 ============
// 这段是未来考古学家用未来语言写下的记录，-1 表示这里挖了一个空。
// noteAnswer 按空格出现的顺序写着每个空该填哪个词。
function defineNote() {
  // the archaeologist's record, clause for clause
  noteLines = [
    47, 11, 33, 20,                                     // the object is a phone
    38, 11, 4, 18, 48, 20,                              // top left the time, never-ending
    39, 11, 34, 18, -1, 29, 18, 9, 35, 33, 20,          // top right the battery: ... must, not wake phone
    8, 36, 11, 37, -1, 20,                              // 1 app is play ...
    45, 40, 18, 41, 18, 42, 20,                         // 2 bars: louder, quieter
    45, 36, 11, 43, 18, 7, 44, -1, 20,                  // 2 app is talk: person exchange ...
    46, 36, 28, 18, 10, -1, 13, 18, 31, 6, 32, 20       // 3 app sees of ... small, share for friend
  ];

  noteGap = [];
  for (let i = 0; i < noteLines.length; i++) {
    if (noteLines[i] == -1) {
      noteGap.push(i);
    }
  }

  noteAnswer = [3, 0, 1, 2];

  // only these carry a gloss; the rest has to be guessed from the sentence
  noteGlossed = [33, 36, 35, 44];
  noteSlots = [-1, -1, -1, -1];
}


// frame

// ============ 六、主循环 ============
// 从后往前画：底纹 → 顶栏 → 铭牌 → 手机 → 音量条 → 五个标记 →
// 中间那一栏（提示 / 打开的部件 / 记录页）→ 备忘录 → 浮层（帮助和开头纸条）
function draw() {
  background(12, 21, 20);

  noStroke();
  fill(18, 30, 28, 110);
  ellipse(640, 400, 1250, 780);

  drawHeader();
  drawPlate();
  phone.show();
  drawSound();
  drawBadges();
  if (openPart >= 0) {
    drawPartPanel(openPart);
  } else if (solved) {
    drawRecordPanel();
  } else {
    drawQuiet();
  }
  drawMemo();

  if (showNote) {
    drawNote();
  }
  if (showIntro) {
    drawIntro();
  }

  if (noteFlash >= 0) {
    noteFlashT++;
    if (noteFlashT > 36) {
      noteFlash = -1;
      noteFlashT = 0;
    }
  }

  if (phone.flash > 0) {
    phone.flash--;
  }
  if (phone.volTimer > 0) {
    phone.volTimer--;
  }
  if (phone.sound > 0) {
    phone.sound = phone.sound - 0.006;
  }
  if (phone.charging && phone.charge < 1) {
    phone.charge = phone.charge + 0.0016;
  }

}

// 顶栏：作品名、副标题、右上角的 ? 和重来按钮
function drawHeader() {
  noStroke();
  fill(216, 178, 112);
  drawLine("slovomot vondes gensmensch", 44, 32, 25);

  fill(120, 116, 100);
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(10);
  text("Plate 1 \u00b7 an object from the present layer \u00b7 inventory 4471", 44, 70);

  noStroke();
  fill(238, 230, 212);
  ellipse(1226, 46, 32, 32);
  fill(70, 60, 44);
  textAlign(CENTER, CENTER);
  textSize(15);
  text("?", 1226, 47);

  noFill();
  stroke(198, 164, 102, 190);
  strokeWeight(1.6);
  arc(1226, 92, 26, 26, -2.2, 2.1);
  noStroke();
  fill(198, 164, 102, 190);
  triangle(1215, 80, 1225, 75, 1222, 88);

  stroke(38, 54, 48);
  strokeWeight(1);
  line(28, 112, 1252, 112);
  noStroke();
}

// 铭牌纸板：左边放手机，右边一栏留给"打开的部件"或"记录页"
function drawPlate() {
  noStroke();
  fill(17, 27, 25);
  rect(28, 120, 672, 664, 6);
  noFill();
  stroke(38, 54, 48);
  strokeWeight(1);
  rect(28.5, 120.5, 671, 663, 6);
  noStroke();
}

// 五个可点的标记：手机开机并停在主屏时才出现；读过的标记变绿
function drawBadges() {
  if (solved) {
    return;
  }
  if (!phone.on) {
    if (phone.view == 0) {
      noFill();
      stroke(200, 166, 104, 110);
      strokeWeight(1.5);
      rect(320, 254, 12, 60, 6);
      noStroke();
    }
    return;
  }
  if (phone.view != 0) {
    return;
  }
  for (let i = 0; i < 5; i++) {
    let bx = partBadgeX[i];
    let by = partBadgeY[i];
    let near = dist(mouseX, mouseY, bx, by) < 18;
    let done = read[partTarget[i]];

    stroke(150, 122, 74, 130);
    strokeWeight(1);
    line(bx, by, partTickX[i], partTickY[i]);
    noStroke();

    if (near || openPart == i) {
      fill(34, 50, 44);
    } else {
      fill(20, 32, 29);
    }
    ellipse(bx, by, 30, 30);

    noFill();
    if (done) {
      stroke(120, 170, 130);
    } else if (near || openPart == i) {
      stroke(226, 188, 118);
    } else {
      stroke(120, 100, 66);
    }
    strokeWeight(1);
    ellipse(bx, by, 30, 30);
    noStroke();

    stroke(206, 168, 104);
    strokeWeight(2.6);
    let gap = 4.2;
    let span = i * gap;
    for (let n = 0; n < i + 1; n++) {
      let nx = bx - span / 2 + n * gap;
      line(nx, by - 5, nx, by + 5);
    }
    noStroke();
  }
}



// 手机左侧的音量条，按音量键时弹出
function drawSound() {
  if (phone.sound <= 0 || phone.vol <= 0) {
    return;
  }
  noFill();
  for (let i = 0; i < 3; i++) {
    stroke(214, 178, 110, (110 * phone.sound - i * 24) * phone.vol);
    strokeWeight(1.2);
    arc(124, 412, 34 + i * 20, 34 + i * 20, 2.5, 4.3);
  }
  noStroke();
  strokeWeight(1);
}


// writing their language

// a capital begins a sentence, and follows a full stop or a question mark
// 一行字里第 i 个词该怎么写：句首和句号后大写，标点贴着前一个词
function shownForm(codes, i) {
  let f = formOf(codes[i]);
  let cap = (i == 0);
  if (i > 0) {
    let before = formOf(codes[i - 1]);
    if (before == "." || before == "?") {
      cap = true;
    }
  }
  if (cap && f.length > 0) {
    return f.charAt(0).toUpperCase() + f.substring(1);
  }
  return f;
}

// 用同一套字体画一行字
function drawLine(str, x, y, size) {
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(size);
  text(str, x, y);
  return textWidth(str);
}

// 每个词的颜色：实词亮、连接词暗、没读过的更暗
function codeColor(code) {
  if (code < 5 && read[code]) {
    return color(146, 178, 148);
  }
  return color(216, 178, 112);
}

// 把一串编号画成一行未来语言（不换行）
function drawCodes(codes, x, y, size, hoverIndex, boxIndex) {
  let cx = x;
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(size);

  for (let i = 0; i < codes.length; i++) {
    let f = shownForm(codes, i);
    let hug = (f == "," || f == "." || f == "?");
    let digit = (f.charAt(0) >= "0" && f.charAt(0) <= "9");
    if (digit) {
      textFont("Arial");
    } else {
      textFont("Arial");
    }
    textSize(size);
    if (hug) {
      cx = cx - size * 0.8;
    }
    if (i == hoverIndex) {
      fill(255, 226, 160);
    } else {
      fill(codeColor(codes[i]));
    }
    text(f, cx, y);
    let w = textWidth(f);

    if (boxIndex == i) {
      noFill();
      stroke(226, 190, 126, 120);
      strokeWeight(1);
      rect(cx - 5, y - 5, w + 10, size + 10, 3);
      noStroke();
    }
    if (hoverIndex == i) {
      stroke(226, 190, 126, 130);
      strokeWeight(1);
      line(cx, y + size + 3, cx + w, y + size + 3);
      noStroke();
    }
    cx = cx + w + size * 0.8;
  }
  return cx - x;
}

// 同上，但会换行；读过的词在头顶多一行绿色小字（"你的猜测浮在符号上方"）
function drawCodesWrapped(codes, x, y, size, maxWidth, boxIndex) {
  let all = solved;
  let cx = x;
  let cy = y;
  let rs = max(9, size * 0.8);
  let lineH = size + rs + 10;
  textFont("Arial");
  textAlign(LEFT, TOP);

  for (let i = 0; i < codes.length; i++) {
    let f = shownForm(codes, i);
    let hug = (f == "," || f == "." || f == "?");
    textSize(size);
    let w = textWidth(f);

    let rub = "";
    if (!hug && (read[codes[i]] || all)) {
      rub = glossOf(codes[i], all);
    }
    // a doubled word is a plural: gloss the pair once
    if (i > 0 && codes[i] == codes[i - 1]) {
      rub = "";
    }
    if (rub == "\u2014") {
      rub = "";
    }

    let rw = 0;
    if (rub != "") {
      textSize(rs);
      rw = textWidth(rub);
    }
    let cell = max(w, rw);

    if (!hug && cx + cell > x + maxWidth && cx > x) {
      cx = x;
      cy = cy + lineH;
    }

    if (rub != "") {
      textSize(rs);
      fill(168, 198, 168, 245);
      text(rub, cx + (cell - rw) / 2, cy - rs - 3);
    }

    textSize(size);
    fill(codeColor(codes[i]));
    if (hug) {
      text(f, cx - size * 0.4, cy);
      cx = cx - size * 0.4 + w + size * 0.3;
    } else {
      text(f, cx + (cell - w) / 2, cy);
    }

    if (boxIndex == i) {
      noFill();
      stroke(226, 190, 126, 130);
      strokeWeight(1);
      rect(cx - 4, cy - 4, cell + 8, size + 8, 3);
      noStroke();
    }

    if (!hug) {
      cx = cx + cell + size * 0.5;
    }
  }
  return cy + size - y;
}

// where in a line the word being read sits
// 这一行里哪个位置是要读的那个词
function targetIndex(i) {
  for (let k = 0; k < partCap[i].length; k++) {
    if (partCap[i][k] == partTarget[i]) {
      return k;
    }
  }
  return -1;
}

// 打开某个部件时，中间那一栏显示的那句话
function capCodes(i) {
  return partCap[i];
}


// the memorandum

// ============ 七、备忘录 ============
// 上半块是档案已经替我们读好的词，下半块是你读出来的词，一条一条往下长
function drawMemo() {
  noStroke();
  fill(0, 0, 0, 70);
  rect(724, 126, 532, 664, 5);
  fill(238, 230, 212);
  rect(720, 120, 532, 664, 5);

  textFont("Arial");
  fill(48, 44, 36);
  textAlign(LEFT, CENTER);
  textSize(13);
  text("Memorandum", 748, 146);

  textAlign(RIGHT, CENTER);
  textSize(11);
  fill(118, 106, 84);
  text(memoForm.length + " / 5", 1224, 146);

  stroke(196, 182, 154);
  strokeWeight(1);
  line(748, 162, 1224, 162);
  noStroke();

  fill(120, 108, 86);
  textAlign(LEFT, CENTER);
  textSize(9);
  text("Already read", 748, 176);

  for (let i = 0; i < 8; i++) {
    let gx = 748 + (i % 2) * 244;
    let gy = 192 + floor(i / 2) * 24;

    textFont("Arial");
    textAlign(LEFT, CENTER);
    textSize(12);
    fill(150, 118, 74);
    text(givenForm[i], gx, gy);
    let w = textWidth(givenForm[i]);

    textFont("Arial");
    textSize(9);
    fill(120, 110, 92);
    text("\u2014 " + givenEn[i], gx + w + 8, gy + 1);
  }

  stroke(196, 182, 154);
  strokeWeight(1);
  line(748, 282, 1224, 282);
  noStroke();

  fill(120, 108, 86);
  textAlign(LEFT, CENTER);
  textSize(9);
  text("Written by you", 748, 292);

  if (memoForm.length == 0) {
    fill(150, 138, 114);
    textFont("Arial");
    textAlign(LEFT, TOP);
    textSize(12);
    text("nothing yet.", 748, 312);
    text("open a part, and find the word written beside it", 748, 334);
    text("in the transcript of its recording.", 748, 356);
  }

  for (let i = 0; i < memoForm.length; i++) {
    let my = 314 + i * 54;

    textFont("Arial");
    textAlign(LEFT, TOP);
    textSize(16);
    fill(150, 104, 52);
    text(memoForm[i], 748, my);
    let w = textWidth(memoForm[i]);

    textFont("Arial");
    textSize(13);
    fill(48, 44, 36);
    text("\u2014  " + memoEn[i], 748 + w + 8, my + 2);

    textSize(9);
    fill(140, 128, 106);
    text("the object calls it \"" + memoObject[i] + "\"", 748, my + 22);

    stroke(210, 198, 172);
    strokeWeight(1);
    line(748, my + 40, 1224, my + 40);
    noStroke();
  }

  textFont("Arial");
}


// the band at the bottom

// one part, as a small task


// the note, and the words that float up to fill it

// ============ 八、记录页：拖词填空 ============
// 词卡的固定位置（两排，用掉的留空位不重排）
function chipRect(i) {
  return { x: 352 + (i % 3) * 112, y: 592 + floor(i / 3) * 48, w: 104, h: 28 };
}

// 鼠标是不是停在第 L 个空上
function overSlot(L) {
  let r = noteRect[L];
  if (r == null) {
    return false;
  }
  return mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h;
}

// 画一个词，必要时在它头顶加一行英文
function drawNoteWord(code, f, x, y, size) {
  let rub = glossOf(code, true);
  let rs = max(9, size * 0.74);
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(rs);
  let rw = rub == "" ? 0 : textWidth(rub);
  textSize(size);
  let w = textWidth(f);
  let cell = max(w, rw);

  if (rub != "") {
    textSize(rs);
    fill(122, 146, 118, noteAlpha);
    text(rub, x + (cell - rw) / 2, y - rs - 2);
  }
  textSize(size);
  fill(48, 44, 36, noteAlpha);
  text(f, x + (cell - w) / 2, y);
  return cell;
}

// 画一张可拖的词卡（未来语 + 英文）
function drawNoteChip(i, x, y, w, h) {
  noStroke();
  fill(250, 244, 230);
  rect(x, y, w, h, 3);
  noFill();
  stroke(150, 122, 74, 210);
  strokeWeight(1);
  rect(x + 0.5, y + 0.5, w - 1, h - 1, 3);
  noStroke();

  let f = formOf(i);
  let rub = glossOf(i, true);
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(9);
  let rw = textWidth(rub);
  textSize(12);
  let tw = textWidth(f);

  textSize(9);
  fill(122, 146, 118, 245);
  text(rub, x + (w - rw) / 2, y - 13);
  textSize(12);
  fill(64, 56, 44);
  text(f, x + (w - tw) / 2, y + 7);
}

// 画一个空：空着是一条虚线框，填对了就显示词和释义
function drawSlot(L, active) {
  let r = noteRect[L];
  noStroke();
  if (noteSlots[L] >= 0) {
    fill(228, 236, 222);
  } else {
    fill(226, 216, 196);
  }
  rect(r.x, r.y, r.w, r.h, 3);
  noFill();
  if (noteFlash == L) {
    stroke(198, 74, 62, 230);
  } else if (noteHeld >= 0 && overSlot(L)) {
    stroke(176, 132, 60, 240);
  } else if (noteSlots[L] >= 0) {
    stroke(110, 150, 116, 220);
  } else if (!active) {
    stroke(190, 180, 158, 160);
  } else {
    stroke(150, 136, 106, 200);
  }
  strokeWeight(1);
  rect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 3);
  noStroke();

  if (noteSlots[L] < 0) {
    return;
  }

  let c = noteSlots[L];
  let f = formOf(c);
  let rub = glossOf(c, true);
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(8);
  let rw = textWidth(rub);
  textSize(12);
  let tw = textWidth(f);
  fill(122, 146, 118, 245);
  textSize(8);
  text(rub, r.x + (r.w - rw) / 2, r.y + 2);
  textSize(12);
  fill(52, 62, 48);
  text(f, r.x + (r.w - tw) / 2, r.y + 13);
}


// 整页记录：标题、进度、段落（四个空）、底部五张词卡；
// 四个都填对之后整页换成英文
function drawRecordPanel() {
  let X = 352;
  let W = 336;

  textAlign(LEFT, TOP);
  textFont("Arial");

  fill(206, 168, 104);
  textSize(9);
  text("The record", X, 146);

  let placed = 0;
  for (let i = 0; i < 4; i++) {
    if (noteSlots[i] >= 0) {
      placed++;
    }
  }
  textAlign(RIGHT, TOP);
  fill(120, 116, 100);
  text(placed + " / 4", X + W, 146);
  textAlign(LEFT, TOP);

  stroke(46, 62, 56);
  strokeWeight(1);
  line(X, 162, X + W, 162);
  noStroke();

  if (noteWon) {
    fill(228, 218, 200);
    textSize(11);
    textLeading(17);
    text("The object is a phone. Top left it shows the time, the only thing it never stops doing, and top right its battery, which must be charged or the phone will not wake. The first app is used to play music, and the two edge bars make it louder or quieter. The second app is for communicating, which allows people to exchange messages. The third app looks out at whatever stands in front of it, and the picture it takes is small enough to share with a friend.", X, 182, W, 320);
    textLeading(17);
    fill(150, 176, 150);
    textSize(10);
    text("the record is read", X, 440);
    return;
  }

  let step = 4;
  for (let L = 0; L < 4; L++) {
    if (noteSlots[L] < 0) {
      step = L;
      break;
    }
  }

  let x = X;
  let y = 184;
  let slotN = 0;
  let newSentence = false;

  for (let t = 0; t < noteLines.length; t++) {
    let code = noteLines[t];

    if (newSentence && code != 20) {
      x = X;
      y = y + 29;
      newSentence = false;
    }

    if (code == -1) {
      let sw = 96;
      if (x + sw > X + W && x > X) {
        x = X;
        y = y + 29;
      }
      noteRect[slotN] = { x: x, y: y - 5, w: sw, h: 24 };
      drawSlot(slotN, slotN <= step);
      x = x + sw + 6;
      slotN++;
      continue;
    }

    let f = shownForm(noteLines, t);
    let hug = (f == "," || f == "." || f == "?");

    if (hug) {
      textSize(12);
      let tw = textWidth(f);
      fill(226, 216, 198);
      text(f, x - 4, y);
      x = x - 4 + tw + 4;
      if (f == ".") {
        newSentence = true;
      }
      continue;
    }

    let rub = "";
    for (let g = 0; g < noteGlossed.length; g++) {
      if (noteGlossed[g] == code) {
        rub = glossOf(code, true);
      }
    }
    let rs = 9;
    textSize(rs);
    let rw = rub == "" ? 0 : textWidth(rub);
    textSize(12);
    let tw = textWidth(f);
    let cell = max(tw, rw);

    if (x + cell > X + W && x > X) {
      x = X;
      y = y + 32;
    }

    if (rub != "") {
      textSize(rs);
      fill(150, 176, 150);
      text(rub, x + (cell - rw) / 2, y - 11);
    }
    textSize(12);
    fill(228, 218, 200);
    text(f, x + (cell - tw) / 2, y);
    x = x + cell + 5;
  }

  for (let i = 0; i < 5; i++) {
    if (noteUsed[i] || noteHeld == i) {
      continue;
    }
    let c = chipRect(i);
    drawNoteChip(i, c.x, c.y, c.w, c.h);
  }

  if (noteHeld >= 0) {
    drawNoteChip(noteHeld, mouseX - 52, mouseY - 14, 104, 28);
  }
}

// ============ 九、中间那一栏 ============
// 什么都没打开时，只留一句提示
function drawQuiet() {
  textAlign(LEFT, TOP);
  textFont("Arial");
  fill(96, 104, 94);
  textSize(10);
  text("click a marker on the object", 372, 146);
}

// 打开某个部件：名字、描述、要读的那句话、录音转写、部件小图
function drawPartPanel(i) {
  let x = 372;
  let w = 300;
  let done = read[partTarget[i]];

  textAlign(LEFT, TOP);
  textFont("Arial");
  fill(206, 168, 104);
  textSize(9);
  text("Part " + (i + 1) + " \u00b7 " + partName[i], x, 144);

  fill(230, 220, 202);
  textSize(11);
  textLeading(16);
  text(partObs[i], x, 164, w, 100);
  textLeading(19);

  fill(120, 116, 100);
  textSize(9);
  text("The word to read", x, 272);

  drawCodesWrapped(capCodes(i), x, 288, 15, w, targetIndex(i));

  noFill();
  stroke(46, 60, 54);
  strokeWeight(1);
  rect(x, 400, w, 104, 4);
  noStroke();

  fill(120, 116, 100);
  textSize(8);
  text("Transcript \u00b7 00:14", x + 12, 410);
  textAlign(RIGHT, TOP);
  text("recording not yet recovered", x + w - 12, 410);
  textAlign(LEFT, TOP);

  let hov = -1;
  if (!done) {
    hov = transcriptHover(i);
  }
  drawTranscript(i, x + 12, 430, 12, hov);

  fill(206, 178, 116);
  textSize(10);
  text("on its face:   " + partEn[i], x, 520);

  noStroke();
  fill(11, 20, 19);
  ellipse(x + 48, 610, 96, 96);
  noFill();
  stroke(44, 60, 54);
  ellipse(x + 48, 610, 96, 96);
  noStroke();
  drawPartZoom(i, x + 48, 610);
}

// the recovered line, with three of its words marked
// 把录音转写排成一行或两行，返回每个词的位置（画和点选共用一套坐标）
function transcriptWords(i, x, y, size, maxW) {
  let words = partText[i].split(" ");
  let out = [];
  let cx = x;
  let cy = y;
  textFont("Arial");
  textSize(size);
  for (let k = 0; k < words.length; k++) {
    let w = words[k];
    let tw = textWidth(w);
    if (cx + tw > x + maxW && cx > x) {
      cx = x;
      cy = cy + size + 8;
    }
    out.push({ w: w, x: cx, y: cy, tw: tw });
    cx = cx + tw + size * 0.42;
  }
  return out;
}

// 画转写：三个候选词标色，鼠标停上去亮起来
function drawTranscript(i, x, y, size, hoverWord) {
  let cells = transcriptWords(i, x, y, size, 276);
  textFont("Arial");
  textAlign(LEFT, TOP);
  textSize(size);

  for (let k = 0; k < cells.length; k++) {
    let cell = cells[k];
    let w = cell.w;
    let bare = cleanWord(w);
    let marked = isCand(i, bare);
    let done = read[partTarget[i]];

    if (done) {
      if (bare == partAns[i]) {
        fill(150, 190, 152);
      } else {
        fill(120, 118, 106);
      }
    } else if (marked && bare == wrongWord[i]) {
      fill(206, 92, 72);
    } else if (marked) {
      if (bare == hoverWord) {
        fill(255, 226, 160);
      } else {
        fill(232, 198, 140);
      }
    } else {
      fill(178, 180, 166);
    }
    text(w, cell.x, cell.y);

    if (marked && !done) {
      if (bare == wrongWord[i]) {
        stroke(206, 92, 72, 170);
      } else {
        stroke(226, 190, 126, 110);
      }
      strokeWeight(1);
      line(cell.x, cell.y + size + 3, cell.x + cell.tw, cell.y + size + 3);
      noStroke();
    }
  }
}

// 去掉标点，只留词本身
function cleanWord(w) {
  let out = "";
  for (let i = 0; i < w.length; i++) {
    let c = w.charAt(i);
    if (c != "," && c != "." && c != "?" && c != "!" && c != "'" && c != "\u2019") {
      out = out + c;
    }
  }
  return out.toLowerCase();
}

// 这个词是不是这一块的候选之一
function isCand(i, word) {
  return word == partCandA[i] || word == partCandB[i] || word == partCandC[i];
}

// which marked word is under the mouse ("" for none)
// 鼠标停在哪个候选词上
function transcriptHover(i) {
  let words = partText[i].split(" ");
  let cx = 524;
  textFont("Arial");
  textSize(16);
  for (let k = 0; k < words.length; k++) {
    let w = words[k];
    let tw = textWidth(w);
    if (mouseX > cx - 3 && mouseX < cx + tw + 3 && mouseY > 698 && mouseY < 726) {
      let bare = cleanWord(w);
      if (isCand(i, bare)) {
        return bare;
      }
      return "";
    }
    cx = cx + tw + 16 * 0.42;
  }
  return "";
}

// 点下去时在哪个候选词上
function transcriptAt(i) {
  let cells = transcriptWords(i, 384, 430, 12, 276);
  for (let k = 0; k < cells.length; k++) {
    let c = cells[k];
    if (mouseX > c.x - 3 && mouseX < c.x + c.tw + 3 && mouseY > c.y - 3 && mouseY < c.y + 15) {
      let bare = cleanWord(c.w);
      if (isCand(i, bare)) {
        return bare;
      }
      return "";
    }
  }
  return "";
}


// the field note

// ============ 十、浮层 ============
// 开头那张纸条：告诉未来的人先按电源键
function drawIntro() {
  noStroke();
  fill(0, 0, 0, 150);
  rect(0, 0, 1280, 800);

  push();
  translate(640, 356);
  rotate(-0.012);

  fill(0, 0, 0, 90);
  rect(-306, -150, 620, 312, 3);
  fill(240, 232, 214);
  rect(-312, -156, 620, 312, 3);

  textAlign(LEFT, TOP);
  textFont("Arial");
  fill(124, 98, 62);
  textSize(9);
  text("to the archaeologist, one thousand years from now", -276, -122);

  stroke(198, 184, 156);
  strokeWeight(1);
  line(-276, -100, 276, -100);
  noStroke();

  fill(48, 44, 36);
  textSize(15);
  textLeading(24);
  text("Study this phone. It was ours, and it mattered to us\nmore than it looks.", -276, -84);

  textSize(14);
  text("To begin, press the power bar on its right edge.", -276, -18);

  textAlign(RIGHT, TOP);
  fill(124, 102, 72);
  textSize(12);
  text("\u2014 the people who left it behind", 276, 34);

  textAlign(LEFT, TOP);
  fill(132, 120, 98);
  textSize(10);
  text("click anywhere", -276, 108);
  pop();
}

// 右上角 ? 打开的说明页
function drawNote() {
  noStroke();
  fill(0, 0, 0, 150);
  rect(0, 0, 1280, 800);

  fill(240, 232, 214);
  rect(316, 146, 648, 500, 4);

  textFont("Arial");
  textAlign(LEFT, TOP);
  fill(48, 44, 36);
  textSize(14);
  text("How to read this plate", 350, 176);

  stroke(196, 182, 154);
  strokeWeight(1);
  line(350, 204, 930, 204);
  noStroke();

  textSize(13);
  textLeading(21);
  fill(58, 52, 42);
  text("1.  Click a marker on the object. One part opens, with the line written beside it.", 350, 214, 580, 66);
  text("2.  The object labels itself in a language we can read: Music, Messages, Camera, Battery, 03:47.", 350, 246, 580, 66);
  text("3.  The top block of the memorandum already holds five words the archive read for you: question, for, person, one, not.", 350, 300, 580, 66);
  text("4.  A recording plays at that part and its transcript is given. Three of its words are marked. One of them reads the word beside the part. Click it, and it is written down.", 350, 354, 580, 66);
  text("5.  With all five written down, the memorandum turns into a page of notes in the same language. Drag the words into its gaps.", 350, 408, 580, 66);

  fill(120, 92, 58);
  text("You are not translating their words. You are translating their object.", 350, 476);

  textSize(11);
  fill(130, 118, 96);
  text("click anywhere to close", 350, 512);
  textFont("Arial");
}


// the object and its five parts

// ------------------------------------------------------------

// ============ 十一、手机类 ============
// 整部手机就是一个对象：位置、开关、音量、电量、当前打开的是哪个 app。
// 每个画面都有自己的方法，draw() 里只调用 phone.show()。
class Phone {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.view = 0;
    this.on = false;
    this.vol = 0;
    this.volTimer = 0;
    this.charging = false;
    this.charge = 0.82;
    this.sound = 0;
    this.flash = 0;
  }

  // 外框：机身、屏幕、边缘的按钮
  show() {
    noStroke();
    fill(0, 0, 0, 120);
    ellipse(this.x + this.w / 2, this.y + this.h + 12, this.w * 0.86, 20);

    fill(24, 32, 32);
    rect(this.x, this.y, this.w, this.h, 32);

    noFill();
    stroke(56, 70, 64);
    strokeWeight(1);
    rect(this.x + 1.5, this.y + 1.5, this.w - 3, this.h - 3, 31);
    noStroke();

    this.screen();
    this.edge();
  }

  // 屏幕里画什么，取决于 phone.view（0 主屏 / 1 信息 / 2 相机 / 3 时钟 / 4 音乐）
  screen() {
    let sx = this.x + 12;
    let sy = this.y + 12;
    let sw = this.w - 24;
    let sh = this.h - 24;

    noStroke();
    if (this.on) {
      fill(11, 24, 28);
    } else {
      fill(6, 9, 10);
    }
    rect(sx, sy, sw, sh, 26);

    if (!this.on) {
      // nothing but the glass
      fill(255, 255, 255, 6);
      rect(sx, sy, sw, sh * 0.4, 26);
      return;
    }

    this.status(sx, sy, sw);

    if (this.view == 0) {
      this.home(sx, sy, sw, sh);
    }
    if (this.view == 1) {
      this.chatView(sx, sy, sw, sh);
    }
    if (this.view == 2) {
      this.cameraView(sx, sy, sw, sh);
    }
    if (this.view == 3) {
      this.clockView(sx, sy, sw, sh);
    }
    if (this.view == 4) {
      this.musicView(sx, sy, sw, sh);
    }

      noStroke();
    if (this.view == 0) {
      fill(150, 176, 170, 90);
    } else {
      fill(200, 220, 214, 150);
    }
    rect(this.x + this.w / 2 - 34, 518, 68, 5, 3);

    if (this.volTimer > 0) {
      this.volumeBar(sx, sy, sw);
    }

    if (this.flash > 0) {
      fill(255, 255, 255, 110);
      rect(sx, sy, sw, sh, 26);
    }
  }

  // 屏幕上方的音量条
  volumeBar(sx, sy, sw) {
    let x = sx + 14;
    let y = sy + 44;
    let w = 74;
    let h = 8;

    noStroke();
    fill(20, 32, 34, 210);
    rect(x - 8, y - 8, w + 16, h + 16, 4);

    fill(90, 104, 100);
    rect(x, y, w, h, 3);

    fill(216, 178, 112);
    rect(x, y, w * this.vol, h, 3);

    if (this.vol == 0) {
      fill(170, 150, 120);
      textFont("Arial");
      textAlign(LEFT, CENTER);
      textSize(7);
      text("muted", x, y + 20);
    }
  }

  // 状态栏：时间、电量
  status(sx, sy, sw) {
    noStroke();
    fill(150, 176, 170);
    textFont("Arial");
    textAlign(LEFT, CENTER);
    textSize(9);
    text("03:47", sx + 14, sy + 18);

    let bx = sx + sw - 34;
    let by = sy + 14;
    noFill();
    stroke(150, 176, 170);
    strokeWeight(1);
    rect(bx, by, 18, 9, 2);
    noStroke();
    if (this.charging) {
      fill(216, 178, 112);
    } else {
      fill(150, 176, 170);
    }
    rect(bx + 2, by + 2, 14 * this.charge, 5);
    rect(bx + 19, by + 3, 2, 3);

    fill(150, 176, 170);
    textAlign(LEFT, CENTER);
    textSize(7);
    text(round(this.charge * 100) + "%", bx - 22, by + 5);
  }

  // 主屏：三个 app 图标和底部的 home 条
  home(sx, sy, sw, sh) {
    noStroke();
    fill(120, 150, 152, 26);
    textFont("Arial");
    textAlign(LEFT, TOP);
    textSize(9);
    text("Monday 14 April", sx + 26, sy + 62);

    this.icon(166, 462, 0);
    this.icon(224, 462, 1);
    this.icon(282, 462, 2);

    textFont("Arial");
    textAlign(CENTER, TOP);
    textSize(8);
    fill(190, 208, 202);
    text("Music", 166, 483);
    text("Messages", 224, 483);
    text("Camera", 282, 483);

  }

  // 单个 app 图标（音乐 / 信息 / 相机）
  icon(cx, cy, kind) {
    noStroke();
    if (kind == 0) {
      fill(64, 100, 92);
      rect(cx - 17, cy - 17, 34, 34, 9);
      fill(206, 228, 212);
      ellipse(cx - 6, cy + 5, 8, 6);
      rect(cx - 3, cy - 9, 3, 16);
      triangle(cx - 3, cy - 10, cx + 8, cy - 7, cx - 3, cy - 2);
    }
    if (kind == 1) {
      fill(58, 92, 96);
      rect(cx - 17, cy - 17, 34, 34, 9);
      fill(206, 228, 212);
      rect(cx - 10, cy - 8, 20, 13, 4);
      triangle(cx - 4, cy + 5, cx + 2, cy + 5, cx - 5, cy + 10);
    }
    if (kind == 2) {
      fill(52, 76, 88);
      rect(cx - 17, cy - 17, 34, 34, 9);
      noFill();
      stroke(206, 226, 232);
      strokeWeight(2);
      ellipse(cx, cy - 2, 14, 14);
      noStroke();
      fill(206, 226, 232);
      rect(cx - 8, cy + 8, 16, 3, 1);
    }
  }

  // 信息 app：对方发来一张照片，两条回复
  chatView(sx, sy, sw, sh) {
    noStroke();
    fill(16, 30, 34);
    rect(sx, sy + 30, sw, sh - 30, 24);

    textFont("Arial");
    textAlign(LEFT, CENTER);
    textSize(8);
    fill(150, 176, 170);
    text("Messages", sx + 14, sy + 46);

      let bx = sx + 12;
    let by = sy + 58;
    let bs = 116;

    fill(38, 58, 60);
    rect(bx, by, bs, bs, 10);
    if (photo != null && photo.width > 0) {
      let side = min(photo.width, photo.height);
      let ox = (photo.width - side) / 2;
      let oy = (photo.height - side) / 2;
      drawingContext.drawImage(photo, ox, oy, side, side, bx + 3, by + 3, bs - 6, bs - 6);
    } else {
      fill(30, 46, 48);
      rect(bx + 3, by + 3, bs - 6, bs - 6, 8);
      fill(110, 126, 122);
      textAlign(CENTER, CENTER);
      textSize(7);
      text("no image", bx + bs / 2, by + bs / 2);
    }

      let ry = by + bs + 12;
    fill(34, 60, 52);
    rect(sx + 44, ry, 124, 26, 9);
    fill(206, 228, 212);
    textAlign(LEFT, CENTER);
    textSize(8);
    text("Wow so cute", sx + 54, ry + 13);

    fill(34, 60, 52);
    rect(sx + 118, ry + 32, 50, 28, 9);
    textAlign(CENTER, CENTER);
    textSize(16);
    text("\uD83D\uDE0D", sx + 143, ry + 47);
  }

  // 相机 app：把电脑摄像头的画面裁进手机屏幕
  cameraView(sx, sy, sw, sh) {
    noStroke();
    fill(8, 14, 16);
    rect(sx, sy + 30, sw, sh - 30, 24);

    let vx = sx + 14;
    let vy = sy + 64;
    let vw = sw - 28;
    let vh = 196;

    fill(30, 44, 48);
    rect(vx, vy, vw, vh, 4);

    let video = null;
    if (camReady && cam != null && cam.elt) {
      video = cam.elt;
    }

    if (video != null && video.videoWidth > 0) {
      let sa = video.videoWidth / video.videoHeight;
      let da = vw / vh;
      let cx0 = 0;
      let cy0 = 0;
      let cw = video.videoWidth;
      let ch = video.videoHeight;
      if (sa > da) {
        cw = video.videoHeight * da;
        cx0 = (video.videoWidth - cw) / 2;
      } else {
        ch = video.videoWidth / da;
        cy0 = (video.videoHeight - ch) / 2;
      }
      drawingContext.drawImage(video, cx0, cy0, cw, ch, vx, vy, vw, vh);
    } else {
      fill(14, 22, 24);
      rect(vx, vy, vw, vh, 4);
      fill(60, 84, 90);
      ellipse(vx + vw / 2, vy + vh / 2, 54, 54);
      fill(150, 176, 170);
      textAlign(CENTER, CENTER);
      textSize(7);
      text("no camera", vx + vw / 2, vy + vh - 18);
    }

    stroke(200, 220, 224, 150);
    strokeWeight(1.5);
    line(vx + 8, vy + 8, vx + 26, vy + 8);
    line(vx + 8, vy + 8, vx + 8, vy + 26);
    line(vx + vw - 8, vy + 8, vx + vw - 26, vy + 8);
    line(vx + vw - 8, vy + 8, vx + vw - 8, vy + 26);
    noStroke();

    fill(150, 176, 170);
    textAlign(LEFT, CENTER);
    textSize(8);
    text("Camera", sx + 14, sy + 46);

  }

  // 音乐 app：唱片封套、歌名、进度条、播放暂停
  musicView(sx, sy, sw, sh) {
    noStroke();
    fill(10, 20, 24);
    rect(sx, sy + 30, sw, sh - 30, 24);

    fill(150, 176, 170);
    textFont("Arial");
    textAlign(LEFT, CENTER);
    textSize(8);
    text("Music", sx + 14, sy + 46);

      let ax = sx + 24;
    let ay = sy + 62;
    let aw = sw - 48;

    if (cover != null && cover.width > 0) {
      let side = min(cover.width, cover.height);
      let ox = (cover.width - side) / 2;
      let oy = (cover.height - side) / 2;
      drawingContext.drawImage(cover, ox, oy, side, side, ax, ay, aw, aw);
      noFill();
      stroke(20, 26, 24, 160);
      strokeWeight(1);
      rect(ax + 0.5, ay + 0.5, aw - 1, aw - 1, 3);
      noStroke();
    } else {
      fill(122, 84, 168);
      rect(ax, ay, aw, aw);
      fill(226, 200, 150);
      ellipse(ax + aw * 0.52, ay + aw * 0.46, aw * 0.30, aw * 0.30);
      fill(122, 84, 168);
      ellipse(ax + aw * 0.52, ay + aw * 0.46, aw * 0.20, aw * 0.20);
      fill(238, 226, 200);
      textAlign(LEFT, BOTTOM);
      textSize(6);
      text("single", ax + 10, ay + aw - 9);
      textAlign(RIGHT, BOTTOM);
      text("1987", ax + aw - 10, ay + aw - 9);
    }

    fill(226, 218, 200);
    textAlign(LEFT, TOP);
    textSize(9);
    if (usingLoop) {
      text("Built-in", sx + 16, ay + aw + 14);
      text("loop", sx + 16, ay + aw + 26);
    } else {
      text("Never Gonna", sx + 16, ay + aw + 14);
      text("Give You Up", sx + 16, ay + aw + 26);
    }

    fill(150, 176, 170);
    textSize(7);
    if (usingLoop) {
      text("drop never.mp3 in assets/", sx + 16, ay + aw + 42);
    } else if (audioFailed) {
      text("no recording", sx + 16, ay + aw + 42);
    } else {
      text("Rick Astley", sx + 16, ay + aw + 42);
    }

    // progress
    let px = sx + 16;
    let pw = sw - 32;
    let py = ay + aw + 62;
    let prog = 0;
    if (audio != null && audio.duration > 0) {
      prog = audio.currentTime / audio.duration;
    }
    fill(60, 78, 74);
    rect(px, py, pw, 3, 2);
    fill(216, 178, 112);
    rect(px, py, pw * prog, 3, 2);

    // play / pause
    let bx = sx + sw / 2;
    let by = py + 34;
    noFill();
    stroke(150, 176, 170, 160);
    strokeWeight(1);
    ellipse(bx, by, 34, 34);
    noStroke();
    fill(216, 178, 112);
    if (audio != null && !audio.paused) {
      rect(bx - 6, by - 7, 4, 14, 1);
      rect(bx + 2, by - 7, 4, 14, 1);
    } else {
      triangle(bx - 5, by - 8, bx - 5, by + 8, bx + 9, by);
    }

    fill(120, 136, 132);
    textAlign(CENTER, TOP);
    textSize(7);
    text("tap the sleeve to play or stop", sx + sw / 2, by + 24);
  }

  // 时钟 app
  clockView(sx, sy, sw, sh) {
    noStroke();
    fill(9, 18, 22);
    rect(sx, sy + 30, sw, sh - 30, 24);
    fill(220, 232, 226);
    textAlign(CENTER, CENTER);
    textSize(32);
    text("03:47", sx + sw / 2, sy + 136);
    textSize(8);
    fill(150, 176, 170);
    text("Monday 14 April", sx + sw / 2, sy + 170);
  }

  // 机身边缘：右边的电源条、左边的两个音量条
  edge() {
    noStroke();
    fill(52, 64, 58);
    rect(this.x + this.w - 3, this.y + 92, 6, 44, 3);
    rect(this.x - 3, this.y + 74, 6, 20, 3);
    rect(this.x - 3, this.y + 100, 6, 20, 3);

    fill(12, 18, 18);
    rect(this.x + 88, this.y + this.h - 8, 32, 7, 3);

    fill(16, 22, 22);
    rect(this.x + 82, this.y + 8, 44, 16, 8);

    fill(30, 44, 48);
    ellipse(this.x + 98, this.y + 16, 11, 11);
    fill(70, 110, 120, 150);
    ellipse(this.x + 96, this.y + 14, 4, 4);

    fill(60, 74, 68);
    rect(this.x + 112, this.y + 14, 22, 4, 2);
  }
}


// zoom drawings

// ============ 十二、小图与交互 ============
// 五个部件的放大图（时钟、电池、音乐、信息、相机）
function drawPartZoom(i, cx, cy) {
  noStroke();
  if (i == 0) {
    fill(52, 62, 58);
    ellipse(cx, cy, 104, 104);
    fill(12, 20, 22);
    ellipse(cx, cy, 92, 92);
    stroke(206, 168, 104);
    strokeWeight(3);
    line(cx, cy, cx, cy - 30);
    line(cx, cy, cx + 22, cy + 12);
    noStroke();
    fill(206, 168, 104);
    ellipse(cx, cy, 7, 7);
  }
  if (i == 1) {
    fill(50, 62, 58);
    rect(cx - 40, cy - 20, 80, 40, 4);
    fill(216, 178, 112);
    rect(cx - 36, cy - 16, 72 * phone.charge, 32, 2);
    fill(216, 178, 112);
    triangle(cx + 36, cy - 6, cx + 36, cy + 6, cx + 46, cy);
    fill(20, 30, 28);
    textFont("Arial");
    textAlign(CENTER, CENTER);
    textSize(13);
    text(round(phone.charge * 100) + "%", cx, cy + 1);
  }
  if (i == 2) {
    fill(58, 96, 88);
    rect(cx - 40, cy - 40, 80, 80, 18);
    fill(200, 226, 208);
    ellipse(cx - 8, cy + 4, 16, 12);
    rect(cx - 1, cy - 20, 4, 26);
    triangle(cx - 1, cy - 22, cx + 19, cy - 15, cx - 1, cy - 8);
  }
  if (i == 3) {
    fill(58, 96, 88);
    rect(cx - 40, cy - 40, 80, 80, 18);
    fill(200, 226, 208);
    rect(cx - 26, cy - 16, 44, 24, 7);
    triangle(cx - 8, cy + 8, cx + 4, cy + 8, cx - 10, cy + 18);
    fill(120, 176, 148);
    rect(cx + 2, cy + 14, 20, 15, 6);
  }
  if (i == 4) {
    fill(30, 44, 46);
    ellipse(cx, cy, 104, 104);
    fill(10, 19, 22);
    ellipse(cx, cy, 76, 76);
    fill(36, 62, 70);
    ellipse(cx, cy, 56, 56);
    fill(126, 178, 190, 110);
    ellipse(cx - 13, cy - 13, 24, 16);
    fill(58, 90, 96, 160);
    ellipse(cx + 12, cy + 14, 12, 8);
  }
}


// what a click means

// 一次点击从上到下判断：浮层 → 顶栏按钮 → 电源/音量 → 手机里的 app →
// 五个标记 → 记录页的词卡 → 录音转写里的候选词
function mousePressed() {
  if (showIntro) {
    showIntro = false;
    return;
  }

  if (showNote) {
    showNote = false;
    return;
  }

  if (dist(mouseX, mouseY, 1226, 46) < 16) {
    showNote = true;
    return;
  }
  if (dist(mouseX, mouseY, 1226, 92) < 16) {
    restart();
    return;
  }

  if (mouseX > 316 && mouseX < 344 && mouseY > 250 && mouseY < 314) {
    togglePower();
    return;
  }
  if (phone.on && mouseX > 108 && mouseX < 134 && mouseY > 236 && mouseY < 298) {
    if (mouseY < 268) {
      setVolume(phone.vol + 0.2);
    } else {
      setVolume(phone.vol - 0.2);
    }
    return;
  }

  if (phone.on && mouseX > 132 && mouseX < 316 && mouseY > 180 && mouseY < 540) {
    if (phone.view != 0 && mouseX > 188 && mouseX < 260 && mouseY > 506 && mouseY < 538) {
      goHome();
      return;
    }
    if (phone.view == 4 && mouseX > 156 && mouseX < 292 && mouseY > 242 && mouseY < 378) {
      if (musicWanted) {
        pauseMusic();
      } else {
        playMusic();
      }
      return;
    }
    if (phone.view == 0) {
      if (mouseX > 147 && mouseX < 185 && mouseY > 443 && mouseY < 481) {
        inspect(2);
        return;
      }
      if (mouseX > 205 && mouseX < 243 && mouseY > 443 && mouseY < 481) {
        inspect(3);
        return;
      }
      if (mouseX > 263 && mouseX < 301 && mouseY > 443 && mouseY < 481) {
        inspect(4);
        return;
      }
    }
  }

  if (phone.on && phone.view == 0) {
    for (let i = 0; i < 5; i++) {
      if (dist(mouseX, mouseY, partBadgeX[i], partBadgeY[i]) < 18) {
        inspect(i);
        return;
      }
    }
  }

  if (openPart >= 0) {
    let word = transcriptAt(openPart);
    if (word != "") {
      if (!read[partTarget[openPart]]) {
        tryTranscript(openPart, word);
      }
      return;
    }
    if (mouseX > 360 && mouseX < 700 && mouseY > 130 && mouseY < 780) {
      return;
    }
    openPart = -1;
    return;
  }

  if (solved) {
    for (let i = 0; i < 5; i++) {
      if (noteUsed[i]) {
        continue;
      }
      let c = chipRect(i);
      if (mouseX > c.x && mouseX < c.x + c.w && mouseY > c.y - 14 && mouseY < c.y + c.h) {
        noteHeld = i;
        return;
      }
    }
  }
}

// 松开鼠标：拖着的词卡落在哪个空里，对了就填上，错了闪红
function mouseReleased() {
  if (noteHeld < 0) {
    return;
  }
  for (let L = 0; L < 4; L++) {
    if (overSlot(L)) {
      if (noteHeld == noteAnswer[L]) {
        noteSlots[L] = noteHeld;
        noteUsed[noteHeld] = true;
        if (noteSlots[0] >= 0 && noteSlots[1] >= 0 && noteSlots[2] >= 0 && noteSlots[3] >= 0) {
          noteWon = true;
        }
      } else {
        noteFlash = L;
      }
      break;
    }
  }
  noteHeld = -1;
}

// ============ 十三、资源和动作 ============
// 加载一张图；先找 assets/，找不到就找同名的（p5 网页编辑器没有文件夹时用）
function loadStill(path, which) {
  let im = new Image();
  im.onload = function () {
    if (which == "photo") {
      photo = im;
    } else {
      cover = im;
    }
  };
  im.onerror = function () {
    // the p5 web editor has no folders unless you make them
    let alt = new Image();
    alt.onload = function () {
      if (which == "photo") {
        photo = alt;
      } else {
        cover = alt;
      }
    };
    alt.src = path.replace("assets/", "");
  };
  im.src = path;
}

// 第一次需要时才创建音乐对象，并处理"文件不存在"的兜底
function ensureSong() {
  if (audio != null) {
    return;
  }
  audio = new Audio();
  audio.loop = true;
  audio.volume = phone.vol;
  audio.src = "assets/never.mp3";

  audio.addEventListener("error", function () {
    if (audioFlats < 1) {
      audioFlats++;
      audio.src = "never.mp3";
      audio.load();
      if (musicWanted) {
        audio.play().catch(function () {});
      }
      return;
    }
    if (usingLoop) {
      audioFailed = true;
      return;
    }
    usingLoop = true;
    audio.src = "assets/placeholder.wav";
    audio.load();
    if (musicWanted) {
      audio.play().catch(function () {});
    }
  });

  audio.addEventListener("playing", function () {
  });
}

// 开始播放
function playMusic() {
  musicWanted = true;
  ensureSong();
  // this runs inside the click, so the browser lets it start
  audio.play().catch(function () {});
}

// 暂停
function pauseMusic() {
  musicWanted = false;
  if (audio != null) {
    audio.pause();
  }
}

// 电源键：开 / 关
function togglePower() {
  phone.on = !phone.on;
  phone.view = 0;
  phone.volTimer = 0;
  if (!phone.on) {
    openPart = -1;
  }
}

// 音量键：同时改手机上的条和真正的声音
function setVolume(v) {
  phone.vol = constrain(v, 0, 1);
  phone.volTimer = 110;
  if (audio != null) {
    audio.volume = phone.vol;
  }
}

// 打开摄像头（需要 http/https，双击本地文件是打不开的）
function startCamera() {
  if (cam != null) {
    return;
  }
  cam = createCapture(VIDEO, function () {
    camReady = true;
  });
  cam.size(320, 240);
  cam.position(-9999, -9999);
  if (cam.elt) {
    cam.elt.setAttribute("playsinline", "");
  }
}

// 底部的 home 条：回到主屏
function goHome() {
  phone.view = 0;
  openPart = -1;
}

// 点开第 i 个部件：打开对应的 app、播放它的声音、把中间那一栏换成它
function inspect(i) {
  openPart = i;

  if (i == 0) {
    phone.view = 3;
  }
  if (i == 1) {
    phone.charging = true;
    phone.view = 0;
  }
  if (i == 2) {
    phone.view = 4;
    phone.sound = 1;
    if (phone.vol == 0) {
      setVolume(0.5);
    }
    playMusic();
  }
  if (i == 3) {
    phone.view = 1;
  }
  if (i == 4) {
    phone.view = 2;
    phone.flash = 12;
    startCamera();
  }
}

// 在转写里点了一个词：对了写进备忘录，错了标红
function tryTranscript(i, word) {
  let target = partTarget[i];

  if (word == partAns[i]) {
    if (read[target]) {
      return;
    }
    read[target] = true;
    memoForm[memoForm.length] = wForm[target];
    memoEn[memoEn.length] = partAns[i];
    memoObject[memoObject.length] = partEn[i];
    wrongWord[i] = "";
    checkSolved();
    return;
  }

  wrongWord[i] = word;
}

// 五个词都读完了吗？读完就把记录页打开
function checkSolved() {
  let count = 0;
  for (let i = 0; i < 5; i++) {
    if (read[i]) {
      count++;
    }
  }
  if (count == 5) {
    solved = true;
  }
}


