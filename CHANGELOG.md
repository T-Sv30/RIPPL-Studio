# Changelog

## Unreleased

### Changes
- **Premium rendering** (System › Performance, on by default). The picture is now drawn at full screen resolution with sharper color (Super High color detail), finer bloom, sunrays and glow, and bicubic filtering, so fine wisps stay crisp as they swirl instead of slowly blurring. Lighting is smooth and rounded instead of faintly blocky, and dark gradients no longer show bands. Battery saver and live wallpapers skip it, and adaptive quality still steps down if frames run slow.

## 1.0.11

### Changes
- **Exposure and Soft highlights** (Effects › Tone). Exposure turns the whole picture down or up. Soft highlights, on by default, rolls the brightest parts off gently so they keep their color instead of burning out to flat white.

### Fixes
- **Presets no longer get too bright.** Color, glow, bloom and flare all add up, so many presets, and colors that change over time, quickly burned out to white. Bright areas now keep their color, and color stops getting brighter once a spot is white-hot, however much you paint over it.
- **No more white-out with long-lasting color.** With Fade time turned up (or set to Never), or on presets whose color lingers (Classic Ink, Honey Drip, Lava Flow, Frost and others), painting kept piling color on top of color until the screen turned solid white or harsh cyan. Color now stops getting brighter once it is at full strength, so new strokes mix with and replace old paint instead. Fades of up to 3 seconds, including Default, look exactly as before.

## 1.0.10

### Changes
- **A different look every time you open the app.** RIPPL Studio now starts on a random built-in preset, never the same one twice in a row, and briefly shows its name. Turn off System › App › Random look at start to reopen your last preset instead. The live wallpaper keeps the look you set.
- **The preset gallery is grouped** into Originals, Classic, Water, Fire, Air and sky, Earth and Space, with a row of buttons at the top that jumps to each group.
- **Thirty-six new built-in presets.**
  - **The Classic pack**, made only from the settings of the original fluid simulation RIPPL Studio grew from, in full-spectrum color on black: **Classic Silk** (slow ribbons that linger), **Classic Neon** (thin strokes that burn bright and vanish), **Classic Ink** (flat color that stays for most of a minute), **Classic Storm** (keeps churning long after you let go) and **Classic Haze** (big soft clouds under shafts of light).
  - **Smoke** (grey wisps that rise and thin out), **Calm Water** (a glassy pond where raindrops ring outward and light catches the ripples) and **Wildfire** (flames that leap from your finger, burning white-hot to red and smoke, throwing sparks).
  - **Water:** Ocean Waves, Waterfall, Maelstrom, Lagoon, Steam, Morning Mist, Frost, Snowfall, Monsoon and Bioluminescent Tide.
  - **Fire:** Lava Flow, Embers, Candlelight, Volcano, Sunspot and Blue Flame.
  - **Air and sky:** Northern Sky, Twister, Electric Arc, Cumulus and Sandstorm.
  - **Earth:** Crystal Cave, Toxic Waste, Oil Slick, Honey Drip and Forest Spores.
  - **Space:** Event Horizon and Star Nursery.

## 1.0.9

### Changes
- **Record video** (System › Capture): records 5, 10 or 15 seconds of the fluid while you paint, with every filter, echo and particle, and none of the controls. A soft motion blur keeps fast swirls smooth (it can be switched off). Videos save to your gallery in the app (Movies › RIPPL Studio), open the share sheet on iPhone, and download in other browsers.
- **Type into the fluid** (Layers › Text): the keyboard comes up and every letter you type splashes into the fluid in its own color, typewriter style, then swirls away. Enter starts a new line; Done, Back or Esc stops. On a computer the keys type straight in while it is on.
- **Color can last as long as you like.** Physics › Fluid › Fade time now runs past 3 seconds up to a minute, and all the way up the color never fades, as in the original fluid simulation. Every preset and scene looks exactly as before.

### Fixes
- **The web version updates properly.** The offline copy could keep serving old app code after an update, mixed with the new page. Each file is now stored once, and the old copies are cleared.
- **Saved images match the screen.** Capture and Share now include screen filters (Pixelate, Invert, color grading, Film and the rest), motion echoes and particle trails.
- **Back closes search.** In a browser, Back now closes the settings search along with the controls, so reopening them shows the tabs.
- **Large files are refused at Import.** A file far bigger than any preset is turned away with a message instead of stalling the page.
- **No more seams with Wrap edges.** With Edges set to Wrap, Pull, Swirl, Attract, Repel and Vortex left a hard cross of straight lines half a screen from your finger, and large splats left a faint crease there. Effects now blend smoothly across the whole screen.

## 1.0.8

### Changes
- **Twelve new scenes** in Scene › Mode, each moving on its own:
  - **Northern Lights**: glowing curtains ripple and drift across the sky.
  - **Nebula**: soft clouds of color bloom among twinkling stars.
  - **Lotus**: two flowers of light trace their petals over and over.
  - **Pulsar**: a spinning star sweeps out spiral beams and pulses with shockwaves.
  - **Ink Drops**: drops of ink fall and unfurl into curling tendrils.
  - **Fireflies**: little lights drift and blink in the dark.
  - **Harmonograph**: a swinging pen draws looping curves that slowly die away, then starts anew.
  - **Twin Vortices**: two whirlpools circle each other and wind their colors together.
  - **Silk**: three ribbons braid around each other as they flow past.
  - **Rain on a Pond**: raindrops spread rings of ripples.
  - **Solar Flare**: a glowing sun throws arcs of fire that loop back to its surface.
  - **Blossoms**: flowers open one after another, each petal curling outward.

## 1.0.7

### Changes
- **Scrollbar in the controls**: long pages now show a scrollbar that stays visible on phones.
  Drag the thumb to scroll or tap the track to move a page. It hides while a slider is being
  dragged, so you can still see the fluid.
- **iPhone and iPad**: the web version now works properly in Safari.
  - Tilt and shake ask for the motion sensor at your first tap, as Safari requires, and tilting
    pours the fluid the right way (iPhones report gravity flipped compared with Android).
  - Sound reactive starts listening at your first tap when it was switched on before the app opened.
  - Save image opens the share sheet, so "Save Image" puts the picture in Photos.
  - Settings an iPhone can't use (haptic feedback, colors that follow the battery, Fullscreen)
    are hidden. In their place, Capture explains how to add RIPPL Studio to the Home Screen,
    where it opens full screen and works offline.
  - A proper Home Screen icon, no "Save image" menu on a long press, and no enlarged text in
    landscape.

## 1.0.6

### Changes
- New built-in preset **RGB Swirls**: fast, springy swirls that drift out from the middle and off
  the edges, glowing like glass and sweeping slowly through the rainbow. Tilt the phone to pour them
  to one side. A fresh install now opens with this look; a device that has already chosen a preset
  keeps it.

## 1.0.5

### Changes
- **Reacts to** (Scene tab): the fluid can follow the world beyond your fingers, in the app and
  on the live wallpaper.
  - **Sound reactive**: loudness stirs the fluid and brightens the glow, high notes brighten the
    particles, and a beat in the bass bursts and spins it. Nothing is recorded, and the microphone
    is released whenever the app is out of sight. On the live wallpaper it is only used if
    System > App > "Microphone on the live wallpaper" is on.
  - **Tilt sets gravity** and **Shake for a burst**: color pours toward the low side of the phone,
    and a firm shake sets off a splash.
  - **Follow the time of day** and **Lighter in light mode**: dawn and dusk warm the colors, night
    cools them; a paper-light background in light mode.
  - **Ripple when the screen wakes** and **Colors follow the battery**: a ring of color when the
    screen wakes or the charger goes in; a nearly flat battery warms the colors, charging pulls
    them toward green.
- Eight new built-in presets, each built around a different side of the engine: **Molten Gold**
  (thick liquid metal with wet highlights and depth), **Abyss** (glowing bubbles rising through
  deep water under shafts of light), **Mandala** (an eight-fold kaleidoscope that drifts through
  the palettes), **Storm Cell** (crackling icy plasma with sparks and a trembling screen),
  **Pixel Arcade** (chunky pixels and neon rainbow bursts that wrap around the screen),
  **Watercolor** (pigment bleeding into grainy paper with petals of dust), **Supernova** (bursts
  that cool from white-hot through red to a violet afterglow) and **Mercury** (heavy chrome blobs
  that mirror their surroundings and bounce off the edges).

## 1.0.4

### Changes
- **Live wallpaper on Android**: System > Capture > "Set as live wallpaper" puts the look on
  screen behind your home screen, moving, and it reacts to touch. It runs at 30 frames a second
  with adaptive quality to go easy on the battery, and stops drawing while it is covered.
- **Live desktop background on computers**: in a browser the same place offers "Use as a live
  desktop background", which makes a link to the current look for wallpaper apps that show web
  pages (for example Lively Wallpaper on Windows or Plash on a Mac).

## 1.0.3

### Changes
- **A new app icon**: a glowing swirl of blue and orange fluid replaces the droplet, on the home
  screen, in the browser and on the store listing.

## 1.0.2

### Changes
- The menu is now almost see-through, so the fluid stays visible behind it; text and controls
  sit on dark plates of their own to stay readable.
- A live theme: a band of light travels around the menu's border, and the same colors flow
  through sliders, switches and selected buttons. It stops when "reduce motion" is set on the device.
- **Change color with age** (Color > Palette): choose up to eight colors and the fluid shifts
  through them as it gets older, over a time you set from 1 to 30 seconds. **Saturation** sets
  how strong the colors are and **Change sharpness** how suddenly each one gives way to the next.
  The colors take the place of the palette while it is on, and are saved with presets.
- Particles now come from the fluid itself: each one is born where there is fluid, more of them
  where it is brighter, and none appear on an empty screen. Before, they appeared at random
  places whether or not any fluid was there.
- Particles fly like firework sparks: each one sets off the way the fluid is moving where it is
  born, is pushed outward from the center of the fluid, and gradually slows to a stop. Before,
  they were carried along by the fluid for their whole life.
- Two new particle settings under Movement: **Slow down** (how quickly particles lose their
  speed) and **Outward push** (how hard they are pushed away from the middle of the fluid).
- **Save this look** now always makes a new preset and leaves the ones already saved alone.
  There are 10 preset spaces; once they are full, saving (or duplicating, importing or starting a
  blank preset) asks which one to overwrite. Before, saving silently overwrote the selected preset.

## 1.0.1

### Fixes
- A device whose graphics can't run the simulation now gets a message explaining so, instead of
  a blank screen.
- A device that is already dropping frames is no longer given extra solver passes on top.
- The screen-sized buffers used by the screen filters are freed when the last filter is switched off.

## 1.0.0

The first release as an app.

### Features
- Android app (Capacitor shell around the WebGL engine), built and signed in GitHub Actions.
- New touch interface: a dock for the everyday actions and a bottom sheet with tabs for every
  setting, replacing the dat.GUI panel. On wide screens the sheet becomes a side panel.
- The sheet turns see-through while a slider moves, so the fluid stays visible.
- Preset gallery with a picture of each look; rename, duplicate, share, import and delete.
- Capture saves straight to the gallery in the app (Pictures/RIPPL Studio), at up to 1440p, and
  can be shared through the system share sheet.
- Haptic feedback, keep-screen-on, and a hide-the-controls mode that also hides the system bars.
- Device settings (performance, quality, image size) are now remembered between sessions.
- The web version installs to the home screen and works offline.
- Welcome screen on first launch, About and Privacy screens, new original app icon.
- Every setting has a short description (the ? button), and the settings can be searched.
- Phones start in Balanced mode: 60 frames a second with adaptive quality on.
- If the graphics keep resetting, the app restarts on safe settings, and stops restarting rather
  than looping if that doesn't help.
- Color sharpness is held to what the device's memory can carry.
- Adaptive quality waits longer before raising quality again when a raise didn't hold.

### Changes
- Controls that only matter when a feature is on (for example bloom intensity) are hidden until it is.
- The Android Back button closes the top-most thing first: dialog, hidden controls, then the sheet.
- Stricter content security policy (no inline styles); dat.GUI removed.

### Kept
- Every simulation setting, the keyboard shortcuts, and presets saved by earlier versions.
