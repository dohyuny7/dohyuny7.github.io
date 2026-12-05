![Whisker element, oil-flow visualization](figures/whisker-hero.jpg)

# Rear Wing Flow Visualization

**Berkeley Formula Racing - B26 - On-track testing at about 15 m/s (34 mph)**

I conducted two independent flow visualization methods on the two B26 rear wing flaps (flap 1 and flap 2, counted up from the mainplane), both run on track at about 15 m/s (34 mph): surface oil flow visualization, and yarn tufts filmed from an onboard rearward-facing GoPro camera. The flow-viz is a fluorescent mixture of kerosene oil and pigment applied on test sections before running the car, where local shear streaks it in the direction of flow. Regions with clean, near-invisible streaks mark high-shear attached flow, while pooling or splotching marks low shear separated flow. The tufts show the direction and quality of flow in real time. Between them, and analyzed against CFD, they identify the same spanwise structure three different ways.

## The spanwise structure

Full-car CFD shows the flow varying strongly across span in the rear wing and driver-head regions. Near the swan-neck mounts (first image) the flow stays relatively well attached, and the streamlines are straight and organized. Closer to the centerline at y = −0.10 m (second image), in the wake of the driver's head, a closed recirculation bubble forms, visible as a tight vortex core. And near the endplates (third image), a secondary vortex core forms, this time higher up and closer to the first flap.

![CFD velocity field near the swan-neck station, attached flow](figures/velocity-y-0.20.png)
![CFD velocity field at y = −0.10 m, recirculation behind the driver head](figures/velocity-y-0.10.png)
![CFD velocity field near the endplate, recirculation from endplate interference](figures/velocity-y-0.40.png)

Analyzing slices across the span, the pattern is: recirculation reaching up to flap 1 at roughly y = −0.10 m (behind the driver's head) and again at y = −0.40 m (near the endplate), with a clean band between them at y = −0.20 m showing very strong attachment.

Both experimental methods find that same band independently.

## Tufts

<video class="fig-video-right" autoplay loop muted playsinline poster="figures/tufts-still.png">
  <source src="figures/tufts-video.mp4" type="video/mp4">
  Video not supported in this browser.
</video>

Across the full clip, tufts nearest and directly behind the swan necks stay flat and attached for the entire run and never separate once. Directly behind the driver's head, between the swan necks, the tufts move constantly, consistent with the recirculation bubble CFD predicts at that station.

Further outboard toward the endplates, the picture is more interesting: tufts stay attached through straight-line sections but separate in corners. The current straight-line CFD model cannot fully confirm this match, since streamlines close to the mainplane at the y = −0.40 m slice are relatively well-behaved (recirculation is displaced in the +Z direction), so this remains an open finding. The footage demonstrates a strong corner-dependent flow state that a straight-line simulation has no way to predict. Future iterations on trackside testing would involve a direct comparison against a cornering simulation.

## Oil-flow, pressure side

![Rear wing flaps, pressure side](figures/flowviz-pressure.jpg "right")

Flap 2 (topmost element) is mostly clean, with minimal clumps and pooling, and is consistent spanwise and chordwise.

Flap 1 (between flap 2 and the mainplane) shows more structure. There are two or three vertical clumps on either side near mid-span, directly behind the driver's head and slightly outboard. There is also a large patch near the endplate. Additionally, there is a clear gap between the mid-span clumps and the outboard patch, and that gap sits at the spanwise station where CFD shows clean flow. The oil-flow, the tufts, and the CFD all place the attached band in roughly the same Y location.

Note: some pooling near the leading edge is an artifact rather than a flow feature. The mixture was sprayed on and the car took a moment to idle before launch, so gravity streaked some of it before there was any airflow to influence the paint. Pooling from gravity looks very similar to pooling from low shear. In future tests for B27, I will make sure to apply the paint to test sections moments before launch. 

Further analysis with Q-criterion isosurfaces in CFD (threshold 10,000 s⁻²) from the same simulation shows discrete streamwise vortex cores shedding off the wing at close to the same spanwise stations as the clumps from the flow-viz testing. 
![Oil-flow pressure side overlaid against Q-criterion vortex structures](figures/q-criterion-pressure.png)

The clumps on flap 1 and the less-visible streaks on flap 2 are not an artifact from a delayed launch. They line up with where CFD predicts vortices crossing the flaps, which makes them most likely the surface footprint of those vortices. I matched the locations by eye against the CFD images, not by measuring stations along the span.

## Oil-flow, suction side

The suction side shows a pronounced sawtooth streaking pattern, fine and closely spaced, running almost the full span of the element.

The same Q-criterion field partially explains this too. From behind, the simulation shows a row of discrete vortex structures sitting close to where the sawtooth appears:

![Rear wing flap, suction side sawtooth pattern](figures/flowviz-suction.jpg)
![Suction side sawtooth compared against Q-criterion vortex structures, rear view](figures/q-criterion-suction.png)

The mechanism is the same one behind the pressure-side clumps: streamwise vortex legs, cleared by high shear where they pass and leaving pooled oil in the low-shear gaps between them.

What does not yet match is the scale. CFD resolves roughly six or seven distinct vortex legs across the span, unevenly spaced and clustered mainly behind the driver's head and near endplates. The real wing shows around thirteen, closely and evenly spaced streaks running almost uniformly across the entire span, a much finer spatial wavelength than anything in the simulation. The straight-line simulation gets the general location right, but the real flow sheds vortices at a spacing the simulation doesn't capture. 

One likely cause is the steady RANS model itself. Evenly-spaced spanwise instability is an inherently unsteady feature, and a steady solver tends to only resolve larger, discrete structures tied to explicit geometric features, in this case the driver's head, rather than a fine, regular pattern across a mostly uniform span. Confirming this would require a much finer mesh or an unsteady simulation. Another possibility is laminar-to-turbulent transition. The flaps run at chord Reynolds numbers on the order of 10⁵, where transition effects can be large, and k-ω SST treats the boundary layer as fully turbulent everywhere. A run with a transition model (γ-Reθ) would test that. The vortex count also depends on the Q threshold, so I'd check it at a second threshold before reading much into six or seven versus thirteen.

## Why testing matters

Flow visualization on track is our only check of CFD against the real car, and it's qualitative. The spanwise result is our strongest confirmation: strong recirculation behind the driver's head, an attached band outboard of it, separation near the endplate, all identified independently in CFD, tufts, and flow-viz. The vortex comparison suggests a mechanism for the streaking on both the pressure and suction sides, though until the transition and Q-threshold checks are done it is a proposed explanation, not a confirmed one. The remaining discrepancy (spacing uniformity) now highlights the next specific question to look into, whether through an unsteady RANS simulation or a study specifically for resolving finer vortices.  
