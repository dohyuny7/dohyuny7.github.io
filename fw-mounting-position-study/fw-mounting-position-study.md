![The B26 nose and undertray at the track](figures/car-nose-photo.jpg)

# Front Wing Mounting Height Study

**Berkeley Formula Racing - B26 - Simcenter STAR-CCM+**
Half-car RANS at 20 m/s, 37M cells - 7 mounting positions at 0.125" spacing - moving ground at freestream speed, wheels as rotating walls, 10 prism layers at y+ < 1, forces averaged over the last 100 iterations

![B26 surface pressure, CFD overview](figures/carview-cp-top-front-right.png "right")

The B26 front wing bolts to the nose through a hole pattern giving seven fixed installation heights, +/-0.375" from baseline. The general rule that a lower ground-effect dependent element is better does not exactly hold true. Beyond a certain point, the undertray starts losing more downforce than the front wing gains. There is also a hard mechanical floor, since running the wing too low risks it scraping the ground during corner entry. That floor comes from the clearance in our CAD model. I ran all seven positions in CFD to find where those two limits actually land.

## What the sweep shows

Half-car forces at 20 m/s, downforce positive, center of pressure (CoP) as a percentage of wheelbase behind the front axle:

| Position | Front wing | Undertray | Rear wing | Total downforce | Drag | CoP |
|---|---|---|---|---|---|---|
| -0.375" | 147.6 N | 49.9 N | 135.3 N | 332.8 N | 139.7 N | 46.6% |
| -0.250" | 147.2 N | 67.7 N | 129.5 N | 346.7 N | 140.0 N | 45.7% |
| **-0.125"** | 143.8 N | 70.8 N | 131.3 N | **347.6 N** | 140.6 N | 47.1% |
| 0 (baseline) | 139.9 N | 71.3 N | 131.5 N | 345.7 N | 142.3 N | 48.5% |
| +0.125" | 136.6 N | 71.7 N | 129.9 N | 339.8 N | 142.6 N | 48.8% |
| +0.250" | 126.6 N | 71.7 N | 133.1 N | 332.5 N | 141.7 N | 52.3% |
| +0.375" | 131.7 N | 73.9 N | 131.2 N | 338.6 N | 143.2 N | 50.5% |

Total downforce also includes the body, the nose whisker and the wheels, so it isn't the sum of the three columns.

![Component downforce breakdown](figures/05-component-breakdown.png)

Within the clearance limit, front wing force alone would have picked -0.250": the wing makes 3.3 N more there than at -0.125". Total downforce puts -0.125" on top, but only by 0.9 N. I didn't run these long enough to put a noise band on the forces, and the CoP monitor was still moving by about 1% of wheelbase near the end of each run, so I treat -0.250", -0.125" and the baseline as tied.

What the sweep does show clearly is both ends. At -0.375" the front wing gains only 0.46 N over -0.250", while the undertray loses 17.8 N (26% of its downforce) and the rear wing picks up 5.8 N, a net loss of about 14 N. Raising the wing costs 6 to 13 N. One point breaks the trend: the front wing makes 5 N less at +0.250" than at +0.375", and I don't have an explanation for that yet.

The mechanism appears to be downstream of the tire:

| -0.375" | -0.250" |
|---|---|
| ![Wake at -0.375](figures/-0.375-velocity-y-0.5.png) | ![Wake at -0.250](figures/-0.250-velocity-y-0.5.png) |

At the correct height, the front wing's inboard vortex deflects the front-tire wake ("tire squirt") clear of the undertray leading edge. At -0.375" the wing sits too low, and the vortex it sheds doesn't persist long enough to do that job, so the tire wake wraps inboard and floods the undertray inlet with turbulent, low-momentum air instead. That's why the undertray's force output collapses even though nothing about the undertray's geometry changed.

## Result

Only the lowest position, -0.375", crosses the clearance limit in our CAD model. Of the six that clear it, -0.250", -0.125" and the baseline are within 2 N of each other, and -0.125" had the highest total. We ran -0.125" for the rest of competition. The clearer lesson is that lower isn't automatically better: by -0.375" the undertray loss outweighs the front wing gain several times over.
