/*! Copyright (c) 2026 ozq · SPDX-License-Identifier: GPL-3.0-only */
!function(root) {
  const EN = {
    LOC_CHRONICLE_CAT_Research: "Research",
    LOC_CHRONICLE_CAT_Economy: "Economy",
    LOC_CHRONICLE_CAT_Society: "Society",
    LOC_CHRONICLE_CAT_Expansion: "Expansion",
    LOC_CHRONICLE_CAT_Military: "Military",
    LOC_CHRONICLE_CAT_Victory: "Victory",
    LOC_CHRONICLE_CAT_World: "World",
    LOC_CHRONICLE_TITLE: "Chronicle",
    LOC_CHRONICLE_BUTTON: "Chronicle",
    LOC_CHRONICLE_DOCK_TOOLTIP: "View Chronicle",
    LOC_CHRONICLE_TRENDS: "Trends",
    LOC_CHRONICLE_STANDINGS: "Standings",
    LOC_CHRONICLE_PREV: "‹ Prev",
    LOC_CHRONICLE_NEXT: "Next ›",
    LOC_CHRONICLE_PAGE: "Page {1} / {2}",
    LOC_CHRONICLE_MODE_CHARTS: "Charts",
    LOC_CHRONICLE_MODE_LEADERS: "Leaders",
    LOC_CHRONICLE_MODE_MAP: "Map",
    LOC_CHRONICLE_MAP_NONE: "No map was recorded for this game.",
    LOC_CHRONICLE_MAP_FROM: "The map is recorded from {1}.",
    LOC_CHRONICLE_MAP_NAMES: "Names",
    LOC_CHRONICLE_MAP_OWNERS: "Owners",
    LOC_CHRONICLE_MAP_RELIGION: "Religion",
    LOC_CHRONICLE_MAP_REVEAL: "Reveal map",
    LOC_CHRONICLE_MAP_CITY: "City",
    LOC_CHRONICLE_MAP_TOWN: "Town",
    LOC_CHRONICLE_MAP_FOUNDED: "Founded {1}",
    LOC_CHRONICLE_MAP_SINCE: "Recorded since {1}",
    LOC_CHRONICLE_MAP_TAKEN: "Taken by {2}, {1}",
    LOC_CHRONICLE_MAP_GEOGRAPHY: "Geography",
    LOC_CHRONICLE_MAP_POP: "Population {1}",
    LOC_CHRONICLE_MAP_CAPITAL: "Capital",
    LOC_CHRONICLE_MAP_OG_CAPITAL: "Original capital",
    LOC_CHRONICLE_MAP_RAZING: "Being razed",
    LOC_CHRONICLE_MAP_HOLY: "Holy city",
    LOC_CHRONICLE_MAP_TOP: "Top 10",
    LOC_CHRONICLE_MAP_RANK_POP: "Population",
    LOC_CHRONICLE_MAP_RANK_SCI: "Science",
    LOC_CHRONICLE_MAP_RANK_CUL: "Culture",
    LOC_CHRONICLE_MAP_RANK_PROD: "Production",
    LOC_CHRONICLE_MAP_RANK_URB: "Urban Districts",
    LOC_CHRONICLE_MAP_RANK_FOOD: "Food",
    LOC_CHRONICLE_MAP_RANK_GOLD: "Gold",
    LOC_CHRONICLE_MAP_RANK_HAP: "Happiness",
    LOC_CHRONICLE_MAP_VOLCANO_ACTIVE: "Active volcano",
    LOC_CHRONICLE_MAP_VOLCANO_DORMANT: "Dormant volcano",
    LOC_CHRONICLE_MAP_RIVER: "River",
    LOC_CHRONICLE_MAP_RIVER_NAV: "Navigable river",
    LOC_CHRONICLE_MAP_DISTANT: "Distant Lands",
    LOC_CHRONICLE_MAP_EVENTS: "Events",
    LOC_CHRONICLE_MAP_EV_FOUNDED: "{1} founded",
    LOC_CHRONICLE_MAP_EV_TAKEN: "{1} taken by {2}",
    LOC_CHRONICLE_MAP_EV_RAZED: "{1} razed",
    LOC_CHRONICLE_MAP_EV_CITY: "{1} becomes a city",
    LOC_CHRONICLE_MAP_EV_CAPITAL: "Capital moved to {1}",
    LOC_CHRONICLE_MAP_EV_WONDER: "{1} built",
    LOC_CHRONICLE_MAP_EV_NWONDER: "{1} discovered",
    LOC_CHRONICLE_MAP_EV_RELIGION: "{1} founded",
    LOC_CHRONICLE_MAP_EV_FLOOD: "Flood",
    LOC_CHRONICLE_MAP_EV_ERUPTION: "Volcanic eruption",
    LOC_CHRONICLE_MAP_EV_DUST: "Dust storm",
    LOC_CHRONICLE_MAP_EV_BLIZZARD: "Blizzard",
    LOC_CHRONICLE_MAP_EV_PLAGUE: "Plague",
    LOC_CHRONICLE_MAP_EV_THUNDERSTORM: "Thunderstorm",
    LOC_CHRONICLE_MAP_EV_TORNADO: "Tornado",
    LOC_CHRONICLE_MAP_EV_HURRICANE: "Hurricane",
    LOC_CHRONICLE_MAP_EV_AGE: "{1} leads {2}",
    LOC_CHRONICLE_LEADERS_COMPARE: "Compare",
    LOC_CHRONICLE_LEADERS_DONE: "Done",
    LOC_CHRONICLE_LEADERS_YOU: "You",
    LOC_CHRONICLE_LEADERS_RANK: "#{1} of {2}",
    LOC_CHRONICLE_LEADERS_DEAD_NOTE: "* Rank also counts eliminated civs",
    LOC_CHRONICLE_LEADERS_GROUPED: "Group stats",
    LOC_CHRONICLE_LEADERS_ALL_GROUPS_ON: "Show all stat groups",
    LOC_CHRONICLE_LEADERS_ALL_GROUPS_OFF: "Hide all stat groups",
    LOC_CHRONICLE_LEADERS_ALL_LEADERS: "All leaders",
    LOC_CHRONICLE_LEADERS_PICK: "Select leaders on the left to compare.",
    LOC_CHRONICLE_LEADERS_NO_GROUPS: "All stat groups are off.",
    LOC_CHRONICLE_LEADERS_EMPTY: "No leader stats yet.",
    LOC_CHRONICLE_EMPTY_STATS: "No stats yet. Chronicle starts logging when enabled.",
    LOC_CHRONICLE_SOURCE_NATIVE: "Game log",
    LOC_CHRONICLE_SOURCE_LOGGER: "Chronicle log",
    LOC_CHRONICLE_GAMELOG_BEFORE: "Game log before {1} turn {2}",
    LOC_CHRONICLE_CURRENT_STANDINGS: "Current standings",
    LOC_CHRONICLE_NOTE_STOCK: "Current standings · Owned stock",
    LOC_CHRONICLE_NOTE_EVENT: "Chronicle log · Whole game",
    LOC_CHRONICLE_NOTE_BANKED: "Chronicle log · Current standings",
    LOC_CHRONICLE_LEGEND_HINT: "Click a civ in the legend to toggle it",
    LOC_CHRONICLE_NO_DATA_RECORDED: "No data recorded for {1}.",
    LOC_CHRONICLE_NO_DATA_AVAILABLE: "No data available for {1}.",
    LOC_CHRONICLE_NO_RECORDED_YET: "No {1} recorded yet (tracked only while Chronicle is enabled).",
    LOC_CHRONICLE_NO_TO_SHOW: "No {1} to show.",
    LOC_CHRONICLE_TRACKED_SINCE: "Tracked since {1} turn {2}",
    LOC_CHRONICLE_RELIGION: "Religion",
    LOC_CHRONICLE_SETTLEMENT: "Settlement",
    LOC_CHRONICLE_UNKNOWN: "Unknown",
    LOC_CHRONICLE_AGE_TURN: "{1} turn {2}",
    LOC_CHRONICLE_TURN: "Turn {1}",
    LOC_CHRONICLE_TURN_NOW: "Now",
    LOC_CHRONICLE_TURN_LATEST: "Latest",
    LOC_CHRONICLE_AGE_TURN_SHORT: "{1} T{2}",
    LOC_CHRONICLE_CANT_SHOW: "Can't show {1}",
    LOC_CHRONICLE_VALUE_SEP: "{1}: {2}",
    LOC_CHRONICLE_LEADER_CIV: "{1} · {2}",
    LOC_GENERIC_CLOSE: "Close",
    LOC_GENERIC_BACK: "Back",
    LOC_HOF_TITLE: "Hall of Fame",
    LOC_HOF_OVERVIEW: "Overview",
    LOC_HOF_HIGHLIGHTS: "Highlights",
    LOC_HOF_HISTORY: "History",
    LOC_HOF_REPORTS: "Reports",
    LOC_HOF_VICTORY: "Victory",
    LOC_HOF_DEFEAT: "Defeat",
    LOC_HOF_NOBODY_WON: "Nobody Won",
    LOC_HOF_VIEWDETAILS: "Game Details",
    LOC_HOF_UNKNOWN: "Unknown",
    LOC_CHRONICLE_HOF_MAIN_MENU_CAPTION: "Chronicle Hall of Fame",
    LOC_PROFILE_TAB_LEADERS: "Leaders",
    LOC_PROFILE_TAB_CIVILIZATIONS: "Civilizations",
    LOC_CHRONICLE_HOF_IN_PROGRESS: "In progress",
    LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS: "No campaigns tracked yet.",
    LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS_HINT: "Play with Chronicle enabled and your games will appear here.",
    LOC_CHRONICLE_HOF_CAMPAIGNS: "Campaigns",
    LOC_CHRONICLE_HOF_RECORD: "Record",
    LOC_CHRONICLE_HOF_TURNS_LOGGED: "Turns logged",
    LOC_CHRONICLE_HOF_FINISHED: "{1} finished",
    LOC_CHRONICLE_HOF_IN_PROGRESS_SUB: "in progress",
    LOC_CHRONICLE_HOF_WIN_RATE: "{1}% win rate",
    LOC_CHRONICLE_HOF_NO_FINISHED: "no finished games yet",
    LOC_CHRONICLE_HOF_ACROSS_CAMPAIGNS: "across all campaigns",
    LOC_CHRONICLE_HOF_VICTORIES_BY_PATH: "Victories by type",
    LOC_CHRONICLE_HOF_HIGH_SCORE: "High score",
    LOC_CHRONICLE_HOF_FASTEST_VICTORY: "Fastest victory",
    LOC_CHRONICLE_HOF_BIGGEST_EMPIRE: "Biggest empire",
    LOC_CHRONICLE_HOF_MOST_KILLS: "Most units killed",
    LOC_CHRONICLE_HOF_N_SETTLEMENTS: "{1} settlements",
    LOC_CHRONICLE_HOF_NO_RECORDS: "No records yet. Finish a game with Chronicle enabled.",
    LOC_CHRONICLE_HOF_NO_LEADERS: "No leader data yet.",
    LOC_CHRONICLE_HOF_NO_CIVS: "No civilization data yet.",
    LOC_CHRONICLE_HOF_NO_GAMES: "No games recorded yet.",
    LOC_CHRONICLE_HOF_NO_SCORES: "No scores recorded yet.",
    LOC_CHRONICLE_HOF_NO_VICTORIES: "No victories recorded yet.",
    LOC_CHRONICLE_HOF_SCORE_N: "Score {1}",
    LOC_CHRONICLE_HOF_FORKED_AT: "Forked at {1} T{2}",
    LOC_CHRONICLE_HOF_FORK_N: "F{1}",
    LOC_CHRONICLE_HOF_LOADING: "Loading…",
    LOC_CHRONICLE_HOF_N_CAMPAIGNS: "{1} campaigns",
    LOC_CHRONICLE_HOF_ONE_CAMPAIGN: "1 campaign",
    LOC_CHRONICLE_HOF_CAMPAIGNS_CAPTION: "Chronicle campaigns",
    LOC_CHRONICLE_HOF_PLAYED_ONE: "Played 1 game",
    LOC_CHRONICLE_HOF_PLAYED_N: "Played {1} games",
    LOC_CHRONICLE_HOF_WON_OUT_OF: "Won {1} out of {2}",
    LOC_CHRONICLE_HOF_BEST_SCORE: "Best score {1}",
    LOC_CHRONICLE_HOF_PCT_FINISHED: "{1}% of finished games",
    LOC_CHRONICLE_HOF_PTS: "{1} pts",
    LOC_CHRONICLE_HOF_N_TURNS: "{1} turns",
    LOC_CHRONICLE_HOF_SPEED: "{1} turns · {2}",
    LOC_CHRONICLE_HOF_DELETE: "Delete",
    LOC_CHRONICLE_HOF_SELECT: "Select",
    LOC_CHRONICLE_HOF_SELECTED: "Selected",
    LOC_CHRONICLE_HOF_CANCEL: "Cancel",
    LOC_CHRONICLE_HOF_MANAGE: "Manage",
    LOC_CHRONICLE_HOF_DONE: "Done",
    LOC_CHRONICLE_HOF_RESET: "Reset HoF",
    LOC_CHRONICLE_HOF_CURRENT_GAME: "Current campaign",
    LOC_CHRONICLE_HOF_UNKNOWN_LEADER: "Unknown leader",
    LOC_CHRONICLE_HOF_DELETE_TITLE: "Delete this recorded game?",
    LOC_CHRONICLE_HOF_DELETE_N_TITLE: "Delete {1} recorded games?",
    LOC_CHRONICLE_HOF_DELETE_N_BODY: "Chronicle's records of these {1} games will be removed, freeing {2}. Your game save files are not affected. This cannot be undone.",
    LOC_CHRONICLE_HOF_DELETE_BODY: "Chronicle's record of this game will be removed. Your game save files are not affected. This cannot be undone.",
    LOC_CHRONICLE_HOF_RESET_TITLE: "Reset Hall of Fame?",
    LOC_CHRONICLE_HOF_RESET_BODY_ONE: "1 recorded game will be erased. Your game save files are not affected. This cannot be undone.",
    LOC_CHRONICLE_HOF_RESET_BODY_N: "{1} recorded games will be erased. Your game save files are not affected. This cannot be undone.",
    LOC_CHRONICLE_HOF_RESET_KEEPS_LIVE: "The campaign in progress is kept.",
    LOC_CHRONICLE_SAVE_REFUSED_TITLE: "Chronicle has stopped saving",
    LOC_CHRONICLE_SAVE_REFUSED_DELETE: "Delete old games, or turns from now on are lost when you quit.",
    LOC_CHRONICLE_HOF_DELETE_NEED: "Delete about {1} of old games so Chronicle can save again.",
    LOC_CHRONICLE_HOF_DELETE_TO_SAVE: "Delete old games so Chronicle can save again.",
    LOC_CHRONICLE_SAVE_REFUSED_KEEPER_BLOCKED: "Tower Settings Keeper is blocking all mod storage writes.[N][N]Restart the game to fix it. Turns played until then are not saved.",
    LOC_CHRONICLE_HOF_PENDING_NEED: "Delete about {1} more, or the games you deleted come back when you open a game or quit.",
    LOC_CHRONICLE_SAVE_REFUSED_MANAGE: "Manage History",
    LOC_CHRONICLE_HOF_STORED: "Stored: {1}",
    LOC_CHRONICLE_HOF_STORED_KEEPER: "Stored: {1} of {2} (Tower Settings Keeper limit)",
    LOC_CHRONICLE_STORAGE_SOFT_TITLE: "Chronicle's storage is filling up",
    LOC_CHRONICLE_STORAGE_HARD_TITLE: "Chronicle is running out of storage",
    LOC_CHRONICLE_STORAGE_KEEPER_LIMIT: "Tower Settings Keeper, a separate mod, limits the storage that mods share for their settings to {1}.[N]Chronicle can't change this limit.",
    LOC_CHRONICLE_STORAGE_OWN_LIMIT: "Past about {1}, the game can freeze during long sessions, most often when you open the Hall of Fame.",
    LOC_CHRONICLE_STORAGE_CLEAR_NEED: "Delete about {1} to clear this warning.",
    LOC_CHRONICLE_STORAGE_SOFT_SUGGEST: "You can delete old games now to free up room.[N]Chronicle will warn you again closer to the limit.",
    LOC_CHRONICLE_RESTORE_TITLE: "Games in Chronicle's backup",
    LOC_CHRONICLE_RESTORE_BODY_ONE: "Chronicle's backup holds 1 game that isn't in your history.",
    LOC_CHRONICLE_RESTORE_BODY_N: "Chronicle's backup holds {1} games that aren't in your history.",
    LOC_CHRONICLE_RESTORE_OPEN: "Restore…",
    LOC_CHRONICLE_RESTORE_NOT_NOW: "Not now",
    LOC_CHRONICLE_HOF_RESTORE: "Restore",
    LOC_CHRONICLE_HOF_RESTORE_SELECTED: "Restore selected",
    LOC_CHRONICLE_HOF_IGNORE_SELECTED: "Ignore selected",
    LOC_CHRONICLE_HOF_IGNORED: "Ignored",
    LOC_CHRONICLE_HOF_RESTORE_SIZE: "Selected: {1}. Stored after restoring: {2}",
    LOC_CHRONICLE_HOF_RESTORE_SIZE_KEEPER: "Selected: {1}. Stored after restoring: {2} of {3} (Tower Settings Keeper limit)",
    LOC_CHRONICLE_HOF_RESTORE_TOO_BIG_TITLE: "Too big to restore",
    LOC_CHRONICLE_HOF_RESTORE_TOO_BIG: "The selected games would pass Tower Settings Keeper's limit. Select fewer games.",
    LOC_CHRONICLE_HOF_RESTORE_FAILED: "Chronicle couldn't save, so nothing was restored.",
    LOC_CHRONICLE_HOF_RESTORE_NONE: "No games to restore.",
    LOC_CHRONICLE_HOF_EXPORT: "Export",
    LOC_CHRONICLE_HOF_EXPORT_DELETE: "Export & Delete",
    LOC_CHRONICLE_HOF_EXPORTED_ONE: "Exported 1 game.",
    LOC_CHRONICLE_HOF_EXPORTED_N: "Exported {1} games.",
    LOC_CHRONICLE_HOF_EXPORT_WHERE: "You can find the file at:",
    LOC_CHRONICLE_HOF_EXPORT_UNINSTALL: "Uninstalling the game removes this file.",
    LOC_CHRONICLE_HOF_EXPORT_TITLE: "Export this recorded game?",
    LOC_CHRONICLE_HOF_EXPORT_N_TITLE: "Export {1} recorded games?",
    LOC_CHRONICLE_HOF_DELETE_EXPORT_HINT: "Export & Delete saves a copy to a file first.",
    LOC_CHRONICLE_HOF_COPY_PATH: "Copy path",
    LOC_CHRONICLE_HOF_COPIED: "Copied",
    LOC_CHRONICLE_HOF_EXPORT_FAILED_TITLE: "Export failed",
    LOC_CHRONICLE_HOF_EXPORT_FAILED: "Chronicle couldn't write an export file.",
    LOC_CHRONICLE_HOF_EXPORT_NOTHING_DELETED: "Nothing was deleted.",
    LOC_CHRONICLE_HOF_SIZE_KB: "{1} KB",
    LOC_CHRONICLE_HOF_SIZE_MB: "{1} MB",
    LOC_CHRONICLE_HOF_TRIUMPHS: "Triumphs",
    LOC_CHRONICLE_HOF_TRI_MAJOR: "Major",
    LOC_CHRONICLE_HOF_TRI_MINOR: "Minor",
    LOC_CHRONICLE_HOF_TRI_ALL_MAJOR: "All Major Triumphs",
    LOC_CHRONICLE_HOF_TRI_ALL_MINOR: "All Minor Triumphs",
    LOC_CHRONICLE_HOF_TRI_TOTAL: "{1} of {2} triumphs completed",
    LOC_CHRONICLE_HOF_TRI_NATIVE_ON: "Includes your 2K account's record",
    LOC_CHRONICLE_HOF_TRI_NATIVE_OFF: "Not signed in to 2K: showing only campaigns Chronicle recorded",
    LOC_CHRONICLE_HOF_TRI_ACCOUNT: "2K account record",
    LOC_CHRONICLE_HOF_TRI_MORE: "+{1} more",
    LOC_CHRONICLE_HOF_TRI_TURN: "T{1}",
    LOC_CHRONICLE_OPT_BUTTON: "Options",
    LOC_CHRONICLE_OPT_TITLE: "Chronicle Options",
    LOC_CHRONICLE_OPT_ON: "On",
    LOC_CHRONICLE_OPT_OFF: "Off",
    LOC_CHRONICLE_OPT_UNMET: "Civs you haven't met",
    LOC_CHRONICLE_OPT_UNMET_DESC: "Anonymous: Unmet A, B, etc. Hide: left out. Hide until met: also left out of the turns before you met them. Does not apply to End-game Chronicle and Hall of Fame.",
    LOC_CHRONICLE_OPT_UNMET_SHOW: "Show",
    LOC_CHRONICLE_OPT_UNMET_ANON: "Anonymous",
    LOC_CHRONICLE_OPT_UNMET_HIDE: "Hide",
    LOC_CHRONICLE_OPT_UNMET_STRICT: "Hide until met",
    LOC_CHRONICLE_OPT_SHOW_HIDDEN_UNITS: "Show opponent units outside your vision",
    LOC_CHRONICLE_OPT_SHOW_HIDDEN_UNITS_DESC: "Off: while a game is in progress, Units Owned by Type counts only opponent units you can currently see.",
    LOC_CHRONICLE_OPT_SHOW_RIVAL_MIL: "Show rivals' military power",
    LOC_CHRONICLE_OPT_SHOW_RIVAL_MIL_DESC: "Off: while a game is in progress, Military Power shows only your own. End-game Chronicle and Hall of Fame still show everyone.",
    LOC_CHRONICLE_OPT_GAMELOG: "Fill early turns from the game log",
    LOC_CHRONICLE_OPT_GAMELOG_DESC: "Off: Chronicle log only. On: early turns are approximate.",
    LOC_CHRONICLE_OPT_DOCK: "Show Chronicle button on the top button bar",
    LOC_CHRONICLE_OPT_DOCK_DESC: "Off: open Chronicle with its hotkey or from the other buttons.",
    LOC_CHRONICLE_OPT_PAUSE_MENU: "Show Chronicle button in the pause menu",
    LOC_CHRONICLE_OPT_PAUSE_MENU_DESC: "Off: open Chronicle with its hotkey or from the other buttons.",
    LOC_CHRONICLE_OPT_STORAGE_WARN: "Warn when storage is filling up",
    LOC_CHRONICLE_OPT_STORAGE_WARN_DESC: "Off: no pop-ups before the limit. History still shows the warnings. You are still told when Chronicle stops saving.",
    LOC_CHRONICLE_OPT_ALSO_IN_MENU: "Non-hotkey settings are also under Main Menu → Options → Add-ons.",
    LOC_CHRONICLE_OPT_SETTINGS_LOST: "Setting changes are not saved yet. Delete old games to keep them.",
    LOC_CHRONICLE_OPT_HK_SECTION: "Hotkeys",
    LOC_CHRONICLE_OPT_HK_SECTION_DESC: "Rebind hotkeys. Click a key, then press a new one. Escape cancels. Keys 1-7 stay fixed.",
    LOC_CHRONICLE_OPT_HK_OPEN_WORLD: "Open Chronicle while playing",
    LOC_CHRONICLE_OPT_HK_OPEN_WORLD_NOTE: "Rebind under Options → Accessibility → Keyboard + Mouse.",
    LOC_CHRONICLE_OPT_HK_CAT_PREV: "Previous category / tab",
    LOC_CHRONICLE_OPT_HK_CAT_NEXT: "Next category / tab",
    LOC_CHRONICLE_OPT_HK_CHART_PREV: "Previous chart / leader",
    LOC_CHRONICLE_OPT_HK_CHART_NEXT: "Next chart / leader",
    LOC_CHRONICLE_OPT_HK_PAGE_PREV: "Trends / previous page",
    LOC_CHRONICLE_OPT_HK_PAGE_NEXT: "Standings / next page",
    LOC_CHRONICLE_OPT_HK_TURN_PREV: "Previous logged turn",
    LOC_CHRONICLE_OPT_HK_TURN_NEXT: "Next logged turn",
    LOC_CHRONICLE_OPT_HK_PLAY: "Play / pause the turns",
    LOC_CHRONICLE_OPT_HK_SPEED_DOWN: "Decrease playback speed",
    LOC_CHRONICLE_OPT_HK_SPEED_UP: "Increase playback speed",
    LOC_CHRONICLE_OPT_HK_OPEN_HOF: "Open Hall of Fame",
    LOC_CHRONICLE_OPT_HK_OPEN_OPTIONS: "Open Options",
    LOC_CHRONICLE_OPT_HK_CHARTS_MODE: "Switch to Charts / back",
    LOC_CHRONICLE_OPT_HK_LEADERS_MODE: "Switch to Leaders / back",
    LOC_CHRONICLE_OPT_HK_MAP_MODE: "Switch to Map / back",
    LOC_CHRONICLE_OPT_HK_LEADERS_COMPARE: "Leaders: Dashboard / Compare",
    LOC_CHRONICLE_OPT_HK_LEADERS_GROUPED: "Leaders: Group stats on/off",
    LOC_CHRONICLE_OPT_HK_LEADERS_ALL_GROUPS: "Leaders: All stat groups on/off",
    LOC_CHRONICLE_OPT_HK_LEADERS_SELECT_ALL: "Leaders: All leaders on/off",
    LOC_CHRONICLE_OPT_HK_PRESS: "Press a key…",
    LOC_CHRONICLE_OPT_HK_RESET: "Reset keys",
    LOC_CHRONICLE_OPT_HK_NATIVE: "Also game key: {1}",
    LOC_CHRONICLE_FOG_UNMET_ONE: "1 civ not yet met",
    LOC_CHRONICLE_FOG_UNMET_N: "{1} civs not yet met",
    LOC_CHRONICLE_FOG_STRICT: "Shown from the turn you met them",
    LOC_CHRONICLE_UNMET_NAME: "Unmet {1}",
    LOC_CHRONICLE_UNMET_RELIGION: "Unknown {1}",
    LOC_CHRONICLE_UNMET_SETTLEMENT: "Unknown {1}",
    LOC_CHRONICLE_LEADER_SETTLEMENT: "{1} {2}",
    LOC_CHRONICLE_FOG_KNOWN_WORLD: "Known world only",
    LOC_CHRONICLE_FOG_UNIT_VISION: "Units in vision only",
    LOC_CHRONICLE_FOG_OWN_ONLY: "Your units only",
    LOC_CHRONICLE_HOTKEY_HINT: "{1} · 1–7 · {2} categories · {3} charts · {4} view/pages · {5} leaders · {6} map",
    LOC_CHRONICLE_HOTKEY_HINT_LEADERS: "{1} · 1–7 toggle stat groups · {2} all stat groups · {3} group stats · {4} leaders · {5} compare · {6} charts · {7} map",
    LOC_CHRONICLE_HOTKEY_HINT_LEADERS_COMPARE: "{1} · 1–7 toggle stat groups · {2} all stat groups · {3} group stats · {4} all leaders · {5} compare · {6} charts · {7} map",
    LOC_CHRONICLE_HOTKEY_HINT_MAP: "{1} · {4} toggle layers · {2} charts · {3} leaders",
    LOC_CHRONICLE_HOTKEY_HINT_TURNS: "{1} turn",
    LOC_CHRONICLE_HOTKEY_HINT_PLAY: "{1} play",
    LOC_CHRONICLE_HOTKEY_HINT_SPEED: "{1} speed",
    LOC_CHRONICLE_PLAY: "Play",
    LOC_CHRONICLE_HIST_ALL_CIVS: "All civs shown, met or not",
    LOC_CHRONICLE_HIST_ALL_CIVS_DEAD: "All civs shown, met or not, eliminated included"
  }, ZH_HANS = {
    LOC_CHRONICLE_CAT_Research: "研究",
    LOC_CHRONICLE_CAT_Economy: "经济",
    LOC_CHRONICLE_CAT_Society: "社会",
    LOC_CHRONICLE_CAT_Expansion: "扩张",
    LOC_CHRONICLE_CAT_Military: "军事",
    LOC_CHRONICLE_CAT_Victory: "胜利",
    LOC_CHRONICLE_CAT_World: "世界",
    LOC_CHRONICLE_TITLE: "编年史",
    LOC_CHRONICLE_BUTTON: "编年史",
    LOC_CHRONICLE_DOCK_TOOLTIP: "查看编年史",
    LOC_CHRONICLE_TRENDS: "趋势",
    LOC_CHRONICLE_STANDINGS: "排名",
    LOC_CHRONICLE_PREV: "‹ 上一页",
    LOC_CHRONICLE_NEXT: "下一页 ›",
    LOC_CHRONICLE_PAGE: "第 {1} / {2} 页",
    LOC_CHRONICLE_MODE_CHARTS: "图表",
    LOC_CHRONICLE_MODE_LEADERS: "领袖",
    LOC_CHRONICLE_MODE_MAP: "地图",
    LOC_CHRONICLE_MAP_NONE: "这局游戏没有记录地图。",
    LOC_CHRONICLE_MAP_FROM: "地图从{1}开始记录。",
    LOC_CHRONICLE_MAP_NAMES: "名称",
    LOC_CHRONICLE_MAP_OWNERS: "国土",
    LOC_CHRONICLE_MAP_RELIGION: "宗教",
    LOC_CHRONICLE_MAP_REVEAL: "显示全图",
    LOC_CHRONICLE_MAP_CITY: "城市",
    LOC_CHRONICLE_MAP_TOWN: "城镇",
    LOC_CHRONICLE_MAP_FOUNDED: "建立于{1}",
    LOC_CHRONICLE_MAP_SINCE: "自{1}起记录",
    LOC_CHRONICLE_MAP_TAKEN: "于{1}被{2}占领",
    LOC_CHRONICLE_MAP_GEOGRAPHY: "地理",
    LOC_CHRONICLE_MAP_POP: "人口 {1}",
    LOC_CHRONICLE_MAP_CAPITAL: "首都",
    LOC_CHRONICLE_MAP_OG_CAPITAL: "原首都",
    LOC_CHRONICLE_MAP_RAZING: "正在被夷平",
    LOC_CHRONICLE_MAP_HOLY: "圣城",
    LOC_CHRONICLE_MAP_TOP: "前十",
    LOC_CHRONICLE_MAP_RANK_POP: "人口",
    LOC_CHRONICLE_MAP_RANK_SCI: "科技",
    LOC_CHRONICLE_MAP_RANK_CUL: "文化",
    LOC_CHRONICLE_MAP_RANK_PROD: "生产力",
    LOC_CHRONICLE_MAP_RANK_URB: "市区",
    LOC_CHRONICLE_MAP_RANK_FOOD: "食物",
    LOC_CHRONICLE_MAP_RANK_GOLD: "金币",
    LOC_CHRONICLE_MAP_RANK_HAP: "幸福值",
    LOC_CHRONICLE_MAP_VOLCANO_ACTIVE: "活火山",
    LOC_CHRONICLE_MAP_VOLCANO_DORMANT: "休眠火山",
    LOC_CHRONICLE_MAP_RIVER: "河流",
    LOC_CHRONICLE_MAP_RIVER_NAV: "可航行河流",
    LOC_CHRONICLE_MAP_DISTANT: "遥远土地",
    LOC_CHRONICLE_MAP_EVENTS: "事件",
    LOC_CHRONICLE_MAP_EV_FOUNDED: "{1}建立",
    LOC_CHRONICLE_MAP_EV_TAKEN: "{1}被{2}占领",
    LOC_CHRONICLE_MAP_EV_RAZED: "{1}被夷平",
    LOC_CHRONICLE_MAP_EV_CITY: "{1}升级为城市",
    LOC_CHRONICLE_MAP_EV_CAPITAL: "首都迁至{1}",
    LOC_CHRONICLE_MAP_EV_WONDER: "{1}建成",
    LOC_CHRONICLE_MAP_EV_NWONDER: "发现{1}",
    LOC_CHRONICLE_MAP_EV_RELIGION: "{1}创立",
    LOC_CHRONICLE_MAP_EV_FLOOD: "洪水",
    LOC_CHRONICLE_MAP_EV_ERUPTION: "火山喷发",
    LOC_CHRONICLE_MAP_EV_DUST: "沙尘暴",
    LOC_CHRONICLE_MAP_EV_BLIZZARD: "暴风雪",
    LOC_CHRONICLE_MAP_EV_PLAGUE: "疫病",
    LOC_CHRONICLE_MAP_EV_THUNDERSTORM: "雷暴",
    LOC_CHRONICLE_MAP_EV_TORNADO: "龙卷风",
    LOC_CHRONICLE_MAP_EV_HURRICANE: "飓风",
    LOC_CHRONICLE_MAP_EV_AGE: "{1}领导{2}",
    LOC_CHRONICLE_LEADERS_COMPARE: "对比",
    LOC_CHRONICLE_LEADERS_DONE: "完成",
    LOC_CHRONICLE_LEADERS_YOU: "你",
    LOC_CHRONICLE_LEADERS_RANK: "第 {1} / {2}",
    LOC_CHRONICLE_LEADERS_DEAD_NOTE: "* 排名包含已被消灭的文明",
    LOC_CHRONICLE_LEADERS_GROUPED: "分组显示",
    LOC_CHRONICLE_LEADERS_ALL_GROUPS_ON: "显示所有统计分组",
    LOC_CHRONICLE_LEADERS_ALL_GROUPS_OFF: "隐藏所有统计分组",
    LOC_CHRONICLE_LEADERS_ALL_LEADERS: "所有领袖",
    LOC_CHRONICLE_LEADERS_PICK: "在左侧选择要对比的领袖。",
    LOC_CHRONICLE_LEADERS_NO_GROUPS: "所有统计分组均已关闭。",
    LOC_CHRONICLE_LEADERS_EMPTY: "尚无领袖统计。",
    LOC_CHRONICLE_EMPTY_STATS: "尚无统计。启用编年史后开始记录。",
    LOC_CHRONICLE_SOURCE_NATIVE: "游戏记录",
    LOC_CHRONICLE_SOURCE_LOGGER: "编年史记录",
    LOC_CHRONICLE_GAMELOG_BEFORE: "{1}第{2}回合前为游戏记录",
    LOC_CHRONICLE_CURRENT_STANDINGS: "当前排名",
    LOC_CHRONICLE_NOTE_STOCK: "当前排名 · 现有数量",
    LOC_CHRONICLE_NOTE_EVENT: "编年史记录 · 整局累计",
    LOC_CHRONICLE_NOTE_BANKED: "编年史记录 · 当前排名",
    LOC_CHRONICLE_LEGEND_HINT: "点击图例切换文明显示",
    LOC_CHRONICLE_NO_DATA_RECORDED: "尚无{1}的记录。",
    LOC_CHRONICLE_NO_DATA_AVAILABLE: "暂无{1}的数据。",
    LOC_CHRONICLE_NO_RECORDED_YET: "尚未记录{1}（仅在启用编年史时追踪）。",
    LOC_CHRONICLE_NO_TO_SHOW: "没有可显示的{1}。",
    LOC_CHRONICLE_TRACKED_SINCE: "自{1}第{2}回合起记录",
    LOC_CHRONICLE_RELIGION: "宗教",
    LOC_CHRONICLE_SETTLEMENT: "定居点",
    LOC_CHRONICLE_UNKNOWN: "未知",
    LOC_CHRONICLE_AGE_TURN: "{1} 第 {2} 回合",
    LOC_CHRONICLE_TURN: "第 {1} 回合",
    LOC_CHRONICLE_TURN_NOW: "现在",
    LOC_CHRONICLE_TURN_LATEST: "最新",
    LOC_CHRONICLE_AGE_TURN_SHORT: "{1} 第{2}回合",
    LOC_CHRONICLE_CANT_SHOW: "无法显示 {1}",
    LOC_CHRONICLE_VALUE_SEP: "{1}：{2}",
    LOC_CHRONICLE_LEADER_CIV: "{1} · {2}",
    LOC_GENERIC_CLOSE: "关闭",
    LOC_GENERIC_BACK: "返回",
    LOC_HOF_TITLE: "名人堂",
    LOC_HOF_OVERVIEW: "总览",
    LOC_HOF_HIGHLIGHTS: "高光时刻",
    LOC_HOF_HISTORY: "历史",
    LOC_HOF_REPORTS: "报告",
    LOC_HOF_VICTORY: "胜利",
    LOC_HOF_DEFEAT: "失败",
    LOC_HOF_NOBODY_WON: "无人获胜",
    LOC_HOF_VIEWDETAILS: "对局详情",
    LOC_HOF_UNKNOWN: "未知",
    LOC_CHRONICLE_HOF_MAIN_MENU_CAPTION: "编年史名人堂",
    LOC_PROFILE_TAB_LEADERS: "领袖",
    LOC_PROFILE_TAB_CIVILIZATIONS: "文明",
    LOC_CHRONICLE_HOF_IN_PROGRESS: "进行中",
    LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS: "尚无对局记录。",
    LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS_HINT: "启用编年史后的游戏记录会出现在这里。",
    LOC_CHRONICLE_HOF_CAMPAIGNS: "对局",
    LOC_CHRONICLE_HOF_RECORD: "战绩",
    LOC_CHRONICLE_HOF_TURNS_LOGGED: "已记录回合",
    LOC_CHRONICLE_HOF_FINISHED: "已完成 {1} 场",
    LOC_CHRONICLE_HOF_IN_PROGRESS_SUB: "进行中",
    LOC_CHRONICLE_HOF_WIN_RATE: "胜率 {1}%",
    LOC_CHRONICLE_HOF_NO_FINISHED: "尚无已完成对局",
    LOC_CHRONICLE_HOF_ACROSS_CAMPAIGNS: "所有对局合计",
    LOC_CHRONICLE_HOF_VICTORIES_BY_PATH: "胜利类型",
    LOC_CHRONICLE_HOF_HIGH_SCORE: "最高分",
    LOC_CHRONICLE_HOF_FASTEST_VICTORY: "最快胜利",
    LOC_CHRONICLE_HOF_BIGGEST_EMPIRE: "最大帝国",
    LOC_CHRONICLE_HOF_MOST_KILLS: "最多击杀",
    LOC_CHRONICLE_HOF_N_SETTLEMENTS: "{1} 个定居点",
    LOC_CHRONICLE_HOF_NO_RECORDS: "尚无纪录。启用编年史完成一局后会出现在这里。",
    LOC_CHRONICLE_HOF_NO_LEADERS: "尚无领袖数据。",
    LOC_CHRONICLE_HOF_NO_CIVS: "尚无文明数据。",
    LOC_CHRONICLE_HOF_NO_GAMES: "尚无已记录对局。",
    LOC_CHRONICLE_HOF_NO_SCORES: "尚无分数记录。",
    LOC_CHRONICLE_HOF_NO_VICTORIES: "尚无胜利记录。",
    LOC_CHRONICLE_HOF_SCORE_N: "分数 {1}",
    LOC_CHRONICLE_HOF_FORKED_AT: "分支于 {1} 第{2}回合",
    LOC_CHRONICLE_HOF_FORK_N: "第{1}支",
    LOC_CHRONICLE_HOF_LOADING: "加载中…",
    LOC_CHRONICLE_HOF_N_CAMPAIGNS: "{1} 场对局",
    LOC_CHRONICLE_HOF_ONE_CAMPAIGN: "1 场对局",
    LOC_CHRONICLE_HOF_CAMPAIGNS_CAPTION: "编年史对局",
    LOC_CHRONICLE_HOF_PLAYED_ONE: "玩过 1 场",
    LOC_CHRONICLE_HOF_PLAYED_N: "玩过 {1} 场",
    LOC_CHRONICLE_HOF_WON_OUT_OF: "共 {2} 场，获胜 {1} 场",
    LOC_CHRONICLE_HOF_BEST_SCORE: "最高分 {1}",
    LOC_CHRONICLE_HOF_PCT_FINISHED: "胜率 {1}%",
    LOC_CHRONICLE_HOF_PTS: "{1} 分",
    LOC_CHRONICLE_HOF_N_TURNS: "{1} 回合",
    LOC_CHRONICLE_HOF_SPEED: "{1} 回合 · {2}",
    LOC_CHRONICLE_HOF_DELETE: "删除",
    LOC_CHRONICLE_HOF_SELECT: "选择",
    LOC_CHRONICLE_HOF_SELECTED: "已选择",
    LOC_CHRONICLE_HOF_CANCEL: "取消",
    LOC_CHRONICLE_HOF_MANAGE: "管理",
    LOC_CHRONICLE_HOF_DONE: "完成",
    LOC_CHRONICLE_HOF_RESET: "重置名人堂",
    LOC_CHRONICLE_HOF_CURRENT_GAME: "当前对局",
    LOC_CHRONICLE_HOF_UNKNOWN_LEADER: "未知领袖",
    LOC_CHRONICLE_HOF_DELETE_TITLE: "删除这场已记录的对局？",
    LOC_CHRONICLE_HOF_DELETE_N_TITLE: "删除 {1} 场已记录的对局？",
    LOC_CHRONICLE_HOF_DELETE_N_BODY: "这 {1} 场对局在编年史中的记录将被移除，腾出 {2}。你的游戏存档不受影响。此操作无法撤销。",
    LOC_CHRONICLE_HOF_DELETE_BODY: "这场对局在编年史中的记录将被移除。你的游戏存档不受影响。此操作无法撤销。",
    LOC_CHRONICLE_HOF_RESET_TITLE: "重置名人堂？",
    LOC_CHRONICLE_HOF_RESET_BODY_ONE: "将清除 1 场已记录的对局。你的游戏存档不受影响。此操作无法撤销。",
    LOC_CHRONICLE_HOF_RESET_BODY_N: "将清除 {1} 场已记录的对局。你的游戏存档不受影响。此操作无法撤销。",
    LOC_CHRONICLE_HOF_RESET_KEEPS_LIVE: "进行中的对局会保留。",
    LOC_CHRONICLE_SAVE_REFUSED_TITLE: "编年史已停止保存",
    LOC_CHRONICLE_SAVE_REFUSED_DELETE: "请删除旧对局，否则退出时将丢失从现在起的回合记录。",
    LOC_CHRONICLE_HOF_DELETE_NEED: "请删除约 {1} 的旧对局，以便编年史重新保存。",
    LOC_CHRONICLE_HOF_DELETE_TO_SAVE: "请删除旧对局，以便编年史重新保存。",
    LOC_CHRONICLE_SAVE_REFUSED_KEEPER_BLOCKED: "Tower Settings Keeper 正在阻止所有模组存储写入。[N][N]重新启动游戏即可解决。在此之前的回合不会被保存。",
    LOC_CHRONICLE_HOF_PENDING_NEED: "请再删除约 {1}，否则在打开对局或退出游戏时，已删除的对局会重新出现。",
    LOC_CHRONICLE_SAVE_REFUSED_MANAGE: "管理历史",
    LOC_CHRONICLE_HOF_STORED: "已存储：{1}",
    LOC_CHRONICLE_HOF_STORED_KEEPER: "已存储：{1} / {2}（Tower Settings Keeper 上限）",
    LOC_CHRONICLE_STORAGE_SOFT_TITLE: "编年史的存储空间已用去大半",
    LOC_CHRONICLE_STORAGE_HARD_TITLE: "编年史的存储空间即将用尽",
    LOC_CHRONICLE_STORAGE_KEEPER_LIMIT: "Tower Settings Keeper 是另一个模组，它把各模组共用的设置存储空间限制在 {1}。[N]编年史无法更改这个上限。",
    LOC_CHRONICLE_STORAGE_OWN_LIMIT: "超过约 {1} 后，长时间游玩可能导致游戏卡机，打开名人堂时尤其容易发生。",
    LOC_CHRONICLE_STORAGE_CLEAR_NEED: "删除约 {1} 即可消除这条警告。",
    LOC_CHRONICLE_STORAGE_SOFT_SUGGEST: "你可以现在删除旧对局以腾出空间。[N]接近上限时，编年史会再次提醒你。",
    LOC_CHRONICLE_RESTORE_TITLE: "编年史备份中的对局",
    LOC_CHRONICLE_RESTORE_BODY_ONE: "编年史的备份中有 1 场对局不在你的历史记录中。",
    LOC_CHRONICLE_RESTORE_BODY_N: "编年史的备份中有 {1} 场对局不在你的历史记录中。",
    LOC_CHRONICLE_RESTORE_OPEN: "恢复…",
    LOC_CHRONICLE_RESTORE_NOT_NOW: "暂不",
    LOC_CHRONICLE_HOF_RESTORE: "恢复",
    LOC_CHRONICLE_HOF_RESTORE_SELECTED: "恢复所选",
    LOC_CHRONICLE_HOF_IGNORE_SELECTED: "忽略所选",
    LOC_CHRONICLE_HOF_IGNORED: "已忽略",
    LOC_CHRONICLE_HOF_RESTORE_SIZE: "已选：{1}。恢复后存储：{2}",
    LOC_CHRONICLE_HOF_RESTORE_SIZE_KEEPER: "已选：{1}。恢复后存储：{2} / {3}（Tower Settings Keeper 上限）",
    LOC_CHRONICLE_HOF_RESTORE_TOO_BIG_TITLE: "无法恢复：空间不足",
    LOC_CHRONICLE_HOF_RESTORE_TOO_BIG: "所选对局会超过 Tower Settings Keeper 的上限。请少选几场对局。",
    LOC_CHRONICLE_HOF_RESTORE_FAILED: "编年史无法保存，因此没有恢复任何对局。",
    LOC_CHRONICLE_HOF_RESTORE_NONE: "没有可恢复的对局。",
    LOC_CHRONICLE_HOF_EXPORT: "导出",
    LOC_CHRONICLE_HOF_EXPORT_DELETE: "导出并删除",
    LOC_CHRONICLE_HOF_EXPORTED_ONE: "已导出 1 场对局。",
    LOC_CHRONICLE_HOF_EXPORTED_N: "已导出 {1} 场对局。",
    LOC_CHRONICLE_HOF_EXPORT_WHERE: "文件位于：",
    LOC_CHRONICLE_HOF_EXPORT_UNINSTALL: "卸载游戏会删除此文件。",
    LOC_CHRONICLE_HOF_EXPORT_TITLE: "导出这场已记录的对局？",
    LOC_CHRONICLE_HOF_EXPORT_N_TITLE: "导出 {1} 场已记录的对局？",
    LOC_CHRONICLE_HOF_DELETE_EXPORT_HINT: "“导出并删除”会先把对局保存到文件。",
    LOC_CHRONICLE_HOF_COPY_PATH: "复制路径",
    LOC_CHRONICLE_HOF_COPIED: "已复制",
    LOC_CHRONICLE_HOF_EXPORT_FAILED_TITLE: "导出失败",
    LOC_CHRONICLE_HOF_EXPORT_FAILED: "编年史无法写入导出文件。",
    LOC_CHRONICLE_HOF_EXPORT_NOTHING_DELETED: "没有删除任何对局。",
    LOC_CHRONICLE_HOF_SIZE_KB: "{1} KB",
    LOC_CHRONICLE_HOF_SIZE_MB: "{1} MB",
    LOC_CHRONICLE_HOF_TRIUMPHS: "伟业",
    LOC_CHRONICLE_HOF_TRI_MAJOR: "主要",
    LOC_CHRONICLE_HOF_TRI_MINOR: "次要",
    LOC_CHRONICLE_HOF_TRI_ALL_MAJOR: "所有主要伟业",
    LOC_CHRONICLE_HOF_TRI_ALL_MINOR: "所有次要伟业",
    LOC_CHRONICLE_HOF_TRI_TOTAL: "已完成 {1} / {2} 项伟业",
    LOC_CHRONICLE_HOF_TRI_NATIVE_ON: "包含 2K 账户记录",
    LOC_CHRONICLE_HOF_TRI_NATIVE_OFF: "未登录 2K：仅显示编年史记录的对局",
    LOC_CHRONICLE_HOF_TRI_ACCOUNT: "2K 账户记录",
    LOC_CHRONICLE_HOF_TRI_MORE: "另有 {1} 场",
    LOC_CHRONICLE_HOF_TRI_TURN: "{1}回合",
    LOC_CHRONICLE_OPT_BUTTON: "设置",
    LOC_CHRONICLE_OPT_TITLE: "编年史设置",
    LOC_CHRONICLE_OPT_ON: "开",
    LOC_CHRONICLE_OPT_OFF: "关",
    LOC_CHRONICLE_OPT_UNMET: "尚未遇见的文明",
    LOC_CHRONICLE_OPT_UNMET_DESC: "匿名：未遇见 A、B 等等。隐藏：不显示。遇见前隐藏：遇见之前的回合也不显示。不适用于结局编年史与名人堂。",
    LOC_CHRONICLE_OPT_UNMET_SHOW: "显示",
    LOC_CHRONICLE_OPT_UNMET_ANON: "匿名",
    LOC_CHRONICLE_OPT_UNMET_HIDE: "隐藏",
    LOC_CHRONICLE_OPT_UNMET_STRICT: "遇见前隐藏",
    LOC_CHRONICLE_OPT_SHOW_HIDDEN_UNITS: "显示视野外的对手单位",
    LOC_CHRONICLE_OPT_SHOW_HIDDEN_UNITS_DESC: "关闭时：游戏进行中，「现有兵种」只统计你当前能看见的对手单位。",
    LOC_CHRONICLE_OPT_SHOW_RIVAL_MIL: "显示对手的军事实力",
    LOC_CHRONICLE_OPT_SHOW_RIVAL_MIL_DESC: "关闭时：游戏进行中，「军事实力」只显示你自己的。结局编年史与名人堂仍会显示所有文明。",
    LOC_CHRONICLE_OPT_GAMELOG: "用游戏原生记录补全早期回合",
    LOC_CHRONICLE_OPT_GAMELOG_DESC: "关闭时：仅显示编年史记录。开启时：早期回合为近似数据。",
    LOC_CHRONICLE_OPT_DOCK: "在顶部按钮栏显示编年史按钮",
    LOC_CHRONICLE_OPT_DOCK_DESC: "关闭时：可通过快捷键或其他按钮打开编年史。",
    LOC_CHRONICLE_OPT_PAUSE_MENU: "在暂停菜单显示编年史按钮",
    LOC_CHRONICLE_OPT_PAUSE_MENU_DESC: "关闭时：可通过快捷键或其他按钮打开编年史。",
    LOC_CHRONICLE_OPT_STORAGE_WARN: "存储空间将满时提醒",
    LOC_CHRONICLE_OPT_STORAGE_WARN_DESC: "关闭时：达到上限前不再弹出提醒。「历史」中仍会显示警告。编年史停止保存时，仍会通知你。",
    LOC_CHRONICLE_OPT_ALSO_IN_MENU: "非快捷键设置也可在「主菜单 → 选项 → 附加内容」中找到。",
    LOC_CHRONICLE_OPT_SETTINGS_LOST: "设置更改尚未保存。删除旧对局即可保留。",
    LOC_CHRONICLE_OPT_HK_SECTION: "快捷键",
    LOC_CHRONICLE_OPT_HK_SECTION_DESC: "重新绑定快捷键。点击后按新键；Escape 取消。1-7 键固定。",
    LOC_CHRONICLE_OPT_HK_OPEN_WORLD: "游戏进行中打开编年史",
    LOC_CHRONICLE_OPT_HK_OPEN_WORLD_NOTE: "可在「选项 → 辅助功能 → 键盘+鼠标」中改键。",
    LOC_CHRONICLE_OPT_HK_CAT_PREV: "上一类别 / 标签页",
    LOC_CHRONICLE_OPT_HK_CAT_NEXT: "下一类别 / 标签页",
    LOC_CHRONICLE_OPT_HK_CHART_PREV: "上一图表 / 领袖",
    LOC_CHRONICLE_OPT_HK_CHART_NEXT: "下一图表 / 领袖",
    LOC_CHRONICLE_OPT_HK_PAGE_PREV: "趋势 / 上一页",
    LOC_CHRONICLE_OPT_HK_PAGE_NEXT: "排名 / 下一页",
    LOC_CHRONICLE_OPT_HK_TURN_PREV: "上一记录回合",
    LOC_CHRONICLE_OPT_HK_TURN_NEXT: "下一记录回合",
    LOC_CHRONICLE_OPT_HK_PLAY: "播放 / 暂停回合",
    LOC_CHRONICLE_OPT_HK_SPEED_DOWN: "降低播放速度",
    LOC_CHRONICLE_OPT_HK_SPEED_UP: "提高播放速度",
    LOC_CHRONICLE_OPT_HK_OPEN_HOF: "打开名人堂",
    LOC_CHRONICLE_OPT_HK_OPEN_OPTIONS: "打开设置",
    LOC_CHRONICLE_OPT_HK_CHARTS_MODE: "切换到图表 / 返回",
    LOC_CHRONICLE_OPT_HK_LEADERS_MODE: "切换到领袖 / 返回",
    LOC_CHRONICLE_OPT_HK_MAP_MODE: "切换到地图 / 返回",
    LOC_CHRONICLE_OPT_HK_LEADERS_COMPARE: "领袖：总览 / 对比",
    LOC_CHRONICLE_OPT_HK_LEADERS_GROUPED: "领袖：分组显示开关",
    LOC_CHRONICLE_OPT_HK_LEADERS_ALL_GROUPS: "领袖：所有统计分组开关",
    LOC_CHRONICLE_OPT_HK_LEADERS_SELECT_ALL: "领袖：所有领袖开关",
    LOC_CHRONICLE_OPT_HK_PRESS: "请按键…",
    LOC_CHRONICLE_OPT_HK_RESET: "恢复默认键",
    LOC_CHRONICLE_OPT_HK_NATIVE: "同时也是游戏按键：{1}",
    LOC_CHRONICLE_FOG_UNMET_ONE: "1 个文明尚未遇见",
    LOC_CHRONICLE_FOG_UNMET_N: "{1} 个文明尚未遇见",
    LOC_CHRONICLE_FOG_STRICT: "从遇见的回合起显示",
    LOC_CHRONICLE_UNMET_NAME: "未遇见 {1}",
    LOC_CHRONICLE_UNMET_RELIGION: "未知宗教 {1}",
    LOC_CHRONICLE_UNMET_SETTLEMENT: "未知定居点 {1}",
    LOC_CHRONICLE_LEADER_SETTLEMENT: "{1} {2}",
    LOC_CHRONICLE_FOG_KNOWN_WORLD: "仅限已知世界",
    LOC_CHRONICLE_FOG_UNIT_VISION: "仅限视野内单位",
    LOC_CHRONICLE_FOG_OWN_ONLY: "仅限己方单位",
    LOC_CHRONICLE_HOTKEY_HINT: "{1} · 1–7 · {2} 类别 · {3} 图表 · {4} 视图 / 翻页 · {5} 领袖 · {6} 地图",
    LOC_CHRONICLE_HOTKEY_HINT_LEADERS: "{1} · 1–7 切换统计分组 · {2} 所有统计分组 · {3} 分组显示 · {4} 领袖 · {5} 对比 · {6} 图表 · {7} 地图",
    LOC_CHRONICLE_HOTKEY_HINT_LEADERS_COMPARE: "{1} · 1–7 切换统计分组 · {2} 所有统计分组 · {3} 分组显示 · {4} 所有领袖 · {5} 对比 · {6} 图表 · {7} 地图",
    LOC_CHRONICLE_HOTKEY_HINT_MAP: "{1} · {4} 切换图层 · {2} 图表 · {3} 领袖",
    LOC_CHRONICLE_HOTKEY_HINT_TURNS: "{1} 回合",
    LOC_CHRONICLE_HOTKEY_HINT_PLAY: "{1} 播放",
    LOC_CHRONICLE_HOTKEY_HINT_SPEED: "{1} 速度",
    LOC_CHRONICLE_PLAY: "播放",
    LOC_CHRONICLE_HIST_ALL_CIVS: "显示所有文明（含未遇见）",
    LOC_CHRONICLE_HIST_ALL_CIVS_DEAD: "显示所有文明（含未遇见及已被消灭）"
  }, ZH_HANT = {
    LOC_CHRONICLE_CAT_Research: "研究",
    LOC_CHRONICLE_CAT_Economy: "經濟",
    LOC_CHRONICLE_CAT_Society: "社會",
    LOC_CHRONICLE_CAT_Expansion: "擴張",
    LOC_CHRONICLE_CAT_Military: "軍事",
    LOC_CHRONICLE_CAT_Victory: "勝利",
    LOC_CHRONICLE_CAT_World: "世界",
    LOC_CHRONICLE_TITLE: "編年史",
    LOC_CHRONICLE_BUTTON: "編年史",
    LOC_CHRONICLE_DOCK_TOOLTIP: "檢視編年史",
    LOC_CHRONICLE_TRENDS: "趨勢",
    LOC_CHRONICLE_STANDINGS: "排名",
    LOC_CHRONICLE_PREV: "‹ 上一頁",
    LOC_CHRONICLE_NEXT: "下一頁 ›",
    LOC_CHRONICLE_PAGE: "第 {1} / {2} 頁",
    LOC_CHRONICLE_MODE_CHARTS: "圖表",
    LOC_CHRONICLE_MODE_LEADERS: "領袖",
    LOC_CHRONICLE_MODE_MAP: "地圖",
    LOC_CHRONICLE_MAP_NONE: "這局遊戲沒有記錄地圖。",
    LOC_CHRONICLE_MAP_FROM: "地圖從{1}開始記錄。",
    LOC_CHRONICLE_MAP_NAMES: "名稱",
    LOC_CHRONICLE_MAP_OWNERS: "國土",
    LOC_CHRONICLE_MAP_RELIGION: "宗教",
    LOC_CHRONICLE_MAP_REVEAL: "顯示全圖",
    LOC_CHRONICLE_MAP_CITY: "城市",
    LOC_CHRONICLE_MAP_TOWN: "城鎮",
    LOC_CHRONICLE_MAP_FOUNDED: "建立於{1}",
    LOC_CHRONICLE_MAP_SINCE: "自{1}起記錄",
    LOC_CHRONICLE_MAP_TAKEN: "於{1}被{2}佔領",
    LOC_CHRONICLE_MAP_GEOGRAPHY: "地理",
    LOC_CHRONICLE_MAP_POP: "人口 {1}",
    LOC_CHRONICLE_MAP_CAPITAL: "首都",
    LOC_CHRONICLE_MAP_OG_CAPITAL: "原首都",
    LOC_CHRONICLE_MAP_RAZING: "正在被夷平",
    LOC_CHRONICLE_MAP_HOLY: "聖城",
    LOC_CHRONICLE_MAP_TOP: "前十",
    LOC_CHRONICLE_MAP_RANK_POP: "人口",
    LOC_CHRONICLE_MAP_RANK_SCI: "科技",
    LOC_CHRONICLE_MAP_RANK_CUL: "文化",
    LOC_CHRONICLE_MAP_RANK_PROD: "生產力",
    LOC_CHRONICLE_MAP_RANK_URB: "都會",
    LOC_CHRONICLE_MAP_RANK_FOOD: "食物",
    LOC_CHRONICLE_MAP_RANK_GOLD: "金幣",
    LOC_CHRONICLE_MAP_RANK_HAP: "幸福感",
    LOC_CHRONICLE_MAP_VOLCANO_ACTIVE: "活火山",
    LOC_CHRONICLE_MAP_VOLCANO_DORMANT: "休眠火山",
    LOC_CHRONICLE_MAP_RIVER: "河流",
    LOC_CHRONICLE_MAP_RIVER_NAV: "可航行河流",
    LOC_CHRONICLE_MAP_DISTANT: "遙遠土地",
    LOC_CHRONICLE_MAP_EVENTS: "事件",
    LOC_CHRONICLE_MAP_EV_FOUNDED: "{1}建立",
    LOC_CHRONICLE_MAP_EV_TAKEN: "{1}被{2}佔領",
    LOC_CHRONICLE_MAP_EV_RAZED: "{1}被夷平",
    LOC_CHRONICLE_MAP_EV_CITY: "{1}升級為城市",
    LOC_CHRONICLE_MAP_EV_CAPITAL: "首都遷至{1}",
    LOC_CHRONICLE_MAP_EV_WONDER: "{1}建成",
    LOC_CHRONICLE_MAP_EV_NWONDER: "發現{1}",
    LOC_CHRONICLE_MAP_EV_RELIGION: "{1}創立",
    LOC_CHRONICLE_MAP_EV_FLOOD: "洪災",
    LOC_CHRONICLE_MAP_EV_ERUPTION: "火山爆發",
    LOC_CHRONICLE_MAP_EV_DUST: "沙塵暴",
    LOC_CHRONICLE_MAP_EV_BLIZZARD: "暴風雪",
    LOC_CHRONICLE_MAP_EV_PLAGUE: "瘟疫",
    LOC_CHRONICLE_MAP_EV_THUNDERSTORM: "雷暴",
    LOC_CHRONICLE_MAP_EV_TORNADO: "龍捲風",
    LOC_CHRONICLE_MAP_EV_HURRICANE: "颶風",
    LOC_CHRONICLE_MAP_EV_AGE: "{1}領導{2}",
    LOC_CHRONICLE_LEADERS_COMPARE: "比較",
    LOC_CHRONICLE_LEADERS_DONE: "完成",
    LOC_CHRONICLE_LEADERS_YOU: "你",
    LOC_CHRONICLE_LEADERS_RANK: "第 {1} / {2}",
    LOC_CHRONICLE_LEADERS_DEAD_NOTE: "* 排名包含已被消滅的文明",
    LOC_CHRONICLE_LEADERS_GROUPED: "分組顯示",
    LOC_CHRONICLE_LEADERS_ALL_GROUPS_ON: "顯示所有統計分組",
    LOC_CHRONICLE_LEADERS_ALL_GROUPS_OFF: "隱藏所有統計分組",
    LOC_CHRONICLE_LEADERS_ALL_LEADERS: "所有領袖",
    LOC_CHRONICLE_LEADERS_PICK: "在左側選擇要比較的領袖。",
    LOC_CHRONICLE_LEADERS_NO_GROUPS: "所有統計分組均已關閉。",
    LOC_CHRONICLE_LEADERS_EMPTY: "尚無領袖統計。",
    LOC_CHRONICLE_EMPTY_STATS: "尚無統計。啟用編年史後開始記錄。",
    LOC_CHRONICLE_SOURCE_NATIVE: "遊戲記錄",
    LOC_CHRONICLE_SOURCE_LOGGER: "編年史記錄",
    LOC_CHRONICLE_GAMELOG_BEFORE: "{1}第{2}回合前為遊戲記錄",
    LOC_CHRONICLE_CURRENT_STANDINGS: "目前排名",
    LOC_CHRONICLE_NOTE_STOCK: "目前排名 · 現有數量",
    LOC_CHRONICLE_NOTE_EVENT: "編年史記錄 · 整局累計",
    LOC_CHRONICLE_NOTE_BANKED: "編年史記錄 · 目前排名",
    LOC_CHRONICLE_LEGEND_HINT: "點選圖例切換文明顯示",
    LOC_CHRONICLE_NO_DATA_RECORDED: "尚無{1}的記錄。",
    LOC_CHRONICLE_NO_DATA_AVAILABLE: "暫無{1}的資料。",
    LOC_CHRONICLE_NO_RECORDED_YET: "尚未記錄{1}（僅在啟用編年史時追蹤）。",
    LOC_CHRONICLE_NO_TO_SHOW: "沒有可顯示的{1}。",
    LOC_CHRONICLE_TRACKED_SINCE: "自{1}第{2}回合起記錄",
    LOC_CHRONICLE_RELIGION: "宗教",
    LOC_CHRONICLE_SETTLEMENT: "聚落",
    LOC_CHRONICLE_UNKNOWN: "未知",
    LOC_CHRONICLE_AGE_TURN: "{1} 第 {2} 回合",
    LOC_CHRONICLE_TURN: "第 {1} 回合",
    LOC_CHRONICLE_TURN_NOW: "現在",
    LOC_CHRONICLE_TURN_LATEST: "最新",
    LOC_CHRONICLE_AGE_TURN_SHORT: "{1} 第{2}回合",
    LOC_CHRONICLE_CANT_SHOW: "無法顯示 {1}",
    LOC_CHRONICLE_VALUE_SEP: "{1}：{2}",
    LOC_CHRONICLE_LEADER_CIV: "{1} · {2}",
    LOC_GENERIC_CLOSE: "關閉",
    LOC_GENERIC_BACK: "返回",
    LOC_HOF_TITLE: "名人堂",
    LOC_HOF_OVERVIEW: "概述",
    LOC_HOF_HIGHLIGHTS: "重大時刻",
    LOC_HOF_HISTORY: "歷史",
    LOC_HOF_REPORTS: "報告",
    LOC_HOF_VICTORY: "勝利",
    LOC_HOF_DEFEAT: "落敗",
    LOC_HOF_NOBODY_WON: "無人獲勝",
    LOC_HOF_VIEWDETAILS: "遊戲詳情",
    LOC_HOF_UNKNOWN: "未知",
    LOC_CHRONICLE_HOF_MAIN_MENU_CAPTION: "編年史名人堂",
    LOC_PROFILE_TAB_LEADERS: "領袖",
    LOC_PROFILE_TAB_CIVILIZATIONS: "文明",
    LOC_CHRONICLE_HOF_IN_PROGRESS: "進行中",
    LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS: "尚無已記載的對局。",
    LOC_CHRONICLE_HOF_EMPTY_CAMPAIGNS_HINT: "啟用編年史後的遊戲記錄會出現在這裡。",
    LOC_CHRONICLE_HOF_CAMPAIGNS: "對局",
    LOC_CHRONICLE_HOF_RECORD: "戰績",
    LOC_CHRONICLE_HOF_TURNS_LOGGED: "已記錄回合",
    LOC_CHRONICLE_HOF_FINISHED: "已完成 {1} 場",
    LOC_CHRONICLE_HOF_IN_PROGRESS_SUB: "進行中",
    LOC_CHRONICLE_HOF_WIN_RATE: "勝率 {1}%",
    LOC_CHRONICLE_HOF_NO_FINISHED: "尚無已完成對局",
    LOC_CHRONICLE_HOF_ACROSS_CAMPAIGNS: "所有對局合計",
    LOC_CHRONICLE_HOF_VICTORIES_BY_PATH: "勝利類型",
    LOC_CHRONICLE_HOF_HIGH_SCORE: "最高分",
    LOC_CHRONICLE_HOF_FASTEST_VICTORY: "最快勝利",
    LOC_CHRONICLE_HOF_BIGGEST_EMPIRE: "最大帝國",
    LOC_CHRONICLE_HOF_MOST_KILLS: "最多擊殺",
    LOC_CHRONICLE_HOF_N_SETTLEMENTS: "{1} 個聚落",
    LOC_CHRONICLE_HOF_NO_RECORDS: "尚無紀錄。啟用編年史完成一局後會出現在這裡。",
    LOC_CHRONICLE_HOF_NO_LEADERS: "尚無領袖資料。",
    LOC_CHRONICLE_HOF_NO_CIVS: "尚無文明資料。",
    LOC_CHRONICLE_HOF_NO_GAMES: "尚無已記錄對局。",
    LOC_CHRONICLE_HOF_NO_SCORES: "尚無分數記錄。",
    LOC_CHRONICLE_HOF_NO_VICTORIES: "尚無勝利記錄。",
    LOC_CHRONICLE_HOF_SCORE_N: "分數 {1}",
    LOC_CHRONICLE_HOF_FORKED_AT: "分支於 {1} 第{2}回合",
    LOC_CHRONICLE_HOF_FORK_N: "第{1}支",
    LOC_CHRONICLE_HOF_LOADING: "載入中…",
    LOC_CHRONICLE_HOF_N_CAMPAIGNS: "{1} 場對局",
    LOC_CHRONICLE_HOF_ONE_CAMPAIGN: "1 場對局",
    LOC_CHRONICLE_HOF_CAMPAIGNS_CAPTION: "編年史對局",
    LOC_CHRONICLE_HOF_PLAYED_ONE: "玩過 1 場",
    LOC_CHRONICLE_HOF_PLAYED_N: "玩過 {1} 場",
    LOC_CHRONICLE_HOF_WON_OUT_OF: "在 {2} 場中獲勝 {1} 場",
    LOC_CHRONICLE_HOF_BEST_SCORE: "最高分 {1}",
    LOC_CHRONICLE_HOF_PCT_FINISHED: "勝率 {1}%",
    LOC_CHRONICLE_HOF_PTS: "{1} 分",
    LOC_CHRONICLE_HOF_N_TURNS: "{1} 回合",
    LOC_CHRONICLE_HOF_SPEED: "{1} 回合 · {2}",
    LOC_CHRONICLE_HOF_DELETE: "刪除",
    LOC_CHRONICLE_HOF_SELECT: "選擇",
    LOC_CHRONICLE_HOF_SELECTED: "已選擇",
    LOC_CHRONICLE_HOF_CANCEL: "取消",
    LOC_CHRONICLE_HOF_MANAGE: "管理",
    LOC_CHRONICLE_HOF_DONE: "完成",
    LOC_CHRONICLE_HOF_RESET: "重設名人堂",
    LOC_CHRONICLE_HOF_CURRENT_GAME: "目前對局",
    LOC_CHRONICLE_HOF_UNKNOWN_LEADER: "未知領袖",
    LOC_CHRONICLE_HOF_DELETE_TITLE: "刪除這場已記錄的對局？",
    LOC_CHRONICLE_HOF_DELETE_N_TITLE: "刪除 {1} 場已記錄的對局？",
    LOC_CHRONICLE_HOF_DELETE_N_BODY: "這 {1} 場對局在編年史中的記錄將被移除，騰出 {2}。你的遊戲存檔不受影響。此操作無法復原。",
    LOC_CHRONICLE_HOF_DELETE_BODY: "這場對局在編年史中的記錄將被移除。你的遊戲存檔不受影響。此操作無法復原。",
    LOC_CHRONICLE_HOF_RESET_TITLE: "重設名人堂？",
    LOC_CHRONICLE_HOF_RESET_BODY_ONE: "將清除 1 場已記錄的對局。你的遊戲存檔不受影響。此操作無法復原。",
    LOC_CHRONICLE_HOF_RESET_BODY_N: "將清除 {1} 場已記錄的對局。你的遊戲存檔不受影響。此操作無法復原。",
    LOC_CHRONICLE_HOF_RESET_KEEPS_LIVE: "進行中的對局會保留。",
    LOC_CHRONICLE_SAVE_REFUSED_TITLE: "編年史已停止儲存",
    LOC_CHRONICLE_SAVE_REFUSED_DELETE: "請刪除舊對局，否則退出時將遺失從現在起的回合記錄。",
    LOC_CHRONICLE_HOF_DELETE_NEED: "請刪除約 {1} 的舊對局，以便編年史重新儲存。",
    LOC_CHRONICLE_HOF_DELETE_TO_SAVE: "請刪除舊對局，以便編年史重新儲存。",
    LOC_CHRONICLE_SAVE_REFUSED_KEEPER_BLOCKED: "Tower Settings Keeper 正在阻止所有模組儲存寫入。[N][N]重新啟動遊戲即可解決。在此之前的回合不會被儲存。",
    LOC_CHRONICLE_HOF_PENDING_NEED: "請再刪除約 {1}，否則在開啟對局或退出遊戲時，已刪除的對局會重新出現。",
    LOC_CHRONICLE_SAVE_REFUSED_MANAGE: "管理歷史",
    LOC_CHRONICLE_HOF_STORED: "已儲存：{1}",
    LOC_CHRONICLE_HOF_STORED_KEEPER: "已儲存：{1} / {2}（Tower Settings Keeper 上限）",
    LOC_CHRONICLE_STORAGE_SOFT_TITLE: "編年史的儲存空間已用去大半",
    LOC_CHRONICLE_STORAGE_HARD_TITLE: "編年史的儲存空間即將用盡",
    LOC_CHRONICLE_STORAGE_KEEPER_LIMIT: "Tower Settings Keeper 是另一個模組，它把各模組共用的設定儲存空間限制在 {1}。[N]編年史無法更改這個上限。",
    LOC_CHRONICLE_STORAGE_OWN_LIMIT: "超過約 {1} 後，長時間遊玩可能導致遊戲當機，開啟名人堂時尤其容易發生。",
    LOC_CHRONICLE_STORAGE_CLEAR_NEED: "刪除約 {1} 即可消除這條警告。",
    LOC_CHRONICLE_STORAGE_SOFT_SUGGEST: "你可以現在刪除舊對局以騰出空間。[N]接近上限時，編年史會再次提醒你。",
    LOC_CHRONICLE_RESTORE_TITLE: "編年史備份中的對局",
    LOC_CHRONICLE_RESTORE_BODY_ONE: "編年史的備份中有 1 場對局不在你的歷史記錄中。",
    LOC_CHRONICLE_RESTORE_BODY_N: "編年史的備份中有 {1} 場對局不在你的歷史記錄中。",
    LOC_CHRONICLE_RESTORE_OPEN: "還原…",
    LOC_CHRONICLE_RESTORE_NOT_NOW: "暫不",
    LOC_CHRONICLE_HOF_RESTORE: "還原",
    LOC_CHRONICLE_HOF_RESTORE_SELECTED: "還原所選",
    LOC_CHRONICLE_HOF_IGNORE_SELECTED: "忽略所選",
    LOC_CHRONICLE_HOF_IGNORED: "已忽略",
    LOC_CHRONICLE_HOF_RESTORE_SIZE: "已選：{1}。還原後儲存：{2}",
    LOC_CHRONICLE_HOF_RESTORE_SIZE_KEEPER: "已選：{1}。還原後儲存：{2} / {3}（Tower Settings Keeper 上限）",
    LOC_CHRONICLE_HOF_RESTORE_TOO_BIG_TITLE: "無法還原：空間不足",
    LOC_CHRONICLE_HOF_RESTORE_TOO_BIG: "所選對局會超過 Tower Settings Keeper 的上限。請少選幾場對局。",
    LOC_CHRONICLE_HOF_RESTORE_FAILED: "編年史無法儲存，因此沒有還原任何對局。",
    LOC_CHRONICLE_HOF_RESTORE_NONE: "沒有可還原的對局。",
    LOC_CHRONICLE_HOF_EXPORT: "匯出",
    LOC_CHRONICLE_HOF_EXPORT_DELETE: "匯出並刪除",
    LOC_CHRONICLE_HOF_EXPORTED_ONE: "已匯出 1 場對局。",
    LOC_CHRONICLE_HOF_EXPORTED_N: "已匯出 {1} 場對局。",
    LOC_CHRONICLE_HOF_EXPORT_WHERE: "檔案位於：",
    LOC_CHRONICLE_HOF_EXPORT_UNINSTALL: "解除安裝遊戲會刪除此檔案。",
    LOC_CHRONICLE_HOF_EXPORT_TITLE: "匯出這場已記錄的對局？",
    LOC_CHRONICLE_HOF_EXPORT_N_TITLE: "匯出 {1} 場已記錄的對局？",
    LOC_CHRONICLE_HOF_DELETE_EXPORT_HINT: "「匯出並刪除」會先把對局儲存到檔案。",
    LOC_CHRONICLE_HOF_COPY_PATH: "複製路徑",
    LOC_CHRONICLE_HOF_COPIED: "已複製",
    LOC_CHRONICLE_HOF_EXPORT_FAILED_TITLE: "匯出失敗",
    LOC_CHRONICLE_HOF_EXPORT_FAILED: "編年史無法寫入匯出檔案。",
    LOC_CHRONICLE_HOF_EXPORT_NOTHING_DELETED: "沒有刪除任何對局。",
    LOC_CHRONICLE_HOF_SIZE_KB: "{1} KB",
    LOC_CHRONICLE_HOF_SIZE_MB: "{1} MB",
    LOC_CHRONICLE_HOF_TRIUMPHS: "凱旋挑戰",
    LOC_CHRONICLE_HOF_TRI_MAJOR: "大型",
    LOC_CHRONICLE_HOF_TRI_MINOR: "小型",
    LOC_CHRONICLE_HOF_TRI_ALL_MAJOR: "所有大型凱旋挑戰",
    LOC_CHRONICLE_HOF_TRI_ALL_MINOR: "所有小型凱旋挑戰",
    LOC_CHRONICLE_HOF_TRI_TOTAL: "已完成 {1} / {2} 項凱旋挑戰",
    LOC_CHRONICLE_HOF_TRI_NATIVE_ON: "包含 2K 帳戶記錄",
    LOC_CHRONICLE_HOF_TRI_NATIVE_OFF: "未登入 2K：僅顯示編年史記錄的對局",
    LOC_CHRONICLE_HOF_TRI_ACCOUNT: "2K 帳戶記錄",
    LOC_CHRONICLE_HOF_TRI_MORE: "另有 {1} 場",
    LOC_CHRONICLE_HOF_TRI_TURN: "{1}回合",
    LOC_CHRONICLE_OPT_BUTTON: "設定",
    LOC_CHRONICLE_OPT_TITLE: "編年史設定",
    LOC_CHRONICLE_OPT_ON: "開",
    LOC_CHRONICLE_OPT_OFF: "關",
    LOC_CHRONICLE_OPT_UNMET: "尚未遇見的文明",
    LOC_CHRONICLE_OPT_UNMET_DESC: "匿名：未遇見 A、B 等等。隱藏：不顯示。遇見前隱藏：遇見之前的回合也不顯示。不適用於結局編年史與名人堂。",
    LOC_CHRONICLE_OPT_UNMET_SHOW: "顯示",
    LOC_CHRONICLE_OPT_UNMET_ANON: "匿名",
    LOC_CHRONICLE_OPT_UNMET_HIDE: "隱藏",
    LOC_CHRONICLE_OPT_UNMET_STRICT: "遇見前隱藏",
    LOC_CHRONICLE_OPT_SHOW_HIDDEN_UNITS: "顯示視野外的對手單位",
    LOC_CHRONICLE_OPT_SHOW_HIDDEN_UNITS_DESC: "關閉時：遊戲進行中，「現有兵種」只統計你目前能看見的對手單位。",
    LOC_CHRONICLE_OPT_SHOW_RIVAL_MIL: "顯示對手的軍事實力",
    LOC_CHRONICLE_OPT_SHOW_RIVAL_MIL_DESC: "關閉時：遊戲進行中，「軍事實力」只顯示你自己的。結局編年史與名人堂仍會顯示所有文明。",
    LOC_CHRONICLE_OPT_GAMELOG: "用遊戲原生記錄補全早期回合",
    LOC_CHRONICLE_OPT_GAMELOG_DESC: "關閉時：僅顯示編年史記錄。開啟時：早期回合為近似資料。",
    LOC_CHRONICLE_OPT_DOCK: "在頂部按鈕列顯示編年史按鈕",
    LOC_CHRONICLE_OPT_DOCK_DESC: "關閉時：可透過快速鍵或其他按鈕開啟編年史。",
    LOC_CHRONICLE_OPT_PAUSE_MENU: "在暫停選單顯示編年史按鈕",
    LOC_CHRONICLE_OPT_PAUSE_MENU_DESC: "關閉時：可透過快速鍵或其他按鈕開啟編年史。",
    LOC_CHRONICLE_OPT_STORAGE_WARN: "儲存空間將滿時提醒",
    LOC_CHRONICLE_OPT_STORAGE_WARN_DESC: "關閉時：達到上限前不再跳出提醒。「歷史」中仍會顯示警告。編年史停止儲存時，仍會通知你。",
    LOC_CHRONICLE_OPT_ALSO_IN_MENU: "非快捷鍵設定亦可在「主選單 → 選項 → 附加內容」中找到。",
    LOC_CHRONICLE_OPT_SETTINGS_LOST: "設定變更尚未儲存。刪除舊對局即可保留。",
    LOC_CHRONICLE_OPT_HK_SECTION: "快捷鍵",
    LOC_CHRONICLE_OPT_HK_SECTION_DESC: "重新綁定快捷鍵。點選後按新鍵；Escape 取消。1-7 鍵固定。",
    LOC_CHRONICLE_OPT_HK_OPEN_WORLD: "遊戲進行中開啟編年史",
    LOC_CHRONICLE_OPT_HK_OPEN_WORLD_NOTE: "可在「選項 → 輔助工具 → 鍵盤+滑鼠」中改鍵。",
    LOC_CHRONICLE_OPT_HK_CAT_PREV: "上一類別 / 標籤頁",
    LOC_CHRONICLE_OPT_HK_CAT_NEXT: "下一類別 / 標籤頁",
    LOC_CHRONICLE_OPT_HK_CHART_PREV: "上一圖表 / 領袖",
    LOC_CHRONICLE_OPT_HK_CHART_NEXT: "下一圖表 / 領袖",
    LOC_CHRONICLE_OPT_HK_PAGE_PREV: "趨勢 / 上一頁",
    LOC_CHRONICLE_OPT_HK_PAGE_NEXT: "排名 / 下一頁",
    LOC_CHRONICLE_OPT_HK_TURN_PREV: "上一記錄回合",
    LOC_CHRONICLE_OPT_HK_TURN_NEXT: "下一記錄回合",
    LOC_CHRONICLE_OPT_HK_PLAY: "播放 / 暫停回合",
    LOC_CHRONICLE_OPT_HK_SPEED_DOWN: "降低播放速度",
    LOC_CHRONICLE_OPT_HK_SPEED_UP: "提高播放速度",
    LOC_CHRONICLE_OPT_HK_OPEN_HOF: "開啟名人堂",
    LOC_CHRONICLE_OPT_HK_OPEN_OPTIONS: "開啟設定",
    LOC_CHRONICLE_OPT_HK_CHARTS_MODE: "切換到圖表 / 返回",
    LOC_CHRONICLE_OPT_HK_LEADERS_MODE: "切換到領袖 / 返回",
    LOC_CHRONICLE_OPT_HK_MAP_MODE: "切換到地圖 / 返回",
    LOC_CHRONICLE_OPT_HK_LEADERS_COMPARE: "領袖：總覽 / 比較",
    LOC_CHRONICLE_OPT_HK_LEADERS_GROUPED: "領袖：分組顯示開關",
    LOC_CHRONICLE_OPT_HK_LEADERS_ALL_GROUPS: "領袖：所有統計分組開關",
    LOC_CHRONICLE_OPT_HK_LEADERS_SELECT_ALL: "領袖：所有領袖開關",
    LOC_CHRONICLE_OPT_HK_PRESS: "請按鍵…",
    LOC_CHRONICLE_OPT_HK_RESET: "恢復預設鍵",
    LOC_CHRONICLE_OPT_HK_NATIVE: "同時也是遊戲按鍵：{1}",
    LOC_CHRONICLE_FOG_UNMET_ONE: "1 個文明尚未遇見",
    LOC_CHRONICLE_FOG_UNMET_N: "{1} 個文明尚未遇見",
    LOC_CHRONICLE_FOG_STRICT: "從遇見的回合起顯示",
    LOC_CHRONICLE_UNMET_NAME: "未遇見 {1}",
    LOC_CHRONICLE_UNMET_RELIGION: "未知宗教 {1}",
    LOC_CHRONICLE_UNMET_SETTLEMENT: "未知聚落 {1}",
    LOC_CHRONICLE_LEADER_SETTLEMENT: "{1} {2}",
    LOC_CHRONICLE_FOG_KNOWN_WORLD: "僅限已知世界",
    LOC_CHRONICLE_FOG_UNIT_VISION: "僅限視野內單位",
    LOC_CHRONICLE_FOG_OWN_ONLY: "僅限己方單位",
    LOC_CHRONICLE_HOTKEY_HINT: "{1} · 1–7 · {2} 類別 · {3} 圖表 · {4} 視圖 / 翻頁 · {5} 領袖 · {6} 地圖",
    LOC_CHRONICLE_HOTKEY_HINT_LEADERS: "{1} · 1–7 切換統計分組 · {2} 所有統計分組 · {3} 分組顯示 · {4} 領袖 · {5} 比較 · {6} 圖表 · {7} 地圖",
    LOC_CHRONICLE_HOTKEY_HINT_LEADERS_COMPARE: "{1} · 1–7 切換統計分組 · {2} 所有統計分組 · {3} 分組顯示 · {4} 所有領袖 · {5} 比較 · {6} 圖表 · {7} 地圖",
    LOC_CHRONICLE_HOTKEY_HINT_MAP: "{1} · {4} 切換圖層 · {2} 圖表 · {3} 領袖",
    LOC_CHRONICLE_HOTKEY_HINT_TURNS: "{1} 回合",
    LOC_CHRONICLE_HOTKEY_HINT_PLAY: "{1} 播放",
    LOC_CHRONICLE_HOTKEY_HINT_SPEED: "{1} 速度",
    LOC_CHRONICLE_PLAY: "播放",
    LOC_CHRONICLE_HIST_ALL_CIVS: "顯示所有文明（含未遇見）",
    LOC_CHRONICLE_HIST_ALL_CIVS_DEAD: "顯示所有文明（含未遇見及已被消滅）"
  }, METRICS = {
    score: {
      en: "Score",
      zh: "分数",
      zhHant: "分數"
    },
    vCul: {
      en: "Cultural",
      zh: "文化",
      zhHant: "文化"
    },
    vEco: {
      en: "Economic",
      zh: "经济",
      zhHant: "經濟"
    },
    vMil: {
      en: "Military",
      zh: "军事",
      zhHant: "軍事"
    },
    vSci: {
      en: "Scientific",
      zh: "科学",
      zhHant: "科學"
    },
    Science: {
      en: "Science / Turn",
      zh: "科技值/回合",
      zhHant: "科技值/回合"
    },
    Culture: {
      en: "Culture / Turn",
      zh: "文化值/回合",
      zhHant: "文化值/回合"
    },
    TechsAcquired: {
      en: "Technologies",
      zh: "科技",
      zhHant: "科技"
    },
    CivicsAcquired: {
      en: "Civics",
      zh: "市政",
      zhHant: "市政"
    },
    ratioSciPerCitizen: {
      en: "Science / Citizen",
      zh: "科技值/人口",
      zhHant: "科技值/人口"
    },
    ratioCulPerCitizen: {
      en: "Culture / Citizen",
      zh: "文化值/人口",
      zhHant: "文化值/人口"
    },
    trendGreatWorks: {
      en: "Great Works",
      zh: "巨作",
      zhHant: "巨作"
    },
    goldNet: {
      en: "Gold / Turn",
      zh: "金币/回合",
      zhHant: "金幣/回合"
    },
    ratioGoldPerCitizen: {
      en: "Gold / Citizen",
      zh: "金币/人口",
      zhHant: "金幣/人口"
    },
    Gold: {
      en: "Treasury",
      zh: "国库",
      zhHant: "國庫"
    },
    trendTrade: {
      en: "Trade Routes",
      zh: "贸易路线",
      zhHant: "貿易路線"
    },
    Production: {
      en: "Production / Turn",
      zh: "生产力/回合",
      zhHant: "生產力/回合"
    },
    trendBuildings: {
      en: "Buildings",
      zh: "建筑",
      zhHant: "建築",
      y: {
        en: "Buildings owned",
        zh: "拥有的建筑",
        zhHant: "擁有的建築"
      }
    },
    trendImprovements: {
      en: "Improvements",
      zh: "改良设施",
      zhHant: "改良設施"
    },
    trendOverbuilds: {
      en: "Overbuilds",
      zh: "加建",
      zhHant: "翻新增建"
    },
    WondersConstructed: {
      en: "Wonders",
      zh: "奇观",
      zhHant: "奇觀",
      y: {
        en: "Wonders owned",
        zh: "拥有的奇观",
        zhHant: "擁有的奇觀"
      }
    },
    gp: {
      en: "Great People",
      zh: "伟人",
      zhHant: "偉人"
    },
    Population: {
      en: "Population",
      zh: "人口",
      zhHant: "人口"
    },
    Food: {
      en: "Food / Turn",
      zh: "食物/回合",
      zhHant: "食物/回合"
    },
    hap: {
      en: "Happiness / Turn",
      zh: "幸福值/回合",
      zhHant: "幸福感/回合"
    },
    yieldHappiness: {
      en: "Happiness",
      zh: "幸福值",
      zhHant: "幸福感"
    },
    inf: {
      en: "Influence / Turn",
      zh: "影响力/回合",
      zhHant: "影響力/回合"
    },
    trendUrban: {
      en: "Urban Districts",
      zh: "市区",
      zhHant: "都會"
    },
    ratioUrban: {
      en: "Urbanization %",
      zh: "市区人口 %",
      zhHant: "市區人口 %"
    },
    tour: {
      en: "Tourism",
      zh: "观光值",
      zhHant: "觀光值"
    },
    CitiesTotal: {
      en: "Settlements Total",
      zh: "定居点总数",
      zhHant: "聚落總數",
      y: {
        en: "Settlements owned",
        zh: "拥有的定居点",
        zhHant: "擁有的聚落"
      }
    },
    trendCities: {
      en: "Cities",
      zh: "城市",
      zhHant: "城市"
    },
    trendTowns: {
      en: "Towns",
      zh: "城镇",
      zhHant: "城鎮"
    },
    trendSettlementsLost: {
      en: "Settlements Lost",
      zh: "失去的定居点",
      zhHant: "失去的聚落"
    },
    trendSettlementCap: {
      en: "Settlement Cap",
      zh: "定居点上限",
      zhHant: "聚落上限"
    },
    ratioSettlementCap: {
      en: "Settlement Cap %",
      zh: "定居点上限 %",
      zhHant: "聚落上限 %"
    },
    mil: {
      en: "Military Power",
      zh: "军事实力",
      zhHant: "軍事實力",
      y: {
        en: "Warrior-equivalents",
        zh: "折合战士数",
        zhHant: "折合戰士數"
      }
    },
    uKill: {
      en: "Units Killed",
      zh: "击杀单位",
      zhHant: "擊殺單位"
    },
    uLost: {
      en: "Units Lost",
      zh: "损失单位",
      zhHant: "損失單位"
    },
    UnitsOwnedByType: {
      en: "Units Owned",
      zh: "现有兵种",
      zhHant: "現有兵種",
      y: {
        en: "Number owned",
        zh: "拥有数量",
        zhHant: "擁有數量"
      }
    },
    UnitsKilledByType: {
      en: "Kills by Unit",
      zh: "击杀兵种",
      zhHant: "擊殺兵種",
      y: {
        en: "Kills by that unit type",
        zh: "该兵种击杀数",
        zhHant: "該兵種擊殺數"
      }
    },
    UnitsLostByType: {
      en: "Losses by Unit",
      zh: "损失兵种",
      zhHant: "損失兵種",
      y: {
        en: "Number lost",
        zh: "损失数量",
        zhHant: "損失數量"
      }
    },
    CitiesConquered: {
      en: "Settlements Conquered",
      zh: "征服的定居点",
      zhHant: "征服的聚落"
    },
    ratioConquest: {
      en: "Conquest %",
      zh: "征服 %",
      zhHant: "征服 %",
      y: {
        en: "% of settlements conquered",
        zh: "征服定居点占比",
        zhHant: "征服聚落佔比"
      }
    },
    trendRazed: {
      en: "Settlements Razed",
      zh: "夷平的定居点",
      zhHant: "夷平的聚落"
    },
    trendIndDisp: {
      en: "IPs Dispersed",
      zh: "驱散独立势力",
      zhHant: "驅散獨立軍勢力"
    },
    BuildingsOwnedByType: {
      en: "Buildings",
      zh: "建筑",
      zhHant: "建築",
      y: {
        en: "Number owned",
        zh: "拥有数量",
        zhHant: "擁有數量"
      }
    },
    ImprovementsOwnedByType: {
      en: "Improvements",
      zh: "改良设施",
      zhHant: "改良設施",
      y: {
        en: "Number owned",
        zh: "拥有数量",
        zhHant: "擁有數量"
      }
    },
    DistrictsOwnedByType: {
      en: "Districts",
      zh: "区块",
      zhHant: "區域",
      y: {
        en: "Number owned",
        zh: "拥有数量",
        zhHant: "擁有數量"
      }
    },
    WondersOwnedByType: {
      en: "Wonders",
      zh: "奇观",
      zhHant: "奇觀"
    },
    liveLargestCities: {
      en: "Largest Settlements",
      zh: "最大定居点",
      zhHant: "最大聚落"
    },
    liveMostUrbanized: {
      en: "Most Urbanized",
      zh: "最多市区",
      zhHant: "最多都會"
    },
    liveSizeDist: {
      en: "Settlement Sizes",
      zh: "定居点规模",
      zhHant: "聚落規模"
    },
    liveTopProduction: {
      en: "Top Production",
      zh: "最高生产力",
      zhHant: "最高生產力"
    },
    liveTopGold: {
      en: "Top Gold",
      zh: "最多金币",
      zhHant: "最多金幣"
    },
    liveTopFood: {
      en: "Top Food",
      zh: "最多食物",
      zhHant: "最多食物"
    },
    liveTopScience: {
      en: "Top Science",
      zh: "最高科技值",
      zhHant: "最高科技值"
    },
    liveTopCulture: {
      en: "Top Culture",
      zh: "最高文化值",
      zhHant: "最高文化值"
    },
    liveHappiest: {
      en: "Happiest",
      zh: "最幸福",
      zhHant: "最幸福"
    },
    popShare: {
      en: "Population Share",
      zh: "人口占比",
      zhHant: "人口佔比"
    },
    relSpread: {
      en: "Religion Spread",
      zh: "宗教传播",
      zhHant: "宗教傳播"
    },
    relPop: {
      en: "Religion by Population",
      zh: "宗教人口",
      zhHant: "宗教人口"
    },
    gold: {
      en: "Treasury",
      zh: "国库",
      zhHant: "國庫"
    },
    tpop: {
      en: "Population",
      zh: "人口",
      zhHant: "人口"
    },
    set: {
      en: "Settlements",
      zh: "定居点",
      zhHant: "聚落"
    },
    ud: {
      en: "Urban Districts",
      zh: "市区",
      zhHant: "都會"
    }
  };
  function normalizeLocale(locale) {
    if (null == locale || "" === locale) return "en";
    const s = String(locale);
    return "zh_Hant_HK" === s || "zh_Hant" === s || "zh-Hant" === s || "zh_TW" === s || "zh-TW" === s || "zh_HK" === s || "zh-HK" === s || 0 === s.indexOf("zh_Hant") || 0 === s.indexOf("zh-Hant") || 0 === s.indexOf("zh_TW") || 0 === s.indexOf("zh-TW") || 0 === s.indexOf("zh_HK") || 0 === s.indexOf("zh-HK") ? "zh_Hant_HK" : "zh_Hans_CN" === s || "zh_Hans" === s || "zh-CN" === s || "zh_CN" === s || "zh" === s || 0 === s.indexOf("zh_Hans") || 0 === s.indexOf("zh-Hans") || 0 === s.indexOf("zh_CN") || 0 === s.indexOf("zh-CN") ? "zh_Hans_CN" : (s.indexOf("en"), 
    "en");
  }
  function getDisplayLocale() {
    try {
      if ("undefined" != typeof Locale && "function" == typeof Locale.getCurrentDisplayLocale) {
        const loc = Locale.getCurrentDisplayLocale();
        if (loc) return String(loc);
      }
    } catch (e) {}
    return "en";
  }
  function isZh() {
    const lang = normalizeLocale(getDisplayLocale());
    return "zh_Hans_CN" === lang || "zh_Hant_HK" === lang;
  }
  function pickPair(pair) {
    if (!pair) return "";
    const lang = normalizeLocale(getDisplayLocale());
    return "zh_Hant_HK" === lang ? null != pair.zhHant ? String(pair.zhHant) : String(pair.en || "") : "zh_Hans_CN" === lang ? null != pair.zh ? String(pair.zh) : String(pair.en || "") : null != pair.en ? String(pair.en) : "";
  }
  function resolve(locale, key) {
    const args = Array.prototype.slice.call(arguments, 2);
    if (null == key || "" === key) return "";
    const k = String(key);
    let text = function(lang) {
      return "zh_Hant_HK" === lang ? ZH_HANT : "zh_Hans_CN" === lang ? ZH_HANS : EN;
    }(normalizeLocale(locale))[k];
    return null == text && (text = EN[k]), null == text ? /^LOC_[A-Z0-9_]+$/i.test(k) ? "" : k : function(text, args) {
      let s = String(text);
      if (!args || !args.length) return s;
      for (let i = 0; i < args.length; i++) s = s.replace(new RegExp("\\{" + (i + 1) + "(_[^}]*)?\\}", "g"), String(args[i]));
      return s;
    }(text, args);
  }
  function L(key) {
    const args = Array.prototype.slice.call(arguments, 1);
    return resolve.apply(null, [ getDisplayLocale(), key ].concat(args));
  }
  const EN_MONTHS_SHORT = [ "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" ];
  function metricEntry(id) {
    return null != id ? METRICS[id] : null;
  }
  const api = {
    EN: EN,
    ZH_HANS: ZH_HANS,
    ZH_HANT: ZH_HANT,
    METRICS: METRICS,
    normalizeLocale: normalizeLocale,
    resolve: resolve,
    L: L,
    typeDisplayName: function(type) {
      if (null == type || "" === type) return L("LOC_HOF_UNKNOWN") || L("LOC_CHRONICLE_UNKNOWN") || "";
      const t = String(type).trim();
      if (!t) return L("LOC_HOF_UNKNOWN") || L("LOC_CHRONICLE_UNKNOWN") || "";
      const tryCompose = key => {
        try {
          if ("undefined" == typeof Locale || "function" != typeof Locale.compose) return null;
          const n = Locale.compose(key);
          if (function(s, key) {
            if (null == s) return !1;
            const t = String(s).trim();
            return !(!t || null != key && t === String(key) || /^LOC_[A-Z0-9_]+$/i.test(t));
          }(n, key)) {
            return String(n).replace(/\[icon:[^\]]*\]/gi, "").replace(/\[COLOR_[^\]]*\]/gi, "").replace(/\[ENDCOLOR\]/gi, "").replace(/\[\/?(?:b|i|u|N|BLIST|LIST|LI|NN)\]/gi, "").replace(/\[TIP:[^\]]*\]/gi, "").replace(/\[\/TIP\]/gi, "").replace(/\s+/g, " ").trim() || String(n);
          }
        } catch (e) {}
        return null;
      };
      let n = tryCompose("LOC_" + t + "_NAME");
      if (n) return n;
      if (0 === t.indexOf("VICTORY_CLASS_") && (n = tryCompose("LOC_LEGACY_PATH_CLASS_" + t.slice(14) + "_NAME"), 
      n)) return n;
      try {
        if ("undefined" != typeof GameInfo) {
          const tables = [ "Ages", "Difficulties", "Maps", "MapSizes", "GameSpeeds", "VictoryClasses" ];
          for (let i = 0; i < tables.length; i++) {
            const table = tables[i];
            if (!GameInfo[table] || "function" != typeof GameInfo[table].lookup) continue;
            const def = GameInfo[table].lookup(t);
            if (!def) continue;
            const nameField = null != def.Name ? def.Name : def.name;
            if (null == nameField) continue;
            const nf = String(nameField);
            if (0 === nf.indexOf("LOC_") && (n = tryCompose(nf), n)) return n;
          }
        }
      } catch (e) {}
      return function(type) {
        if (null == type || "" === type) return "";
        let s = String(type);
        return s = s.replace(/^(LEADER_|CIVILIZATION_|DIFFICULTY_|AGE_|VICTORY_CLASS_|MAPSIZE_|GAMESPEED_|VICTORY_)/, ""), 
        s = s.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()), s;
      }(t) || t;
    },
    formatDate: function(ms) {
      if (!ms) return "";
      try {
        const d = new Date(Number(ms));
        if (isNaN(d.getTime())) return "";
        const y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
        return isZh() ? y + "年" + (m + 1) + "月" + day + "日" : EN_MONTHS_SHORT[m] + " " + day + ", " + y;
      } catch (e) {
        return "";
      }
    },
    formatShortDate: function(ms) {
      if (!ms) return "";
      try {
        const d = new Date(Number(ms));
        return isNaN(d.getTime()) ? "" : isZh() ? d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate() : EN_MONTHS_SHORT[d.getMonth()] + " " + d.getDate() + " '" + String(d.getFullYear()).slice(-2);
      } catch (e) {
        return "";
      }
    },
    metricLabel: function(id) {
      const m = metricEntry(id);
      return m ? pickPair(m) : "";
    },
    metricYTitle: function(id) {
      const m = metricEntry(id);
      return m ? m.y ? pickPair(m.y) : pickPair(m) : "";
    },
    formatChartNumber: function(n, opts) {
      if (null == n || "" === n) return "";
      const num = Number(n);
      if (!isFinite(num)) return "";
      const dp = opts && null != opts.dp ? opts.dp : null;
      if (isZh()) return null != dp ? num.toFixed(dp) : Number.isInteger(num) ? String(num) : String(Math.round(1e3 * num) / 1e3);
      try {
        if ("undefined" != typeof Locale && "function" == typeof Locale.toNumber) return null != dp ? function(s, dp) {
          return /[^0-9]$/.test(s) ? dp > 0 ? s + "0".repeat(dp) : s.slice(0, -1) : s;
        }(String(Locale.toNumber(num, "0." + "0".repeat(dp))), dp) : String(Locale.toNumber(num));
      } catch (e) {}
      if (null != dp) return num.toFixed(dp);
      try {
        return num.toLocaleString("en-US");
      } catch (e2) {
        return String(num);
      }
    },
    pickPair: pickPair
  };
  root.ozqChronicleI18n = api, "undefined" != typeof module && module.exports && (module.exports = api);
}("undefined" != typeof globalThis ? globalThis : "undefined" != typeof window ? window : this);