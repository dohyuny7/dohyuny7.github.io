![B26 CFD geometry with the two radiator porous regions in gold](figures/geometry-radiators.png)

# Radiator Porous-Media Model

**Berkeley Formula Racing - B26 - Simcenter STAR-CCM+**
Darcy-Forchheimer porous region, Π = 5.70 kg/m⁴, built from wind tunnel pressure-drop data

Our car runs two KTM 450 SX-F radiators, one on each side of the driver. Until this season, the team's full-car CFD left them out entirely. Modeling the real core geometry isn't practical (every fin and tube would have to be meshed), so the standard approach is to replace the radiator with a porous region: a block of cells that applies the same pressure loss the real core does, without resolving any of its internal geometry. That only works if the resistance coefficients come from real measurements, and nobody on the team had them.

## Where the data came from

The pressure-drop data comes from an ME 103 wind tunnel study a group of students ran in Fall 2024. I wasn't part of the testing. My part started once their report was done: going through their data, deciding which of it to use, converting it into coefficients STAR-CCM+ could take, and building the porous region into our full-car model. The tunnel photos and plots on this page are from their report.

Their setup mounted an 11" by 4.5" section of the radiator core in the 10" by 12" wind tunnel in Hesse Hall. They measured total pressure in front of and behind the core with a pitot tube and an inclined manometer, sweeping tunnel speed from about 4 to 20 m/s. They repeated the sweep at three pitot heights (15⅝", 13⅝" and 11") and at four radiator angles (±10° and ±15°), then fit each sweep to

ΔP = A·u + B·u²

where the linear A term is the viscous (Darcy) loss and the quadratic B term is the inertial (Forchheimer) loss.

![Hesse Hall wind tunnel with the radiator mounted in the test section](figures/tunnel-setup.jpg)
![Radiator core in the test section, pitot tube at the outlet](figures/radiator-in-tunnel.jpg)

## Choosing what to use

The fits are not all equally trustworthy, and a big part of the work was deciding which numbers to carry into the model.

![Uncertainty in the Forchheimer coefficient vs tunnel speed, 0° at three heights](figures/forchheimer-uncertainty.png "right")

The A values are scattered across trials, and three of the seven come out negative, which has no physical meaning for a resistance. The report attributes this to a systematic error in the setup. The manometer resolution is 0.02 inH₂O, which works out to about 7 Pa of uncertainty on each pressure drop, and at the low end of the sweep that is most of the reading. The report's uncertainty plot shows the same effect on the inertial coefficient: the error in f is above 20 at 4 m/s and drops to around 2 by 15 m/s. The viscous term also only dominates at very low Reynolds number, far below anything the car sees on track. So I set the viscous coefficient to zero and kept only the inertial term.

For the inertial term, I used the 0° fit at the middle pitot height (13⅝"), B = 0.298 Pa·s²/m². The top position sits closest to the unsealed gap between the radiator and the tunnel wall, which the report flags as a source of disturbance, and its B is 30 to 50% higher than the other two heights. The second plot below is the angle sweep, which shows how much the loss also depends on mounting angle. That comes up again under limitations.

![Pressure drop vs speed at three pitot heights, 0°](figures/dp-vs-u-heights.png)
![Pressure drop vs speed at ±10° and ±15°, 11 in height](figures/dp-vs-u-angles.png)

## Converting to STAR-CCM+ inputs

STAR-CCM+ defines porous resistance per unit length of flow path:

ΔP / L = Π<sub>i</sub>·u² + Π<sub>v</sub>·u

So the measured coefficient has to be divided by the core thickness. With a core about 52 mm deep:

| Input | Value |
|---|---|
| Inertial resistance Π<sub>i</sub> | 0.298 / 0.0523 = 5.70 kg/m⁴ |
| Viscous resistance Π<sub>v</sub> | 0 |

I then added each radiator to the full-car model as a porous region with these coefficients. There's no duct or enclosure on the car: each radiator stands upright in open air on top of the undertray, beside the chassis just ahead of the rear tire.

## Result

To see what the radiators actually change, I ran the B26 straight-line case twice with identical geometry and mesh settings, once with the porous regions and once without. Both are half-car runs with a symmetry plane at 15 m/s, with the ground moving at freestream speed, the wheels as rotating walls, 10 prism layers at y+ < 1, and forces averaged over the last 100 iterations, so the forces below are for half the car and one radiator. Downforce is positive. The "wheels and other" row is everything not listed, mostly the wheels and suspension, which make a little lift.

| | No radiator | Radiator | Change |
|---|---|---|---|
| Front wing | 87.9 N | 87.7 N | −0.3% |
| Rear wing | 92.4 N | 94.1 N | +1.8% |
| Undertray | 30.9 N | 34.6 N | +12% |
| Body | 11.7 N | 13.7 N | +17% |
| Wheels and other | −15.0 N | −15.0 N | 0 |
| **Total downforce** | **207.9 N** | **215.1 N** | **+3.5%** |
| Total drag | 95.0 N | 95.2 N | +0.2% |

Doubled to full car, ClA goes from 3.02 to 3.12. These two runs are a matched pair, separate from the straight-line baseline on the [cornering page](../cornering-cfd/) (ClA 3.10), so compare the change within each page rather than absolute values across pages. The center of pressure moves back by about a centimeter (0.78 to 0.79 m behind the front axle), and the radiator passes 0.4 kg/s of air with a 30 Pa pressure drop across the core.

This was not what I expected. An earlier with/without comparison, made before the geometry was matched, put the effect mostly on the rear wing at around 15%. With matched runs the rear wing moves by less than 2%. The radiators add about 3.5% to total downforce and almost nothing to the reported drag, and most of the gain is on the undertray and body.

A side slice through the radiator plane (y = −0.55 m) shows the core as a vertical band ahead of the rear tire, with slower air behind it and a larger low-speed wake behind the tire:

![Side velocity slice at y = −0.55 m, no radiator](figures/velocity-side-no-radiator.jpg)
![Side velocity slice at y = −0.55 m, with radiator](figures/velocity-side-radiator.jpg)

Looking from behind at x = 1.10 m, the slice cuts straight through the radiators. Air coming through the core is clearly slower than the freestream, and the vortex structure beside the chassis shifts:

![Rear velocity slice at x = 1.10 m, no radiator](figures/velocity-rear-no-radiator.jpg)
![Rear velocity slice at x = 1.10 m, with radiator](figures/velocity-rear-radiator.jpg)

From above at z = 0.25 m, the main difference is downstream: the wake outboard of each rear tire grows and gets slower.

![Top velocity slice at z = 0.25 m, no radiator](figures/velocity-top-no-radiator.jpg)
![Top velocity slice at z = 0.25 m, with radiator](figures/velocity-top-radiator.jpg)

My best guess for the undertray gain is that the core blocks part of the flow over the top of the undertray and raises the pressure on it just upstream of the radiator. With no duct, the rest of the air can spill around the core instead. I haven't confirmed that with a pressure plot of the floor yet.

The model is now the team's standard cooling boundary condition for full-car runs.

## Limitations

The test was cold flow only: room-temperature air through a core with no coolant running. On the car, hot coolant heats the air as it passes through, which changes its density and viscosity. None of that is in this model.

The biggest open question is which velocity the fit uses. The report's u is the tunnel speed, while STAR-CCM+ expects the speed through the core face. The core covered only about 41% of the test section, and with no seals some air went around it instead of through it, so the two speeds can differ a lot and the resistance may be well off, not just a little low. A quick check points the same way: B corresponds to a loss coefficient K = 2B/ρ ≈ 0.49, which is low for a finned radiator core. I want to compare against a published core curve before putting much weight on the +3.5%.

The angled runs (all at the 11" height) show B ranging from 0.153 to 0.421 Pa·s²/m² across ±15°, so the loss depends a lot on how the radiator sits relative to the incoming flow. The model uses the 0° value regardless of the radiator's actual mounting angle on the car.

The drag total only sums forces on solid walls. The porous region takes momentum out of the air without being a wall, so its own resistance may not be in that number at all, which would explain why drag barely moves. A hand estimate puts a size on it: the core passes 0.4 kg/s at about 10 m/s through the face, which means a face area near 0.033 m², and 30 Pa across that is roughly 1 N per radiator, about 1% of the half-car drag. That only holds for this coefficient, which the paragraph above says may be off. A harder upper bound is a fully blocked core acting as a flat plate in 15 m/s air: ½ · 1.225 · 15² · 0.033 ≈ 4.5 N per radiator, about 5% of half-car drag. So the radiators add somewhere between almost nothing and about 5% to drag, and I can't narrow that until the coefficient is checked. I also still need to compare the 0.033 m² against the core face area in CAD.

I also haven't run the porous region on its own in a duct to check that it reproduces the measured ΔP vs u curve. That would be the quickest way to rule out a setup error on the CFD side. Past that, the real validation would be pressure taps on either side of the radiator on the car itself, which would also cover the hot-coolant case.
