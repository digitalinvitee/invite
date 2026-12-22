# Scenes of the home page

Every large picture on the home page is a rendered 3D set of the studio's own work. The screens are the pictures in
`assets/img/work/`, so when a project's picture changes, its scene has to be rendered again.

Needs Python with `bpy` (Blender as a module), Pillow and NumPy, and ffmpeg. Run everything from an empty working
folder outside the repository; the renders are written there.

| Step | Command | Makes |
|---|---|---|
| Wide scenes | `python3 …/scenes.py 2400 1350 40 d kai savane savane-ka solea jetour jetour-ka casa inv` | `sc_*_d2400.png` |
| Square scenes for phones | `python3 …/scenes.py 900 900 14 m kai savane savane-ka solea jetour jetour-ka casa inv` | `sc_*_m900.png` |
| The ring, 108 pictures of one turn | `mkdir ring; python3 …/ring.py 1120 10 0 1` | `ring/n000.png` to `n107.png`, carries on where it stopped |
| The ring beside the contact form | `python3 …/ring_dark.py 1200 1000 24` | `dark_1200.png` |
| Websites page: two sets, three plans | `pages.py 2000 1125 18 d savane solea`, `pages.py 900 900 14 m savane solea`, `pages.py 960 640 16 d one five five-ka more`; `SAVANE_SHOT`, `SOLEA_SHOT` and `BOOKING_SHOT` name a frame of each film | `pg_*.png` |
| Campaigns page | `campaigns.py 1280 800 16 d visuals rsvp`, `campaigns.py 960 640 16 d pk1 pk2 pk3` | `cp_*.png` |
| Invitations page: guests, packages | `invitations.py 760 640 16 simple ready custom corporate corporate-ka`, `invitations.py 1760 1000 14 sealed opened` | `iv_*.png` |
| The envelope, 61 pictures | `mkdir env; envelope.py 880 880 10 $(seq 0 60)`, then `envelope_film.sh` | `assets/video/envelope.mp4` |
| Pictures for the page | `python3 …/export.py` | `assets/img/home/` |
| The film of the ring | `bash …/film.sh` | `assets/video/home-ring.mp4` |

The film is three equal parts of 36 pictures at 30 a second; `STEP` in `js/home/Scenes.js` is the length of one part.
