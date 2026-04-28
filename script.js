/* ============================================================
   CONFIG
   Replace WEBHOOK_URL with your backend endpoint before deploying.
   Never expose a Discord webhook URL (or any secret) in client-side code.
   ============================================================ */
const CONFIG = {
  WEBHOOK_URL: "/api/submit" // ← point this to your backend
};

/* ============================================================
   STATE
   ============================================================ */

const activeMainSelections = {
  body: null,
  arms: null,
  neck: null,
  leggings: null,
  legcuff: null,
  legcuff1: null,
  ruffles: null,
  side: null,
  skirt: null,
  waist: null,
  bow: null,
  hats: null,
  hatears: null,
  ears: null,
  chains: false
};

let currentCategory = "ears";
let selectedStyleId  = null;
let isSubmitting     = false;

/* ============================================================
   LAYER HELPERS
   ============================================================ */

function setLayer(layerId, filepath) {
  document.getElementById(layerId).src = filepath;
}

function clearLayer(layerId) {
  document.getElementById(layerId).src = "";
}

/* ============================================================
   GENERIC GROUP TOGGLE
   ============================================================ */

function hideAllGroups(groupName) {
  document.querySelectorAll(`[id^="${groupName}-colors-"]`)
    .forEach(el => el.classList.add("hidden"));
}

function toggleGroupItem(groupName, itemId, defaultPath) {
  const layerId       = `layer-${groupName}`;
  const selectedGroup = document.getElementById(`${groupName}-colors-${itemId}`);

  if (activeMainSelections[groupName] === itemId) {
    clearLayer(layerId);
    hideAllGroups(groupName);
    activeMainSelections[groupName] = null;

    if (groupName === "skirt") {
      clearLayer("layer-chains");
      activeMainSelections.chains = false;
    }
    return;
  }

  hideAllGroups(groupName);
  selectedGroup?.classList.remove("hidden");
  setLayer(layerId, defaultPath);
  activeMainSelections[groupName] = itemId;
}

function toggleSingleItem(stateKey, layerId, filepath) {
  if (activeMainSelections[stateKey] === filepath) {
    clearLayer(layerId);
    activeMainSelections[stateKey] = null;
    return;
  }
  setLayer(layerId, filepath);
  activeMainSelections[stateKey] = filepath;
}

function clearGroupSelection(groupName, layerId) {
  clearLayer(layerId);
  hideAllGroups(groupName);
  activeMainSelections[groupName] = null;
}

/* ============================================================
   HAT EARS
   ============================================================ */

function hideAllHatEarGroups() {
  document.querySelectorAll('[id^="hatears-colors-"]')
    .forEach(el => el.classList.add("hidden"));
}

function removeHatEarsIfActive() {
  if (activeMainSelections.hatears !== null) {
    clearLayer("layer-ears");
    hideAllHatEarGroups();
    activeMainSelections.hatears = null;
  }
}

function setHatEarsVariant(filepath) {
  clearHatSelection();
  setLayer("layer-ears", filepath);
  activeMainSelections.hatears = "hatEars1";
  activeMainSelections.ears    = null;
}

function selectHatEars(itemId, defaultPath) {
  if (activeMainSelections.hatears === itemId) {
    clearHatEars();
    return;
  }

  hideAllHatEarGroups();
  clearHatSelection();

  document.getElementById(`hatears-colors-${itemId}`)?.classList.remove("hidden");
  setLayer("layer-ears", defaultPath);
  activeMainSelections.hatears = itemId;
  activeMainSelections.ears    = null;
}

function clearHatEars() {
  if (activeMainSelections.hatears !== null) {
    clearLayer("layer-ears");
  }
  hideAllHatEarGroups();
  activeMainSelections.hatears = null;
}

/* ============================================================
   NORMAL EARS
   ============================================================ */

function selectEarType(itemId, filepath) {
  hideAllHatEarGroups();
  activeMainSelections.hatears = null;

  if (activeMainSelections.ears === itemId) {
    clearLayer("layer-ears");
    activeMainSelections.ears = null;
    return;
  }

  setLayer("layer-ears", filepath);
  activeMainSelections.ears = itemId;
}

/* ============================================================
   HATS
   ============================================================ */

function hideAllHatGroups() {
  document.querySelectorAll('[id^="hats-colors-"]')
    .forEach(el => el.classList.add("hidden"));
}

function setRegularHat(filepath) {
  removeHatEarsIfActive();
  setLayer("layer-hats", filepath);
  clearLayer("layer-tophat");
}

function setTopHat(filepath) {
  removeHatEarsIfActive();
  clearLayer("layer-hats");
  setLayer("layer-tophat", filepath);
}

function selectHatType(itemId, defaultPath) {
  if (activeMainSelections.hats === itemId) {
    clearHatSelection();
    return;
  }

  hideAllHatGroups();
  removeHatEarsIfActive();

  document.getElementById(`hats-colors-${itemId}`)?.classList.remove("hidden");

  if (itemId === "tophat1") {
    setTopHat(defaultPath);
  } else {
    setRegularHat(defaultPath);
  }

  activeMainSelections.hats = itemId;
}

function clearHatSelection() {
  clearLayer("layer-hats");
  clearLayer("layer-tophat");
  hideAllHatGroups();
  activeMainSelections.hats = null;
}

/* ============================================================
   CHAINS
   ============================================================ */

function toggleChains() {
  if (activeMainSelections.chains) {
    clearLayer("layer-chains");
    activeMainSelections.chains = false;
  } else {
    setLayer("layer-chains", "./images/Skirt/chains.png");
    activeMainSelections.chains = true;
  }
}

/* ============================================================
   CLEAR ALL
   ============================================================ */

const CLEARABLE_LAYERS = [
  "layer-leggings", "layer-legcuff", "layer-arms",  "layer-body",
  "layer-ruffles",  "layer-side",    "layer-skirt",  "layer-waist",
  "layer-chains",   "layer-neck",    "layer-bow",    "layer-hats",
  "layer-ears",     "layer-tophat"
];

function clearAllOutfit() {
  CLEARABLE_LAYERS.forEach(clearLayer);

  document.querySelectorAll(".color-options")
    .forEach(el => el.classList.add("hidden"));

  for (const key in activeMainSelections) {
    activeMainSelections[key] = key === "chains" ? false : null;
  }
}

/* ============================================================
   RANDOMIZE
   ============================================================ */

function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function maybe(probability) {
  return Math.random() < probability;
}

function randomizeOutfit() {
  clearAllOutfit();

  /* BODY */
  const bodyChoices = [
    { id: "body1", variants: ["./images/Body/body%201/Body2%20(1).png", "./images/Body/body%201/Body2%20(2).png"] },
    { id: "body2", variants: ["./images/Body/body%202/Body2%20(1).png", "./images/Body/body%202/Body2%20(2).png", "./images/Body/body%202/Body2%20(3).png"] },
    { id: "body3", variants: ["./images/Body/body%203/body3%20(1).png", "./images/Body/body%203/body3%20(2).png", "./images/Body/body%203/body3%20(3).png"] },
    { id: "body4", variants: ["./images/Body/body%204/body4%20(1).png", "./images/Body/body%204/body4%20(2).png", "./images/Body/body%204/body4%20(3).png"] }
  ];
  const body = randomPick(bodyChoices);
  toggleGroupItem("body", body.id, body.variants[0]);
  setLayer("layer-body", randomPick(body.variants));

  /* ARMS */
  const armChoices = [
    { id: "arm1", variants: ["./images/Arms/Arm%201/arm1%20(1).png", "./images/Arms/Arm%201/arm1%20(2).png"] },
    { id: "arm2", variants: ["./images/Arms/Arm%202/arm2%20(1).png", "./images/Arms/Arm%202/arm2%20(2).png", "./images/Arms/Arm%202/arm2%20(3).png"] }
  ];
  const arm = randomPick(armChoices);
  toggleGroupItem("arms", arm.id, arm.variants[0]);
  setLayer("layer-arms", randomPick(arm.variants));

  /* EARS */
  const earChoice = randomPick(["none", "ears1", "ears2", "hatEars1"]);
  if (earChoice === "ears1") {
    selectEarType("ears1", "./images/Ears/ears%20(1).png");
  } else if (earChoice === "ears2") {
    selectEarType("ears2", "./images/Ears/ears%20(2).png");
  } else if (earChoice === "hatEars1") {
    selectHatEars("hatEars1", randomPick([
      "./images/Hats/hat%201/hat1%20(1).png",
      "./images/Hats/hat%201/hat1%20(2).png",
      "./images/Hats/hat%201/hat1%20(3).png"
    ]));
  }

  /* HATS */
  if (earChoice !== "hatEars1" && maybe(0.7)) {
    const hatChoice = randomPick(["hat2", "tophat1"]);

    if (hatChoice === "hat2") {
      selectHatType("hat2", randomPick([
        "./images/Hats/hat%202/hat2%20(1).png",
        "./images/Hats/hat%202/hat2%20(2).png",
        "./images/Hats/hat%202/hat2%20(3).png"
      ]));
    } else {
      selectHatType("tophat1", randomPick([
        "./images/TopHat/tophat%20(1).png",
        "./images/TopHat/tophat%20(2).png",
        "./images/TopHat/tophat%20(3).png"
      ]));
    }
  }

  /* NECK */
  if (maybe(0.8)) {
    const neckChoices = [
      { id: "neck1", variants: ["./images/Neck/neck%201/neck1%20(1).png", "./images/Neck/neck%201/neck1%20(2).png"] },
      { id: "neck2", variants: ["./images/Neck/neck%202/neck2%20(1).png", "./images/Neck/neck%202/neck2%20(2).png"] },
      { id: "neck3", variants: ["./images/Neck/neck%203/neck3%20(1).png", "./images/Neck/neck%203/neck3%20(2).png"] },
      { id: "neck4", variants: ["./images/Neck/neck%204/neck4.png"] }
    ];
    const neck = randomPick(neckChoices);
    toggleGroupItem("neck", neck.id, neck.variants[0]);
    setLayer("layer-neck", randomPick(neck.variants));
  }

  /* LEGGINGS */
  if (maybe(0.7)) {
    const leggingsVariants = [
      "./images/Leggings/leggings%20(1).png",
      "./images/Leggings/leggings%20(2).png"
    ];
    toggleGroupItem("leggings", "leggings1", leggingsVariants[0]);
    setLayer("layer-leggings", randomPick(leggingsVariants));
  }

  /* LEG CUFF */
  if (maybe(0.7)) {
    const cuffChoice = randomPick(["legcuff1", "legcuff2"]);
    if (cuffChoice === "legcuff1") {
      toggleSingleItem("legcuff1", "layer-legcuff", "./images/LegCuff/leg%20(1).png");
    } else {
      const cuffVariants = [
        "./images/LegCuff/leg%20(2).png",
        "./images/LegCuff/leg%20(3).png"
      ];
      toggleGroupItem("legcuff", "legcuff2", cuffVariants[0]);
      setLayer("layer-legcuff", randomPick(cuffVariants));
    }
  }

  /* DECOR */
  if (maybe(0.5)) {
    const rufflesVariants = [
      "./images/Ruffles/ruffles%20(1).png",
      "./images/Ruffles/ruffles%20(2).png"
    ];
    toggleGroupItem("ruffles", "ruffles1", rufflesVariants[0]);
    setLayer("layer-ruffles", randomPick(rufflesVariants));
  }

  if (maybe(0.5)) {
    const sideVariants = [
      "./images/Side/sides%20(1).png",
      "./images/Side/sides%20(2).png"
    ];
    toggleGroupItem("side", "side1", sideVariants[0]);
    setLayer("layer-side", randomPick(sideVariants));
  }

  if (maybe(0.7)) {
    const skirtVariants = [
      "./images/Skirt/skirt%20(1).png",
      "./images/Skirt/skirt%20(2).png",
      "./images/Skirt/skirt%20(3).png",
      "./images/Skirt/skirt%20(4).png"
    ];
    toggleGroupItem("skirt", "skirt1", skirtVariants[0]);
    setLayer("layer-skirt", randomPick(skirtVariants));

    if (maybe(0.5)) toggleChains();
  }

  if (maybe(0.6)) {
    const waistVariants = [
      "./images/Waist/wasit%20(1).png",
      "./images/Waist/wasit%20(2).png",
      "./images/Waist/wasit%20(3).png"
    ];
    toggleGroupItem("waist", "waist1", waistVariants[0]);
    setLayer("layer-waist", randomPick(waistVariants));
  }

  if (maybe(0.5)) {
    const bowVariants = [
      "./images/Bow/bow%20(1).png",
      "./images/Bow/bow%20(2).png",
      "./images/Bow/bow%20(3).png",
      "./images/Bow/bow%20(4).png"
    ];
    toggleGroupItem("bow", "bow1", bowVariants[0]);
    setLayer("layer-bow", randomPick(bowVariants));
  }
}

/* ============================================================
   CANVAS / IMAGE EXPORT
   ============================================================ */

function loadCanvasSafeImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload  = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function renderCharacterToBlob() {
  const character = document.querySelector(".character");
  const layers    = Array.from(character.querySelectorAll(".layer"));
  const canvas    = document.createElement("canvas");

  canvas.width  = character.clientWidth;
  canvas.height = character.clientHeight;

  const ctx = canvas.getContext("2d");

  for (const img of layers) {
    const rawSrc = img.getAttribute("src");
    if (!rawSrc) continue;

    try {
      const safeImg = await loadCanvasSafeImage(rawSrc);
      ctx.drawImage(safeImg, 0, 0, canvas.width, canvas.height);
    } catch (err) {
      console.error("Could not draw layer:", img.id, rawSrc, err);
    }
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas export failed."));
        return;
      }
      resolve(blob);
    }, "image/png");
  });
}

/* ============================================================
   SUBMISSION
   ============================================================ */

function sanitizeCharacterName(rawName) {
  return (rawName || "")
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 15);
}

async function sendCharacterSubmission(providedName = "") {
  const characterName = sanitizeCharacterName(providedName) || "Unnamed Character";

  try {
    const imageBlob = await renderCharacterToBlob();

    const formData = new FormData();
    formData.append(
      "payload_json",
      JSON.stringify({ content: `✨ New Character Submission ✨\n\nName: ${characterName}` })
    );
    formData.append("file", imageBlob, `${characterName}.png`);

    const response = await fetch(CONFIG.WEBHOOK_URL, {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Server returned ${response.status}: ${errorText}`);
    }

    openSuccessModal();
  } catch (err) {
    console.error(err);
    alert(`Submission failed: ${err.message}`);
  }
}

/* ============================================================
   MODAL CONTROLS
   ============================================================ */

function openFinalizeModal() {
  const input = document.getElementById("modal-character-name");
  input.value = "";
  document.getElementById("finalize-modal").classList.remove("hidden");
  input.focus();
}

function closeFinalizeModal() {
  document.getElementById("finalize-modal").classList.add("hidden");
}

async function submitFromModal() {
  if (isSubmitting) return;
  isSubmitting = true;

  const input       = document.getElementById("modal-character-name");
  const cleanedName = sanitizeCharacterName(input.value);
  input.value       = cleanedName;

  if (!cleanedName) {
    alert("Please enter letters only, up to 15 characters.");
    isSubmitting = false;
    return;
  }

  await sendCharacterSubmission(cleanedName);

  isSubmitting = false;
  closeFinalizeModal();
}

function openSuccessModal() {
  document.getElementById("success-modal").classList.remove("hidden");
}

function closeSuccessModal() {
  document.getElementById("success-modal").classList.add("hidden");
}

/* ============================================================
   WARDROBE DATA
   ============================================================ */

const wardrobeCategories = {
  ears: {
    label: "Ears",
    items: [
      {
        id: "ears1",
        label: "Ears 1",
        thumb: "./images/Ears/ears%20(1).png",
        zoom: "350%",
        y: "170%",
        isActive: () => activeMainSelections.ears === "ears1",
        select:   () => selectEarType("ears1", "./images/Ears/ears%20(1).png"),
        colors: []
      },
      {
        id: "ears2",
        label: "Ears 2",
        thumb: "./images/Ears/ears%20(2).png",
        zoom: "350%",
        y: "170%",
        isActive: () => activeMainSelections.ears === "ears2",
        select:   () => selectEarType("ears2", "./images/Ears/ears%20(2).png"),
        colors: []
      },
      {
        id: "hatEars1",
        label: "Hat Ears",
        thumb: "./images/Hats/hat%201/hat1%20(1).png",
        zoom: "350%",
        y: "190%",
        isActive: () => activeMainSelections.hatears === "hatEars1",
        select:   () => selectHatEars("hatEars1", "./images/Hats/hat%201/hat1%20(1).png"),
        colors: [
          {
            label: "blue checker",
            color: `repeating-conic-gradient(#b7c9f4 0% 25%, #ffffff 0% 50%) 0 0 / 16px 16px`,
            action: () => setHatEarsVariant("./images/Hats/hat%201/hat1%20(1).png")
          },
          {
            label: "blue white diagonal",
            color: `repeating-linear-gradient(45deg, #b7c9f4 0 10px, #ffffff 10px 20px)`,
            action: () => setHatEarsVariant("./images/Hats/hat%201/hat1%20(2).png")
          },
          {
            label: "pink stars",
            color: `
              radial-gradient(circle at 20% 20%, white 8%, transparent 9%),
              radial-gradient(circle at 70% 40%, white 8%, transparent 9%),
              radial-gradient(circle at 40% 80%, white 8%, transparent 9%),
              #f4b7cf
            `,
            action: () => setHatEarsVariant("./images/Hats/hat%201/hat1%20(3).png")
          }
        ]
      }
    ]
  },

  body: {
    label: "Body",
    items: [
      {
        id: "body1",
        label: "Body 1",
        thumb: "./images/Body/body%201/Body2%20(1).png",
        zoom: "330%",
        y: "80%",
        isActive: () => activeMainSelections.body === "body1",
        select:   () => toggleGroupItem("body", "body1", "./images/Body/body%201/Body2%20(1).png"),
        colors: [
          { label: "blue", color: "#b7c9f4", action: () => setLayer("layer-body", "./images/Body/body%201/Body2%20(1).png") },
          { label: "pink", color: "#f4b7cf", action: () => setLayer("layer-body", "./images/Body/body%201/Body2%20(2).png") }
        ]
      },
      {
        id: "body2",
        label: "Body 2",
        thumb: "./images/Body/body%202/Body2%20(1).png",
        zoom: "330%",
        y: "80%",
        isActive: () => activeMainSelections.body === "body2",
        select:   () => toggleGroupItem("body", "body2", "./images/Body/body%202/Body2%20(1).png"),
        colors: [
          { label: "split",  color: "linear-gradient(90deg, #b7c9f4 50%, #f4b7cf 50%)", action: () => setLayer("layer-body", "./images/Body/body%202/Body2%20(1).png") },
          { label: "blue",   color: "#b7c9f4",                                           action: () => setLayer("layer-body", "./images/Body/body%202/Body2%20(2).png") },
          { label: "pink",   color: "#f4b7cf",                                           action: () => setLayer("layer-body", "./images/Body/body%202/Body2%20(3).png") }
        ]
      },
      {
        id: "body3",
        label: "Body 3",
        thumb: "./images/Body/body%203/body3%20(1).png",
        zoom: "330%",
        y: "80%",
        isActive: () => activeMainSelections.body === "body3",
        select:   () => toggleGroupItem("body", "body3", "./images/Body/body%203/body3%20(1).png"),
        colors: [
          { label: "pink",  color: "#f4b7cf",                                           action: () => setLayer("layer-body", "./images/Body/body%203/body3%20(1).png") },
          { label: "split", color: "linear-gradient(90deg, #b7c9f4 50%, #f4b7cf 50%)", action: () => setLayer("layer-body", "./images/Body/body%203/body3%20(2).png") },
          { label: "blue",  color: "#b7c9f4",                                           action: () => setLayer("layer-body", "./images/Body/body%203/body3%20(3).png") }
        ]
      },
      {
        id: "body4",
        label: "Body 4",
        thumb: "./images/Body/body%204/body4%20(1).png",
        zoom: "330%",
        y: "80%",
        isActive: () => activeMainSelections.body === "body4",
        select:   () => toggleGroupItem("body", "body4", "./images/Body/body%204/body4%20(1).png"),
        colors: [
          { label: "pink",  color: "#f4b7cf",                                           action: () => setLayer("layer-body", "./images/Body/body%204/body4%20(1).png") },
          { label: "split", color: "linear-gradient(90deg, #b7c9f4 50%, #f4b7cf 50%)", action: () => setLayer("layer-body", "./images/Body/body%204/body4%20(2).png") },
          { label: "blue",  color: "#b7c9f4",                                           action: () => setLayer("layer-body", "./images/Body/body%204/body4%20(3).png") }
        ]
      }
    ]
  },

  arms: {
    label: "Arms",
    items: [
      {
        id: "arm1",
        label: "Arm 1",
        thumb: "./images/Arms/Arm%201/arm1%20(1).png",
        zoom: "450%",
        x: "95%",
        y: "115%",
        isActive: () => activeMainSelections.arms === "arm1",
        select:   () => toggleGroupItem("arms", "arm1", "./images/Arms/Arm%201/arm1%20(1).png"),
        colors: [
          { label: "blue",           color: "#b7c9f4",                                           action: () => setLayer("layer-arms", "./images/Arms/Arm%201/arm1%20(1).png") },
          { label: "pink blue split", color: "linear-gradient(90deg, #f4b7cf 50%, #b7c9f4 50%)", action: () => setLayer("layer-arms", "./images/Arms/Arm%201/arm1%20(2).png") }
        ]
      },
      {
        id: "arm2",
        label: "Arm 2",
        thumb: "./images/Arms/Arm%202/arm2%20(1).png",
        zoom: "450%",
        x: "95%",
        y: "105%",
        isActive: () => activeMainSelections.arms === "arm2",
        select:   () => toggleGroupItem("arms", "arm2", "./images/Arms/Arm%202/arm2%20(1).png"),
        colors: [
          {
            label: "blue pink diagonal",
            color: `repeating-linear-gradient(45deg, #b7c9f4 0 8px, #f4b7cf 8px 16px)`,
            action: () => setLayer("layer-arms", "./images/Arms/Arm%202/arm2%20(1).png")
          },
          { label: "pink blue split", color: "linear-gradient(90deg, #f4b7cf 50%, #b7c9f4 50%)", action: () => setLayer("layer-arms", "./images/Arms/Arm%202/arm2%20(2).png") },
          { label: "blue pink split", color: "linear-gradient(90deg, #b7c9f4 50%, #f4b7cf 50%)", action: () => setLayer("layer-arms", "./images/Arms/Arm%202/arm2%20(3).png") }
        ]
      }
    ]
  },

  hats: {
    label: "Hats",
    items: [
      {
        id: "hat2",
        label: "Hat 2",
        thumb: "./images/Hats/hat%202/hat2%20(1).png",
        zoom: "270%",
        y: "120%",
        isActive: () => activeMainSelections.hats === "hat2",
        select:   () => selectHatType("hat2", "./images/Hats/hat%202/hat2%20(1).png"),
        colors: [
          {
            label: "pink diagonal",
            color: `repeating-linear-gradient(45deg, #ffffff 0 8px, #f4b7cf 8px 16px)`,
            action: () => setRegularHat("./images/Hats/hat%202/hat2%20(1).png")
          },
          {
            label: "blue checker",
            color: `repeating-conic-gradient(#b7c9f4 0% 25%, #ffffff 0% 50%) 0 0 / 12px 12px`,
            action: () => setRegularHat("./images/Hats/hat%202/hat2%20(2).png")
          },
          {
            label: "blue sparkles",
            color: `
              radial-gradient(circle at 20% 20%, white 6%, transparent 7%),
              radial-gradient(circle at 70% 40%, white 6%, transparent 7%),
              radial-gradient(circle at 40% 80%, white 6%, transparent 7%),
              radial-gradient(circle at 80% 70%, white 5%, transparent 6%),
              #b7c9f4
            `,
            action: () => setRegularHat("./images/Hats/hat%202/hat2%20(3).png")
          }
        ]
      },
      {
        id: "tophat1",
        label: "Top Hat",
        thumb: "./images/TopHat/tophat%20(1).png",
        zoom: "500%",
        y: "260%",
        isActive: () => activeMainSelections.hats === "tophat1",
        select:   () => selectHatType("tophat1", "./images/TopHat/tophat%20(1).png"),
        colors: [
          {
            label: "pastel diagonal",
            color: `repeating-linear-gradient(45deg, #ffffff 0 8px, #b7c9f4 8px 16px, #f4b7cf 16px 24px)`,
            action: () => setTopHat("./images/TopHat/tophat%20(1).png")
          },
          {
            label: "pastel dots",
            color: `
              radial-gradient(circle at 20% 20%, #b7c9f4 6%, transparent 7%),
              radial-gradient(circle at 70% 40%, #f4b7cf 6%, transparent 7%),
              radial-gradient(circle at 40% 80%, #b7c9f4 6%, transparent 7%),
              radial-gradient(circle at 80% 70%, #f4b7cf 6%, transparent 7%),
              #ffffff
            `,
            action: () => setTopHat("./images/TopHat/tophat%20(2).png")
          },
          {
            label: "pastel checker",
            color: `
              repeating-conic-gradient(
                #ffffff 0% 25%,
                #b7c9f4 0% 50%,
                #f4b7cf 0% 75%
              ) 0 0 / 12px 12px
            `,
            action: () => setTopHat("./images/TopHat/tophat%20(3).png")
          }
        ]
      }
    ]
  },

  neck: {
    label: "Neck",
    items: [
      {
        id: "neck1",
        label: "Neck 1",
        thumb: "./images/Neck/neck%201/neck1%20(1).png",
        zoom: "430%",
        y: "130%",
        isActive: () => activeMainSelections.neck === "neck1",
        select:   () => toggleGroupItem("neck", "neck1", "./images/Neck/neck%201/neck1%20(1).png"),
        colors: [
          { label: "pink", color: "#f4b7cf", action: () => setLayer("layer-neck", "./images/Neck/neck%201/neck1%20(1).png") },
          { label: "blue", color: "#b7c9f4", action: () => setLayer("layer-neck", "./images/Neck/neck%201/neck1%20(2).png") }
        ]
      },
      {
        id: "neck2",
        label: "Neck 2",
        thumb: "./images/Neck/neck%202/neck2%20(1).png",
        zoom: "450%",
        y: "140%",
        isActive: () => activeMainSelections.neck === "neck2",
        select:   () => toggleGroupItem("neck", "neck2", "./images/Neck/neck%202/neck2%20(1).png"),
        colors: [
          {
            label: "blue pink split",
            color: "linear-gradient(90deg, #b7c9f4 50%, #f4b7cf 50%)",
            action: () => setLayer("layer-neck", "./images/Neck/neck%202/neck2%20(1).png")
          },
          {
            label: "blue sparkles",
            color: `
              radial-gradient(circle at 20% 20%, white 6%, transparent 7%),
              radial-gradient(circle at 70% 40%, white 6%, transparent 7%),
              radial-gradient(circle at 40% 80%, white 6%, transparent 7%),
              radial-gradient(circle at 80% 70%, white 5%, transparent 6%),
              #b7c9f4
            `,
            action: () => setLayer("layer-neck", "./images/Neck/neck%202/neck2%20(2).png")
          }
        ]
      },
      {
        id: "neck3",
        label: "Neck 3",
        thumb: "./images/Neck/neck%203/neck3%20(1).png",
        zoom: "600%",
        y: "160%",
        isActive: () => activeMainSelections.neck === "neck3",
        select:   () => toggleGroupItem("neck", "neck3", "./images/Neck/neck%203/neck3%20(1).png"),
        colors: [
          { label: "pink", color: "#f4b7cf", action: () => setLayer("layer-neck", "./images/Neck/neck%203/neck3%20(1).png") },
          { label: "blue", color: "#b7c9f4", action: () => setLayer("layer-neck", "./images/Neck/neck%203/neck3%20(2).png") }
        ]
      },
      {
        id: "neck4",
        label: "Neck 4",
        thumb: "./images/Neck/neck%204/neck4.png",
        zoom: "430%",
        y: "120%",
        isActive: () => activeMainSelections.neck === "neck4",
        select:   () => toggleGroupItem("neck", "neck4", "./images/Neck/neck%204/neck4.png"),
        colors: []
      }
    ]
  },

  leggings: {
    label: "Leggings",
    items: [
      {
        id: "leggings1",
        label: "Leggings",
        thumb: "./images/Leggings/leggings%20(1).png",
        zoom: "250%",
        y: "30%",
        isActive: () => activeMainSelections.leggings === "leggings1",
        select:   () => toggleGroupItem("leggings", "leggings1", "./images/Leggings/leggings%20(1).png"),
        colors: [
          { label: "pink", color: "#f4b7cf", action: () => setLayer("layer-leggings", "./images/Leggings/leggings%20(1).png") },
          { label: "blue", color: "#b7c9f4", action: () => setLayer("layer-leggings", "./images/Leggings/leggings%20(2).png") }
        ]
      }
    ]
  },

  legcuff: {
    label: "Leg Cuff",
    items: [
      {
        id: "legcuff1",
        label: "Leg Cuff 1",
        thumb: "./images/LegCuff/leg%20(1).png",
        zoom: "360%",
        y: "-30%",
        isActive: () => activeMainSelections.legcuff1 === "./images/LegCuff/leg%20(1).png",
        select:   () => toggleSingleItem("legcuff1", "layer-legcuff", "./images/LegCuff/leg%20(1).png"),
        colors: []
      },
      {
        id: "legcuff2",
        label: "Leg Cuff 2",
        thumb: "./images/LegCuff/leg%20(2).png",
        zoom: "360%",
        y: "-30%",
        isActive: () => activeMainSelections.legcuff === "legcuff2",
        select:   () => toggleGroupItem("legcuff", "legcuff2", "./images/LegCuff/leg%20(2).png"),
        colors: [
          { label: "blue", color: "#b7c9f4", action: () => setLayer("layer-legcuff", "./images/LegCuff/leg%20(2).png") },
          { label: "pink", color: "#f4b7cf", action: () => setLayer("layer-legcuff", "./images/LegCuff/leg%20(3).png") }
        ]
      }
    ]
  },

  decor: {
    label: "Decor",
    items: [
      {
        id: "ruffles1",
        label: "Ruffles",
        thumb: "./images/Ruffles/ruffles%20(1).png",
        zoom: "400%",
        y: "60%",
        isActive: () => activeMainSelections.ruffles === "ruffles1",
        select:   () => toggleGroupItem("ruffles", "ruffles1", "./images/Ruffles/ruffles%20(1).png"),
        colors: [
          { label: "blue", color: "#b7c9f4", action: () => setLayer("layer-ruffles", "./images/Ruffles/ruffles%20(1).png") },
          { label: "pink", color: "#f4b7cf", action: () => setLayer("layer-ruffles", "./images/Ruffles/ruffles%20(2).png") }
        ]
      },
      {
        id: "side1",
        label: "Side",
        thumb: "./images/Side/sides%20(1).png",
        zoom: "400%",
        y: "60%",
        isActive: () => activeMainSelections.side === "side1",
        select:   () => toggleGroupItem("side", "side1", "./images/Side/sides%20(1).png"),
        colors: [
          { label: "blue pink blue", color: "linear-gradient(90deg, #b7c9f4 33%, #f4b7cf 33% 66%, #b7c9f4 66%)", action: () => setLayer("layer-side", "./images/Side/sides%20(1).png") },
          { label: "pink blue pink", color: "linear-gradient(90deg, #f4b7cf 33%, #b7c9f4 33% 66%, #f4b7cf 66%)", action: () => setLayer("layer-side", "./images/Side/sides%20(2).png") }
        ]
      },
      {
        id: "skirt1",
        label: "Skirt",
        thumb: "./images/Skirt/skirt%20(1).png",
        zoom: "280%",
        y: "58%",
        isActive: () => activeMainSelections.skirt === "skirt1",
        select:   () => toggleGroupItem("skirt", "skirt1", "./images/Skirt/skirt%20(1).png"),
        colors: [
          {
            label: "blue checker",
            color: `repeating-conic-gradient(#b7c9f4 0% 25%, #ffffff 0% 50%) 0 0 / 12px 12px`,
            action: () => setLayer("layer-skirt", "./images/Skirt/skirt%20(1).png")
          },
          {
            label: "blue dots",
            color: `
              radial-gradient(circle at 20% 20%, #b7c9f4 6%, transparent 7%),
              radial-gradient(circle at 70% 40%, #b7c9f4 6%, transparent 7%),
              #ffffff
            `,
            action: () => setLayer("layer-skirt", "./images/Skirt/skirt%20(2).png")
          },
          {
            label: "pink dots",
            color: `
              radial-gradient(circle at 20% 20%, #f4b7cf 6%, transparent 7%),
              radial-gradient(circle at 70% 40%, #f4b7cf 6%, transparent 7%),
              #ffffff
            `,
            action: () => setLayer("layer-skirt", "./images/Skirt/skirt%20(3).png")
          },
          {
            label: "pink checker",
            color: `repeating-conic-gradient(#f4b7cf 0% 25%, #ffffff 0% 50%) 0 0 / 12px 12px`,
            action: () => setLayer("layer-skirt", "./images/Skirt/skirt%20(4).png")
          }
        ]
      },
      {
        id: "chains",
        label: "Chains",
        thumb: "./images/Skirt/chains.png",
        zoom: "420%",
        y: "20%",
        isActive: () => activeMainSelections.chains === true,
        select:   () => toggleChains(),
        colors: []
      },
      {
        id: "waist1",
        label: "Waist",
        thumb: "./images/Waist/wasit%20(1).png",
        zoom: "400%",
        y: "68%",
        isActive: () => activeMainSelections.waist === "waist1",
        select:   () => toggleGroupItem("waist", "waist1", "./images/Waist/wasit%20(1).png"),
        colors: [
          { label: "blue",      color: "#b7c9f4",                                           action: () => setLayer("layer-waist", "./images/Waist/wasit%20(1).png") },
          { label: "blue pink", color: "linear-gradient(90deg, #b7c9f4 50%, #f4b7cf 50%)", action: () => setLayer("layer-waist", "./images/Waist/wasit%20(2).png") },
          { label: "pink",      color: "#f4b7cf",                                           action: () => setLayer("layer-waist", "./images/Waist/wasit%20(3).png") }
        ]
      },
      {
        id: "bow1",
        label: "Bow",
        thumb: "./images/Bow/bow%20(1).png",
        zoom: "400%",
        y: "68%",
        isActive: () => activeMainSelections.bow === "bow1",
        select:   () => toggleGroupItem("bow", "bow1", "./images/Bow/bow%20(1).png"),
        colors: [
          { label: "blue",                  color: "#b7c9f4",                                                      action: () => setLayer("layer-bow", "./images/Bow/bow%20(1).png") },
          { label: "pink yellow gradient",  color: "linear-gradient(90deg, #f4b7cf, #f7e6a1)",                    action: () => setLayer("layer-bow", "./images/Bow/bow%20(2).png") },
          { label: "pink",                  color: "#f4b7cf",                                                      action: () => setLayer("layer-bow", "./images/Bow/bow%20(3).png") },
          { label: "purple yellow gradient", color: "linear-gradient(90deg, #c7b3f4, #f7e6a1)",                   action: () => setLayer("layer-bow", "./images/Bow/bow%20(4).png") }
        ]
      }
    ]
  }
};

/* ============================================================
   CATEGORY PAGES
   ============================================================ */

let categoryPage = 0;

const categoryIconPages = [
  [
    { key: "ears",     icon: "./images/Background/icon%20(9).png" },
    { key: "hats",     icon: "./images/Background/icon%20(5).png" },
    { key: "body",     icon: "./images/Background/icon%20(2).png" },
    { key: "arms",     icon: "./images/Background/icon%20(1).png" }
  ],
  [
    { key: "leggings", icon: "./images/Background/icon%20(3).png" },
    { key: "legcuff",  icon: "./images/Background/icon%20(8).png" },
    { key: "neck",     icon: "./images/Background/icon%20(4).png" },
    { key: "decor",    icon: "./images/Background/icon%20(7).png" }
  ]
];

/* ============================================================
   RENDER FUNCTIONS
   ============================================================ */

function renderCategories() {
  const grid = document.getElementById("category-grid");
  grid.innerHTML = "";

  const currentPage = categoryIconPages[categoryPage];

  const nextBtn = document.createElement("button");
  nextBtn.className = "category-btn icon-category-btn next-category-btn";
  if (categoryPage === 1) nextBtn.classList.add("back");
  nextBtn.innerHTML = `<img src="./images/Background/icon%20(6).png" alt="next">`;
  nextBtn.onclick = () => {
    categoryPage = (categoryPage + 1) % categoryIconPages.length;
    renderCategories();
  };

  if (categoryPage === 1) grid.appendChild(nextBtn);

  currentPage.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "category-btn icon-category-btn";
    if (category.key === currentCategory) btn.classList.add("active");
    btn.innerHTML = `<img src="${category.icon}" alt="${category.key}">`;
    btn.onclick = () => {
      currentCategory = category.key;
      selectedStyleId = null;
      renderCategories();
      renderStyles();
      renderColors([]);
    };
    grid.appendChild(btn);
  });

  if (categoryPage === 0) grid.appendChild(nextBtn);
}

function renderStyles() {
  const grid     = document.getElementById("style-grid");
  grid.innerHTML = "";

  wardrobeCategories[currentCategory].items.forEach(item => {
    const btn = document.createElement("button");
    btn.className = "thumb-btn";
    if (item.isActive()) btn.classList.add("active");

    const zoom = item.zoom || "260%";
    const x    = item.x    || "50%";
    const y    = item.y    || "50%";

    btn.innerHTML = `
      <img
        src="${item.thumb}"
        alt="${item.label}"
        style="--thumb-zoom:${zoom}; --thumb-x:${x}; --thumb-y:${y};"
      >
    `;

    btn.onclick = () => {
      if (!item.isActive()) item.select();
      selectedStyleId = item.id;
      renderColors(item.colors || []);
      renderStyles();
    };

    grid.appendChild(btn);
  });
}

function renderColors(colors) {
  const grid           = document.getElementById("color-grid");
  const actionsEl      = document.getElementById("color-actions");
  grid.innerHTML       = "";
  actionsEl.innerHTML  = "";

  const category     = wardrobeCategories[currentCategory];
  const selectedItem = category.items.find(item => item.id === selectedStyleId);

  if (selectedItem) {
    const clearBtn = document.createElement("button");
    clearBtn.className = "swatch-btn clear-swatch-btn";
    clearBtn.innerHTML = `<img src="./images/Background/clear.png" alt="clear">`;
    clearBtn.title     = "Remove item";
    clearBtn.onclick   = () => {
      if (selectedItem.isActive()) selectedItem.select();
      selectedStyleId = null;
      renderStyles();
      renderColors([]);
    };
    grid.appendChild(clearBtn);
  }

  if (!colors || colors.length === 0) {
    const note = document.createElement("p");
    note.className = "empty-colors";

    if (currentCategory === "ears" && activeMainSelections.ears && !activeMainSelections.hatears) {
      note.textContent = "add a hat!!! 🎀";
    } else if (!selectedItem) {
      note.textContent = "Pick a style first 🎀";
    } else {
      note.textContent = "No color variants";
    }

    grid.appendChild(note);
    return;
  }

  colors.forEach(colorOption => {
    const btn = document.createElement("button");
    btn.className    = "swatch-btn";
    btn.title        = colorOption.label;
    btn.style.background = colorOption.color;
    btn.onclick      = () => colorOption.action();
    grid.appendChild(btn);
  });
}

/* ============================================================
   BUTTON ACTIONS (called by HTML onclick attributes)
   ============================================================ */

function clearAllAndRefresh() {
  clearAllOutfit();
  selectedStyleId = null;
  renderStyles();
  renderColors([]);
}

function randomizeAndRefresh() {
  randomizeOutfit();
  selectedStyleId = null;
  renderStyles();
  renderColors([]);
}

/* ============================================================
   SCALING
   The app has a fixed pixel layout (~1700px wide at natural size).
   We scale the whole .app element uniformly to fit the viewport,
   preserving every pixel of the layout exactly as designed.

   BASE_WIDTH / BASE_HEIGHT represent the natural rendered size of
   .app at scale(1). Adjust these if your layout ever changes.
   The 1.1 multiplier replicates the original design's scale(1.1).
   ============================================================ */

const BASE_WIDTH  = 1700; // approximate natural width of .app content
const BASE_HEIGHT = 900;  // approximate natural height of .app content
const DESIGN_SCALE = 1.1; // the original scale factor baked into the design

function scaleApp() {
  const app = document.querySelector(".app");
  if (!app) return;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // How much we need to shrink (or grow) to fit the viewport,
  // keeping the design's 1.1 base scale intact.
  const scaleX = vw / BASE_WIDTH;
  const scaleY = vh / BASE_HEIGHT;

  // Use whichever axis is the tighter fit, cap at DESIGN_SCALE so
  // we never upscale beyond the intended design size on large screens.
  const scale = Math.min(scaleX, scaleY, DESIGN_SCALE);

  app.style.transform = `scale(${scale})`;
}

/* ============================================================
   INIT
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  // Intro modal
  document.getElementById("start-btn").addEventListener("click", () => {
    document.getElementById("intro-modal").classList.add("hidden");
  });

  // Initial render
  renderCategories();
  renderStyles();
  renderColors([]);

  // Scale to fit viewport, then keep it updated on resize
  scaleApp();
  window.addEventListener("resize", scaleApp);
});