# HouseSim product notes

[Launch the demo](https://myh4832.github.io/HouseSim/) · [Try the 5 cm example](https://myh4832.github.io/HouseSim/#fit) · [Back to the project](../README.md)

## Move in before you sign.

A renter who owns a bed, a desk and a chest of drawers needs to decide whether to bring them to a new apartment. Floor area alone cannot answer that question. A 35.75 m² listing can still leave a narrow gap beside a bed or put a screen in the path of afternoon sun.

The first useful result is a plan the renter can take to a viewing. It should tell them which gap to measure, how much space the furniture needs, and which placement to try next. A roommate should be able to review the same layout without making an account or receiving a folder of personal photos.

## What we borrowed from other projects

| Reference | What a visitor can do | How that shaped HouseSim |
| --- | --- | --- |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | Move from a visual introduction to working examples. | The first image on GitHub opens the project. The apartment on the homepage uses the same renderer and furniture as the tour. |
| [Nerfstudio](https://github.com/nerfstudio-project/nerfstudio) | Find demos, documentation and setup instructions from one place. | Give people a live apartment, a one-minute film and a local quick start at the top of the README. |
| [Floorplanner](https://floorplanner.com/) | Try a floor-planning workflow in the browser. | Offer a furnished home immediately. Visitors can get a measurement before supplying listing data. |
| [OpenPlan3D](https://github.com/laanlabs/openPlan3D) | Turn a captured space into a floor plan that can leave the app. | Export a plan with a numbered furniture list and the current dimension. Offer an editable preview link for the sample homes. |

## What shipped in 1.1

- **A real example before setup.** Rotate a furnished cutaway, clear the furniture, switch to a plan view, or open the bedroom and kitchen. The first tour has no automatic camera flight.
- **A concrete size check.** A 90 cm mattress and its [105 cm frame](https://www.ikea.com/kr/ko/p/malm-bed-frame-high-white-stained-oak-veneer-loenset-s29157298/) lead to different decisions in a 100 cm gap. Change the gap, then try a desk or drawers.
- **A way to test the estimate.** The floor plan measures the nearest obstruction across each full edge. A separate field compares a measurement from a viewing with a product dimension. Measuring between two points in the simulation still produces an estimate.
- **A decision people can share.** Compare arrangements, inspect the clearances, save a PNG or share a sample layout. The recipient can inspect a proposal before it changes their saved room.

## What to validate next

These are product hypotheses. They are listed in order of uncertainty a renter should resolve before relying on a layout.

| Priority | Decision to support | Proposed experiment | What would count as success |
| --- | --- | --- | --- |
| 1 | Can I trust the model near a tight fit? | Let a renter mark a known wall length, calibrate its axis and record a second independent measurement. Label every derived dimension with its source. | On held-out measurements, report median and worst absolute error before and after calibration. Flag a fit whose margin falls inside that error. |
| 2 | Can I use the room once everything is in place? | Add a door arc, a drawer at full extension and a pull-out chair. Check the route from entry to bed with those objects open. | A closed cabinet can pass while its open drawer correctly triggers a conflict. A suggested alternative clears the same test. |
| 3 | Will this arrive in one piece? | Enter package dimensions, the narrowest door and corridor turns. Show which segment still needs measuring. | A sofa can fit in the living room while the proposed delivery route remains unverified. |
| 4 | Which listing works with the furniture I already own? | Carry one inventory across two homes. Compare the number of placed items, tightest gap and desk exposure at the same time of day. | Someone can explain their preferred home and identify the next measurement to take, using a single comparison sheet. |
| 5 | Can a better capture reduce manual corrections? | Compare a plan or structured room scan with two overlapping photos and an area estimate. Ask users to confirm uncertain walls and windows. | Track correction time and error on held-out wall lengths. Keep unobserved geometry visible as an assumption. |

## What to measure in a pilot

Ask a renter to bring dimensions for three pieces and a listing they can visit. Observe whether they reach a first fit verdict, save a layout and return with a checked measurement. Record how often an on-site measurement reverses the original verdict. A false positive matters more than the time spent rotating the model.

Start with voluntary, anonymized feedback. The demo has no analytics SDK. An agent-facing pilot could later test whether a reusable, measured floor plan helps multiple viewers compare furniture. That experiment would need the listing owner's permission and a clear process for correcting measurements.
