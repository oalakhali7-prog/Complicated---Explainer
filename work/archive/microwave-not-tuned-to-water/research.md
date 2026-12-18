# Research: How a microwave oven actually heats food

**Central question:** If a microwave oven isn't tuned to water's "natural frequency", what actually heats the food?

**Viewer takeaway:** The oven's field flips billions of times a second, water molecules keep twisting to follow it while bumping into their neighbours, and that friction becomes heat. The frequency sits well below water's absorption peak, which is why the waves get a few centimetres into the food instead of being used up at the surface.

## Claims

| # | Claim (plain language) | Source | What the source supports | Confidence / caveat |
|---|---|---|---|---|
| 1 | Household ovens run at about 2.45 GHz (2450 MHz). | FDA, "Microwave Ovens" https://www.fda.gov/radiation-emittingproducts/resourcesforyouradiationemittingproducts/ucm252762.htm | Magnetron produces microwaves at about 2450 MHz, absorbed by water, fats and sugars. | High. Some industrial ovens use 915 MHz; the script says "your oven". |
| 2 | 2.45 GHz is not a resonance of water; the "tuned to water" story is a myth. | C. Baird, West Texas A&M, "Why are the microwaves in a microwave oven tuned to water?" https://www.wtamu.edu/~cbaird/sq/2014/10/15/why-are-the-microwaves-in-a-microwave-oven-tuned-to-water | No water resonance at 2.45 GHz; magnetron output is not a single sharp frequency; heating is dielectric. | High. |
| 3 | Liquid water absorbs most strongly near 20 GHz at room temperature. | M. Chaplin, LSBU "Water and microwaves" https://water.lsbu.ac.uk/water/microwave_water.html ; arXiv 1612.01457 "Electromagnetic-radiation absorption of water" | Dielectric loss maximum about 20 GHz at room temperature, well above 2.45 GHz. | High. This is a broad relaxation (loss) peak, not a sharp resonance; the script calls it the point "where it soaks up energy fastest", not a resonance. Peak shifts up with temperature. |
| 4 | Water molecules are polar and try to line up with an electric field; an alternating field keeps turning them, and the lag/friction with neighbours converts field energy into heat. | Wikipedia "Dielectric heating" https://en.wikipedia.org/wiki/Dielectric_heating ; Chaplin (LSBU) | Dipole rotation in an alternating field, energy dissipated as heat through molecular interactions. | High as a teaching model. Caveat: in liquid water molecules do not spin freely in sync; they are hydrogen-bonded and only partly reorient. Dissolved salts add ionic-conduction heating. Visual will be labelled "simplified". |
| 5 | The field swings back and forth about 2.45 billion times per second. | Follows from 2.45 GHz = 2.45 × 10⁹ cycles/s. | Arithmetic. | High. Script says "about two and a half billion times a second". |
| 6 | Because 2.45 GHz is below the absorption peak, energy penetrates a few centimetres into food rather than being absorbed right at the surface. | USDA FSIS, "Cooking Safely in the Microwave Oven" https://www.fsis.usda.gov/es/node/3532 (penetration ~1–1.5 in); Chaplin (LSBU) on lower frequency giving more penetration | Penetration ~2.5–3.8 cm; deeper pieces heat from the outer layer inward by conduction. | Medium-high. Exact depth depends on food. Script says "a few centimetres". The claim that a 20 GHz oven would heat only a thin surface layer follows from the much higher loss at 20 GHz (penetration depth in water of millimetres). The script does NOT claim 2.45 GHz was chosen for this reason; regulatory band allocation also played a role (Baird). |
| 7 | Microwaves don't cook from the inside out. | Virginia Tech Extension FST-324 https://www.pubs.ext.vt.edu/content/pubs_ext_vt_edu/en/FST/FST-324/FST-324.html | Myth stated as false. | High. Not used directly in the script, informs claim 6. |
| 8 | Waves reflect inside the metal cavity and form standing waves: hot spots and cold spots. The turntable moves food through them. | TU Delft "Hot spots in the microwave" https://interactivetextbooks.tudelft.nl/showthephysics/demos/demo49/demo49.html ; COMSOL blog https://www.comsol.com/blogs/why-does-a-microwave-heat-food-unevenly/ | Standing waves with nodes/antinodes; wavelength ≈ 12.2 cm; turntable averages, does not remove the pattern. | High. Hot-spot spacing is about half a wavelength (~6 cm) in a simple 1D picture; a real 3D cavity pattern is more complex, so the script says "a few centimetres apart". |

## Do not accidentally imply
- That water has a sharp resonance at 20 GHz (it's a broad loss peak).
- That molecules spin in neat unison like propellers. Show them wobbling, out of sync, colliding; tag the shot "simplified".
- That 2.45 GHz was chosen *only* for penetration. Don't attribute design intent; say it's lucky/useful.
- That microwaves cook from the inside out, or that they heat the whole volume evenly.
- That the turntable removes hot spots. It moves food through them.
- That microwaves make food radioactive (don't raise at all).
- Hot-spot pattern is drawn schematically, not as a measured field map.
