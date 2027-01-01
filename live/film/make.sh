# Renders the four films. Needs Python with wgpu, numpy, scipy, numba and pillow, ffmpeg, and a graphics card.
# mkdir -p dem out && python dem.py && python river.py && bash make.sh, then copy the .avif, .webp and .json files to ../films
set -e
for s in winter autumn spring summer; do
 python film.py $s
 ffmpeg -y -loglevel error -i out/$s.mkv -c:v libsvtav1 -preset 4 -crf 46 -g 24 -pix_fmt yuv420p10le -svtav1-params "tune=0:scd=0:lp=4:irefresh-type=2" -f avif -loop 0 out/$s.raw.avif 2>/dev/null
 python pack.py out/$s.raw.avif out/$s.avif
 ffmpeg -y -loglevel error -i out/$s.mkv -vf "select='not(mod(n,24))'" -fps_mode passthrough -c:v libwebp -quality 74 -compression_level 6 out/$s-%02d.webp
 ls -l out/$s.avif
done
