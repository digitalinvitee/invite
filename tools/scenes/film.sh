HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p seq; HERE=$HERE python3 - <<'P'
import os,sys;sys.path.insert(0,os.environ['HERE'])
import os
from post import fix
from PIL import Image
for i in range(109):
    p=f'ring/n{i%108:03d}.png';o=f'seq/{i:03d}.png'
    m=fix(p);b=Image.new('RGB',m.size,'#F7F7F5');b.paste(m,(0,0),m);b.save(o)
P
ffmpeg -y -loglevel error -framerate 30 -i seq/%03d.png -vf "scale=1120:896:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset veryslow -crf 20 -g 6 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -an $HERE/../../assets/video/home-ring.mp4; ls -la $HERE/../../assets/video/home-ring.mp4
# the lighter film for phones
ffmpeg -y -loglevel error -framerate 30 -i seq/%03d.png -vf "scale=720:576:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset veryslow -crf 22 -g 6 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -an $HERE/../../assets/video/home-ring-720.mp4
