![Streamlines around the B26 in the skidpad simulation, colored by relative velocity](figures/streamlines-hero.png)

# Cornering CFD Setup

**Berkeley Formula Racing - B26 - Simcenter STAR-CCM+**
Full-car steady RANS (k-ω SST) in a rotating reference frame, 8.5 m skidpad radius at 10.18 m/s, 131M cells

Most of the team's CFD is straight-line, but the car spends much of a lap cornering, and our own track testing already showed the flow changes there: on the B26 rear wing, [tufts near the endplates stayed attached on the straights but separated in corners](../aero-validation/index.html), which a straight-line simulation has no way to predict. So we built a steady-state skidpad simulation to answer the obvious questions: how much downforce does the car actually keep mid-corner, where does it lose it, and does the aero balance move?

The vehicle dynamics side meant turning lap sim data into steering, roll, slip and camber on the CFD model. I did the mesh refinement and a lot of the debugging needed to get the full-car case running and converging, and the B26 baseline run in the results section is mine. The diagrams on this page come from the team's setup guide. The setup is now the team's standard template for cornering runs.

## Turning a corner in a steady solver

![Curved fluid domain, left turn, car placed 8.5 m from the turn center](figures/domain-layout.png "right")

A car on a skidpad is only steady from its own point of view; from the ground, it's driving in a circle. The usual trick is to solve the flow in a reference frame that rotates with the car, so the car sits still and the air and ground move past it on curved paths.

The angular velocity comes straight from the corner: ω = V/R = 10.179 / 8.5 = 1.1975 rad/s. We used an 8.5 m radius to match the team's lap simulation, with a vehicle speed of 10.179 m/s. The whole region solves in that rotating frame, but the inlet, top, side walls and ground stay stationary in the lab frame. The inlet is set to zero velocity in the lab frame, so in the rotating frame the air arrives at R·ω automatically, and the ground moves relative to the car the way the real track does. The top and side walls are slip walls.

The fluid domain is a curved sector, 25 m in outer diameter and 8 m tall, with the car's CG placed 8.5 m from the turn center. The inlet and outlet angles scale with wheelbase over radius, so the domain follows the arc the car is driving instead of a straight wind tunnel. A wake refinement zone follows the same arc: 2.5 m wide at the inlet, opening to 10 m at the outlet, and 4.5 m tall.

Unlike our straight-line runs, this one can't use a symmetry plane. A turning car isn't left-right symmetric, so the whole car gets meshed.

## Putting the car in a corner

![Steering angles applied, top view](figures/steering-top-view.png)

The car also has to look like it's cornering. We applied each part of the vehicle attitude separately, using vehicle dynamics data from the team's lap sim:

| Input | How it's applied |
|---|---|
| Steering | 15.17° outside wheel, 17.64° inside (the inside wheel turns more) |
| Body roll | About the roll axis between the front and rear roll centers, rolling away from the turn center |
| Vehicle slip angle (β) | About the CG, nose pointing into the corner |
| Camber | Per wheel, in a local coordinate system on each wheel. On the front wheels it's applied after steering |

The lap sim data is for a right turn and the simulation is a left turn, so every inside/outside value gets mirrored before it goes in.

## Mesh and solver

The template uses a 30 mm base size. My B26 baseline ran at 40 mm, which still came out to 131 million cells for the full car. The wall mesh has 10 prism layers at y+ < 1. Physics is steady, constant density, k-ω SST, with the coupled implicit solver at a relaxation of 0.3. The run stops when total aero downforce settles to within 0.01 N between its max and min over the last 100 iterations, and reported forces are the average over those 100; the guide recommends budgeting 2,500 to 3,000 iterations.

## B26 results

To see what cornering costs, I compared this run against the B26 straight-line baseline at the same 40 mm base size. The two run at different speeds (15 m/s straight, 10.179 m/s in the corner), so I compared ClA instead of raw force, using ρ = 1.225 kg/m³. The straight-line run is half-car with a symmetry plane, so its values are doubled here. Downforce is positive throughout. "Wheels and other" is everything not listed, mostly the wheels and suspension, which make a little lift.

| Component | ClA, straight | ClA, corner | Retained |
|---|---|---|---|
| Front wing | 1.25 | 1.09 | 87% |
| Rear wing | 1.18 | 1.17 | 99% |
| Undertray | 0.63 | 0.50 | 79% |
| Body | 0.25 | 0.18 | 71% |
| Wheels and other | −0.21 | −0.19 | |
| **Full car** | **3.10** | **2.75** | **89%** |

CdA drops from 1.33 to 1.23 over the same comparison, and the center of pressure moves forward by about 2 cm, from 0.75 m to 0.73 m behind the front axle.

The car keeps about 89% of its straight-line downforce coefficient mid-corner. The surprise is where the loss comes from. The rear wing barely notices the corner, while the undertray loses about a fifth of its downforce and the front wing about an eighth.

![Underside surface pressure in the corner](figures/cp-bottom.png)

The underside view shows part of why. The low-pressure region under the undertray is smaller than in the straight-line case, which lines up with the 79% retention.

![Whisker and body surface pressure in the corner](figures/whisker-iso.png "right")

The whisker, the small winglet on the side of the nose, also loses effectiveness in the corner.

The rear wing keeps its coefficient, but the flow around it isn't clean. A rear-view slice shows a separation bubble just inside the right endplate, and a side slice shows separation at the center of the wing, caused by blockage from the swan neck mounts and endplates:

![Rear-view velocity slice, separation inside the right endplate](figures/velocity-rear-slice.png)
![Side velocity slice, separation at the center of the rear wing](figures/velocity-side-slice.png)

Separation near the endplate is consistent with what the tufts showed on track. I haven't done a direct comparison yet, though: the tuft footage and this simulation aren't at a matched corner and speed.

## Limitations

The refinement zones are mostly hand-drawn splines from our first attempts. They work, but nobody has checked how sensitive the result is to their size and shape. The domain is also half the size recommended in the reference we based it on, chosen to keep the cell count manageable. Both need a proper sensitivity study before the absolute numbers carry much weight. The straight-line comparison isn't perfectly like-for-like either: the two runs share a base mesh size but use different domains, and one is half-car with a symmetry plane.

Skidpad is also the corner where aero matters least. At 10.179 m/s, a full-car ClA of 2.75 is only about 175 N of downforce. The faster corners on the endurance track are where these losses cost the most, so those radii are the ones to run next.

This is one radius at one speed, with one set of vehicle attitude values, and those values come from the B25 lap sim data applied to B26 geometry. Real corners vary, and a steady solver can't capture corner entry or exit.

## What's next

The goal is an aero package that loses as little downforce as possible in corners. The next step is running the same setup at other radii and speeds. On the design side, the front wing and undertray are where I'd look first, since that's where most of the loss is.
