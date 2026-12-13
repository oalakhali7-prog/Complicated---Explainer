# Research: why a torn QR code still scans

**Central question:** How can a QR code with a missing piece still give you the whole message?

**Viewer takeaway:** A QR code stores your message plus extra backup data spread across the square, so your phone can work out the missing parts, as long as the three big corner squares survive.

## Claims

| # | Claim (plain) | Source | What it supports | Confidence / caveat |
|---|---|---|---|---|
| 1 | QR codes have four error-correction levels; the strongest (H) can restore about 30% of the code. L ≈ 7%, M ≈ 15%, Q ≈ 25%. | Keyence, "What Is a QR Code?" https://www.keyence.com/resources/types-of-2d-codes_689112002.jsp ; Seagull Scientific help, "Error Correction (QR Code)" https://help.seagullscientific.com/10.1/en/Content/ErrorCorrection_QRCode.html | The four levels and their approximate percentages; damaged data can be restored | High. The % refers to codewords (data blocks), so it is "about 30%". |
| 2 | The repair uses Reed–Solomon codes: extra check data computed from the message. | Keyence (same page) | Reed–Solomon is the method | High. The script does not name it (too technical); it says "extra backup blocks". |
| 3 | More error correction means less room for the message (bigger code for the same message). | Seagull Scientific help (same page) | Trade-off between level and capacity | High. Not in the script; noted for accuracy. |
| 4 | The three big corner squares (finder / position detection patterns) sit top-left, top-right and bottom-left. The scanner uses them to find the code and work out which way it is turned. | php-qrcode terminology https://php-qrcode.readthedocs.io/en/main/Appendix/Terminology.html ; Keyence (same page) | Location of the finder patterns and their purpose | High. Damaging a finder pattern can stop the scan, so the torn corner in the video is the bottom-right one. |
| 5 | Logos can sit in the middle of a QR code because error correction fills in the covered area. | Follows from claim 1; common practice with level Q/H codes | Logo covering part of the code still scans | High as long as the logo stays well under the correction limit and avoids the corner squares. The video's own code is checked with a decoder. |
| 6 | Totals analogy: knowing three numbers and their total lets you rebuild any one missing number. | Arithmetic | Simple "backup data" idea (a parity/checksum) | Exact. It is a much simpler cousin of Reed–Solomon; the script says the QR code "does a much stronger version". |

QR codes were developed by Denso Wave in 1994 (Keyence; Scandit https://www.scandit.com/products/barcode-scanner/symbologies/qr-code/). Not used in the script.

## Do not accidentally imply
- That you can tear off *any* corner. Three corners hold the finder squares; only the bottom-right is safe.
- That 30% is a precise area anywhere on the code. It is about 30% of the data blocks, at the strongest setting only.
- That every QR code has the strongest setting. Many use lower levels.
- That the backup blocks are a copy of the message. They are calculated from it.
- That the totals trick is exactly what QR codes do. It is a simple picture of the same idea.

## Verification in production
The QR code on screen is a real, generated level-H code. The torn and logo frames are decoded with a QR reader during QA to prove they still scan.

## Production note
jsQR could not read the code when the tear also covered the small alignment square near the bottom-right. The final tear stays clear of it. Real phone scanners may be more forgiving, but the video only shows damage that was proven to decode.

Real layout of this code (level H, version 3): 26 message blocks, 44 backup blocks. The message blocks sit mostly on the right; the backup covers most of the square.
