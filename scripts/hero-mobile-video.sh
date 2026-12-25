#!/usr/bin/env bash
# Builds public/hero-video-mobile.mp4: a square cut of hero-video.mp4 for phones.
# Each shot has its own crop position so the person in it stays in frame.
# Re-tune the cut times and x positions if hero-video.mp4 is ever replaced.
set -euo pipefail
cd "$(dirname "$0")/.."

# if(lt(t, <shot end in seconds>), <left edge of the 1080px crop>, ...next shot)
# The last shot pans left, following the pastor.
X='if(lt(t,1.385),228,if(lt(t,1.85),840,if(lt(t,2.52),727,if(lt(t,4.09),516,if(lt(t,5.99),535,if(lt(t,8.29),798,if(lt(t,9.69),0,if(lt(t,10.69),746,if(lt(t,11.93),478,min(840,996-(t-11.93)*57))))))))))'

# hero-video.mp4 has a dark overlay baked in (its whites peak near 50%). Lift most of it
# back out here, because the page adds its own scrim behind the text.
LIFT='colorlevels=rimax=0.625:gimax=0.625:bimax=0.625'

ffmpeg -v error -y -i public/hero-video.mp4 \
  -vf "crop=1080:1080:'$X':0,$LIFT,scale=900:900" \
  -an -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart \
  public/hero-video-mobile.mp4
