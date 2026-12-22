HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p envseq; HERE=$HERE python3 - <<'P'
import sys,os;H=os.environ['HERE'];sys.path.insert(0,H)
from post import fix
from PIL import Image
for i in range(61):
    m=fix(f'env/{i:03d}.png');b=Image.new('RGB',m.size,'#E3E9D3');b.paste(m,(0,0),m);b.save(f'envseq/{i:03d}.png')
    if i==0:b.save(H+'/../../assets/img/play/envelope-880.webp',quality=88,method=6)
P
ffmpeg -y -loglevel error -framerate 30 -i envseq/%03d.png -vf "scale=880:880:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset veryslow -crf 19 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -an $HERE/../../assets/video/envelope.mp4; ls -la $HERE/../../assets/video/envelope.mp4
