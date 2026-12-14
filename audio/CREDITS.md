# Efectos de sonido

CC0 1.0 (dominio público). Archivos alojados con el juego, sin peticiones a terceros.

- build-thud.ogg: mezcla de "Wooden Thud (Mono)" de Breviceps (https://freesound.org/people/Breviceps/sounds/449955/) y "Puff of Smoke" de qubodup (https://freesound.org/people/qubodup/sounds/714257/), ambos de Freesound. Golpe sin silencio inicial y nube de polvo solapada, normalizado a -19 LUFS.
- ambience-street.ogg: "street ambience.wav" de OutofPhaze (https://freesound.org/people/OutofPhaze/sounds/463901/). Bucle de 46 s del tramo más estable, a -23 LUFS.
- ambience-night.ogg: "Crickets ambient noise (loopable)" (https://opengameart.org/content/crickets-ambient-noise-loopable), a -23 LUFS.
- rain-1.ogg y rain-stormy.ogg (antes rain-2.ogg): "Rain (loopable)" de Ylmir (https://opengameart.org/content/rain-loopable), a -23 LUFS. Se alternan entre días de lluvia.
- Los bucles de ambiente llevan 0,1 s extra al final (copia del inicio) y se repiten en duración - 0,1 s, para evitar el chasquido de la compresión OGG.
- power-off.ogg (apagón): sintetizado para el juego (chasquido de corte y zumbido de red que pierde tono), acelerado a 0,9 s.
- power-on.ogg (vuelve la luz): "recharge.wav" del "Electricity Game Sound Pack" de faxcorp (https://opengameart.org/node/150369), CC0; bajado un semitono, acelerado y recortado a 0,9 s con fundido final.
- thunder-1.ogg, thunder-2.ogg, thunder-3.ogg: a partir de "thunderclap.ogg" de Jerimee (https://opengameart.org/content/thunder), licencia CC-BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Recortado sin el siseo inicial (paso bajo a 2,2 kHz); thunder-2 es una versión más grave y thunder-3 una más aguda y corta.
- demolish.ogg: derrumbe de piedra mezclado a partir de "75 CC0 breaking / falling / hit sfx" de rubberduck (https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx): bfh1_hit_02, bfh1_rock_breaking_01, bfh1_rock_falling_01, _03 y _09 escalonados, con fundido final y normalizado a -19 LUFS; después bajado de tono (x0,68) y acortado a 0,6 s.
- build.ogg (ya no se usa; se conserva), road.ogg, ui.ogg: Kenney, Impact Sounds. Originales: impactMining_001, impactSoft_heavy_001, impactSoft_medium_000. https://kenney.nl/assets/impact-sounds
- fireworks-burst-1.ogg a fireworks-burst-6.ogg (estallidos de los fuegos artificiales de los hitos): a partir de fw_02, fw_06 y bang_03 de "25 CC0 bang / firework SFX" de rubberduck (https://opengameart.org/node/92774). Dos variantes de cada una con distinto tono (x0,80 a x1,08), filtro de distancia (paso bajo de 3 a 6 kHz) y eco, a -22 LUFS; en el juego cada estallido elige una al azar con tono y volumen variables.
- fire.ogg: AntumDeluge, Fire Crackling. https://opengameart.org/content/fire-crackling/
- firefighters.ogg: aquinn, Sirens and Alarm Noise. Extracto de 3 segundos con entrada/salida gradual. https://opengameart.org/content/sirens-and-alarm-noise

Licencia: https://creativecommons.org/publicdomain/zero/1.0/
Los tonos de mejoras, ascensos y apagones y las alternativas sin archivos se sintetizan mediante Web Audio.

## Música

Temas proporcionados por el usuario (generados con IA). La licencia CC0 de los efectos no se aplica a esta música.

- music-day-1.ogg (Day 1) y music-day-2.ogg (Day 2, antes quiet-city-dawn.ogg): suenan de día (6:30 a 19:30 de juego).
- music-night-1.ogg (Night 1) y music-night-2.ogg (Night 2): suenan de noche. Night 2 está duplicado (dos vueltas encadenadas con un fundido cruzado de 3 s), 5:39.
- Tratamiento: recortados antes del silencio y del fundido final, ganancia fija a -16,5 LUFS con limitador a -1 dBFS solo en picos, OGG Vorbis q5 a 48 kHz.
- music-celebration.ogg (hitos): comienzo de "Just a random fanfare" de Spring Spring (https://opengameart.org/content/just-a-random-fanfare), CC0. Dos primeras frases (5,3 s) con fundido suave, eco corto y agudos suavizados, a -18 LUFS (7,3 s). Suena una vez: la canción en curso se desvanece y vuelve después.
- En el juego los temas nunca se solapan: al cambiar de tema (al terminar uno, o al pasar de día a noche) el actual se desvanece en 2,5 s, hay 1,5 s de silencio y el siguiente entra en 1,5 s. Los dos temas de cada periodo se alternan.
