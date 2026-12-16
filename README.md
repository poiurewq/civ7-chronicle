# Chronicle 编年史 - Stats, Graphs, Map & Hall of Fame

A UI-only quality-of-life mod for **Sid Meier's Civilization VII**. Per-turn graphs and breakdowns for every player, plus a Hall of Fame across campaigns.

Civ 7 tracks a lot of historical data and barely shows it. Chronicle surfaces it.

**Chronicle changes no gameplay rules and never touches your saves.** Turn it off or on at any turn. It just skips the turns it was off.

## Installation

On Steam, **subscribe on the Steam Workshop**. Steam downloads and updates the mod for you. Non-Steam players can install the zip by hand.

### Option A: Steam Workshop

1. Open the [Chronicle Workshop page](https://steamcommunity.com/sharedfiles/filedetails/?id=3761407790) and click **Subscribe**.
2. Launch Civ 7 → **Additional Content / Mods** → enable **Chronicle**.

Steam keeps it up to date. To uninstall, **Unsubscribe**.

### Option B: manual install

1. Get the latest zip from [CivFanatics Downloads](https://forums.civfanatics.com/resources/chronicle-stats-graphs-hall-of-fame.32899/) or this repo's release package.
2. Locate your Civ 7 mods folder:
   - **macOS:** `~/Library/Application Support/Civilization VII/Mods/`
   - **Windows:** `%LOCALAPPDATA%\Firaxis Games\Sid Meier's Civilization VII\Mods\`
3. Copy the entire `ozq-chronicle` folder into that `Mods` folder.
4. Launch Civ 7 → **Additional Content / Mods** → enable **Chronicle**.

To uninstall, disable it in the Mods menu or delete the `ozq-chronicle` folder.

> **Don't mix install paths.** A Workshop subscription and a hand-copied `Mods/` folder share the same mod id and conflict. Pick one.

## What it does

Open a full-screen stats overlay from:

- The **Chronicle button on the top button bar**, at the top of the screen beside Resources, Great Works, and Legacies. It opens Chronicle without pausing the game. Turn it off in settings.
- **F2** any turn while the map is focused. Rebind under Options → Accessibility → Keyboard + Mouse.
- The **pause menu** on any turn. Chronicle leaves the pause menu open behind it. Turn it off in settings.
- The **end-of-game results screen**. Accessibility hotkeys including F2 do not fire there, same as the base game.

Open **Hall of Fame** from the Main Menu or from the Chronicle overlay. It lists every campaign Chronicle has tracked: win/loss record, per-leader and per-civilization stats, game history, and high-score / fastest-finish boards. Open any past game for Chronicle graphs from the log. On the History tab, **Manage** shows how much space each game takes, and lets you export or delete recorded games, or reset the whole Hall of Fame. Only Chronicle's own stats are cleared. Your save files are never touched. Play on differently from an earlier save and the new **fork** is kept as its own game. The **Triumphs** tab shows all 90 triumphs by Age and attribute, which ones you have completed, and the campaigns you earned them in. Click a triumph to see what it requires.

### Languages

Full UI in **English**, **Simplified Chinese** / 简体中文, and **Traditional Chinese** / 繁體中文. The Add-Ons menu name and description match. Dynamic game names such as Ages, leaders, unit types, and victory paths use the game's own translations.

### Two views of most stats

Most charts have a **Trends** line for how the stat moved turn by turn and a **Standings** bar for where every civ ranks right now. Toggle under the chart. Same data, two views.

A Trends line from Chronicle's log needs **3+ recorded turns**. A game logged from turn 1 shows from turn 2. A Standings bar needs only the current turn, so Standings can appear before Trends on a freshly enabled game.

By-type breakdowns are current snapshots with a single view. World settlement leaderboards also have a single view, a bar race through the turns. Population Share and the religion charts keep full Trends ⇄ Standings.

### Leaders mode

Switch the Chronicle header from **Charts** to **Leaders** (key **L**; **C** for Charts) to see every leader's value and rank on every stat. Pick a leader in the column on the left for a dashboard of their stats, or turn on **Compare** to put several leaders side by side. Click a leader or stat header in Compare to sort. Each leader shows the civ they played in the Age of the turn you're viewing. The category buttons become stat-group filters. Works in live games and in Hall of Fame Game Details, and your setup is kept while the game runs.

### Relations mode

Switch the header to **Relations** (key **R**) to see how the leaders stood with each other at any turn: a ring of leaders, with a line for each pair at war, allied, or friendly or hostile to some degree. Click a leader to light their lines and open one band per rival across the whole timeline, colored by their standing turn by turn. Scrub or play the timeline to watch it change. **Civs you haven't met** applies here too. Works in live games and in Hall of Fame Game Details. Chronicle records relations from version 0.53.0 on, and earlier turns show a note instead.

### Map mode

Switch the header to **Map** (key **M**) to replay the whole map turn by turn: terrain, rivers, every civ's territory and borders, settlements and their names, capitals, wonders and natural wonders, with the game's own icons. Use the buttons or **1–8**: toggle names, events (event texts and disasters) and geography (resources, river and volcano names, Distant Lands); color the map by owner, by religion, by the top 10 settlements in a stat, or by relations; and reveal the map. Under owner colors, a city-state with a suzerain takes a lighter shade of its suzerain's color. Under relations, each rival's territory takes the color of its standing with one leader, the one picked in Relations mode or else you. Click a territory to follow its leader. Event texts mark what happened each turn where it happened: settlements founded, taken or razed, towns becoming cities, capitals moving, wonders built, natural wonders discovered, religions founded, disasters, and each leader's new civ at an Age change. Hover any plot to see what's on it. Unexplored land stays dark until you reveal the map; mid-game, Reveal map is offered only while **Civs you haven't met** is set to Show. Works in live games and in Hall of Fame Game Details for games Chronicle mapped; a game Chronicle started mapping mid-way replays from that turn.

### Stats at any turn

Pick any turn Chronicle has logged and the whole overlay shows how every civ stood then: every Trends chart's crosshair, the Standings bars, the Leaders dashboard and Compare, and the map. Set the turn by dragging in a Trends plot, with the timeline under Leaders, Relations and Map modes, or with **; '**. The timeline has one band per Age, with a gold notch where each Age ended. A gold chip above the chart buttons shows the selected turn. Click it to return to Now. By-type breakdowns and the other World snapshot charts always show the current turn. World settlement leaderboards follow the selected turn.

**Play** the turns with the play button beside the turn chip or at the end of the timeline, or with **/**. Your game unfolds turn by turn: Trends lines grow, Standings become a bar-chart race, Leaders follow the timeline, and the map spreads with event texts rising over it. Pause stays on the turn shown. A button beside Play cycles three speeds, Slow, Normal and Fast, and **J K** step slower and faster. By-type breakdowns and the other World snapshot charts can't play. World settlement leaderboards play as bar races.

### Categories

- **Research:** Science, Culture, Technologies, Civics, and Great Works, plus per-citizen ratios.
- **Economy:** net Gold per turn, treasury, Gold per Citizen, Trade Routes, Production, Buildings and Improvements owned, Overbuilds, Wonders, and Great People.
- **Society:** Population, Food, Happiness, Influence, Urban Districts, urbanization, and Tourism.
- **Expansion:** Settlements Total, Cities vs Towns, Settlements Lost, and Settlement Cap.
- **Military:** Military Power, Units Killed and Lost, Units Owned, kills and losses by unit type, Settlements Conquered / Conquest %, Settlements Razed, and IPs Dispersed.
- **Victory:** Score and the four victory-path point totals: Cultural, Economic, Military, Scientific.
- **World:** Buildings, Improvements, and Districts by type, a board of every Wonder each civ owns, Settlement leaderboards, Population Share, Religion Spread, and Religion by Population.

### Details

- Every chart includes **all players**, including you. The base game's own charts hide the local player.
- **Hover** a line point for its exact value at that turn. **Click** a civ in the legend to hide or show its line.
- **Standings** are horizontal bars, leader names on the left, first place on top.
- **Hold and drag** in a Trends plot to scrub turns: a vertical crosshair snaps to the nearest logged turn, with dots on each visible series and a multi-civ value panel. The turn stays pinned when you let go and becomes the selected turn for the whole overlay. Click the value panel to clear it, or press **L** to open Leaders at that turn. Hover tooltips stay when you are not scrubbing.
- Stats the base game leaves empty are filled in: **Civics**, **net Gold per turn**, **Units Killed**, and **Units Lost**. Technologies and Civics **count Masteries**, not just base nodes.
- **Eliminated civs** drop out of current standings. Their Units Killed, Lost, and trained stay on the Military charts.
- Switch category and back and Chronicle returns to the chart you last had open there, in the Trends or Standings view you picked for it. It resets when you close Chronicle.
- Trend lines start where the data begins and stop at the last real point.
- Trends charts run Ages end to end, with a faint line at each Age boundary.
- Charts with no data are **hidden automatically**. An Antiquity game will not show empty Tourism or Great People charts.
- Colors too dark to read are brightened. Near-identical civ colors are nudged apart.
- With a colorblind mode set in the game's Accessibility options, Chronicle's own colors switch to sets chosen for that mode: Relations states, religions with a hidden founder, and the Age bands. Civ colors stay as the game gives them.

### Fog of war and settings

**Unmet-civs fog** is the **Civs you haven't met** setting. On a **live mid-game** open,
Chronicle can hide civs you have not met. No line, bar, legend entry, tooltip, by-type column, or
settlement-board row. Captions say how many civs are withheld, for example `3 civs not yet met`.
Settlement boards filter by **plot discovery**, not owner-met. Religions founded by unmet civs are
hidden. You are always fully visible. It has four levels:

- **Show**: no fog.
- **Anonymous**: unmet civs stay in every chart as Unmet A, Unmet B… in muted colors, with no civ
  name or portrait. Each keeps its letter and color for the whole game. Their religions show as
  Unknown A, Unknown B…, and their settlements as Unknown A1, Unknown A2…. The World charts show
  every civ's settlements, even ones you have not seen; a met civ's unseen ones are named after
  its leader (Augustus 1, Augustus 2…).
- **Hide** (default): unmet civs are left out. Once you meet a civ, it shows at every turn.
- **Hide until met**: also leaves a civ out of the turns before you met it. This works for
  meetings Chronicle logged, so a civ met before this version shows as under Hide.

That fog is **off** for end-game results, Hall of Fame, and Game Details. Take *just one more
turn* and it returns. The per-turn log is never fogged, so post-game review still has the full
record.

**Unit vision fog** is the `settings.unitFog` setting. On Units Owned by Type, other civs only
count units you can currently see on the map. Your own army always counts in full, packs included. Separate
from unmet-civs fog.

**Settings** use one stored value in two places:

- Main Menu or pause → **Options → Add-ons → Chronicle**
- An **Options** button in every Chronicle / Hall of Fame / Game Details header

**Civs you haven't met**: Show, Anonymous, Hide (default) or Hide until met.
**Show opponent units outside your vision**: default off, so unit vision fog stays on.
**Show rivals' military power**: default on. Off, Military Power shows only your own during a game.
**Fill early turns from the game log**: default off. On, the game's own record fills this Age's
turns from before Chronicle started, drawn faded. Those turns are approximate.
**Show Chronicle button on the top button bar**: default on. Turning it off removes the button
right away, and the hotkey and the other buttons still open Chronicle.
**Show Chronicle button in the pause menu**: default on. Same: off removes it right away.
Hotkey rebinding is on Chronicle's own Options panel only, not Add-ons.

### Keyboard navigation

While Chronicle or Game Details is open:

- **1–7:** jump category. On Hall of Fame, **1–6** jump tabs.
- **- =:** previous / next category. Same keys step Hall of Fame tabs.
- **[ ]:** previous / next chart.
- **, .:** Trends / Standings, or prev / next page on multi-page bars.
- **; ':** previous / next logged turn.
- **/:** play / pause the turns.
- **J K:** slower / faster playback.
- **H:** open or close Hall of Fame from live Chronicle.
- **O:** open or close Options.
- **C / L / R / M:** switch to Charts / Leaders / Relations / Map. Press the same key again to go back to the view you came from.
- In Leaders mode: **1–7** toggle a stat group, **S** all stat groups, **G** group stats, **V** Dashboard / Compare, **A** all leaders in Compare, **[ ]** previous / next leader on the dashboard.
- In Map mode: **1–8** pick or toggle a map layer.
- **Escape:** close the topmost overlay.

Rebind under **Options** in the overlay header. Number keys **1–8** stay fixed. A short footer hint shows the current binds.

These keys belong to Chronicle while it is open. Opened mid-game without pausing, Chronicle stops map lens, layer, and panel hotkeys from acting on the world underneath, including bindings other mods add.

### Export and restore games

To keep games outside Chronicle, open Hall of Fame → History → **Manage**, select games, then **Export**. **Delete** also offers **Export & Delete**, which removes the games only once the export file is written and checked. Chronicle writes one file, `chronicle-export-<number>.sqlite`, and shows its full path, with a button to copy it.

The file goes in the game's ModUserData folder, which uninstalling the game leaves alone:

- **macOS:** `~/Library/Application Support/Civilization VII/ModUserData/`
- **Windows:** `%LOCALAPPDATA%\Firaxis Games\Sid Meier's Civilization VII\ModUserData\`

If Chronicle can't find that folder, the file goes in the game's install folder instead, and Chronicle says that uninstalling removes it.

To bring games back, copy or move the file into the folder it came from, under the same name. Its games show up under History → **Restore**.

Chronicle also keeps a backup of your games in the same folder, in its own file, and offers to restore any that go missing from your history.

## Where the data comes from

Every Trends line and Standings bar reads **Chronicle's own per-turn log**. It is the only source that **spans Ages**, and it only knows turns Chronicle was actually running for.

The game keeps its own per-turn record of the **current Age**, including turns from before you enabled Chronicle, but it often skips turns. Turn on **Fill early turns from the game log** in settings and that record fills this Age's turns from before Chronicle's first, drawn faded. The caption under the chart names the turn where Chronicle's log begins. Wherever Chronicle has data, its own log is used.

Some of the game's stats are not quite the same thing. Its settlements count is what you *founded*, not what you currently *hold*, so a filled chart can step where the two meet.

**By-type breakdowns** span every Age Chronicle was running for. The game keeps only the current Age, so Chronicle banks each Age's tally as it ends. Captions name the Ages covered.

## Limitations

- **Cross-Age history exists only for Ages you played with Chronicle enabled.** Enable it before starting a game for the whole story. With **Fill early turns from the game log** on, the game's own record can fill in only the Age you are currently in.

## Compatibility

- Requires Civ 7 version 1.5.0 or later.
- Additive UI patch. It overwrites no base-game files and is unlikely to conflict with other mods.
- Requires the base game only. No dependencies.
- Chronicle stores its per-turn log under the community shared `modSettings` key. Same convention as Policy Yields Previews, City Hall, and Better Options Menu. Their settings are preserved when Chronicle reads and writes its own data.
- Updating from an older Chronicle migrates existing history into the shared key automatically on first launch.
- Stored games convert one way: an older Chronicle version shows them as empty.

## For mod developers: a Civ 7 `localStorage` bug

The Civ 7 UI engine, Coherent Gameface, has a **key-blind `localStorage.getItem`**: it returns the origin's **first key in sort order**, not the key you asked for. `localStorage.key(i)` is blind too. Only `setItem` and `removeItem` are correctly keyed.

If your UI mod runs in the game scope and reads `localStorage` by key:

- Whichever installed mod holds the **first-sorting key** answers *every* `getItem` in that shared origin. Your `getItem` may hand you another mod's value, including Chronicle's.
- There is no keyed-read fallback. Only the origin's first row is readable.
- The modding community's answer is to **share one key**, `modSettings`, with one sub-object per mod. Several popular settings mods already enforce this. Some clear the whole origin when they find a second key.
- Since 0.31.0 Chronicle follows the convention too. Data lives under `modSettings["ozq-chronicle"]`. Writes preserve every other mod's sub-object. The origin is never cleared unless reads are actually blocked, and even then Chronicle keeps a copy of the row it displaced.
- If your mod persists anything, put it under a `modSettings` sub-key rather than your own key. A private key both breaks other mods' reads and will likely be erased at the next boot.

This is an **engine bug**, not anything specific to Chronicle. It convincingly imitates data corruption, a size quota, or an engine freeze.

Reported to 2K Support as ticket #16348750, July 2026. Full public writeup with a minimal repro mod and UI.log evidence: [CivFanatics thread](https://forums.civfanatics.com/threads/ui-modding-localstorage-getitem-ignores-the-key-argument-and-always-returns-the-first-stored-keys-value-repro-inside-reported-to-2k-as-16348750.703995/). If you can reproduce it too, adding your findings there helps make the case for a fix.

## Feedback

Bug reports and suggestions are welcome. Please open an issue on the [GitHub repository](https://github.com/poiurewq/civ7-chronicle/issues).

## License

Copyright (c) 2026 ozq. Released under the GNU General Public License, version 3 only
(GPL-3.0-only). See [`LICENSE`](LICENSE). The bundled fflate code keeps its own MIT notice.
