# Where the Baize Ends

**[Play it now](https://muhammadyahya786scholar-glitch.github.io/gaze-the-maze/)**, free, in your browser, on a computer or a phone.

[![Where the Baize Ends](share.jpg)](https://muhammadyahya786scholar-glitch.github.io/gaze-the-maze/)

You're about an inch tall, and the best player in the building is trying to pot you. Cross a snooker table that has a whole world living on it: rain, chalk storms, snow, raffle-ticket blossom and a power cut. Then the table breaks.

| Rain on the Green | The lightning storm | The turning room |
|---|---|---|
| ![](docs/rain.jpg) | ![](docs/storm.jpg) | ![](docs/upside-down.jpg) |

- Six chapters, two characters, fully voiced
- A table that tilts, breaks apart and turns upside down
- Original music for every chapter and every course

## Controls

| Action | Keyboard and mouse | Phone |
|---|---|---|
| Move | WASD or arrows | Left thumb |
| Dash | Space or Shift | Dash |
| Jump and fly (courses) | Space, hold to fly | Jump, hold to fly |
| Ward, or throw your hand (courses) | E or click | Ward / Hand |
| Hit | F or right click | Hit |
| Soul powers | Q and R | The two small buttons |
| Lightning storm | T | Storm |
| Become the ball | X | Ball |
| Pause | Esc or P | Pause |

On a phone you can change the button size or swap sides from Pause. For full screen on an iPhone, use Share, then Add to Home Screen.

## Run it yourself

```sh
./build.sh
python3 -m http.server 8000
```

Then open http://localhost:8000. It needs a local server because the browser won't load the music and voices from a plain file.

## What's inside

| Path | What it is |
|---|---|
| `src/10_story.js` | Every line of dialogue |
| `src/20_world.js`, `src/30_level.js` | The world, characters and chapters |
| `src/40_game.js` | Rules, sound, menus and controls |
| `src/50_break.js` | Tilting, the broken table and the turning room |
| `src/60_skills.js`, `src/70_flow.js` | Abilities, enemies, pace and the storm |
| `m/`, `v/` | Music and recorded voices |

## Credits

Game idea and direction: [muhammadyahya786scholar-glitch](https://github.com/muhammadyahya786scholar-glitch). Built with Claude.

Made with [three.js](https://threejs.org) (MIT), voices from [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0), instrument sounds from [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins, and the Londrina Solid and Itim fonts (SIL Open Font License).
