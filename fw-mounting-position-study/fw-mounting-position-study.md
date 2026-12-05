![The B26 nose and undertray at the track](figures/car-nose-photo.jpg)

# Front Wing Mounting Height Study

**Berkeley Formula Racing - B26 - Simcenter STAR-CCM+**
Half-car RANS at 20 m/s, 37M cells - 7 mounting positions at 0.125" spacing - moving ground at freestream speed, wheels as rotating walls, 10 prism layers at y+ < 1, forces averaged over the last 100 iterations

![B26 surface pressure, CFD overview](figures/carview-cp-top-front-right.png "right")

The B26 front wing bolts to the nose through a hole pattern giving seven fixed installation heights, +/-0.375" from baseline. The general rule that a lower ground-effect dependent element is better does not exactly hold true. Beyond a certain point, the undertray starts losing more downforce than the front wing gains. There is also a hard mechanical floor, since running the wing too low risks it scraping the ground during corner entry. That floor comes from the clearance in our CAD model. I ran all seven positions in CFD to find where those two limits actually land.

## The undertray starves before the front wing saturates

Going from -0.250" to -0.375" (half-car forces at 20 m/s):

| Component | -0.250" | -0.375" | Δ |
|---|---|---|---|
| Front wing | 147.16 N | 147.62 N | **+0.46** |
| Undertray | 67.67 N | 49.91 N | **-17.75** |
| Rear wing | 129.47 N | 135.27 N | +5.80 |

![Component downforce breakdown](figures/05-component-breakdown.png)

The front wing has nearly stopped gaining: 0.46 N over that last step, against 3.33 N the step before. The undertray, meanwhile, loses 26% of its downforce in that one step. The rear wing picks up 5.80 N, but across the three parts the net change is still about −11.5 N. Choosing the height on front wing force alone would have picked -0.375", a net loss for the car.

The mechanism appears to be downstream of the tire:

| -0.375" | -0.250" |
|---|---|
| ![Wake at -0.375](figures/-0.375-velocity-y-0.5.png) | ![Wake at -0.250](figures/-0.250-velocity-y-0.5.png) |

At the correct height, the front wing's inboard vortex deflects the front-tire wake ("tire squirt") clear of the undertray leading edge. At -0.375" the wing sits too low, and the vortex it sheds doesn't persist long enough to do that job, so the tire wake wraps inboard and floods the undertray inlet with turbulent, low-momentum air instead. That's why the undertray's force output collapses even though nothing about the undertray's geometry changed.

## Result

Only the lowest position, -0.375", crosses the CAD clearance limit. Of the six that clear it, -0.125" gave the most total downforce, so clearance wasn't what decided the height: going below -0.125" already cost downforce. We ran -0.125" for the rest of competition. The sweep also shows that lower isn't automatically better: by -0.375" the undertray loss outweighs the front wing gain.
