# Radiator Porous-Media Model

**Berkeley Formula Racing - B26 - Simcenter STAR-CCM+**
Darcy-Forchheimer porous region, Π = 5.70 kg/m⁴, built from wind tunnel pressure-drop data

Our car runs two KTM 450 SX-F radiators, one on each side of the driver. Until this season, the team's full-car CFD left them out entirely. Modeling the real core geometry isn't practical (every fin and tube would have to be meshed), so the standard approach is to replace the radiator with a porous region: a block of cells that applies the same pressure loss the real core does, without resolving any of its internal geometry. That only works if the resistance coefficients come from real measurements, and nobody on the team had them.

## Where the data came from

The pressure-drop data comes from an ME 103 wind tunnel study run by my teammate Yankang Liu and four classmates in Fall 2024. I was not involved in the testing. My part started once their report was done: going through their data, deciding which of it to use, converting it into coefficients STAR-CCM+ could take, and building the porous region into our full-car model.

Their setup mounted an 11" by 4.5" section of the radiator core in the 10" by 12" wind tunnel in Hesse Hall. They measured total pressure in front of and behind the core with a pitot tube and an inclined manometer, sweeping tunnel speed from about 4 to 20 m/s. They repeated the sweep at three pitot heights (15⅝", 13⅝" and 11") and at four radiator angles (±10° and ±15°), then fit each sweep to

ΔP = A·u + B·u²

where the linear A term is the viscous (Darcy) loss and the quadratic B term is the inertial (Forchheimer) loss.

## Choosing what to use

The fits are not all equally trustworthy, and a big part of the work was deciding which numbers to carry into the model.

The A values are scattered across trials, and three of the seven come out negative, which has no physical meaning for a resistance. The report attributes this to a systematic error in the setup. The manometer resolution is 0.02 inH₂O, which works out to about 7 Pa of uncertainty on each pressure drop, and at the low end of the sweep that is most of the reading. The viscous term also only dominates at very low Reynolds number, far below anything the car sees on track. So I set the viscous coefficient to zero and kept only the inertial term.

For the inertial term, I used the 0° fit at the middle pitot height (13⅝"), B = 0.298 Pa·s²/m². The top position sits closest to the unsealed gap between the radiator and the tunnel wall, which the report flags as a source of disturbance, and its B is 30 to 50% higher than the other two heights.

## Converting to STAR-CCM+ inputs

STAR-CCM+ defines porous resistance per unit length of flow path:

ΔP / L = Π<sub>i</sub>·u² + Π<sub>v</sub>·u

So the measured coefficient has to be divided by the core thickness. With a core about 52 mm deep:

| Input | Value |
|---|---|
| Inertial resistance Π<sub>i</sub> | 0.298 / 0.0523 = 5.70 kg/m⁴ |
| Viscous resistance Π<sub>v</sub> | 0 |

I then modeled each radiator as a porous region with these coefficients in the full-car model, in place of the empty sidepod it had before.

<!-- TODO: once the with/without pair is rerun on identical geometry, add:
- a "## Result" section with the rear wing / total DF and drag delta (half-car or full-car, reference velocity)
- one or two scenes: velocity through the sidepod with and without the porous region
Resume figure was "an estimated 15% rear-wing downforce underprediction"; replace with the fresh number. -->

The model is now the team's standard cooling boundary condition for full-car runs.

## Limitations

The test was cold flow only: room-temperature air through a core with no coolant running. On the car, hot coolant heats the air as it passes through, which changes its density and viscosity. None of that is in this model.

There were no seals between the radiator and the tunnel walls, so some air went around the core instead of through it. That probably makes the measured resistance read a little low.

The angled runs show B ranging from 0.153 to 0.421 Pa·s²/m² across ±15°, so the loss depends a lot on how the radiator sits relative to the incoming flow. The model uses the 0° value regardless of the radiator's actual mounting angle in the sidepod.

I also haven't run the porous region on its own in a duct to check that it reproduces the measured ΔP vs u curve. That would be the quickest way to rule out a setup error on the CFD side. Past that, the real validation would be pressure taps on either side of the radiator on the car itself, which would also cover the hot-coolant case.
