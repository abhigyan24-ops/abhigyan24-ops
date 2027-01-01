# Renders the four films. Needs Python with wgpu, numpy, scipy, numba and pillow, ffmpeg, and a graphics card.
# mkdir -p dem out && python dem.py && python river.py && bash make.sh, then copy the .avif, .webp and .json files to ../films
set -e
# the films are encoded while the next season renders
pack() {
 python bar.py $1 $3
 set -- $1-$3 $2
 ffmpeg -y -loglevel error -i out/$1.mkv -c:v libsvtav1 -preset 4 -crf $2 -g 24 -pix_fmt yuv420p10le -svtav1-params "tune=0:scd=0:lp=4:irefresh-type=2" -f avif -loop 0 out/$1.raw.avif 2>/dev/null
 python pack.py out/$1.raw.avif out/$1.avif
 ffmpeg -y -loglevel error -i out/$1.mkv -vf "select='not(mod(n,24))'" -fps_mode passthrough -c:v libwebp -quality 74 -compression_level 6 out/$1-%02d.webp
 ls -l out/$1.avif
}
node bar.mjs out
for s in winter spring summer autumn; do python film.py $s; wait; { q=$([ $s = winter ] && echo 54 || echo 48); pack $s $q wide; pack $s $q phone; } & done; wait
