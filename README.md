<h1 align="center">Forma 35</h1>

<p align="center">Take apart a pocket camera, change its finish and make a studio portrait of the model.</p>

<p align="center"><a href="https://djordje3002.github.io/Forma35/"><strong>Open the 3D camera ↗</strong></a> &nbsp; · &nbsp; Three.js · Product design · PNG export</p>

[![Oat Forma 35 with a ribbed grip, a red shutter button and a coated glass lens](https://github.com/user-attachments/assets/fa16cbb4-ae1c-4ca6-9485-604bfc36a9ce)](https://djordje3002.github.io/Forma35/)

## Look down the optical axis

In **Anatomy**, turn the camera sideways and separate the lens. Five groups slide apart along the same axis. Turn it back toward you to see why the rings line up when the lens closes.

The F35 is a fictional camera. Code generates the body, labels, glass highlights and studio setup. The photo booth captures the model locally without using your webcam.

## Take a look around

1. **Overview** — drag the body to inspect the grip, shutter, hot shoe and film door. Switch between Oat, Graphite and Persimmon to change the casing, accents and studio backdrop.
2. **Anatomy** — turn the lens sideways and pull the separation slider. The mount, focus barrel, iris, objective and retaining ring travel along the optical axis.
3. **Specs** — rotate to the rear to see the exposure counter and the door. The listed specifications describe a fictional camera.
4. **Photo booth** — compose a still with the selected finish. Press the shutter, check the result and choose **Save PNG** or **Retake**. This captures the rendered object locally. It never requests access to a webcam.

![Graphite finish with all five mechanical groups separated on a lilac background](https://github.com/user-attachments/assets/996561fa-8e94-4552-acb7-ae3fb2ee2988)

## Interaction guide

| Action | Pointer or touch | Keyboard |
| --- | --- | --- |
| Change view | Top navigation, lower-right arrow or mouse wheel | ↑ / ↓ |
| Turn the model | Drag horizontally or vertically | ← / → |
| Reset pose | Double-click the stage or press Drag to spin | R |
| Adjust exploded view | Drag the Anatomy slider | Focus the slider and use the arrow keys |
| Leave the photo booth | Close button | Escape |

The layout moves the model above the controls on phones. If reduced motion is enabled, view changes skip the spin and the idle animation stops.

## Run locally

```sh
git clone https://github.com/Djordje3002/Forma35.git
cd Forma35
python3 -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000) with WebGL 2 and hardware acceleration enabled. There are no API keys, package installs or external model downloads. GitHub Pages publishes the repository root on `main`.

## Under the hood

- **Modeling.** Rounded boxes, cylinders, toruses and a curved lens form the assembly. Instanced meshes repeat the grip ridges, diffuser ribs and dial knurling.
- **Materials.** A filtered room environment and three directional lights reflect off the steel and plastic. Canvas textures supply the lettering, front ring and lens reflections.
- **Motion.** A parent group handles rotation, while each optical component moves in the camera's local coordinates. Exponential interpolation smooths changes between poses.
- **Photo export.** The shutter renders one frame, composites it onto a branded canvas and generates the PNG in browser memory.

| File | Role |
| --- | --- |
| `index.html` | View navigation, color buttons, slider and capture dialog |
| `camera.js` | Geometry, material presets, input, animation and image export |
| `style.css` | Responsive studio layout and typography |
| `mark.svg` | Forma mark and favicon |
| `three.min.js` | Bundled Three.js r188, RoundedBoxGeometry and RoomEnvironment |
| `manrope.woff2` | Local variable font |

To add a finish, extend the `finishes` array and add the matching button to `#colors`. Check the label contrast in every view and export a portrait in both landscape and portrait orientation.

## Credits

Created for [Djordje3002](https://github.com/Djordje3002). The WebGL renderer uses [Three.js](https://threejs.org/) and the interface uses Manrope. The [third-party notices](THIRD-PARTY.txt) contain their license terms. Screenshots were captured from the live demo.

[Open the 3D camera ↗](https://djordje3002.github.io/Forma35/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
