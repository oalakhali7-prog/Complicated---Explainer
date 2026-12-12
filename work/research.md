# Research: Why your phone camera sees the TV remote's light

**Central question:** Why does a TV remote's light show up on a phone camera but not to your eyes?

**Viewer takeaway:** Remotes signal with infrared, light with waves a bit longer than red that our eyes don't respond to. A phone's silicon sensor does respond to some of it, so the screen shows the blinks as a pale glow.

## Claims

| # | Claim (plain language) | Source | What the source supports | Confidence / caveat |
|---|---|---|---|---|
| 1 | TV remotes send infrared light, around 940 nm (some ~870 nm). | Wikipedia "Consumer IR" https://en.wikipedia.org/wiki/Consumer_IR ; Adafruit "IR Sensor" https://learn.adafruit.com/ir-sensor/overview | Consumer IR uses ~870 nm and 930–950 nm; 940 nm is what nearly all receivers listen for. | High. Script gives no number. Some newer remotes use Bluetooth/RF instead of IR; script says "a TV remote" and the trick only works with IR ones. |
| 2 | The remote flashes a pattern; each button sends a different code; a sensor on the TV decodes it. | SparkFun "IR Communication" https://learn.sparkfun.com/tutorials/ir-communication/all ; DigiKey Maker.io https://www.digikey.com/en/maker/tutorials/2021/understanding-the-basics-of-infrared-communications | Data sent as on/off bursts of IR (modulated at ~38 kHz, NEC protocol); receiver module on the device decodes it. | High. "Like a code of quick blinks" is a simplification; the 38 kHz flicker inside each burst is not mentioned. |
| 3 | Colour of light is set by its wavelength; blue is shorter, red longer. Eyes see roughly 380–700 nm. | NASA "Visible Light" https://science.nasa.gov/ems/09_visiblelight ; Wikipedia "Visible spectrum" https://en.wikipedia.org/wiki/Visible_spectrum | Human eye detects about 380–700 nm (some sources to 750 nm); violet/blue short, red long. | High. "Light travels as waves" is the standard teaching model. |
| 4 | Infrared is light with waves just longer than red; our eyes effectively don't respond to it. | NASA ; Wikipedia "Visible spectrum" | Beyond red is near-infrared; eye sensitivity decays gradually, needing very high intensity near 1000 nm. | High at remote brightness and 940 nm. Script says "your eyes just don't react to it", true for a remote. Don't say eyes have a hard cutoff. |
| 5 | Camera sensors (silicon) respond to near-infrared up to about 1100 nm. | US patents on silicon sensors (bandgap 1.1 eV ≈ 1125 nm) e.g. https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12154917 ; UC Davis CMOS notes https://faculty.engineering.ucdavis.edu/islam/wp-content/uploads/sites/44/2022/08/CMOS_image_sensors2021.pdf | Silicon response extends into NIR, weaker than in visible. | High. Script says "can pick up some infrared". |
| 6 | Phones often add an IR-cut filter, frequently stronger on the rear camera; the front camera often shows the remote better. | Carolina Biological "See the invisible" https://knowledge.carolina.com/?p=189 ; Sony support https://www.sony.ca/en/electronics/support/televisions-projectors-lcd-tvs/klv-23hr1/articles/00223964 ; IR-cut filter patent https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10527764 | Rear cameras often have IR filters, front ones less; "you may be able to view infrared signals through the front camera of some smartphones". | Medium. Varies by model, so the script says "many phones" and "if the back camera shows nothing, try the selfie camera". |
| 7 | The glow usually looks pale purple / whitish. | Science Week Australia "DIY Science: See your TV remote signal" https://www.scienceweek.net.au/?p=7838 ; Edmund Optics infrared demo https://www.edmundoptics.com/knowledge-center/video/tutorials/infrared-light/ | IR shows as a visible glow on camera; commonly purple-white because NIR leaks through the colour filters. | Medium. Exact colour varies; script says "usually". "The camera has no color for infrared" is a plain-language simplification of: the sensor has only red/green/blue pixels, and IR leaks into them. |

## Do not accidentally imply
- That infrared is heat only, or dangerous. Don't raise it.
- That every phone or every remote works (Bluetooth/RF remotes won't show anything).
- That eyes have a sharp cutoff at a single wavelength.
- That the camera "converts" IR on purpose. It's a side effect of the sensor.
- Wave drawings are schematic: wavelengths are not to scale against the remote.
