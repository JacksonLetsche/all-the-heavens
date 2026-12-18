---
title: "The Kingdom Combat Frame"
category: "The World"
summary: "In order for ships to be able to communicate effectively in three-dimensional space with no immediately apparent cardinal directions, in addition to the newly introduced scale of space combat, a new system had to be devised: the KCF or Kingdom Combat…"
order: 11
visibility: "public"
aliases: ["Combat Frame"]
embed: "embeds/combat-frame.html"
embedTitle: "Kingdom Combat Frame visualiser"
embedNote: "The Combat Frame visualiser: drag to orbit, move the sliders to place a contact and hear how it is called."
source: "The Final Crusade worldbuilding document"
---
In order for ships to be able to communicate effectively in three-dimensional space with no immediately apparent cardinal directions, in addition to the newly introduced scale of space combat, a new system had to be devised: the KCF or Kingdom Combat Frame.

The KCF exists because “north,” “up,” and “toward the enemy” are meaningless in deep space unless every friendly unit agrees on the same reference.

Every active engagement must have one declared coordinate frame. That declaration is made by, in descending order:

1. The local **[[choir-class|Choir]]** or [[space-stations|Bastion]]/Citadel fire-control authority.

2. The fleet flagship or designated tactical command vessel.

3. The senior surviving commander.

4. The flight lead for an isolated fighter action

## The Three Axes

The combat frame consists of three perpendicular axes: longitudinal, lateral, and vertical.

**Axis 1**: Longitude (forwards and backwards)

- Line (Forward)

- Wake (Aft)

**Axis 2**: Lateral (left and right)

- Lee (left)

- Gale (right)

**Axis 3**: Vertical (up and down)

- Zenith [abbreviated to Zen] (up)

- Nadir [abbreviated to Nad] (down)

The KCF is transmitted at first contact, at the beginning of a planned action, and whenever the tactical picture becomes confused.

The frame of origin is called the **Datum.** It is the defined point from which all persistent grid points are measured, most often the lead capital ship in an engagement. A complete frame declaration includes: the **Datum**, the **Line** vector, the **Zenith** vector, and the time the frame becomes active.

**Example of establishing a KCF**: “All Kingdom elements, establish combat frame. Datum is *The Boneyard*. Line is zero-four-five towards hostile center. Zenith is stellar north. Frame active mark zero-six.

**Explanation**: *The Boneyard* is the capital ship acting as the zero-point. A forward Line vector is set at 045<sup>o</sup>. The vertical reference uses the regional stellar navigation plane. The shared activation point for all systems is 06.

**Example of a KCF without capital ship:** “All Saints, free frame. Datum Righteous One. Line on the lead devil. Zen is my dorsal. Frame now.”

It is less precise than an inertial Zenith reference, but it establishes a usable common geometry immediately. If a fighter element is surprised and cannot wait for a formal declaration, the flight lead makes the first threat vector Line. The first hostile seen, or the first confirmed threat vector, becomes positive Line. The leader then declares Zenith as either: the flight’s inertial dorsal vector at the instant of declaration or the local galactic/stellar north supplied by onboard systems.

### Frame Resets
There are occasions where an established frame has become tactically counterproductive or the controlling authority changes. When this occurs, the commanding authority MUST broadcast a new frame to all ships. Every subordinate system retains the old frame until it receives and acknowledges the new declaration.

This is particularly important for [[paraspace|Paraspace]] actions. A ship’s heading at rupture fixes its linear Guide Anchor vector, and ships cannot turn inside Paraspace, so the force must establish its desired realspace geometry before it makes another jump.

**Example of a frame reset**: “All stations, frame reset. Datum shifts to *Back Burner*. Line is now one-eight-zero. Zenith unchanged. Mark and confirm.”

### Distance Standardization
The Kingdom retains the Imperial mile as the foundational close-range unit. It adds a factor-of-one-hundred ladder so crews can speak across the enormous spaces of fleet combat without strings of five- or six-digit numbers.

#### Mile
- **Distance**: 1 mile

- **Typical use**: docking, formation, dogfights, close-in weapons or major fleet clashes

- **Spoken**: mile(s)

#### Centimile
- **Distance**: 100 miles

- **Typical use**: fighter screens, escort geometry, local fleet maneuver, defensive firing solutions

- **Spoken**: cent(s)

#### Myriamile
- **Distance**: 10,000 miles

- **Typical use**: fleet separation, long range intercepts, operational fire geometry

- **Spoken**: myr [meer] (singular), myria [meer-ia] (plural)

#### Megamile
- **Distance**: 1,000,000 miles

- **Typical use**: system scale posture, distant force locations, cross-system firing solutions, major approach vectors

- **Spoken**: meg(s)

#### Examples
- Fighter pilot: “Heavy contact, twelve-point-five cents.”

- Fire control data: “Track 461: range twelve-point-four-nine-eight-one myria. Solution follows.”

The human voice net gives only the precision required to decide, while the Choir or a ship’s tactical system carries the full precision through encrypted data. That suits a civilization whose Gull vessels supply long-range detection and whose Choir systems provide exceptional tactical computation and fire-control coordination.

#### Operational range bands
- **Hand Range:** 0-10 miles

- Docking, boarding approach, collision danger, close dogfight

- **Close Range:** 10-100 miles

- Fighter battle, immediate escort work

- **Screen Range:** 1-100 cents

- Pickets, fighter screens, local strike-fleet maneuvers

- **Fleet Range:** 1-100 myria

- Capital-ship geometry, outer intercept, concentrated fleet action

- **System Range:** 1+ megs

- Major force positioning, strategic approach, system defense posture

### Position and Bearing
The Kingdom uses two related methods: **bearing and elevation** **calls** for moving or newly detected contacts, and **Datum grid calls** for fixed positions, persistent targets, rendezvous volumes, firing boxes, mines, survivors, wreckage, or named maneuver points.

### Bearing and Elevation Calls
Bearing is a three-digit angular value measured around the Line, Gale, Wake, Lee plane.

- 000

- Line

- 045

- Line-Gale

- 090

- Gale

- 135

- Wake-Gale

- 180

- Wake

- 225

- Wake-Lee

- 270

- Lee

- 315

- Line-Lee

Elevation is stated relative to that plane with **Zen plus for** Zenithward elevation and **Nad minus for** Nadirward elevation. **Plane** or **zero** when the contact is level with the combat plane.

**Examples:** “Devil pair, thirty-eight miles, bearing zero-six-zero, Zen plus one-five, hot.”

“Hostile cruiser, nine myria, bearing two-two-five, Nad minus zero-eight, closing.”

“Artillery rounds, seven Cents, Gale zero-nine-zero, plane, inbound.”

For pilot brevity, the same calls can use direction instead of a numerical bearing, though less precise. The numerical bearing is used for high-precision maneuver, complex fleet combat, or fire control. Directional words are used in rapid cockpit-level chatter when only the broad quadrant matters

“Devil pair, thirty-eight miles, Line-Gale, Zen fifteen, hot.”

“Cruiser, nine myria, Wake-Lee, Nad eight, closing.”

### Datum Grid Calls
A persistent location is called in **Line / Gale-Lee / Zenith-Nadir** order. The full format is: Datum grid: Line [distance], Gale or Lee [distance], Zen or Nad [distance]. The word Datum is only required when confusion is possible, or the frame has just changed. On a controlled net, crews may shorten the call provided all units are easily understood.

**Example**: “Target position: Line twelve myria, Gale three myria, Zen point-eight myr.”

**Shortened**: “Reserve at Line twelve, Gale three, Zen point-eight.”

### Contact and Threat Calls
The standardized order for a new contact is:

**Identity — number — range — bearing — elevation — vector — status — confidence.**

**Example:** “Devil, two contacts, range six cents, bearing zero-eight-five, Zen plus two-one, vector Wake-Lee, hot, visual confirmed.”

**Shortened**: “Two devils, six cents, zero-eight-five, Zen two-one, hot.”

This tells the listener:

- There are two confirmed enemy fighter-scale contacts.

- They are 600 miles away.

- They are 85° toward Gale from Line.

- They are 21° Zenithward.

- They are traveling toward Wake-Lee.

- They are actively threatening the friendly force.

- The identification is visual, not merely sensor-derived.

### Contact Identity Terms
- **Friendly** – positively identified Kingdom unit

- **Saint** – friendly unit of special protection priority: civilian, medical, disabled, rescue, or other protected asset

- **Unknown** – contact detected but not classified

- **Bogey** – unknown fighter-sized, aircraft-sized, or maneuvering small craft

- **Devil** – confirmed hostile fighter, bomber, gunship, attack craft, or sub-capital ship

- **Hostile** – confirmed enemy unit of any class, usually used before capital ship identification

- **Ghost** – ambiguous or anomalous contact, possible decoy, spoof, sensor artifact, DSE remnant, or unclassified threat

- **Boil** – biological or contamination threat, potentially plague carrying, [[nephilim|Nephilim]] derived, or unsafe to recover

- **Angel** – verified divine or angelic manifestation, not casual slang and never a generic friendly call. Tightly regulated with severe punishments for misuse.

### Vessel Identification
Use the shortest, reliable class term. Things like “three devils” are helpful, but if it is clear it’s two reavers and a wyrm, say that instead or in addition to if time permits. Things like “Hostile” are most helpful when added to the ship classification, particularly for capital ships, for example: “Hostile Butcher…” and then provide relevant vector information.

### Threat Status Calls
- **Cold** - moving away from the friendly force or no longer pressing an attack

- **Hot** - oriented toward friendlies and actively threatening or attacking

- **Closing** – range is decreasing

- **Opening** – range is increasing

- **Crossing** – passing across the engagement volume rather than directly toward or away

- **Flanking** – moving laterally to establish a side attack

- **Committing** – deliberately entering an attack lane or fight

- **Breaking** – abrupt evasive maneuver or disengagement

- **Dragging** – drawing pursuers into friendly weapons or trap

- **Screening** – protecting a larger, higher value asset

- **Kindle** – heavy energy weapon charging, aligned, or imminently firing

- **Tone** – targeting lock, inbound fire warning, or imminent weapon threat

- **Bio** – suspected biological/contamination payload

- **Boarder** – boarding, ramming, capture, or close assault threat

- **Blind** – sensors degraded, jammed, spoofed, or unreliable

- **Cripple** – enemy damaged, disabled, or tactically limited but not confirmed dead

- **Dead** – destruction confirmed by visual, sensor, or fire-control evidence

- **Ballistic** – enemy or friendly is operational but no longer has control of thrust or orientation and is now fully ballistic

### Standard radio examples
#### Isolated fighter fight
A four-ship patrol has no [[seraph-class|Seraph]], station, or capital support. The lead spots enemy fighters.

“Bones One to flight: free frame. Datum One. Line on hostile lead. Zen is my dorsal. Frame now.”

“Bones Two confirms.”
“Three confirms.”
“Four confirms.”

“Two devils, thirty miles, Line-Gale zero-three-five, Zen plus one-two, hot.”

“Two copies. Breaking Lee-Nad.”

“Three, climb Zen and bracket them Gale.”
“Four, hold Wake screen; call anything crossing our rear.”

“Devils crossing Gale. One is committing.”
“Guns. Splash one.”
“Second devil Wakeward, opening.”
“Copy. Reform Lineward, forty miles. Frame holds.”

#### Seraph-led strike wing
A Seraph controls a strike group approaching an enemy screen.

“All strike elements, carrier frame stands. Datum Seraph *The Boneyard*. Line is targetward. Zen is local stellar north.”

“Hostile fighter screen: twelve cents Line-Gale, Zen eight, crossing Lee.”

“Bones Flight, take Zen two cents and drive them Gale.”
“Sledge bombers, hold Line axis. Do not chase Lee; your run remains zero-four-five.”

“Devils hot, eight cents, Zen five. Bones Two, cut them off.”
“Two copies. Committing Line-Gale.”
“Strike group is clear. Bombers cleared hot.”

#### Capital-fleet brawl
A [[deployment-groups|strike fleet]] has entered a system and now fights a Nephilim formation.

“All ships, fleet frame stands. Datum *[[michael-class|Big Iron]]*. Line on enemy center. Zen is regional stellar north. No reset without flag command.”

“Gull track: three [[mourners|Abaddons]], eight myria Line-Lee, Nad nine. Blight screen extends Gale.”

“[[cathedral-class|Cathedrals]], hold Wake one myr. [[steeple-class|Steeples]], drive Line-Gale and break their screen.”
“Crusader wall, Zen two cents. Prepare for fighter and shell saturation.”

“Incoming fire, Gale zero-eight-five, Nad three, inbound.”
“All ships, break Lee-Nad on mark. Mark—break.”

“Enemy capital kindling, Line zero-one-zero, Zen six.”
“[[radiance-class|Radiance]] battery, target confirmed. Fire when solution is clean.”

#### Persistent target grid
“Target package at Datum grid: Line twelve myria, Gale three-point-two, Nad point-eight. Enemy carrier is holding Wake of the package by four cents.”

“Copy package. We approach from Lee-Zen, maintain standoff two cents.”

#### Distress call
“Mayday, Mayday, this is [[crusader-class|Crusader-class]] *Flammable*. Datum grid Line six cents, Lee one-point-two, Nad point-four. Mobility kill, boarders inbound from Gale. Friendly IFF valid.”

### Doctrine extract
**Kingdom Combat Frame Doctrine:** All Kingdom forces operating in a common three-dimensional engagement shall use one declared inertial combat frame. Its longitudinal axis is Line/Wake, its lateral axis is Gale/Lee, and its vertical axis is Zenith/Nadir. The designated command authority declares the Datum, the Line vector, and the Zenith reference. No unit may alter the frame without an explicit reset order.

### Coordinate grammar
The same simple grammatical rules apply everywhere:

- **Line** and **Wake** replace positive/negative longitudinal numbers.

- **Gale** and **Lee** replace positive/negative lateral numbers.

- **Zen** and **Nad** replace positive/negative vertical numbers.

- Never state a naked negative number when a directional word will remove ambiguity.

- State the range unit once per position report unless components use different units.

**Distance Standard:** The standard mile remains the close-combat measure. A cent equals 100 miles. A Myr equals 10,000 miles, with the plural myria, and a meg equals 1,000,000 miles, with the plural megs. Crews use the largest unit that keeps reported range clear and tactically useful.

**Contact Order:** Identity, number, range, bearing, elevation, vector, status, confidence. Example: “Two devils, six Cents, zero-eight-five, Zen two-one, Wake-Lee, hot, visual.”

**Shared Direction Rule:** “Up,” “down,” “port,” “starboard,” “forward,” and “aft” are hull-relative and shall not be used for shared navigation or weapons coordination unless the speaker explicitly names the vessel to which they apply. For shared combat movement, use only Line, Wake, Gale, Lee, Zenith/Zen, and Nadir/Nad.
