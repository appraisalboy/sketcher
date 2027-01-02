# Appraisalboy

Draws a house outline from wall lengths that are tapped or sent by a Bosch or Leica laser over Bluetooth. Open it in Chrome.

Sketches and notes stay on the device that made them. They are never stored in this repository.

The checklist can open a job file (`takeJob` in index.html) that fills in an address and suggested answers to confirm. Job files hold details about real houses, so never commit them here. More than one chat edits this app: pull before you change it, and merge rather than force-push.

Order of a house's own items (`heads`): getting in, outside, once measured, inside. Give each one `at`: `out`, `size` or `in`; without it the app guesses from the words. A basement finished percentage in a job (`pre.bsmt.x.fin`) is only shown as a guess. The app works out the real one from the sketch, so never report the pre-filled number.

Sizes from records go in `sizes`, not in a checklist item: `[{"n":"Main level","src":{"MLS":1236,"County":1196}},{"n":"Basement finished","src":{...}},{"n":"Basement unfinished","src":{...}}]`. The app compares them with the sketch and flags any floor that is more than 5% off from every source.

More job fields. Keep real names, numbers and lockbox codes out of this repository.

- `appointment`: `"2026-12-29T10:00"`, local time with no time zone. Shows at the top of the list, in red on any other day.
- `kind`: `"refi"`, `"purchase"` or `"listing"`. Sets whether the list says Ask the owner or Ask the agent.
- `people`: `[{"role":"owner","name":"...","phone":"..."}]`, with `role` `owner` or `agent`. On a refinance, list each borrower. On a purchase or listing, list the agent, and put lockbox details in `access`. Don't put names or numbers in `heads`; `people` and `access` are left out of what gets sent.
- `shots`: add an amenity only when the records show one. Use these names so they aren't listed twice: View, Porch, Patio, Deck, Shed, Driveway parking, Fence, Pool or hot tub, Barn or outbuilding, Guest house, Creek, pond or dock, Outdoor kitchen or fire pit, Balcony, Sport court, Generator, Sauna, Wet bar or second kitchen, Elevator, Garage, Carport, Solar panels, Fireplace, Woodstove, Propane tank.
- `pre.gas` for propane: `{"src":"MLS","c":["Propane"],"f":{"tank":["Buried"],"own":["Leased"]}}`. `tank` is Above ground, Buried or Not sure. `own` is Owned, Leased or Not sure. Leave out what the records don't say.

- `plans`: shapes from a floor plan to draw over, one per floor: `[{"n":"Level 1","p":[[0,0],[40,0],[40,28],[0,28]],"x":[{"n":"Garage","p":[...]}],"m":[{"k":"room","n":"Kitchen","x":10,"y":20},{"k":"stairs","x":12,"y":8,"l":10,"rot":90}]}]`. Feet, y up, front of the house at the bottom. `p` is the outline, `x` is other shapes shown only for reference, `m` is rooms and symbols (a `SYM` key, no doors). For an upper floor he measures from inside, give the inside outline. The app never shows the plan's lengths, and they never count as walls. Rooms and symbols go in when he closes his own outline. Plans can't be replaced after he has started drawing over one. If the last corner misses by half a foot or less, Close it takes the miss up in the longest wall that runs that way and says which one. An `x` shape named Garage or Carport gets numbered corners too, so he can measure house and garage as one outline and split the garage off later.
- Curved walls: in the sketch data, a wall's `len` and `turn` are always corner to corner. `bow` is how far the middle of a circular arc sits off that line, in feet, positive to the left of the way the wall was drawn. With c=len and h=|bow|: t=4*atan(2h/c), r=c/(2*sin(t/2)), curve length r*t, area between curve and line r*r/2*(t-sin t). An attached area sharing that wall has no `bow` of its own but follows the same curve. The areas in the text already include curves. A half-round shape on a flat wall is two walls: out along the house wall with a `bow`, then straight back (turn 180).

Loading a job again keeps an appointment or number fixed on the tablet unless the job's own value has changed.

What comes back from an inspection:

- A floor marked "Measured inside" lists the raw inside lengths, then the area and lengths with the wall thickness added. Report the "to the outside" area; the thickness has already been added, so don't add it again.
- `bsfin` is the 3.6 basement item (No basement, Unfinished, Partly finished, Finished). It can be pre-filled in `pre`. The finished percentage still comes only from the sketch.
- Sloped ceilings come back with a high side, a low side, and whether at least half the floor is 7 ft or more.
- `ext` is outside problems he saw himself. "Known problems" is only what the owner said.
- `ffl` (interior floors, 2.6) choices are Hardwood, Laminate, Vinyl plank, Vinyl, Carpet, Tile and Other. The buttons for Hardwood and Vinyl plank read Wood and LVP. Pre-fill any other floor by name in `c`, like `["Tile","Concrete"]`; the app shows it as Other with the name filled in. `fbf` (bath floors) also has Vinyl plank.
- The List page's index row (`renderIdx`, `secOf`) is built from the section headings. If you rename a heading or add a section, check `secOf`.
- There is no speech in the app any more (removed Jan 2, 2027; the old code is in git history at 3908c07). He records owner interviews with the tablet's own voice recorder and sends the audio with the sketch.
- An item in Ask the owner can come back as "asked out loud, answer is on the recording". Get the answer from the audio. Don't treat it as blank, and don't use the pre-filled value in its place unless the owner says it.
- Water, Sewer and Wired internet are in Ask the owner. Their keys (`water`, `sewer`, `net`) haven't changed.
- `count` for Kitchen, Bath and 1/2 Bath also sets how many of each are on the photo list.
