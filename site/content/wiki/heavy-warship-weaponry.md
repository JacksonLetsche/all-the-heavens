---
title: "Heavy Warship Weaponry"
category: "Kingdom Navy"
summary: "The Boomerang System (BS-7) – Time Dilation Waiver and Physics Compensator A system embedded into all FTL weapon rounds designed to commit fraud to the universe. It exploits a fundamental property of relativistic causality, specifically, that the…"
order: 44
visibility: "public"
aliases: ["Cascade Lenses","lens beam"]
source: "The Final Crusade worldbuilding document"
---
## The Boomerang System (BS-7): Time Dilation Waiver

### Reasoning
- A system embedded into all FTL weapon rounds designed to commit fraud to the universe.

- It exploits a fundamental property of relativistic causality, specifically, that the universe’s enforcement mechanisms for physical law are not instantaneous. There is a non-zero causal latency between a violation event and the universe’s corrective response. The Boomerang System exists to weaponize that latency window.

- The violation it commits is narrow. The wall at light speed is a clock effect, not an energy shortage, so the clock is what the BS-7 waives.

- An engine’s push adds to a quantity called rapidity, written η, and rapidity has no ceiling. Energy and momentum follow it directly: E = mc² cosh η and p = mc sinh η. Every extra unit of rapidity costs a finite amount of energy.

- The trouble is the last step, turning rapidity into speed: v/c = tanh η = sinh η / cosh η. That fraction never reaches 1. “Infinite energy at c” only means that c sits at infinite rapidity.

- Read as physics, the top of the fraction, c·sinh η, is the distance covered per second of the projectile’s own clock, called proper velocity, and it is unbounded. The bottom, cosh η, is the time-dilation factor: launcher seconds per projectile second.

- Relativity therefore already contains a faster-than-light speed, and time dilation is what divides it back under c. A ship at 0.9c crosses 2.06 light-years of the launcher’s map per year of its own clock.

- The smallest possible waiver removes that one division. It needs no new constant and leaves energy and momentum alone. At low speed it changes nothing, because sinh η and tanh η agree there.

### The Waiver
- While the waiver holds, time dilation between the projectile and one chosen frame is suspended. In flight nothing else changes: energy and momentum stay exactly what ordinary relativity assigns.

- The chosen frame is the anchor: the launcher’s rest frame at the instant the waiver engages. “Both clocks tick together” can only be true in one frame, so the waiver has to name it.

- In the anchor frame the measured speed becomes the proper velocity. With τ as time on the projectile’s clock, dt(anchor) = dτ, so v = dx/dτ = c·sinh η.

- Three speeds describe a waived round, all in multiples of c:

- Book speed (β₀) is what ordinary relativity assigns from the round’s energy, always below 1. It is what the round carries. The gun’s barrel supplies it up to the launch speed, and the anchor’s push supplies the rest (see Composition: The Anchor).

- Waived speed (β) is what the anchor frame measures: β = β₀ / √(1 − β₀²), and back again, β₀ = β / √(1 + β²).

- So 0.9c on the books becomes 2.06c under waiver, and 0.99c becomes 7.02c.

- Presented speed (βₚ) is the speed the compensator shows the universe. Its books have no column past c, so from c up the compensator files the waived speed as nines, one for each multiple of c: βₚ = 1 − 10^−β. 1c presents as 0.9c, 2c as 0.99c, 3c as 0.999c, and 1.5c as about 0.968c. Below c a round presents at its book speed. Its Lorentz factor is γₚ = 1/√(1 − βₚ²).

- Four rules follow:

- **The 0.707 gate.** Waived speed passes c only when book speed passes 1/√2, about 0.707c. The waiver cannot lift a slow round over c, so the first 71% must be earned the ordinary way.

- **No fee, no flash.** Engaging the waiver changes the round’s speed but not its energy or momentum. Nothing is paid or released at that instant.

- **A soft lapse.** When the waiver ends, the round drops back to book speed and keeps the ground it gained. The settlement goes off as the Snap (see Effect: The Snap).

- **Amplified contact.** A round that strikes while the waiver holds delivers the energy of its presented speed, far more than it carries (see Effect: The Snap).

### Composition
- The BS-7 works across three parts: the Waiver Ring and the Physics Compensator ride on the round, and the anchor stays with the gun.

- The Waiver Ring

- A toroidal ring mounted around the round’s waist. It engages the waiver in the bore and holds the round’s end of it in flight.

- If the ring is damaged in flight, the waiver drops early (see Known Failure Scenarios).

- The Physics Compensator

- Housed in the ring, it presents the round to local spacetime as an ordinary sub-light object of its true mass, moving at its presented speed. The universe’s enforcement systems, seeing apparently valid documentation, keep queuing the violation rather than resolving it, and at contact they settle the round at the speed it presented.

- The Anchor

- The waiver’s other end, a fixture of the firing ship’s gun. The waiver’s power cannot ride on the round, because stored energy has mass: a single Sig-second of charge would weigh about 420 million tonnes. The gun pays the anchor up front for the planned flight instead.

- The charge does two jobs. The instant the anchor feels the barrel’s pull on the round, it spends part of the charge pushing the round past the barrel’s launch speed to its waived speed. The push runs through the waiver, not against the hull, so it adds no recoil, and no barrel has to be long enough to reach the book speed on its own. The rest of the charge holds the waiver and pays the surplus at contact. The more charge the anchor holds, the faster the shot.

- Like a [[paraspace|Guide Anchor]], it is paid in advance and costs the same whatever the round weighs.

- The anchor is reused round after round. It is not consumed when a round snaps, only recharged for the next shot.

### Causal Debt and Cost
- Causal debt is the time dilation the universe expects of a round at its presented speed and never sees, because the waiver keeps the round’s clock in step with the anchor: the ledger the universe intends to collect.

- Debt builds at (γₚ − 1) seconds per second of flight, where γₚ is the Lorentz factor of the presented speed. That is the same number as the hit counted in rest energies (Y/mc²), so a round presented at one rest energy of kinetic energy gains one second on its schedule every second, and each extra multiple of c multiplies the rate about 3.2 times.

- A waived shot is billed for at least 1 second of flight and at most 6, however close its target: the anchor opens no shorter ledger. Sublight shots never touch the anchor. A flight of T seconds covers βT light-seconds and runs up (γₚ − 1)T seconds of debt.

- The anchor costs 25 Sig-seconds per second of causal debt, paid before launch, so cost rises with both speed and flight time. The launch itself barely registers: even a 200,000-tonne round driven to 10c costs under a hundredth of a Sig-second.

- **The hold.** A charged round is a violation already on file: the universe starts queuing it the moment the anchor is paid, and a bigger charge is noticed sooner. The round stays stable in the chamber for about 24 hours divided by its hit in rest energies, trimmed to zero at the ceiling. A standard 2c round holds about 4 hours, 3c about an hour, 5c about 6.5 minutes, 7c under 40 seconds and 9c about 3 seconds. A round held past its window destabilizes and explodes in the chamber.

- **The ceiling.** An anchor underwrites up to ten nines, the waiver’s 10.1c rating, and there the hold is zero: the round must fire the instant its charge completes. Nothing in the waiver stops at 10.1c. The Kingdom’s systems can hold only enough charge to bring a 10.1c round to a safe distance before impact or Snap. Charging past that buys a bigger Snap on a shorter flight, and it goes off on top of the firing ship.

- **A visible charge.** Past five nines an anchor’s charge cannot be hidden: like a Jericho’s draw, it shows across a system.

- The anchor’s charge is spent holding the waiver and far outweighs any surplus it pays out, so a waived round can never be run as a power source.

### Energy and Momentum Above c
- Energy rises smoothly through c: light speed costs 41.4% of the round’s rest energy, and nothing diverges anywhere.

- Energy is mc² cosh η, and cosh² η = 1 + sinh² η = 1 + β². That gives the three working formulas, for total energy E, kinetic energy K (what the round carries in flight) and momentum p:

- E = mc²√(1 + β²)

- K = mc²(√(1 + β²) − 1)

- p = mβc

- To go from an energy budget back to a speed, with k = K/mc²: β = √(k(k + 2)).

*Computed from the two energy formulas, speeds 0 to 3c.*

- Below about 0.3c the two curves agree to within 10%, so the waiver changes little at low speed.

- **The launch bill is split.** The gun’s barrel supplies K up to its launch speed, 0.740c for every Golgotha. The anchor’s push supplies the rest, up to the round’s book speed. The waiver’s own bills are the anchor’s charge and the surplus paid at contact.

- **High speed is nearly linear.** Well above c, each extra multiple of c costs close to one more rest energy: K ≈ (β − 1)mc².

- **Newton comes back.** Momentum is exactly mass times speed at every speed. At low speed K becomes ½mv², within 0.25% at 0.1c.

- **Recoil is the barrel’s alone.** The launcher absorbs the momentum it gives the round at its launch speed. The anchor’s push has no reaction on the hull, and its share goes on the ledger with the rest of the debt. One kilogram launched at 0.740c carries 3.3 × 10⁸ kg·m/s, enough to kick a 1,000-tonne ship backward at 330 m/s, whatever its waived speed.

### Effect: The Snap
- A round that strikes while the waiver holds is settled at its presented speed and delivers that speed’s kinetic energy, Y = (γₚ − 1)mc², far more than it carries.

- Against the carried energy K, the waiver amplifies the blow by A = Y/K and must supply a surplus S = Y − K. A is about 3.1 at c, 4.9 at 2c, 9.9 at 3c, 54 at 5c and 7,800 at 10c.

*Computed from the carried-energy and contact-yield formulas, speeds 0 to 10c, on a log scale. The gray curve is also what a round delivers if the waiver lapses before contact: it lands as its unwaived self, with K only.*

- The Snap is the settlement of that surplus. The anchor holds it from launch and pays it out wherever the round is, into the blow at contact or as a blast in open space at a lapse.

- At a lapse the Snap goes off an instant before the waiver drops, while the round is still faster than light, so the round outruns the blast that would otherwise vaporize it. It then flies on below light speed and stays lethal to whatever it eventually hits.

- The waiver holds through contact, so the round also outruns its own blast inside the target.

- Yield

- A full stop releases all of Y. Short of that, the release depends on the target mass M the round ploughs through. Treat the round and the swept matter as merging into one fireball: W = √(m² + M² + 2γₚmM), Y = (W − m − M)c², and β_f ≤ γₚβₚm / (γₚm + M).

- W is the merged mass of round and swept matter, Y is the heat released, and β_f is the fireball’s forward speed, always below c. Because the round is settled at its presented speed, this is ordinary relativity for two masses merging, exact at any target mass.

- **Thin targets.** Each kilogram swept releases (γₚ − 1)c², the same energy per kilogram that the round itself delivers.

- **Thick targets.** At 2c a round has released 33% of Y after sweeping its own mass, 75% after ten times its mass, and 96% after a hundred.

- **Air is armor.** Earth’s air column weighs about 10,300 kg per square meter. A round needs more mass than that behind each square meter of its face to reach the ground with most of its energy. At 2c, a 1 kg tungsten sphere sweeps 17 kg of air and spends about 83% of its energy in the sky. A 1 kg tungsten rod, 1 cm wide and 66 cm long, sweeps 0.8 kg and keeps about 70%. Real rounds flare as they heat, so treat ground figures as upper limits.

### No Warning
- **No sighting.** Light from every point of the flight arrives after the round does.

- **No precursor.** An ordinary relativistic impact throws its own flash ahead into the target. A waived round outruns that flash and strikes cold, undisturbed matter.

- **A light boom.** Light from the flight piles up on a cone trailing the round, like a sonic boom. Its half-angle θ narrows with speed, sin θ = 1/β: 30° at 2c, 5.7° at 10c.

- Observers at the target see the strike first, then the round’s flight replayed backward toward the gun, then the muzzle flash.

### Causality
- The mismatch between when a shot lands and when it can be seen scales as a dissonance factor, χ = 1 − 1/β = (β − 1)/β. It grows almost linearly just above c and saturates at 1. At 1.1c χ is 0.091 against a linear guess of 0.1, at 2c it is 0.5 against 1, and at 10c it is 0.9 against 9. A linear rule is good to 10% up to about 1.1c.

- χ measures three separate effects:

- **Light-lead.** A shot over distance D lands a time χD/c before the target can see it fired. From 50 myria (2.68 light-seconds) at 2c, impact comes at 1.34 seconds and the muzzle flash 1.34 seconds later.

- **Backward replay.** A witness at the target sees the flight afterward, in reverse. The image runs from the impact point back to the gun at an apparent speed of c/χ: 2c for a 2c shot, 11c for a 1.1c shot. A witness off to the side sees two images split from one point and race apart.

- **Reversal window.** An observer moving along the line of fire, in the direction of the shot, faster than c/β logs the impact before the launch. That window, from c/β up to c, is χc wide. In the observer’s frame the flight takes Δt′ = γ(u)·Δt·(1 − βu/c), which falls below zero when u > c/β, where u is the observer’s speed, γ(u) their Lorentz factor, and Δt the flight time in the anchor frame. At 1.1c only observers above 0.91c see the order flip, but at 10c anyone above 0.1c does.

- This is dissonance, not paradox. In the anchor frame, launch always precedes impact.

- A real paradox needs two anchors. If two launchers move apart at speed u and each fires at waived speed β, a reply can land before the first shot was fired only when u/c > 2β/(1 + β²). At 2c the launchers must be parting at 0.8c, and at the 10.1c ceiling at about 0.2c. Fleets parting at 0.01c would need 200c shots, nearly twenty times the ceiling. Causality is protected by price, not by law.

### Known Failure Scenarios
- Premature Debt Resolution (Early Snap, colloquialized as “the tax man”)

- A damaged ring or compensator drops the waiver mid-flight. The Snap goes off early in open space, and the round flies on at book speed.

- Debt Overflow

- A shot still in flight when its paid time runs out, from a miss or a target beyond range, lapses and snaps in open space (see Effect: The Snap).

### Reference Table
- One row per waived speed. Energies are per kilogram of round: carried in flight, and delivered on contact while the waiver holds. One kilogram of rest energy is 9.0 × 10¹⁶ J, or 21.5 megatons of TNT.

| **Waived speed** | **Book speed** | **Presented speed** | **Carried per kg (Mt TNT)** | **Delivered on contact per kg (Mt TNT)** | **Dissonance χ** | **Light-boom half-angle** | **Paradox needs launchers parting above** |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1c | 0.707c | 0.9c | 8.9 | 27.8 | 0 | 90° | never |
| 1.1c | 0.740c | 0.921c | 10.5 | 33.5 | 0.091 | 65.4° | 0.9955c |
| 1.5c | 0.832c | 0.968c | 17.2 | 64.6 | 0.333 | 41.8° | 0.923c |
| 2c | 0.894c | 0.99c | 26.6 | 131 | 0.500 | 30.0° | 0.800c |
| 3c | 0.949c | 0.999c | 46.4 | 459 | 0.667 | 19.5° | 0.600c |
| 5c | 0.981c | 0.99999c | 88.1 | 4,780 | 0.800 | 11.5° | 0.385c |
| 10c | 0.995c | Ten nines | 194 | 1,520,000 | 0.900 | 5.7° | 0.198c |

- For scale, on contact: 1 gram at 2c delivers 131 kilotons, nearly nine Hiroshima bombs. One kilogram at 3c delivers 460 megatons, about nine Tsar Bombas. Yield scales directly with mass.

### Design Note
- Three things are invented: the waiver itself, the rule that it keeps holding through contact, and the compensator’s filing of speed past c as nines. The base of ten belongs to the compensator, not to physics: it is how the Kingdom files its fraud. Every formula above follows from those three plus ordinary relativity.

- Two other extensions exist, and neither won. The tachyon branch, the existing textbook math for always-superluminal particles (E = mc²/√(β² − 1), with imaginary rest mass), keeps an infinite energy wall at c from both sides, so no ordinary round can cross. Above c, faster means weaker, which forces a trade where a round can arrive early or hit hard, never both. A raised ceiling replaces c with a higher limit κc inside a field, but κ is a free constant with nothing to fix it, and the wall reappears at κc.

- At 2c the tachyon branch gives a total energy of 0.58 mc², the raised ceiling 1.34 mc² at κ = 3, and the waiver 2.24 mc², with no wall, no new constant, and balanced energy books.

- The two-anchor case under Causality is the two-way form of Tolman’s 1917 paradox, the tachyonic antitelephone, applied to anchored shots.

## 1. Golgotha - Penetrator Cross
The standard relativistic cruciform round optimized for line-breaking and internal shredding.

#### Core concept
- A dense tungsten-class cruciform rod of about 200,000 tonnes, roughly 17 m from arm tip to arm tip and 78 m long. The BS-7’s Waiver Ring sits around its waist, so end-on the round reads as a Celtic cross.

- The arms fragment on first impact to seed spall and secondary fragments.

- The projectile is pre-fragmented along cruciform fault lines, so at designated points it can be induced to shatter into a planar storm of hypervelocity shards if any survive the catastrophic snap.

- Embedded micro-charges at the arms’ bases allow the shot to be commanded to shatter into a planar storm once it has passed through a primary target if necessary.

- Golgotha cheats the universe about its speed. Its waiver carries it at up to 10.1c, while the compensator presents it to the universe as an ordinary sub-light round of its true mass, filed one nine for each multiple of c: 2c presents as 0.99c, 3c as 0.999c, and 10c as ten nines.

- A Golgotha gun is a spinal [[ballistics-in-space|GWE]] about 28 miles long at the fleet field. It throws the cross to 0.740c, where the waiver reads 1.1c, and the anchor’s push carries it the rest of the way (BS-7, Composition). The gun loads a round every 20 to 25 seconds.

- A Golgotha can also be fired without its ring. It then leaves at 0.740c as an ordinary sub-light round and hits for about 2.1 Pt, about as hard as a [[radiance-class|Radiance]] spinal round. The softest waived shot hits three times harder.

#### Yield
- A hit delivers the kinetic energy of its presented speed, (γₚ − 1)mc²: about 4.3 Pt for each rest energy of the 200,000-tonne cross. Each extra multiple of c multiplies it about 3.2 times.

| **Waived speed** | **Book speed** | **Presented speed** | **Hit** | **Snap if it lapses** | **Sig-seconds per second of flight** | **Holds charged for** | **Range at 6 seconds** |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1.1c | 0.740c | 0.921c | 6.7 Pt | 4.6 Pt | 39 | 15 hours | 1.2 megs |
| 1.5c | 0.832c | 0.968c | 12.9 Pt | 9.5 Pt | 75 | 8 hours | 1.7 megs |
| 2c | 0.894c | 0.99c | 26.2 Pt | 20.8 Pt | 152 | 4 hours | 2.2 megs |
| 3c | 0.949c | 0.999c | 91.8 Pt | 82.5 Pt | 534 | 67 minutes | 3.4 megs |
| 4c | 0.970c | 0.9999c | 300 Pt | 286 Pt | 1,743 | 21 minutes | 4.5 megs |
| 5c | 0.981c | 0.99999c | 956 Pt | 939 Pt | 5,565 | 6.5 minutes | 5.6 megs |
| 6c | 0.986c | Six nines | 3.0 Et | 3.0 Et | 17,650 | 2 minutes | 6.7 megs |
| 7c | 0.990c | Seven nines | 9.6 Et | 9.6 Et | 55,900 | 38 seconds | 7.8 megs |
| 8c | 0.992c | Eight nines | 30 Et | 30 Et | 177,000 | 11 seconds | 8.9 megs |
| 9c | 0.994c | Nine nines | 96 Et | 96 Et | 559,000 | 3 seconds | 10.1 megs |
| 10c | 0.995c | Ten nines | 304 Et | 304 Et | 1,770,000 | A tenth of a second | 11.2 megs |
| 10.1c | 0.995c | Just past ten nines | 341 Et | 341 Et | 1,980,000 | None: fire on charge | 11.3 megs |

- A Golgotha passes the Jericho’s 260 Pt floor at about 3.9c and its 830 Pt maximum at about 4.9c. At the 10.1c ceiling it hits for about 340 Et.

- A missed shot snaps in open space (Debt Overflow), releasing the surplus in the table. A standard shot’s Snap ablates unarmored surfaces out to about 1.8 megs, past the edge of Fleet Range. A 5c Snap reaches about 12 megs, and a 10.1c Snap about 240 megs, the whole battlespace.

#### Effects
- One target: single-shot, multi-kill penetrator. It enters at one end of a capital ship at its waived speed and exits as a glowing line, and the vessel tears itself apart if not vaporized by the snap.

- Multiple targets: fired through a tight column or wall of ships. After transiting the first hulls, Golgotha fractures, lancing nearby escorts and crippling anything unlucky enough to share its vector. The snap creates a blast that wipes out anything else, though the BS-7’s fuse is difficult to set at such high speeds.

- Against a world, air is no armor to it. A Golgotha carries about 150 times the mass of Earth’s air column behind each square meter of its face, so it reaches the ground with more than 99% of its energy.

- Its target sees the strike before it sees the shot (BS-7, No Warning). It can see a big charge, though: past five nines, an anchor’s charge shows across a system like a Jericho’s draw (BS-7, Causal Debt and Cost).

- Every shot kicks a 10-trillion-tonne Michael back about 6.6 m/s, whatever its waived speed: the barrel only ever launches at 0.740c, and the anchor’s push has no recoil.

#### Cost
- The BS-7’s anchor charges 25 Sig-seconds per second of causal debt ([[cascade-engine|Cascade Engine]], XI), so cost rises with both speed and flight time. Debt follows the presented speed, so each extra multiple of c multiplies the bill about 3.2 times, in step with the hit. Accelerating the slug itself barely registers.

- The anchor costs the same whatever the round weighs (BS-7, Composition), so the cross’s 200,000 tonnes add nothing to the bill.

- A standard shot, 2c billed for 1 second of flight, costs about 152 Sig-seconds: one shot every 43 seconds on combat posture’s 3.5 Sig, or every 7.6 seconds at a Michael’s full 20 Sig. Paying for 3 seconds, to cover all of Fleet Range, triples that.

- A 1-second 5c shot costs about 5,570 Sig-seconds: 26.5 minutes of combat power to the heavy guns, or 4.6 minutes of a Michael’s entire output. A 1-second 10.1c shot costs about 2 million, more than a day of a Michael’s entire output, and must be fired the instant it is charged.

- Only a 1-second shot at about 2.2c or below costs less than a Jericho’s 200 Sig-seconds. A Golgotha that outhits a Jericho costs far more: about 1,500 Sig-seconds at 3.9c and 4,800 at 4.9c. Per Sig-second, the Jericho stays the hardest-hitting round the Kingdom fires.

#### Doctrine
- The default warhead for the Michael Class warships.

- Standard fire is 2c billed for 1 second, which reaches 37 myria, about the main battery’s reach, and covering all of Fleet Range takes 3 seconds and three times the charge. A Michael on alert can carry a charged standard round for about 4 hours, a 3c round for about an hour and a 5c round for a few minutes, so it usually opens a fight with one charged. Past about 8c a round holds only seconds and cannot be carried at all, and past five nines its charge gives the ship away, so the fastest shots are charged on the spot for targets worth the wait. While one gun charges, a Michael’s other relativity gun fires crosses without their rings every 20 to 25 seconds. Those shots spend no Waiver Rings.

- Provides the iconic GWE signature of the dreadnought. When people think capital ship guns, they think of Golgotha.

- Lowest cost and most reliable projectile at standard speeds.

- Used for both Radiance and Michael Class.

## 2. Jericho - Micro Singularity Shell
A rare, “last argument” round that weaponizes constrained singularities rather than raw kinetic mass.

#### Core concept
- The shell carries a ring of ten micro black holes, each grown to about 1.2 million tonnes, ten times the Cascade Engine’s Brink, for about 12 million tonnes in all. Each sits in its own magnetic cage, stabilized by exotic-field generators and reaction mass.

- The cages are Jericho cages, rated to 1.25 million tonnes: heavier cousins of the standby cage every Cascade cradle holds (Cascade Engine, IX), which is rated to only 125,000.

- Jericho singularities are made off-ship and are never drawn from a Cascade Engine’s Sigs.

- Even caged, the ring glows at about 2.5 petawatts, mostly gamma rays: roughly 600 kilotons of TNT every second. A heavier singularity glows dimmer, so the ring is a hundredth as bright as ten at the Brink would be.

- Where Golgotha cheats the universe about its speed, Jericho cheats it about its mass.

#### In the magazine
- The Ember’s flood can be drunk only close to the hearth, and a singularity drinks it in proportion to the square of its mass (Cascade Engine, I and VI). At ten times the Brink, a Jericho singularity drinks a working share even from outside the hearth, about a fifth of a Sig, so a racked shell puts out about 2 Sig.

- An equipped Michael carries four Jerichoes, racked two to a hearth in grate-lined cradles hooked into the power bus. The SI trims their singularities as it trims Sigs and holds each at 1.2 million tonnes.

- Out of combat, the four shells’ 8 Sig carry the ship in place of its standard Sigs. A cruising Michael banks its engines, keeping them lit because a cold engine takes hours to relight, and banked engines wear their pillar tips at a quarter of the rate (Cascade Engine, VII).

- In combat the engines come up to Full and the racked shells keep feeding on top of them: about 28 Sig in all, close to the Brink’s output without the Brink’s risk to the engine. The extra goes where Redline’s extra goes, to drives and heavy guns, while the [[whipple-system|Whipple System]] holds at standard. The shells’ heat, about 2 TW apiece, fits in the stowed radiators’ headroom (Cascade Engine, IV).

- A Jericho needed as ammo is drawn out of its cradle and the flood into the loading train, and the ship loses its 2 Sig for the rest of the fight. A Michael expecting a fight fires its engines up before it arrives. One caught cruising by an ambush that intelligence missed needs about 35 seconds to bring them up from banked, short next to a capital fight, which runs from minutes to hours.

- A shell whose trim fails is drawn out of the flood at once, before it can outgrow its cages. A breach that reaches the engine room reaches the racked shells too, and a broken cage turns the wreck into a grave (Cascade Engine, IX).

#### The Walls
- The Walls, a mass-only derivative of the BS-7 Physics Compensator, present the shell to local spacetime at about one-thousandth of its true mass: roughly 12,000 tonnes. The mass never leaves the shell but is only misreported.

- The GWE accelerates the presented mass, not the true mass. Recoil is scaled down the same way.

- Jericho carries no waiver and never crosses 1c. The BS-7’s anchor reads the same books as the rest of spacetime, so behind the Walls it sees only a 12,000-tonne shell. It cannot see, and so cannot pay for, the true 12 million tonnes without the Walls being dropped: a waived Jericho would owe about a thousand times what its anchor had set aside. The Kingdom therefore fields no round that cheats both speed and mass.

- The firing ship pays to raise the Walls, and like the BS-7’s anchor they cost the same whatever they hide. Once the shell clears the muzzle, the ring’s own glow holds them up.

- Like the waiver, the Walls have a rated maximum: about 4 minutes of flight, long enough to carry even a 0.5c shell well past the 13-meg standoff (Doctrine and risk). An overlong flight drops them spontaneously, wherever the shell happens to be.

- Crews call the two states “walls up” and “walls down.”

#### Arming and detonation
- Armed after being fired to prevent misfire while on board.

- In flight, walls up, the shell behaves (to targeting) like a dense projectile of about 12,000 tonnes.

- On command or on impact, the Walls fall, and the universe collects everything it is owed in a single instant, as in a Golgotha Snap: 

- The mass. The ring is 12 million tonnes again. The cages drive all ten singularities through an engineered Hawking cascade, the reverse of an emergency spin-out, evaporating them in microseconds rather than hours. This releases about 1.08 × 10²⁷ J (~260 Pt) as ultra-high-energy particles and radiation, mostly gamma rays. This is the floor, and no Jericho detonation yields less.

- The momentum. The GWE accelerated 12,000 tonnes. The universe now finds 12 million tonnes moving at the same speed and bills the kinetic energy it was never paid, settled as blast.

- The gravity. The ring’s ordinary gravity is feeble, under a tenth of a g at one meter. The lopsided gravity spike comes from the correction itself, spacetime snapping to account for mass it was never told about, and it runs back along the flight path.

- Yield by launch speed (rated launch window 0.5c to 0.95c): 

- 0.5c: ~1.2 × 10²⁷ J (~300 Pt)

- 0.8c (standard): ~1.8 × 10²⁷ J (~430 Pt)

- 0.95c (rated maximum): ~3.5 × 10²⁷ J (~830 Pt)

- A fast shell throws its burst forward. Half the burst falls within about 60° of the line of flight at 0.5c, 37° at 0.8c, and 18° at 0.95c.

#### Effects
- Against a *ship*: the shell punches in at relativistic velocity, then the Walls fall inside the hull. For microseconds the collection pulls bulkheads, atmosphere, and armor inward before the ring flashes off as ridiculous radiation and particle spray.

- Against a *formation*: timed detonation just off a ship’s skin creates a lopsided gravity spike. It shears masts, tears escorts out of position, and wrecks firing solutions across the enemy line before a colossal explosion vaporizes or tears things apart at the atomic level.

- Reach: for an evenly spread burst, unarmored surfaces ablate out to roughly 6 megs at the floor yield and beyond 11 megs at 0.95c. Beaming stretches that reach ahead of the shell and shortens it behind.

- The Whipple System cannot touch it. The collection warps the geometry the field sits in, and the gamma burst passes through Phase One entirely.

#### Risk
- Requires immense energy from firing vessel. Arming and launch draw about 200 Sig-seconds (Cascade Engine, XI), close to a minute of a 20 Sig Michael’s combat allocation to its heavy guns. Nearly all of it goes into raising the Walls. The GWE’s share is under a ten-millionth of that.

- Energy signature cannot be hidden. The ring’s glow and the draw of the Walls are visible across a system.

- Impossible to “sneak attack” with this weapon.

- Misfire can destroy the firing vessel if armed prematurely. Walls down at the muzzle is a full Jericho, never less than about 260 Pt.

- Cage failure in the magazine: a 1.2-million-tonne singularity that reaches matter becomes a runaway (Cascade Engine, IX). It starts ten times heavier than a Brink-mass runaway, so it consumes a Michael in seconds rather than a minute.

#### Doctrine and risk
- Only equipped Michael Class vessels can fire this projectile.

- Standard launch is 0.8c. Doctrine keeps every friendly hull at least 13 megs from the aimpoint, and the line of flight beyond the target clear far past that. At 0.8c a shell takes about 90 seconds to cross the standoff.

- Misfires risk catastrophic field failure and self-strike, so the whole dreadnought drills evacuation and compartmental sealing plans specifically for Jericho loading cycles.

## 3. Nails - Fragmentation Rod Cluster
A formation-murder round: less about overkilling one capital, more about turning a volume of space into a relativistic thresher.

- Core concept

- A single launch cartridge that, partway downrange, explosively unfolds into a bundle of long, needle-like penetrators, each one a miniature mass-driver round with a significantly smaller blast radius.

- The cluster maintains tight cohesion thanks to synchronized guidance and magnetic mutual attraction, forming a spear-hedge rather than a loose spray.

- Nails fly below light speed. Very select variants carry a Waiver Ring and go superluminal, but the anchor costs the same whatever the round weighs, so a waived Nails cartridge costs as much as a Golgotha shot for a fraction of the yield, so they are rare.

- Effects

- Shreds fighter screens, picket destroyers, and close escorts, opening lanes for human Cathedral and Steeple ships.

- Even near-misses are lethal: a Nail grazing a hull at a high percent of light speed is a through-and-through kill shot.

- Can be programmed for different spread modes—tight “pike” for punching a corridor, or wider disk (colloquialized as “pocket sand”) to scythe a large arc.

- Cost

- Negligible power. Nails are limited by loading time instead: a Nails cartridge is more difficult to load than a standard static round.

- Doctrine

- Used when the goal is to collapse enemy protection around more valuable assets: AA flagships, bio-war barges, [[nephilim|Nephilim]] carriers, before launching conventional salvos.

## 4. Pillar - Kinetic Planet-Spike
A non-exotic, massive planet-killer warhead.

- Core concept 

- A mountain-scale cruciform rod of tungsten-carbide or similar, about 36 billion tonnes, roughly 1.45 km from arm tip to arm tip and 2.9 km long. It is cross-braced internally and designed to survive partial atmospheric transit at relativistic speeds.

- Fired on a shallow trajectory to maximize crust penetration, not just surface flash.

- Unzips a planet. Used originally to break planets down into smaller pieces for foundries but repurposed for warfare. Because it leaves fragments rather than a grave, a broken world can still be fed to the foundries.

- The Maw 

- No rail can throw a Pillar, because the force would shatter any barrel. The Caustic’s downward-facing weapon is instead the Maw. It is a scaled down and focused Gravitational Wave Emitter coupler, the same technology planet tugs use for non-contact hauling, built to bind the Pillar to its target world and let it fall.

- The Maw pulls at about ten billion g. Gravity pulls every atom of the rod equally, so the Pillar feels none of it. Its bracing exists for the atmosphere, not the launch.

- The pull runs between the Pillar and the planet itself, so the world takes the reaction, and the Caustic takes no recoil.

- The Maw fixes the path from release to aimpoint. A Pillar does not fly to its target. It falls into it in under a second, and it cannot miss.

- How long the Maw is held sets the Pillar’s speed. Crews count speed in nines.

- Yield by speed 

- 0.9c (one nine): ~4.2 × 10³⁰ J (~1 Zt). Unbinds a moon-class body and cracks a Mars-class world. Fall line about 7 cents.

- 0.99c (two nines): ~2 × 10³¹ J (~5 Zt). Unbinds a Mars-class world, and sterilizes and fractures the crust of an Earth-class world.

- 0.9999c (four nines): ~2.3 × 10³² J (~54 Zt). About an Earth-class world’s full gravitational binding energy. Fall line about 4 myria.

- 0.99999c (five nines): ~7.2 × 10³² J (~170 Zt). The standard Earth-class shot, with roughly three times the energy needed to split the world. Fall line about 12 myria.

- Larger worlds take more nines or more Pillars.

- Effects 

- On the way down, the rod sweeps up about a thousandth of its own mass in air. At five nines that alone dumps nearly 10³⁰ J into the atmosphere and ignites it before the Pillar reaches the ground.

- The rod spends itself within its first twenty kilometers or so of rock, so from orbit the impact looks almost modest. Then the shock runs through the whole body.

- Punches into the crust or upper mantle with such energy that global quakes, tsunamis, and atmospheric ignition follow. If the Caustic terminates the biosphere, the Pillar ensures the *world itself* cannot be meaningfully reclaimed.

- The entire limb of the planet blooms with incandescent faultlines over minutes to hours. The planet then splits and crumbles.

- The world’s orbit is untouched. The momentum it lent the Pillar during the fall comes straight back at impact.

- Cost 

- The charge is at least the rod’s final energy: about 110 Sig-seconds at one nine and about 19,000 at five nines, held in the Caustic’s reserves before release.

- The charge and the Maw are visible across the system.

- Doctrine 

- Only authorized for worlds already judged irredeemably corrupted by Nephilim bio-war or planets fed to foundries and shipyards. Used in conjunction with Caustic orbital strikes for “single-sentence” ends when appropriate.

- Foundry work uses the fewest nines that will open a world, keeping the fragments large enough to tow.

- Rarely used in a combat sense. Firing it requires the [[kingdom-of-the-crown|Lord Regent]]’s order and a High Council supermajority in favor. Humanity’s only dedicated ship-mounted planet-killer weapon.

## 5. Censer - Orbital Hearth System
A Caustic-class system that sets live coals around a world and lets them burn it down.

#### Core concept
- No fuel a squadron can carry holds enough energy to glass a world. The Ember is the exception: its yield has no limit, and a hearth’s output is capped only by its singularities.

- A coal is a 1 Sig hearth stripped and given a lens: pillars, Ember, one singularity and its fence. Its hearth is open on one side, so the output that would feed a ship’s power bus instead pours straight out into a focusable lens.

- Each Caustic in the squadron carries one coal in a Censer cradle.

- A coal’s lens is a Caustic-grade lens: molecularly imperfect, spent on each sentence and replaced before the next. It is cut from crystal that failed weapon-grade inspection at Brothlutur and stockpiled there (see Cascade Lenses, Heavy Warship Weaponry 6). The first small stockpile let each Caustic be rearmed twice, and rejects have piled up since.

- At Full, a coal puts out about 3.8 × 10²⁸ W, the light of a hundred suns, and its lens passes about 80% of that onto the world. Six coals lay the light of nearly five hundred suns on a world.

#### Laying the coals
- Each coal is kindled, struck and banked aboard its Caustic before release, about an hour and a half from cold. Each coal strikes its own singularity in its own hearth, and nothing is drawn from the Caustic’s engines, which run separately.

- The aggressor engines and their coals are deployed from their recesses into cleansing position as the Caustics slip into natural orbits about one planetary radius up, open faces turned to the world, spaced so that between them they see the whole globe.

- Once in place, the coals need no tending. They run anywhere from the Floor to Full on SI command.

- **Sentences** (Earth-class world, six coals at Full) 

- Sterilize: about 10²⁸ J in about a twentieth of a second. The oceans boil away and life is stripped to bedrock.

- Glass: about 3 × 10²⁹ J in under two seconds. The crust melts about 100 km deep and cools to glass.

- Melt: about 10³¹ J in about a minute. The crust boils away and the mantle beneath melts.

- Running the coals below Full stretches the same sentence over a longer burn. Banked, a Melt takes about ten minutes.

#### Effects
- Air is not needed. On an airless world the coals’ light falls straight onto the rock.

- On a world with air, the atmosphere glows along each coal’s light, so from the ground each coal stands over the world as a pillar of fire.

- Glass and Melt sentences boil sulfur out of the molten rock, and the sky rains brimstone.

- The planet itself is left whole. Nothing leaves it but gas and rock vapor, so a plague world scatters no fragments. The gas will reform due to the planet’s mass.

#### Recovery
- When the sentence is served, each coal is drawn down to the Floor and its singularity unwound, about 45 minutes, and is retracted back into its armored housing.

- A sentence can be stayed at any moment by drawing the coals down.

#### Risk
- A coal must never touch the world. A lit singularity that reaches a planet’s matter runs away (Cascade Engine, IX), and the world becomes a grave instead of glass.

- A coal whose fence fails is caged and thrown clear of the world at once. If the cage misses, the runaway consumes the coal and leaves a grave of its mass circling the world, which must be driven off before its orbit can decay.

- The coals are the squadron’s most exposed assets. A Nephilim strike on a coal aims for exactly that failure, so escorts guard the coals until they are drawn down.

- The coals are lit hearths, and their signature is visible across the system.

#### Cost
- The power costs nothing, since the Ember supplies it. The cost is six hearths built to be risked over a dying world.

#### Doctrine
- Used when a world must be cleansed but not broken. Breaking a plague world with a Pillar scatters its corruption across the system in fragments, while the Censer leaves nothing to scatter.

- Requires the Lord Regent’s order and a High Council supermajority in favor, as the Pillar does.

- Coals are never brought below their laying orbit.

- The system takes its name from the angel’s censer in Revelation 8:5, filled with fire from the altar and cast to the earth. Its coals take theirs from the live coal the seraph carried from the altar in Isaiah 6:6.

## 6. Cascade Lenses - Sig Beam
A single-use crystal optic that lets a hearth fire its output as one beam. It comes in two grades: weapon-grade, fired by a few warships, and Caustic-grade, spent by the Censer.

#### Brothlutur
- The crystals that survive a hearth’s output grow on one world, Brothlutur, and only under strict conditions. No second source has ever been found.

- Early lenses were made before the war and fitted to the Caustic class. After first contact in 5702 the Kingdom tried to greatly accelerate lens production and could not grow the crystals anywhere else, whatever its technology. Money, labor and industry do not change this, which is why lenses cannot be printed the way [[michael-class|Michaels]] are.

- A crystal grows over a long period and is then smoothed to the molecule by hyperspecific processes. Any flaw cuts output and can cause a failure, so most crystals fail weapon-grade inspection. Growing, smoothing, inspection and storage all happen in the Brothlutur system.

- Brothlutur finishes between 1 and 5 weapon-grade lenses per [[dates-and-the-annum|Annum]].

- The system is heavily defended, with multiple stations across it, and its location is top secret. The stations are staffed by soldiers and their families so that as few people as possible leave carrying it. Only a few [[synthetic-intelligences|SIs]] hold its location.

#### Weapon-grade lens
- Single use. Losses are negligible, about one part in 10¹², yet a standard shot still leaves about 90 Mt of equivalent energy in the lens. It survives one 10 Sig engine at Full for a single shot.

- It is a smaller [[astrea-vulcanus|Eye of God]] in spirit, fed by the firing ship’s own Sigs. It fires at light speed, since a faster-than-light version was set aside for complexity and cost.

- One 10 Sig engine at Full puts out about 3.8 × 10²⁹ W, about 91 Et per second. The standard burn is 1 second: about 3.8 × 10²⁹ J (~91 Et), the energy of roughly 110 maximum-yield Jericho rounds. The hard cap is 1.5 seconds: about 5.7 × 10²⁹ J (~136 Et), roughly 165 Jericho rounds. A burn that long risks the lens shattering and spraying its energy wildly, so most captains fire for 1 second.

- The beam is energy, and PIPs misfire against energy weapons, so it cannot be screened. An energy strike also vents poorly, so about 29 Et kills an [[mourners|Abaddon]] in combat posture and about 33 Et braced, while a standard shot carries about three times that.

#### Firing
- The lens takes one whole 10 Sig engine for the length of the burn, so only hulls with a 10 Sig engine can carry one.

- A Michael fights that second on its other engine. Its armor holds at about three-quarters of standard strength, and its drives and heavy guns go quiet (Cascade Engine, XI). One with its four Jerichoes still racked keeps their 8 Sig too: enough to hold its armor at full strength, with about 5 Sig left for drives and heavy guns.

- *The Eyepatch* has only the one engine, so it goes dark to fire: for that second it has no drives or guns, and its armor holds only what its banks carry.

#### Doctrine
- A weapon-grade lens is never wasted on a world. Caustic-grade lenses exist for worlds, and spending a weapon-grade one there throws away as much as a year of Brothlutur’s output.

- Firing one at a world takes extreme circumstances, because a commander and the ship’s SI would both rather keep it for an imminent naval threat.

#### Fitting and delivery
- Only Michaels and one Radiance, *The Eyepatch*, may carry a lens beam: about 10 to 20 hulls at any time, including *Big Iron* and *The Indomitable*. “Sig weapon” means this beam only, and Golgothas and Jericho rounds keep their own rules.

- A ship must be reconfigured to duct one of its 10 Sig engines into a lens, so only select hulls can take one. The ship is de-crewed, flown to Brothlutur under a tight skeleton crew of approved Brothlutur workers, retrofitted, returned to known space and re-crewed with its standard crew.

- After that, specialized [[scaffold-class|Scaffold-class]] carriers take a finished lens from Brothlutur to the equipped ship, mount it and return. A Scaffold usually delivers directly to the ship and only occasionally to a yard. A refit typically takes a week, and up to two.

- A carrier holding the Brothlutur data wipes all of it, logs included, if it is boarded.

#### Caustic-grade lens
- Molecularly imperfect, passing about 80% (the Censer’s figure). A Caustic washes a world with no strict time limit and can run its coals below Full, so a flawed lens still serves, and it is spent on each sentence.

- Cut from crystal that failed weapon-grade inspection. Rejects pile up faster than Caustics use them, so the supply is effectively unlimited. Caustic lenses are stockpiled at Brothlutur and handed to shipyards only for mass refits, when necessary.

#### Nephilim response
- The Nephilim have no concrete way to counter the beam. Some encounters report Abaddons taking full-scale shots with major damage and still surviving intact. The Kingdom assumes [[armorbearers|Armorbearer]] powers were involved, or a special Paraspace venting ability. Lensed ships rarely meet Abaddons, and the event has not been repeated.
