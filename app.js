(() => {
  "use strict";

  const BUILTIN_FARMS = [
    { value: 0, name: "Standard", label: "Standard (0)" },
    { value: 1, name: "Riverland", label: "Riverland (1)" },
    { value: 2, name: "Forest", label: "Forest (2)" },
    { value: 3, name: "Hilltop", label: "Hilltop (3)" },
    { value: 4, name: "Wilderness", label: "Wilderness (4)" },
    { value: 5, name: "FourCorners", label: "Four Corners (5)" },
    { value: 6, name: "Beach", label: "Beach (6)" },
    { value: 7, name: "MeadowlandsFarm", label: "Meadowlands (7)" }
  ];

  const PET_BREEDS = [
    { group: "None", options: [{ value: -1, label: "-1: No pet" }] },
    {
      group: "Cats (0-4)",
      options: [
        { value: 0, label: "0: Cat 0" },
        { value: 1, label: "1: Cat 1 (Default)" },
        { value: 2, label: "2: Cat 2" },
        { value: 3, label: "3: Cat 3" },
        { value: 4, label: "4: Cat 4" }
      ]
    },
    {
      group: "Dogs (5-9)",
      options: [
        { value: 5, label: "5: Dog 5" },
        { value: 6, label: "6: Dog 6" },
        { value: 7, label: "7: Dog 7" },
        { value: 8, label: "8: Dog 8" },
        { value: 9, label: "9: Dog 9" }
      ]
    }
  ];

  const PROFIT_PRESETS = [
    { value: 1.0, label: "1.0 (Normal)" },
    { value: 0.75, label: "0.75 (75% · Harder)" },
    { value: 0.5, label: "0.5 (50% · Hard)" },
    { value: 0.25, label: "0.25 (25% · Very Hard)" }
  ];

  const SCHEMA = [
    // Game Creation Settings
    {
      section: "Game",
      category: "Game",
      tier: "prop",
      key: "FarmName",
      label: "Farm Display Name",
      type: "string",
      defaultValue: "Server",
      description: "Farm name displayed in-game.",
      tooltip: "Default: \"Server\". Visible to all players in the save/load screen and UI. Must be a non-empty string."
    },
    {
      section: "Game",
      category: "Game",
      tier: "featured",
      key: "FarmType",
      label: "Farm Map",
      type: "farmType",
      defaultValue: 0,
      description: "Farm map type: built-in number (0-7) or name, \"modded\" for first installed mod farm, or a mod farm ID string.",
      linkUrl: "https://stardewvalleywiki.com/Farm_Maps",
      linkLabel: "View farm map layouts on Stardew Valley Wiki",
      tooltip: "Default: 0 (Standard). Built-in farms accept 0-7 or case/space-insensitive names (e.g. \"FourCorners\" or \"four corners\"). Mod farms use the ID from Data/AdditionalFarms, or \"modded\" for the first loaded farm mod. Unknown IDs or numbers > 7 fall back to Standard with a log warning."
    },
    {
      section: "Game",
      category: "Game",
      tier: "featured",
      key: "ProfitMargin",
      label: "Sell Price Multiplier",
      type: "profitMargin",
      defaultValue: 1.0,
      description: "Sell price multiplier for shipped goods and items.",
      tooltip: "Default: 1.0. Standard presets are 1.0 (Normal), 0.75 (75%), 0.5 (50%), and 0.25 (25%). Custom positive decimal multipliers are also supported."
    },
    {
      section: "Game",
      category: "Game",
      tier: "prop",
      key: "StartingCabins",
      label: "Initial Player Cabins",
      type: "integer",
      min: 0,
      max: 100,
      defaultValue: 1,
      description: "Number of cabins created with a new game.",
      tooltip: "Default: 1. Ignored when Server.CabinStrategy is \"None\", which always places min(designated map spots, MaxPlayers) cabins up front at game creation."
    },
    {
      section: "Game",
      category: "Game",
      tier: "prop",
      key: "SpawnMonstersAtNight",
      label: "Nighttime Monster Spawning",
      type: "enum",
      options: [
        { value: "auto", label: "\"auto\": Wilderness farm only" },
        { value: "true", label: "\"true\": All farm types" },
        { value: "false", label: "\"false\": Disabled" }
      ],
      defaultValue: "auto",
      description: "Controls whether monsters spawn on the farm at night.",
      tooltip: "Default: \"auto\". Must be a JSON string: \"true\", \"false\", or \"auto\" (spawns only on Wilderness farm)."
    },
    {
      section: "Game",
      category: "Game",
      tier: "prop",
      key: "RandomSeed",
      label: "World Generation Seed",
      type: "nullableInt",
      defaultValue: null,
      description: "Seed to use for RNG. Set to null for a random seed.",
      tooltip: "Default: null. Use null for a random seed on creation, or enter a specific integer seed for reproducible world generation."
    },
    {
      section: "Game",
      category: "Game",
      tier: "prop",
      key: "PetBreed",
      label: "Starting Pet Type & Breed",
      type: "petBreed",
      defaultValue: 1,
      description: "Starting pet breed: 0-4 are cats, 5-9 are dogs, -1 for no pet.",
      linkUrl: "https://stardewvalleywiki.com/Animals#Cat_or_Dog",
      linkLabel: "View pet breed pictures on Stardew Valley Wiki",
      tooltip: "Default: 1. Valid integers: -1 (no pet), 0-4 (cats), or 5-9 (dogs)."
    },
    {
      section: "Game",
      category: "Game",
      tier: "prop",
      key: "PetName",
      label: "Starting Pet Name",
      type: "string",
      defaultValue: "Apples",
      description: "Name of your starting pet.",
      tooltip: "Default: \"Apples\". Displayed in-game for the starting cat or dog (unused if PetBreed is -1)."
    },
    {
      section: "Game",
      category: "Game",
      tier: "featured",
      key: "CabinLayoutNearby",
      label: "Cabin Placement Layout",
      type: "boolean",
      trueLabel: "Nearby layout (true)",
      falseLabel: "Separate layout (false)",
      defaultValue: false,
      description: "Selects which of the map's two designated cabin layouts to use (nearby vs. separate).",
      tooltip: "Default: false. Selects where \"None\" cabins are placed and the default shared-stack spot under \"CabinStack\". CRITICAL: Must stay at the value the game was created with, as it is re-read on every load.",
      warning: "Re-read on every save load! Changing this on an existing save silently switches which layout every cabin placement resolves to."
    },
    {
      section: "Game",
      category: "Game",
      tier: "toggle",
      key: "RemixBundles",
      label: "Remixed Community Center Bundles",
      type: "boolean",
      defaultValue: false,
      description: "Use remixed or default Community Center bundles.",
      tooltip: "Default: false. When true, generates remixed Community Center bundle requirements on new game creation."
    },
    {
      section: "Game",
      category: "Game",
      tier: "toggle",
      key: "RemixMines",
      label: "Remixed Mine Chest Rewards",
      type: "boolean",
      defaultValue: false,
      description: "Use remixed or default Mines chest rewards.",
      tooltip: "Default: false. When true, randomizes Mines floor chest rewards on new game creation."
    },
    {
      section: "Game",
      category: "Game",
      tier: "toggle",
      key: "CommunityCenterYear1",
      label: "Year 1 Completable Community Center",
      type: "boolean",
      defaultValue: false,
      description: "Guarantee the Community Center is completable in Year 1.",
      tooltip: "Default: false. Ensures the Traveling Cart stocks Red Cabbage seeds during Year 1."
    },
    {
      section: "Game",
      category: "Game",
      tier: "toggle",
      key: "UseLegacyRandom",
      label: "Legacy RNG Algorithms",
      type: "boolean",
      defaultValue: false,
      description: "Use Stardew Valley's legacy RNG algorithms.",
      tooltip: "Default: false. Matches pre-1.6 deterministic random seeding behavior when set to true."
    },
    {
      section: "Game",
      category: "Game",
      tier: "toggle",
      key: "MushroomCave",
      label: "Farm Cave Choice",
      type: "boolean",
      trueLabel: "Mushroom Cave (true)",
      falseLabel: "Fruit Bats (false)",
      defaultValue: true,
      description: "Makes the farm cave a mushroom cave. Set to false for fruit bats.",
      tooltip: "Default: true. Applies when Demetrius sets up the farm cave on a new save."
    },
    {
      section: "Game",
      category: "Game",
      tier: "toggle",
      key: "BuyJoja",
      label: "Auto-Purchase Joja Membership",
      type: "boolean",
      defaultValue: false,
      description: "Whether to buy the Joja membership when available.",
      tooltip: "Default: false. Automatically opts into the Joja route when eligible."
    },

    // Server Runtime Settings
    {
      section: "Server",
      category: "Server",
      tier: "prop",
      key: "MaxPlayers",
      label: "Maximum Concurrent Players",
      type: "integer",
      min: 1,
      max: 100,
      defaultValue: 10,
      description: "Maximum concurrent players allowed on the server.",
      tooltip: "Default: 10. Under CabinStrategy \"None\", effective max players is min(designated map spots, MaxPlayers) (e.g., 7 on Standard farm) and raising MaxPlayers later will not add cabins."
    },
    {
      section: "Server",
      category: "Server",
      tier: "prop",
      key: "CabinStrategy",
      label: "Cabin Management Strategy",
      type: "enum",
      options: [
        { value: "CabinStack", label: "CabinStack: Hidden stack, own cabin view (Most servers)" },
        { value: "FarmhouseStack", label: "FarmhouseStack: Hidden stack, shared farmhouse door (Co-op)" },
        { value: "None", label: "None: Vanilla cabins placed on farm map" }
      ],
      defaultValue: "CabinStack",
      description: "How player cabins are managed and positioned.",
      tooltip: "Default: \"CabinStack\". Pure-hide switches (anything to FarmhouseStack, or None to CabinStack) apply on reload. Switching FarmhouseStack to CabinStack or to None on an existing save requires the \"cabins migrate\" console command."
    },
    {
      section: "Server",
      category: "Server",
      tier: "prop",
      key: "ExistingCabinBehavior",
      label: "Existing Visible Cabins",
      type: "enum",
      options: [
        { value: "KeepExisting", label: "KeepExisting: Leave visible cabins where they are" },
        { value: "MoveToStack", label: "MoveToStack: Relocate visible cabins to hidden stack on startup" }
      ],
      defaultValue: "KeepExisting",
      description: "Controls what happens to visible cabins already on the farm when using a stacked strategy.",
      tooltip: "Default: \"KeepExisting\". KeepExisting only applies the stacked strategy to newly created cabins. MoveToStack hides all existing visible cabins at startup."
    },
    {
      section: "Server",
      category: "Server",
      tier: "featured",
      key: "AdminSteamIds",
      label: "Auto-Admin Platform IDs",
      type: "stringArray",
      defaultValue: [],
      description: "Platform IDs (Steam or GOG) automatically granted admin privileges on join.",
      tooltip: "Default: []. Despite the key name, both Steam IDs and GOG IDs are accepted. Enter one ID at a time or paste comma/newline-separated IDs."
    },
    {
      section: "Server",
      category: "Server",
      tier: "featured",
      key: "NetworkBroadcastPeriod",
      label: "Network Sync Interval (Ticks)",
      type: "broadcastPeriod",
      min: 1,
      max: 60,
      defaultValue: 1,
      description: "Ticks between farmer, location, and world-state delta broadcasts (1 = every tick, 3 = vanilla).",
      tooltip: "Default: 1. Allowed range: 1-60 (out-of-range values are clamped with a startup warning). 1 = lowest latency/highest bandwidth; 2 = ~50% less bandwidth (+16ms); 3 = vanilla (~66% less bandwidth)."
    },
    {
      section: "Server",
      category: "Server",
      tier: "featured",
      key: "AllowIpConnections",
      label: "Direct IP Connections",
      type: "boolean",
      defaultValue: false,
      description: "Allow direct IP connections without Steam/GOG platform authentication.",
      tooltip: "Default: false. Only enable for specific network setups. Direct IP connections carry no platform identity, so farmhands created over direct IP cannot be locked to a specific player.",
      warningIfTrue: "Direct IP connections carry no platform identity. Anyone connecting via IP can select farmhands created over direct IP."
    },
    {
      section: "Server",
      category: "Server",
      tier: "featured",
      key: "EnforceFarmhandOwnership",
      label: "Lock Farmhands to Account",
      type: "boolean",
      defaultValue: true,
      description: "Lock each farmhand to the Steam or GOG account that claimed it.",
      tooltip: "Default: true. Only set to false if one person plays the same farmhand from two transports (e.g., Steam + Direct IP). Disabling is server-wide. Use the \"farmhand\" console command to transfer or unlock a single farmhand.",
      warningIfFalse: "Server-wide lock is OFF for all farmhands. Only Stardew's weaker built-in checks remain."
    },
    {
      section: "Server",
      category: "Server",
      tier: "toggle",
      key: "SeparateWallets",
      label: "Player Wallet Mode",
      type: "boolean",
      trueLabel: "Separate wallets (true)",
      falseLabel: "Shared wallet (false)",
      defaultValue: false,
      description: "Give each player their own money pool instead of sharing one.",
      tooltip: "Default: false. Can also be toggled in-game by admins using \"!changewallet shared\" or \"!changewallet separate\" (applies overnight)."
    },
    {
      section: "Server",
      category: "Server",
      tier: "toggle",
      key: "AllowCabinRelocation",
      label: "Player Cabin Relocation (!cabin)",
      type: "boolean",
      defaultValue: true,
      description: "Let players move their cabin with the !cabin chat command.",
      tooltip: "Default: true. Players can use \"!cabin\" to move their cabin onto a real farm spot and \"!cabin reset\" to return it. Set false to disable."
    },
    {
      section: "Server",
      category: "Server",
      tier: "toggle",
      key: "VerboseLogging",
      label: "Detailed Debug Logging",
      type: "boolean",
      defaultValue: false,
      description: "Enable detailed debug logging in server output.",
      tooltip: "Default: false. Useful for troubleshooting mod or network issues; increases log verbosity."
    },

    // Password Protection / Lobby Settings
    {
      section: "Server",
      category: "Lobby",
      tier: "prop",
      key: "LobbyMode",
      label: "Password Lobby Mode",
      type: "enum",
      options: [
        { value: "Shared", label: "\"Shared\": All players in one lobby" },
        { value: "Individual", label: "\"Individual\": Separate lobbies per player" }
      ],
      defaultValue: "Shared",
      description: "Lobby mode used for password protection.",
      tooltip: "Default: \"Shared\". Choose \"Shared\" for a single communal password lobby or \"Individual\" for separate per-player lobbies."
    },
    {
      section: "Server",
      category: "Lobby",
      tier: "prop",
      key: "ActiveLobbyLayout",
      label: "Password Lobby Layout",
      type: "string",
      defaultValue: "default",
      description: "Name of the active lobby layout for new players.",
      tooltip: "Default: \"default\". Change only if using a custom lobby layout."
    }
  ];

  function createDefaultState() {
    const state = { Game: {}, Server: {} };
    for (const field of SCHEMA) {
      state[field.section][field.key] = Array.isArray(field.defaultValue)
        ? [...field.defaultValue]
        : field.defaultValue;
    }
    return state;
  }

  let config = createDefaultState();
  let extraKeys = { Game: {}, Server: {} };
  let farmTypeOutputFormat = "number"; // "number" | "name"
  let searchQuery = "";
  let activeFilter = "all";
  let jsonViewMode = "full"; // "full" | "diff"
  let pendingFileText = null;
  let activeImportTab = "text";

  // DOM refs
  const settingsContainer = document.getElementById("settings-container");
  const emptySearchEl = document.getElementById("empty-search");
  const searchInput = document.getElementById("search-input");
  const jsonOutputEl = document.getElementById("json-output");
  const jsonStatsEl = document.getElementById("json-stats");
  const statusBannerEl = document.getElementById("status-banner");
  const countAllEl = document.getElementById("count-all");
  const countModifiedEl = document.getElementById("count-modified");
  const toastContainer = document.getElementById("toast-container");

  // Modals
  const importModal = document.getElementById("import-modal");
  const guideModal = document.getElementById("guide-modal");
  const resetModal = document.getElementById("reset-modal");
  const wizardModal = document.getElementById("wizard-modal");
  const importTextarea = document.getElementById("import-textarea");
  const importFileInput = document.getElementById("import-file-input");
  const selectedFileNameEl = document.getElementById("selected-file-name");
  const importErrorEl = document.getElementById("import-error");
  const dropZone = document.getElementById("drop-zone");

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2800);
  }

  function setStatusBanner(type, message) {
    if (!message) {
      statusBannerEl.className = "status-banner hidden";
      statusBannerEl.innerHTML = "";
      return;
    }
    statusBannerEl.className = `status-banner ${type}`;
    statusBannerEl.innerHTML = "";
    const span = document.createElement("span");
    span.textContent = message;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "icon-close";
    closeBtn.setAttribute("aria-label", "Dismiss message");
    closeBtn.innerHTML = "&times;";
    closeBtn.addEventListener("click", () => setStatusBanner(null, ""));
    statusBannerEl.appendChild(span);
    statusBannerEl.appendChild(closeBtn);
  }

  function isFieldModified(field) {
    const current = config[field.section][field.key];
    if (Array.isArray(field.defaultValue)) {
      return JSON.stringify(current) !== JSON.stringify(field.defaultValue);
    }
    return current !== field.defaultValue;
  }

  function countModified() {
    return SCHEMA.filter(isFieldModified).length;
  }

  function resetSingleField(field) {
    config[field.section][field.key] = Array.isArray(field.defaultValue)
      ? [...field.defaultValue]
      : field.defaultValue;
    if (field.key === "FarmType") {
      farmTypeOutputFormat = "number";
    }
    onStateChanged();
    showToast(`Reset ${field.key} to default`);
  }

  function getOrderedOutputObject(onlyModified = false) {
    const out = { Game: {}, Server: {} };
    for (const field of SCHEMA) {
      if (!onlyModified || isFieldModified(field)) {
        out[field.section][field.key] = config[field.section][field.key];
      }
    }
    for (const sec of ["Game", "Server"]) {
      for (const [k, v] of Object.entries(extraKeys[sec] || {})) {
        if (!(k in out[sec])) {
          out[sec][k] = v;
        }
      }
    }
    if (onlyModified) {
      if (Object.keys(out.Game).length === 0) delete out.Game;
      if (Object.keys(out.Server).length === 0) delete out.Server;
    }
    return out;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightJsonLine(line) {
    const escaped = escapeHtml(line);
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = "json-number";
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? "json-key" : "json-string";
        } else if (/true|false/.test(match)) {
          cls = "json-boolean";
        } else if (/null/.test(match)) {
          cls = "json-null";
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  }

  function renderJsonPreview() {
    const modCount = countModified();
    const modifiedKeys = new Set(SCHEMA.filter(isFieldModified).map((f) => f.key));
    const showDiffOnly = jsonViewMode === "diff";
    const obj = getOrderedOutputObject(showDiffOnly);

    if (showDiffOnly && Object.keys(obj).length === 0) {
      jsonOutputEl.innerHTML = `<span class="json-line json-comment">// All ${SCHEMA.length} settings are at default values.</span>`;
    } else {
      const formatted = JSON.stringify(obj, null, 2);
      const lines = formatted.split("\n");
      let inModifiedMultiLine = false;

      const htmlLines = lines.map((line) => {
        const keyMatch = line.match(/^\s*"([^"]+)"\s*:/);
        let isModLine = false;

        if (keyMatch) {
          const key = keyMatch[1];
          isModLine = modifiedKeys.has(key);
          inModifiedMultiLine = isModLine && line.trim().endsWith("[");
        } else if (inModifiedMultiLine) {
          isModLine = true;
          if (line.trim().startsWith("]")) {
            inModifiedMultiLine = false;
          }
        }

        const cls = isModLine ? "json-line json-line-modified" : "json-line";
        return `<span class="${cls}">${highlightJsonLine(line)}</span>`;
      });
      jsonOutputEl.innerHTML = htmlLines.join("");
    }

    countAllEl.textContent = String(SCHEMA.length);
    countModifiedEl.textContent = String(modCount);
    jsonStatsEl.textContent = `${SCHEMA.length} settings · ${modCount} modified`;
  }

  function normalizeFarmLookup(val) {
    if (typeof val === "number") {
      return BUILTIN_FARMS.find((f) => f.value === val) || null;
    }
    if (typeof val === "string") {
      const cleaned = val.toLowerCase().replace(/\s+/g, "");
      return (
        BUILTIN_FARMS.find(
          (f) =>
            f.name.toLowerCase() === cleaned ||
            String(f.value) === cleaned
        ) || null
      );
    }
    return null;
  }

  function buildControl(field) {
    const wrap = document.createElement("div");
    wrap.className = "control-area";
    const val = config[field.section][field.key];
    const controlId = `ctrl-${field.section}-${field.key}`;

    if (field.type === "string") {
      const input = document.createElement("input");
      input.type = "text";
      input.id = controlId;
      input.className = "input-text";
      input.value = val ?? "";
      input.placeholder = String(field.defaultValue);
      input.setAttribute("aria-label", field.label || field.key);
      input.addEventListener("input", (e) => {
        config[field.section][field.key] = e.target.value;
        onStateChanged(false);
      });
      input.addEventListener("blur", () => renderSettings());
      wrap.appendChild(input);
    } else if (field.type === "boolean") {
      const row = document.createElement("div");
      row.className = "switch-row";
      const label = document.createElement("span");
      label.className = "switch-label";
      const trueText = field.trueLabel || "Enabled (true)";
      const falseText = field.falseLabel || "Disabled (false)";
      label.textContent = val ? trueText : falseText;

      const sw = document.createElement("label");
      sw.className = "switch";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.id = controlId;
      cb.checked = Boolean(val);
      cb.setAttribute("aria-label", field.label || field.key);
      cb.addEventListener("change", (e) => {
        config[field.section][field.key] = e.target.checked;
        label.textContent = e.target.checked ? trueText : falseText;
        onStateChanged();
      });
      const slider = document.createElement("span");
      slider.className = "slider";
      sw.appendChild(cb);
      sw.appendChild(slider);

      row.appendChild(label);
      row.appendChild(sw);
      wrap.appendChild(row);
    } else if (field.type === "integer") {
      const input = document.createElement("input");
      input.type = "number";
      input.id = controlId;
      input.className = "input-number";
      input.step = "1";
      if (field.min !== undefined) input.min = String(field.min);
      if (field.max !== undefined) input.max = String(field.max);
      input.value = String(val);
      input.setAttribute("aria-label", field.label || field.key);
      input.addEventListener("input", (e) => {
        const parsed = parseInt(e.target.value, 10);
        if (!Number.isNaN(parsed)) {
          const clamped = field.min !== undefined ? Math.max(field.min, parsed) : parsed;
          config[field.section][field.key] = clamped;
          onStateChanged(false);
        }
      });
      input.addEventListener("blur", () => renderSettings());
      wrap.appendChild(input);
    } else if (field.type === "enum") {
      const select = document.createElement("select");
      select.id = controlId;
      select.className = "input-select";
      select.setAttribute("aria-label", field.label || field.key);
      for (const opt of field.options) {
        const optionEl = document.createElement("option");
        optionEl.value = opt.value;
        optionEl.textContent = opt.label;
        if (opt.value === val) optionEl.selected = true;
        select.appendChild(optionEl);
      }
      select.addEventListener("change", (e) => {
        config[field.section][field.key] = e.target.value;
        onStateChanged();
      });
      wrap.appendChild(select);
    } else if (field.type === "farmType") {
      const builtin = normalizeFarmLookup(val);
      const isModdedKeyword = typeof val === "string" && val.toLowerCase() === "modded";
      const mode = builtin ? "builtin" : isModdedKeyword ? "modded" : "custom";

      const modeRow = document.createElement("div");
      modeRow.className = "segmented-group";
      modeRow.style.marginBottom = "8px";

      const modes = [
        { id: "builtin", label: "Built-in Farm (0-7)" },
        { id: "modded", label: 'First Mod Farm ("modded")' },
        { id: "custom", label: "Custom Mod Farm ID" }
      ];

      for (const m of modes) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `seg-btn ${mode === m.id ? "active" : ""}`;
        btn.textContent = m.label;
        btn.addEventListener("click", () => {
          if (m.id === "builtin") {
            const first = BUILTIN_FARMS[0];
            config.Game.FarmType = farmTypeOutputFormat === "name" ? first.name : first.value;
          } else if (m.id === "modded") {
            config.Game.FarmType = "modded";
          } else {
            config.Game.FarmType = "FrontierFarm";
          }
          onStateChanged();
        });
        modeRow.appendChild(btn);
      }
      wrap.appendChild(modeRow);

      if (mode === "builtin") {
        const row = document.createElement("div");
        row.className = "inline-row";

        const select = document.createElement("select");
        select.id = controlId;
        select.className = "input-select";
        select.setAttribute("aria-label", "Select built-in farm map");
        for (const f of BUILTIN_FARMS) {
          const opt = document.createElement("option");
          opt.value = String(f.value);
          opt.textContent = f.label;
          if (builtin && builtin.value === f.value) opt.selected = true;
          select.appendChild(opt);
        }
        select.addEventListener("change", (e) => {
          const idx = parseInt(e.target.value, 10);
          const chosen = BUILTIN_FARMS.find((f) => f.value === idx) || BUILTIN_FARMS[0];
          config.Game.FarmType = farmTypeOutputFormat === "name" ? chosen.name : chosen.value;
          onStateChanged();
        });

        const fmtBtn = document.createElement("button");
        fmtBtn.type = "button";
        fmtBtn.className = "btn btn-sm btn-secondary";
        fmtBtn.textContent = farmTypeOutputFormat === "name" ? 'Output: Name ("Standard")' : "Output: Number (0-7)";
        fmtBtn.addEventListener("click", () => {
          farmTypeOutputFormat = farmTypeOutputFormat === "number" ? "name" : "number";
          const currentFarm = normalizeFarmLookup(config.Game.FarmType) || BUILTIN_FARMS[0];
          config.Game.FarmType = farmTypeOutputFormat === "name" ? currentFarm.name : currentFarm.value;
          onStateChanged();
        });

        row.appendChild(select);
        row.appendChild(fmtBtn);
        wrap.appendChild(row);
      } else if (mode === "custom") {
        const input = document.createElement("input");
        input.type = "text";
        input.id = controlId;
        input.className = "input-text";
        input.value = typeof val === "string" ? val : "";
        input.placeholder = "e.g. FrontierFarm (from mod's Data/AdditionalFarms)";
        input.setAttribute("aria-label", "Custom mod farm ID");
        input.addEventListener("input", (e) => {
          config.Game.FarmType = e.target.value;
          onStateChanged(false);
        });
        input.addEventListener("blur", () => renderSettings());
        wrap.appendChild(input);
      }
    } else if (field.type === "profitMargin") {
      const presets = document.createElement("div");
      presets.className = "segmented-group";
      presets.style.marginBottom = "8px";
      for (const p of PROFIT_PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `seg-btn ${Number(val) === p.value ? "active" : ""}`;
        btn.textContent = p.label;
        btn.addEventListener("click", () => {
          config.Game.ProfitMargin = p.value;
          onStateChanged();
        });
        presets.appendChild(btn);
      }
      wrap.appendChild(presets);

      const numInput = document.createElement("input");
      numInput.type = "number";
      numInput.id = controlId;
      numInput.step = "0.05";
      numInput.min = "0.05";
      numInput.className = "input-number";
      numInput.value = String(val);
      numInput.setAttribute("aria-label", field.label || field.key);
      numInput.addEventListener("input", (e) => {
        const parsed = parseFloat(e.target.value);
        if (!Number.isNaN(parsed) && parsed > 0) {
          config.Game.ProfitMargin = parsed;
          onStateChanged(false);
        }
      });
      numInput.addEventListener("blur", () => renderSettings());
      wrap.appendChild(numInput);
    } else if (field.type === "nullableInt") {
      const isNull = val === null;
      const row = document.createElement("div");
      row.className = "inline-row";

      const swRow = document.createElement("div");
      swRow.className = "switch-row";
      swRow.style.flex = "0 0 auto";
      const lbl = document.createElement("span");
      lbl.className = "switch-label";
      lbl.textContent = "Random (null)";
      const sw = document.createElement("label");
      sw.className = "switch";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = isNull;
      cb.setAttribute("aria-label", "Use random seed (null)");
      cb.addEventListener("change", (e) => {
        config.Game.RandomSeed = e.target.checked ? null : 123456;
        onStateChanged();
      });
      const slider = document.createElement("span");
      slider.className = "slider";
      sw.appendChild(cb);
      sw.appendChild(slider);
      swRow.appendChild(lbl);
      swRow.appendChild(sw);

      const input = document.createElement("input");
      input.type = "number";
      input.id = controlId;
      input.step = "1";
      input.className = "input-number";
      input.disabled = isNull;
      input.placeholder = isNull ? "Random (null)" : "Enter integer seed";
      input.value = isNull ? "" : String(val);
      input.setAttribute("aria-label", "Custom integer seed");
      input.addEventListener("input", (e) => {
        const parsed = parseInt(e.target.value, 10);
        if (!Number.isNaN(parsed)) {
          config.Game.RandomSeed = parsed;
          onStateChanged(false);
        }
      });
      input.addEventListener("blur", () => renderSettings());

      row.appendChild(swRow);
      row.appendChild(input);
      wrap.appendChild(row);
    } else if (field.type === "petBreed") {
      const select = document.createElement("select");
      select.id = controlId;
      select.className = "input-select";
      select.setAttribute("aria-label", field.label || field.key);
      for (const grp of PET_BREEDS) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = grp.group;
        for (const opt of grp.options) {
          const optEl = document.createElement("option");
          optEl.value = String(opt.value);
          optEl.textContent = opt.label;
          if (Number(val) === opt.value) optEl.selected = true;
          optgroup.appendChild(optEl);
        }
        select.appendChild(optgroup);
      }
      select.addEventListener("change", (e) => {
        config.Game.PetBreed = parseInt(e.target.value, 10);
        onStateChanged();
      });
      wrap.appendChild(select);
    } else if (field.type === "broadcastPeriod") {
      const presets = document.createElement("div");
      presets.className = "segmented-group";
      presets.style.marginBottom = "8px";
      const presetItems = [
        { value: 1, label: "1: Every tick (Mod default)" },
        { value: 2, label: "2: Every 2nd tick (~50% BW)" },
        { value: 3, label: "3: Vanilla (~66% BW)" }
      ];
      for (const p of presetItems) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `seg-btn ${Number(val) === p.value ? "active" : ""}`;
        btn.textContent = p.label;
        btn.addEventListener("click", () => {
          config.Server.NetworkBroadcastPeriod = p.value;
          onStateChanged();
        });
        presets.appendChild(btn);
      }
      wrap.appendChild(presets);

      const rangeRow = document.createElement("div");
      rangeRow.className = "range-row";
      const range = document.createElement("input");
      range.type = "range";
      range.min = "1";
      range.max = "60";
      range.value = String(val);
      range.setAttribute("aria-label", "Network broadcast period slider");

      const num = document.createElement("input");
      num.type = "number";
      num.id = controlId;
      num.className = "input-number";
      num.min = "1";
      num.max = "60";
      num.value = String(val);
      num.setAttribute("aria-label", "Network broadcast period in ticks");

      range.addEventListener("input", (e) => {
        const v = parseInt(e.target.value, 10);
        config.Server.NetworkBroadcastPeriod = v;
        num.value = String(v);
        onStateChanged(false);
      });
      range.addEventListener("change", () => renderSettings());

      num.addEventListener("input", (e) => {
        const parsed = parseInt(e.target.value, 10);
        if (!Number.isNaN(parsed)) {
          const clamped = Math.min(60, Math.max(1, parsed));
          config.Server.NetworkBroadcastPeriod = clamped;
          range.value = String(clamped);
          onStateChanged(false);
        }
      });
      num.addEventListener("blur", () => renderSettings());

      rangeRow.appendChild(range);
      rangeRow.appendChild(num);
      wrap.appendChild(rangeRow);
    } else if (field.type === "stringArray") {
      const editor = document.createElement("div");
      editor.className = "tag-editor";

      const row = document.createElement("div");
      row.className = "inline-row";
      const input = document.createElement("input");
      input.type = "text";
      input.id = controlId;
      input.className = "input-text";
      input.placeholder = "Enter Steam or GOG ID (or paste comma/newline list)...";
      input.setAttribute("aria-label", "Add Steam or GOG platform ID");

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-sm btn-secondary";
      addBtn.textContent = "Add ID";

      const commitIds = () => {
        const raw = input.value.trim();
        if (!raw) return;
        const parts = raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
        const currentList = Array.isArray(config.Server.AdminSteamIds)
          ? [...config.Server.AdminSteamIds]
          : [];
        for (const p of parts) {
          if (!currentList.includes(p)) {
            currentList.push(p);
          }
        }
        config.Server.AdminSteamIds = currentList;
        input.value = "";
        onStateChanged();
      };

      addBtn.addEventListener("click", commitIds);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitIds();
        }
      });

      row.appendChild(input);
      row.appendChild(addBtn);
      editor.appendChild(row);

      const list = document.createElement("div");
      list.className = "tag-list";
      const ids = Array.isArray(val) ? val : [];
      for (const id of ids) {
        const chip = document.createElement("span");
        chip.className = "tag-chip";
        const text = document.createElement("span");
        text.textContent = id;
        const rem = document.createElement("button");
        rem.type = "button";
        rem.className = "tag-remove";
        rem.setAttribute("aria-label", `Remove ${id}`);
        rem.innerHTML = "&times;";
        rem.addEventListener("click", () => {
          config.Server.AdminSteamIds = config.Server.AdminSteamIds.filter((item) => item !== id);
          onStateChanged();
        });
        chip.appendChild(text);
        chip.appendChild(rem);
        list.appendChild(chip);
      }
      editor.appendChild(list);
      wrap.appendChild(editor);
    }

    // Dynamic contextual callouts
    if (field.warning) {
      const c = document.createElement("div");
      c.className = "field-callout warn";
      c.textContent = field.warning;
      wrap.appendChild(c);
    }
    if (field.warningIfTrue && val === true) {
      const c = document.createElement("div");
      c.className = "field-callout warn";
      c.textContent = field.warningIfTrue;
      wrap.appendChild(c);
    }
    if (field.warningIfFalse && val === false) {
      const c = document.createElement("div");
      c.className = "field-callout warn";
      c.textContent = field.warningIfFalse;
      wrap.appendChild(c);
    }
    if (field.key === "StartingCabins" && config.Server.CabinStrategy === "None") {
      const c = document.createElement("div");
      c.className = "field-callout info";
      c.textContent = 'Note: Ignored while Server.CabinStrategy is "None", which places min(designated map spots, MaxPlayers) cabins up front.';
      wrap.appendChild(c);
    }
    if (field.key === "PetName" && config.Game.PetBreed === -1) {
      const c = document.createElement("div");
      c.className = "field-callout info";
      c.textContent = "PetBreed is set to -1 (No pet), so PetName will not be used in-game.";
      wrap.appendChild(c);
    }

    return wrap;
  }

  function buildMetaBlock(field) {
    const modified = isFieldModified(field);
    const meta = document.createElement("div");
    meta.className = "setting-meta";

    const titleLine = document.createElement("div");
    titleLine.className = "setting-title-line";

    const friendlyEl = document.createElement("span");
    friendlyEl.className = "setting-friendly";
    friendlyEl.textContent = field.label || field.key;
    titleLine.appendChild(friendlyEl);

    const keyEl = document.createElement("span");
    keyEl.className = "setting-key";
    keyEl.textContent = field.key;
    titleLine.appendChild(keyEl);

    if (modified) {
      const modBadge = document.createElement("span");
      modBadge.className = "modified-pill";
      modBadge.textContent = "Modified";
      titleLine.appendChild(modBadge);

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn-reset-field";
      resetBtn.textContent = "Reset";
      resetBtn.setAttribute("aria-label", `Reset ${field.key} to default`);
      resetBtn.addEventListener("click", () => resetSingleField(field));
      titleLine.appendChild(resetBtn);
    }

    // Tooltip
    const tipWrap = document.createElement("span");
    tipWrap.className = "tooltip-wrap";
    const tipBtn = document.createElement("button");
    tipBtn.type = "button";
    tipBtn.className = "tooltip-trigger";
    tipBtn.textContent = "?";
    tipBtn.setAttribute("aria-label", `More info about ${field.key}`);
    const tipBubble = document.createElement("span");
    tipBubble.className = "tooltip-bubble";
    tipBubble.setAttribute("role", "tooltip");
    tipBubble.textContent = field.tooltip;
    tipWrap.appendChild(tipBtn);
    tipWrap.appendChild(tipBubble);
    titleLine.appendChild(tipWrap);

    meta.appendChild(titleLine);

    const descEl = document.createElement("p");
    descEl.className = "setting-desc";
    descEl.textContent = field.description;
    if (field.linkUrl) {
      const space = document.createTextNode(" ");
      const a = document.createElement("a");
      a.className = "ext-link";
      a.href = field.linkUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `${escapeHtml(field.linkLabel || field.linkUrl)} <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
      descEl.appendChild(space);
      descEl.appendChild(a);
    }
    meta.appendChild(descEl);

    // Progressive disclosure (Option C): only show Default line when modified
    if (modified) {
      const defEl = document.createElement("div");
      defEl.className = "setting-default";
      defEl.innerHTML = `Default: <code>${escapeHtml(JSON.stringify(field.defaultValue))}</code>`;
      meta.appendChild(defEl);
    }

    return meta;
  }

  function renderSettings() {
    settingsContainer.innerHTML = "";
    const q = searchQuery.trim().toLowerCase();

    const filtered = SCHEMA.filter((field) => {
      if (activeFilter === "modified" && !isFieldModified(field)) return false;
      if (activeFilter !== "all" && activeFilter !== "modified" && field.category !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (field.label && field.label.toLowerCase().includes(q)) ||
        field.key.toLowerCase().includes(q) ||
        field.description.toLowerCase().includes(q) ||
        field.tooltip.toLowerCase().includes(q) ||
        field.section.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      emptySearchEl.classList.remove("hidden");
      return;
    }
    emptySearchEl.classList.add("hidden");

    const groups = [
      {
        id: "Game",
        title: "Game Creation Settings",
        badge: "New Game Only",
        badgeClass: "new-game",
        desc: "Only take effect when creating a new save (ignored on existing saves, except CabinLayoutNearby)."
      },
      {
        id: "Server",
        title: "Server Runtime Settings",
        badge: "Applied Every Startup",
        badgeClass: "runtime",
        desc: "Apply on every server startup and can be updated between runs."
      },
      {
        id: "Lobby",
        title: "Password Protection & Lobby Settings",
        badge: "Applied Every Startup",
        badgeClass: "runtime",
        desc: "Stored under \"Server\" in server-settings.json to control password-protected join lobbies."
      }
    ];

    for (const grp of groups) {
      const items = filtered.filter((f) => f.category === grp.id);
      if (items.length === 0) continue;

      const sectionEl = document.createElement("section");
      sectionEl.className = "settings-group";

      const header = document.createElement("div");
      header.className = "group-header";
      header.innerHTML = `
        <div class="group-title-row">
          <h2>${grp.title}</h2>
          <span class="group-badge ${grp.badgeClass}">${grp.badge}</span>
        </div>
        <p class="group-desc">${grp.desc}</p>
      `;
      sectionEl.appendChild(header);

      const featuredItems = items.filter((f) => f.tier === "featured");
      const propItems = items.filter((f) => f.tier === "prop");
      const toggleItems = items.filter((f) => f.tier === "toggle");

      // 1. Prominent full-width cards for high-impact/warning/complex settings
      if (featuredItems.length > 0) {
        const featList = document.createElement("div");
        featList.className = "featured-list";
        for (const field of featuredItems) {
          const card = document.createElement("article");
          card.className = `setting-card ${isFieldModified(field) ? "modified" : ""}`;
          const top = document.createElement("div");
          top.className = "setting-top";
          top.appendChild(buildMetaBlock(field));
          card.appendChild(top);
          card.appendChild(buildControl(field));
          featList.appendChild(card);
        }
        sectionEl.appendChild(featList);
      }

      // 2. Properties Sheet (label-left / control-right) for standard fields
      if (propItems.length > 0) {
        const sheet = document.createElement("div");
        sheet.className = "properties-sheet";
        for (const field of propItems) {
          const row = document.createElement("div");
          row.className = `prop-row ${isFieldModified(field) ? "modified" : ""}`;
          row.appendChild(buildMetaBlock(field));
          row.appendChild(buildControl(field));
          sheet.appendChild(row);
        }
        sectionEl.appendChild(sheet);
      }

      // 3. Compact 2-column Toggle Grid for simple boolean flags
      if (toggleItems.length > 0) {
        const grid = document.createElement("div");
        grid.className = "toggle-grid";
        for (const field of toggleItems) {
          const cell = document.createElement("div");
          cell.className = `toggle-cell ${isFieldModified(field) ? "modified" : ""}`;
          cell.appendChild(buildMetaBlock(field));
          cell.appendChild(buildControl(field));
          grid.appendChild(cell);
        }
        sectionEl.appendChild(grid);
      }

      settingsContainer.appendChild(sectionEl);
    }
  }

  function onStateChanged(shouldReRenderForm = true) {
    renderJsonPreview();
    if (shouldReRenderForm) {
      renderSettings();
      if (!wizardModal.classList.contains("hidden")) {
        renderWizard();
      }
    }
  }

  function validateAndImport(rawText) {
    importErrorEl.classList.add("hidden");
    importErrorEl.textContent = "";

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      importErrorEl.textContent = `Invalid JSON syntax: ${err.message}`;
      importErrorEl.classList.remove("hidden");
      return;
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      importErrorEl.textContent = "Root JSON value must be an object containing \"Game\" and/or \"Server\" sections.";
      importErrorEl.classList.remove("hidden");
      return;
    }

    const nextConfig = createDefaultState();
    const nextExtra = { Game: {}, Server: {} };
    const warnings = [];
    const schemaMap = new Map(SCHEMA.map((f) => [`${f.section}.${f.key}`, f]));

    for (const sec of ["Game", "Server"]) {
      if (parsed[sec] === undefined) {
        warnings.push(`Missing "${sec}" section (using defaults).`);
        continue;
      }
      if (!parsed[sec] || typeof parsed[sec] !== "object" || Array.isArray(parsed[sec])) {
        importErrorEl.textContent = `"${sec}" must be a JSON object.`;
        importErrorEl.classList.remove("hidden");
        return;
      }

      for (const [key, val] of Object.entries(parsed[sec])) {
        const field = schemaMap.get(`${sec}.${key}`);
        if (!field) {
          nextExtra[sec][key] = val;
          warnings.push(`Preserved unrecognized key "${sec}.${key}".`);
          continue;
        }

        if (field.type === "boolean") {
          if (typeof val === "boolean") {
            nextConfig[sec][key] = val;
          } else if (val === "true" || val === "false") {
            nextConfig[sec][key] = val === "true";
            warnings.push(`Converted "${sec}.${key}" from string to boolean.`);
          } else {
            warnings.push(`Invalid boolean for "${sec}.${key}", kept default.`);
          }
        } else if (field.type === "string") {
          nextConfig[sec][key] = val == null ? "" : String(val);
        } else if (field.type === "integer") {
          const n = typeof val === "number" ? Math.trunc(val) : parseInt(val, 10);
          if (!Number.isNaN(n)) {
            nextConfig[sec][key] = field.min !== undefined ? Math.max(field.min, n) : n;
          } else {
            warnings.push(`Invalid integer for "${sec}.${key}", kept default.`);
          }
        } else if (field.type === "profitMargin") {
          const n = typeof val === "number" ? val : parseFloat(val);
          if (!Number.isNaN(n) && n > 0) {
            nextConfig[sec][key] = n;
          } else {
            warnings.push(`Invalid ProfitMargin "${val}", kept default.`);
          }
        } else if (field.type === "nullableInt") {
          if (val === null || val === "null" || val === "") {
            nextConfig[sec][key] = null;
          } else {
            const n = typeof val === "number" ? Math.trunc(val) : parseInt(val, 10);
            if (!Number.isNaN(n)) {
              nextConfig[sec][key] = n;
            } else {
              warnings.push(`Invalid RandomSeed "${val}", kept null.`);
            }
          }
        } else if (field.type === "petBreed") {
          const n = typeof val === "number" ? Math.trunc(val) : parseInt(val, 10);
          if (!Number.isNaN(n) && n >= -1 && n <= 9) {
            nextConfig[sec][key] = n;
          } else {
            warnings.push(`PetBreed "${val}" out of range (-1 to 9), kept default.`);
          }
        } else if (field.type === "broadcastPeriod") {
          const n = typeof val === "number" ? Math.trunc(val) : parseInt(val, 10);
          if (!Number.isNaN(n)) {
            if (n < 1 || n > 60) {
              warnings.push(`NetworkBroadcastPeriod ${n} clamped to 1-60.`);
            }
            nextConfig[sec][key] = Math.min(60, Math.max(1, n));
          } else {
            warnings.push(`Invalid NetworkBroadcastPeriod "${val}", kept default.`);
          }
        } else if (field.type === "enum") {
          const coerced = typeof val === "boolean" ? String(val) : String(val);
          const match = field.options.find((o) => o.value === coerced);
          if (match) {
            if (typeof val === "boolean") {
              warnings.push(`Normalized "${sec}.${key}" boolean to string "${coerced}".`);
            }
            nextConfig[sec][key] = match.value;
          } else {
            warnings.push(`Unsupported value "${val}" for "${sec}.${key}", kept default.`);
          }
        } else if (field.type === "farmType") {
          if (typeof val === "number" || typeof val === "string") {
            const builtin = normalizeFarmLookup(val);
            if (builtin) {
              farmTypeOutputFormat = typeof val === "string" ? "name" : "number";
            }
            nextConfig[sec][key] = val;
          } else {
            warnings.push(`Invalid FarmType "${val}", kept default.`);
          }
        } else if (field.type === "stringArray") {
          if (Array.isArray(val)) {
            nextConfig[sec][key] = val.map((item) => String(item).trim()).filter(Boolean);
          } else {
            warnings.push(`"${sec}.${key}" must be an array of strings, kept default.`);
          }
        }
      }
    }

    config = nextConfig;
    extraKeys = nextExtra;
    closeModal(importModal);
    onStateChanged();
    if (warnings.length > 0) {
      setStatusBanner("warning", `Imported with notes: ${warnings.join(" ")}`);
    } else {
      setStatusBanner("info", "Successfully imported server-settings.json.");
    }
    showToast("Settings imported");
  }

  function openModal(modalEl) {
    modalEl.classList.remove("hidden");
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
  }

  function copyJsonToClipboard() {
    const formatted = JSON.stringify(getOrderedOutputObject(false), null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(formatted).then(
        () => showToast("Beautified JSON copied to clipboard"),
        () => fallbackCopy(formatted)
      );
    } else {
      fallbackCopy(formatted);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Beautified JSON copied to clipboard");
    } catch {
      showToast("Copy failed. Select text in preview to copy.");
    }
    ta.remove();
  }

  function downloadJson() {
    const formatted = JSON.stringify(getOrderedOutputObject(false), null, 2) + "\n";
    const blob = new Blob([formatted], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "server-settings.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded server-settings.json");
  }

  // Event wiring
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderSettings();
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      activeFilter = btn.dataset.filter;
      renderSettings();
    });
  });

  document.querySelectorAll(".mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-tab").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      jsonViewMode = btn.dataset.jsonMode;
      renderJsonPreview();
    });
  });

  document.getElementById("btn-clear-filters").addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    activeFilter = "all";
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const isAll = b.dataset.filter === "all";
      b.classList.toggle("active", isAll);
      b.setAttribute("aria-selected", isAll ? "true" : "false");
    });
    renderSettings();
  });

  document.getElementById("btn-import").addEventListener("click", () => {
    importErrorEl.classList.add("hidden");
    openModal(importModal);
  });

  document.getElementById("btn-guide").addEventListener("click", () => openModal(guideModal));
  document.getElementById("btn-reset").addEventListener("click", () => openModal(resetModal));

  document.getElementById("btn-confirm-reset").addEventListener("click", () => {
    config = createDefaultState();
    extraKeys = { Game: {}, Server: {} };
    farmTypeOutputFormat = "number";
    closeModal(resetModal);
    setStatusBanner(null, "");
    onStateChanged();
    showToast("All settings reset to defaults");
  });

  document.getElementById("btn-copy").addEventListener("click", copyJsonToClipboard);
  document.getElementById("btn-download-side").addEventListener("click", downloadJson);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close-modal");
      closeModal(document.getElementById(id));
    });
  });

  [importModal, guideModal, resetModal, wizardModal].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      [importModal, guideModal, resetModal, wizardModal].forEach((m) => {
        if (!m.classList.contains("hidden")) {
          closeModal(m);
        }
      });
    }
  });

  // Import tabs
  document.querySelectorAll(".import-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeImportTab = tab.dataset.importTab;
      document.querySelectorAll(".import-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById("import-panel-text").classList.toggle("hidden", activeImportTab !== "text");
      document.getElementById("import-panel-file").classList.toggle("hidden", activeImportTab !== "file");
      importErrorEl.classList.add("hidden");
    });
  });

  function handleSelectedFile(file) {
    if (!file) return;
    selectedFileNameEl.textContent = `Selected: ${file.name}`;
    selectedFileNameEl.classList.remove("hidden");
    const reader = new FileReader();
    reader.onload = () => {
      pendingFileText = String(reader.result || "");
    };
    reader.readAsText(file);
  }

  importFileInput.addEventListener("change", (e) => {
    handleSelectedFile(e.target.files[0]);
  });

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSelectedFile(e.dataTransfer.files[0]);
    }
  });

  document.getElementById("btn-confirm-import").addEventListener("click", () => {
    if (activeImportTab === "text") {
      const txt = importTextarea.value.trim();
      if (!txt) {
        importErrorEl.textContent = "Please paste JSON text to import.";
        importErrorEl.classList.remove("hidden");
        return;
      }
      validateAndImport(txt);
    } else {
      if (!pendingFileText) {
        importErrorEl.textContent = "Please select a .json file first.";
        importErrorEl.classList.remove("hidden");
        return;
      }
      validateAndImport(pendingFileText);
    }
  });

  // Quick Setup Wizard (optional 4-step guided flow)
  const WIZARD_STEPS = [
    {
      title: "1. Farm & World",
      intro: "These settings shape your new farm when creating a fresh save.",
      keys: ["FarmName", "FarmType", "ProfitMargin", "MushroomCave", "SpawnMonstersAtNight"]
    },
    {
      title: "2. Players & Cabins",
      intro: "Set player capacity, cabin behavior, and shared vs. separate wallets.",
      keys: ["MaxPlayers", "CabinStrategy", "StartingCabins", "SeparateWallets", "AllowCabinRelocation"]
    },
    {
      title: "3. Admins & Security",
      intro: "Grant admin privileges and control how players connect and claim farmhands.",
      keys: ["AdminSteamIds", "EnforceFarmhandOwnership", "AllowIpConnections", "LobbyMode"]
    },
    {
      title: "4. Review & Export",
      intro: "Review your customized settings below, then copy or download server-settings.json.",
      keys: []
    }
  ];

  let wizardStep = 0;
  const wizardStepsBar = document.getElementById("wizard-steps-bar");
  const wizardBody = document.getElementById("wizard-body");
  const btnWizardPrev = document.getElementById("btn-wizard-prev");
  const btnWizardNext = document.getElementById("btn-wizard-next");

  function renderWizard() {
    wizardStepsBar.innerHTML = "";
    WIZARD_STEPS.forEach((st, idx) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `wizard-step-pill ${idx === wizardStep ? "active" : idx < wizardStep ? "done" : ""}`;
      pill.textContent = st.title;
      pill.addEventListener("click", () => {
        wizardStep = idx;
        renderWizard();
      });
      wizardStepsBar.appendChild(pill);
    });

    const current = WIZARD_STEPS[wizardStep];
    wizardBody.innerHTML = "";

    const intro = document.createElement("p");
    intro.className = "wizard-step-intro";
    intro.textContent = current.intro;
    wizardBody.appendChild(intro);

    if (wizardStep < WIZARD_STEPS.length - 1) {
      const fieldsWrap = document.createElement("div");
      fieldsWrap.className = "wizard-fields";
      for (const key of current.keys) {
        const field = SCHEMA.find((f) => f.key === key);
        if (!field) continue;
        const card = document.createElement("article");
        card.className = `setting-card ${isFieldModified(field) ? "modified" : ""}`;
        const top = document.createElement("div");
        top.className = "setting-top";
        const meta = document.createElement("div");
        meta.className = "setting-meta";
        meta.innerHTML = `
          <div class="setting-title-line">
            <span class="setting-friendly">${escapeHtml(field.label || field.key)}</span>
            <span class="setting-key">${escapeHtml(field.key)}</span>
          </div>
          <p class="setting-desc">${escapeHtml(field.description)}</p>
        `;
        top.appendChild(meta);
        card.appendChild(top);
        card.appendChild(buildControl(field));
        fieldsWrap.appendChild(card);
      }
      wizardBody.appendChild(fieldsWrap);
    } else {
      const modifiedFields = SCHEMA.filter(isFieldModified);
      const summary = document.createElement("div");
      summary.className = "wizard-summary-list";
      if (modifiedFields.length === 0) {
        const p = document.createElement("p");
        p.textContent = "All settings are currently at JunimoServer defaults (ready to use out of the box).";
        summary.appendChild(p);
      } else {
        for (const f of modifiedFields) {
          const row = document.createElement("div");
          row.className = "wizard-summary-item";
          row.innerHTML = `<span><strong>${escapeHtml(f.label || f.key)}</strong> <code>${escapeHtml(f.key)}</code></span><code>${escapeHtml(JSON.stringify(config[f.section][f.key]))}</code>`;
          summary.appendChild(row);
        }
      }
      wizardBody.appendChild(summary);

      const exportRow = document.createElement("div");
      exportRow.className = "wizard-export-row";
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary";
      copyBtn.textContent = "Copy JSON";
      copyBtn.addEventListener("click", copyJsonToClipboard);

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "btn btn-primary";
      dlBtn.textContent = "Download server-settings.json";
      dlBtn.addEventListener("click", downloadJson);

      exportRow.appendChild(copyBtn);
      exportRow.appendChild(dlBtn);
      wizardBody.appendChild(exportRow);
    }

    btnWizardPrev.disabled = wizardStep === 0;
    btnWizardNext.textContent = wizardStep === WIZARD_STEPS.length - 1 ? "Finish" : "Next";
  }

  document.getElementById("btn-wizard").addEventListener("click", () => {
    wizardStep = 0;
    renderWizard();
    openModal(wizardModal);
  });

  btnWizardPrev.addEventListener("click", () => {
    if (wizardStep > 0) {
      wizardStep -= 1;
      renderWizard();
    }
  });

  btnWizardNext.addEventListener("click", () => {
    if (wizardStep < WIZARD_STEPS.length - 1) {
      wizardStep += 1;
      renderWizard();
    } else {
      closeModal(wizardModal);
      renderSettings();
    }
  });

  // Theme management (defaults to device theme detection)
  const themeBtn = document.getElementById("btn-theme");
  const themeIconEl = document.getElementById("theme-icon");
  const themeLabelEl = document.getElementById("theme-label");
  const SUN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const mediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("junimo_theme");
  } catch {}

  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    const isDark = mode === "dark";
    themeIconEl.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    themeLabelEl.textContent = isDark ? "Light" : "Dark";
    themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  const initialTheme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : (mediaQuery && mediaQuery.matches ? "dark" : "light");
  applyTheme(initialTheme);

  if (mediaQuery && mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", (e) => {
      let currentSaved = null;
      try { currentSaved = localStorage.getItem("junimo_theme"); } catch {}
      if (!currentSaved) {
        applyTheme(e.matches ? "dark" : "light");
      }
    });
  }

  themeBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    try { localStorage.setItem("junimo_theme", next); } catch {}
    applyTheme(next);
  });

  // Keep main content offset synced with fixed header height
  const headerWrapEl = document.getElementById("header-fixed-wrap");
  const appShellEl = document.querySelector(".app-shell");
  const previewPaneEl = document.querySelector(".preview-pane");
  function syncHeaderOffset() {
    if (!headerWrapEl || !appShellEl) return;
    const h = headerWrapEl.offsetHeight;
    appShellEl.style.paddingTop = `${h + 4}px`;
    if (previewPaneEl) {
      previewPaneEl.style.top = `${h + 4}px`;
      previewPaneEl.style.maxHeight = `calc(100vh - ${h + 20}px)`;
    }
  }
  syncHeaderOffset();
  window.addEventListener("resize", syncHeaderOffset);
  if (typeof ResizeObserver !== "undefined" && headerWrapEl) {
    new ResizeObserver(syncHeaderOffset).observe(headerWrapEl);
  }

  // Initial render
  onStateChanged();
})();
