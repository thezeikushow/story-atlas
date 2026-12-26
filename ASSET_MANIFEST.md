# Asset manifest

Braces mean one file per name. All files are PNG.

| Asset ID | Purpose | Frame size | Frames | Transparent | Priority |
|---|---|---|---|---|---|
| `chr_body_{idle,work,eat}` | Base body without hair or clothes | 96x96 | 4 each | yes | P1 |
| `chr_body_sleep` | Sleeping body | 96x96 | 2 | yes | P1 |
| `chr_face_{neutral,happy,hungry,sleepy,surprised}` | Expressions, aligned to the head | 96x96 | 1 each (blink: 2) | yes | P1 |
| `chr_hairback_pony_{idle,work,eat,sleep}` | Default hair, behind body | 96x96 | match body | yes | P1 |
| `chr_hairfront_pony_{idle,work,eat,sleep}` | Default hair, over face | 96x96 | match body | yes | P1 |
| `chr_top_sage_{idle,work,eat}` | Default hoodie | 96x96 | match body | yes | P1 |
| `chr_bottom_shorts_{idle,work,eat}` | Default shorts, socks, shoes | 96x96 | match body | yes | P1 |
| `chr_acc_glasses_{idle,work,eat}` | Glasses | 96x96 | match body | yes | P2 |
| `chr_hair{back,front}_{long,bob}_{idle,work,eat,sleep}` | Shop hairstyles | 96x96 | match body | yes | P3 |
| `chr_top_{plum,mustard,ink}_{idle,work,eat}` | Shop hoodies | 96x96 | match body | yes | P3 |
| `room_bedroom_{day,night}` | Bedroom background | 192x128 | 1 | no | P1 |
| `room_{living,garden,workshop}_{day,night}` | Other environments | 192x128 | 1 | no | P2 |
| `fur_{bed,desk,chair}` | Basic furniture | 96x96 | 1 | yes | P1 |
| `fur_{laptop,gamingpc}` | Computer tiers | 48x48 | 2 | yes | P2 |
| `deco_{plant_a,plant_b,lamp,rug,shelf,window_city,quilt}` | Shop decorations | 48x48 | 1 | yes | P3 |
| `food_{onigiri,bubbletea,ramen}` | Food icons and held item | 32x32 | 1 | yes | P2 |
| `prn_{basic,advanced,pro}_idle` | Printers at rest | 64x64 | 1 | yes | P1 |
| `prn_{basic,advanced,pro}_print` | Printers working | 64x64 | 4 | yes | P2 |
| `fil_{pla,plaplus,premium}` | Filament spools | 32x32 | 1 | yes | P2 |
| `item_{keychain,figurine,planter,diceset}` | Printed products | 32x32 | 1 | yes | P2 |
| `grade_{s,a,b,c,d}` | Quality badges | 16x16 | 1 | yes | P3 |
| `ui_atlo` | ATLO coin | 16x16 | 1 (spin: 6) | yes | P1 |
| `ui_{hunger,bond}` | Status icons | 16x16 | 1 | yes | P3 |
