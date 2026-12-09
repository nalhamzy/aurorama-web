// COPY of apps/aurorama/server/model.mjs (private repo nalhamzy/aurorama-app). Keep in step with the app:
// the site and the app must give the same verdict. Copied 2026-12-09 after the IGRF-14 apex-latitude change (on top of d41a6ba).
// JS twin of lib/domain/*.dart (geomag, ovation, kp, sun_moon, storm, verdict).
// Pure functions, same constants. Times are epoch milliseconds throughout.
// Change a constant in the Dart model, change it here; model.test.mjs checks parity.

const RAD = Math.PI / 180;
const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const MIN = 60e3;
const HOUR = 3600e3;

// ---------------------------------------------------------------- geomag
// Magnetic latitude = modified-apex latitude at 110 km, the frame auroral ovals are drawn in
// (within a few tenths of a degree of AACGM at ground level). Field lines traced through
// IGRF-14 at epoch 2026.5 by tool/apex_grid.py, stored on a 3 x 5 degree grid (rows lat
// -90..90, columns lon -180..180) as int16 tenths of a degree, little-endian, base64.
// Same string and same arithmetic as lib/domain/geomag.dart. Bilinear error < 0.5 degree.
// The polar cap reads about 79.4 (tracing stops at 30 Earth radii). Replaced a centred
// dipole that put Europe 3-6 degrees too far poleward and the south 3-4 too far equatorward.
export const APEX_EPOCH = 2026.5;
const APEX_DLAT = 3;
const APEX_DLON = 5;
const APEX_ROWS = 61;
const APEX_COLS = 73;
const APEX_B64 = [
  'Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9',
  'Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9Fv0W/Rb9',
  'Fv0H/Qn9DP0O/RH9E/0W/Rj9G/0d/SD9Iv0k/Sb9KP0q/Sv9Lf0u/S/9MP0x/TL9Mv0y/TL9Mv0y/TH9Mf0w/S/9Lv0s/Sv9',
  'Kf0o/Sb9JP0i/SD9Hf0b/Rn9Fv0U/RH9D/0M/Qr9CP0G/QP9Av0A/f78/fz7/Pr8+vz5/Pn8+fz5/Pr8+/z8/P38//wB/QP9',
  'Bf0H/f38Av0H/Qz9Ef0W/Rv9IP0l/Sn9Lv0y/Tb9Of09/UD9Q/1F/Uj9Sv1L/Uz9Tf1O/U79Tv1O/U39TP1L/Ur9SP1G/UT9',
  'Qf0+/Tv9OP00/TH9Lf0p/ST9IP0b/Rf9Ev0N/Qj9A/3//Pr89fzx/O386fzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob85/zq/O/8',
  '8/z4/P38+fwA/Qj9EP0X/R79Jf0s/TP9Of0//UX9Sv1P/VT9WP1c/V/9Yv1l/Wf9aP1p/Wr9av1q/Wn9aP1n/WX9Y/1h/V79',
  'W/1X/VP9T/1L/Ub9Qf08/Tf9Mf0r/SX9Hv0Y/RH9Cv0D/fv89Pzs/Ob85vzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob8',
  '5vzp/PH8+fz8/Ab9EP0Z/SP9LP00/T39Rf1M/VT9W/1h/Wf9bf1y/Xb9ev1+/YD9g/2E/YX9hv2G/YX9hP2D/YH9fv18/Xj9',
  'df1x/W39aP1k/V/9Wf1T/U39R/1A/Tn9Mv0q/SL9Gf0Q/Qf9/vz0/Or85vzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob8',
  '5vzm/Oj88vz8/Af9Ev0d/Sj9M/09/Uf9UP1Z/WL9av1y/Xn9gP2H/Yz9kf2W/Zr9nf2f/aH9ov2i/aH9oP2f/Z39mv2X/ZP9',
  'kP2L/Yf9gv19/Xj9cv1s/Wb9X/1Y/VH9Sf1B/Tj9L/0l/Rv9Ef0G/fv87/zm/Ob85vzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob8',
  '5vzm/Ob87/z7/Af9F/0j/S/9O/1G/VH9XP1m/XD9ef2C/Yv9k/2a/aH9p/2t/bL9tv25/bv9vf2+/b79vf27/bn9tv2z/a/9',
  'q/2m/aH9nP2X/ZH9jP2G/X/9ef1y/Wr9Yv1a/VH9SP0+/TT9Kf0e/RL9Bv36/O385vzm/Ob85vzm/Ob85vzm/Ob85vzm/Ob8',
  '5vzm/Ob88fz+/Av9F/0s/Tj9Rf1R/Vz9aP1z/X39iP2S/Zv9pP2t/bX9vP3D/cn9zv3S/db92P3Z/dr92f3Y/dX90v3P/cr9',
  'xv3B/bv9tv2w/av9pf2f/Zj9kv2L/YT9ff11/Wz9Y/1a/VD9Rf06/S79I/0W/Qr9/fzw/Ob85vzm/Ob85vzm/Ob85vzm/Ob8',
  '5vzm/Oz8+fwG/RL9H/0s/UT9UP1c/Wn9dP2A/Yv9lv2h/av9tf2+/cf90P3Y/d/95f3r/e/98v31/fb99v31/fL97/3r/ef9',
  '4f3c/db90P3K/cT9vf23/bH9q/2k/Z39lv2P/Yf9f/12/Wz9Yv1Y/Uz9Qf01/Sn9Hf0R/QX9+fzv/Ob85vzm/Ob85vzm/Ob8',
  '5vzw/Pr8Bv0S/R79K/03/UT9Xv1q/Xb9gv2O/Zn9pf2w/bv9xf3P/dn94v3r/fP9+/0B/gf+DP4P/hH+Ev4S/hD+Df4J/gT+',
  '/v34/fH96v3k/d391v3Q/cn9w/28/bb9r/2p/aH9mv2S/Yn9gP12/Wv9YP1V/Ur9Pv0y/Sf9HP0S/Qn9Af37/Pf89fz2/Pn8',
  '/vwF/Q79F/0i/S39Of1F/VH9Xv15/YX9kf2d/aj9tP2//cr91f3f/er99P39/Qb+Dv4W/h3+I/4o/iz+Lv4v/i7+K/4n/iL+',
  'HP4V/g7+Bv7+/fb97/3o/eH92v3U/c79x/3B/bv9tP2t/aX9nP2T/Yr9gP11/Wv9YP1V/Ur9P/02/S39Jf0e/Rr9F/0W/Rf9',
  'Gv0f/SX9Lf02/UD9Sv1W/WH9bf15/ZX9of2s/bj9xP3P/dr95f3w/fr9Bf4O/hj+If4q/jL+Of5A/kX+SP5K/kv+Sf5G/kH+',
  'O/40/iz+I/4a/hH+Cf4B/vn98v3r/eT93v3Y/dP9zP3G/b/9uP2w/aj9n/2V/Yv9gf13/W39Y/1Z/VD9Sf1C/T39Of03/Tf9',
  'OP07/T/9Rf1N/VX9Xv1o/XP9fv2J/ZX9sv29/cn91P3g/ev99v0A/gv+Ff4g/in+M/48/kX+Tv5V/lz+Yf5l/mf+Z/5l/mH+',
  'W/5U/kv+Qv44/i7+JP4a/hL+Cf4C/vv99f3v/en95P3e/dj90v3M/cT9vf20/av9ov2Y/Y/9hv19/XT9bf1m/WD9XP1Z/Vj9',
  'WP1Z/Vz9Yf1m/W39df19/Yf9kf2c/af9sv3P/dr95v3x/fz9B/4S/hz+J/4x/jv+Rf5O/lj+Yf5p/nH+eP59/oH+g/6D/oD+',
  'e/51/mz+Yv5X/kz+Qf42/iz+Iv4a/hL+C/4E/v/9+v31/fD96/3l/d/92f3S/cr9wv25/bH9qP2g/Zj9kP2J/YT9f/18/Xr9',
  'ef15/Xv9fv2C/Yf9jf2V/Z39pv2v/br9xP3P/e39+P0D/g7+Gf4j/i7+OP5C/kz+Vv5g/mn+c/58/oT+jP6T/pn+nf6f/p/+',
  'nP6W/o7+hP55/m3+YP5U/kj+Pf4z/ir+If4a/hT+D/4K/gb+Av79/fn99P3u/ej94f3Z/dL9yv3C/br9s/2t/af9ov2f/Zz9',
  'm/2a/Zv9nP2f/aP9qP2u/bX9vP3F/c792P3i/e39C/4W/iD+K/42/kD+Sv5V/l7+aP5y/nv+hf6O/pf+oP6o/q/+tf65/rv+',
  'u/63/rD+p/6c/pD+gv51/mf+Wv5O/kP+Ov4x/ir+JP4f/hv+F/4U/hD+DP4I/gT+/v34/fL96/3k/d391v3Q/cr9xf3C/b/9',
  'vf28/bz9vf2+/cH9xP3J/c791f3c/eT97f33/QH+C/4p/jT+Pv5J/lP+Xf5n/nH+e/6E/o7+l/6g/qn+sv67/sP+y/7R/tb+',
  '2P7X/tL+y/7B/rT+pv6Y/on+ev5s/mD+VP5K/kH+Ov40/i/+LP4p/ib+I/4h/h3+Gv4V/hD+C/4F/v79+P3y/e396P3k/eH9',
  '3/3e/d393v3e/eD94/3m/er97/31/fz9BP4M/hb+H/4p/kj+Uv5c/mb+cf57/oT+jv6X/qH+qv6z/rz+xP7N/tb+3/7n/u3+',
  '8v70/vP+7v7m/tr+zP69/q3+nf6N/n7+cf5l/lr+Uv5K/kX+QP49/jv+Of43/jb+M/4x/i3+Kf4k/h/+Gv4U/g/+C/4H/gT+',
  'Af4A/v/9//3//QH+Av4E/gf+C/4Q/hX+HP4j/iz+Nf4+/kj+Z/5x/nv+hf6P/pj+ov6r/rT+vf7G/s/+1/7g/un+8v76/gL/',
  'Cf8O/xD/D/8J/wD/9P7l/tT+wv6x/qD+kf6D/nb+a/5i/lv+Vv5S/k/+Tf5M/kz+S/5K/kn+Rv5D/j/+O/42/jH+Lf4p/ib+',
  'I/4i/iH+IP4h/iL+I/4k/ib+Kf4s/jD+Nv48/kP+S/5U/l3+Z/6G/pD+mv6j/q3+tv6//sn+0f7a/uP+6/7z/vz+BP8N/xb/',
  'Hv8l/yv/Lf8r/yX/G/8N//3+6/7Y/sX+tP6k/pX+iP59/nT+bf5o/mT+Yv5h/mH+Yf5i/mL+Yf5g/l7+W/5X/lP+T/5L/kj+',
  'Rf5D/kL+Qv5C/kP+RP5F/kb+SP5K/k3+Uf5W/lz+Y/5r/nT+ff6G/qb+r/65/sL+y/7U/t3+5v7v/vf+//4I/xD/GP8g/yn/',
  'Mv86/0L/R/9K/0j/Qf82/yf/Ff8C/+7+2v7I/rf+qP6a/o/+hv5//nr+d/52/nb+d/54/nr+e/57/nv+ev53/nT+cf5u/mr+',
  'Z/5l/mT+Y/5j/mT+Zf5m/mf+aP5q/mv+bv5x/nb+fP6D/ov+k/6c/qb+xv7P/tj+4f7q/vP+/P4E/wz/Ff8d/yT/LP80/zz/',
  'Rf9O/1b/Xv9k/2f/ZP9d/1H/QP8t/xn/A//v/tz+yv67/q7+ov6a/pP+jv6M/ov+jP6N/pD+kv6V/pb+l/6W/pX+kv6Q/o3+',
  'iv6H/oX+hP6E/oX+hv6H/oj+if6K/ov+jf6P/pL+lv6c/qP+qv6z/rz+xv7m/u/++P4B/wn/Ev8a/yL/Kv8y/zr/Qf9I/1D/',
  'WP9h/2r/c/97/4H/hP+B/3n/bP9a/0b/MP8a/wT/8P7e/s/+wf62/q7+qP6k/qL+of6j/qX+qf6s/rD+sv60/rT+s/6x/q/+',
  'rP6q/qj+pv6l/qb+p/6o/qr+q/6s/qz+rf6u/rD+sv62/rz+w/7K/tP+3P7m/gb/D/8Y/yH/Kf8x/zn/QP9I/1D/V/9e/2X/',
  'bf90/33/hv+Q/5j/nv+h/57/lf+H/3T/Xv9H/zD/Gv8F//P+4/7W/sv+w/6+/rr+uf65/rv+v/7D/sj+zP7P/tL+0v7S/tH+',
  'z/7M/sr+yP7H/sf+x/7I/sr+zP7N/s7+zv7O/s/+0P7T/tb+3P7i/ur+8/79/gb/Jv8w/zj/QP9I/1D/V/9f/2b/bv91/3z/',
  'gv+J/5H/mv+j/6z/tf+8/77/u/+x/6L/jv93/1//R/8w/xv/CP/5/uz+4v7a/tX+0v7R/tL+1f7Z/t7+5P7p/u3+8P7y/vL+',
  '8f7v/u3+6/7p/uj+6P7p/ur+7P7u/vD+8P7w/vD+8P7x/vP+9v78/gL/Cv8T/x3/Jv9H/1D/WP9g/2j/b/92/33/hf+M/5L/',
  'mf+g/6b/rv+3/8D/yv/S/9n/2//Y/83/vf+o/5D/d/9e/0f/Mf8f/w//A//5/vL+7v7s/uv+7f7w/vX++/4B/wf/DP8Q/xL/',
  'Ev8R/xD/Dv8M/wr/Cv8J/wr/DP8O/xD/Ev8S/xL/Ef8Q/xH/E/8W/xv/Iv8q/zP/Pf9H/2f/cP95/4D/h/+O/5X/nP+j/6r/',
  'sP+3/73/xP/L/9T/3f/n//D/9v/5//T/6f/Y/8P/qv+Q/3b/Xv9I/zb/J/8b/xL/DP8I/wf/B/8J/w3/Ev8Z/x//Jv8s/zD/',
  'Mv8y/zL/Mf8v/y3/LP8r/yv/LP8u/zD/M/80/zT/M/8y/zH/Mf8y/zb/O/9C/0r/U/9d/2f/h/+Q/5n/oP+n/63/tP+6/8H/',
  'yP/O/9X/2//h/+n/8f/7/wQADQATABUAEQAFAPT/3f/E/6n/j/92/2D/Tv8//zT/LP8n/yT/I/8k/yb/Kv8w/zf/Pv9G/0z/',
  'UP9T/1P/U/9S/1D/T/9N/03/Tf9O/1D/Uv9V/1b/Vv9U/1L/Uf9R/1L/Vf9a/2H/av9z/33/h/+n/7D/uf/A/8b/zP/T/9n/',
  '4P/m/+z/8//5/wAABgAPABgAIgArADEAMgAtACEADwD4/97/w/+o/4//ev9o/1n/T/9H/0P/Qf9B/0L/Rf9J/0//Vv9e/2b/',
  'bP9x/3T/df90/3P/cv9w/2//bv9u/2//cf90/3b/d/93/3X/c/9x/3D/cv91/3r/gf+J/5P/nf+n/8b/0P/Y/9//5v/s//L/',
  '+P8AAAQACgARABcAHQAlAC0ANgBAAEkATgBPAEoAPQAqABMA+f/d/8L/qf+U/4L/dP9q/2T/YP9f/1//Yf9k/2n/b/92/37/',
  'hv+N/5L/lf+W/5b/lf+U/5L/kf+Q/5D/kf+T/5X/mP+Z/5j/lv+T/5H/kP+R/5T/mf+g/6j/sv+8/8b/5f/v//f/AAAEAAoA',
  'EAAWABwAIwApAC8ANQA7AEMATABVAF4AZgBrAGwAZgBZAEYALgATAPj/3f/E/6//nv+R/4f/gv9//37/f/+B/4T/if+P/5f/',
  'n/+n/67/s/+2/7f/t/+2/7X/tP+y/7H/sf+y/7T/t/+5/7r/uf+2/7P/sf+v/7D/s/+4/77/x//R/9v/5f8DAA0AFQAcACMA',
  'KAAuADQAOgBBAEcATQBTAFoAYgBqAHMAfACEAIkAiACCAHUAYgBKAC8AEwD4/+D/y/+7/67/pv+h/57/nv+f/6L/pf+q/7D/',
  't//A/8j/z//U/9f/2P/Y/9j/1//V/9T/0//T/9P/1f/Y/9r/2//Z/9f/0//Q/8//z//R/9b/3f/l/+//+f8DACEAKwAzADsA',
  'QQBHAEwAUgBZAF8AZQBsAHIAeQCBAIkAkgCaAKIApgClAJ4AkQB9AGUASwAvABUA///p/9n/zf/F/8D/v/+//8H/w//G/8v/',
  '0f/Z/+H/6v/x//b/+f/6//r/+f/4//f/9v/1//T/9f/3//n/+//7//r/9//z//D/7v/u//D/9f/7/wIADQAXACEAPwBIAFEA',
  'WABeAGQAagBwAHcAfQCDAIoAkQCYAJ8AqACxALkAvwDDAMEAugCtAJkAggBnAEwAMgAbAAcA+P/s/+X/4f/g/+D/4v/l/+j/',
  '7f/z//r/AAALABIAFwAaABsAGwAaABoAGAAXABYAFQAWABgAGgAbABsAGgAWABIADwANAA0ADgATABkAIQAqADUAPwBcAGUA',
  'bgB1AHsAggCIAI4AlACbAKIAqACvALcAvwDHAM8A1wDdAOAA3gDWAMkAtgCeAIQAagBQADoAJwAYAA0ABgAAAAAAAAADAAcA',
  'CgAPABUAHAAkACwAMwA4ADsAPAA8ADwAOwA6ADkANwA3ADcAOQA6ADsAOwA5ADYAMgAuACwALAAtADEANwA+AEcAUgBcAHgA',
  'gQCKAJEAmACeAKUAqwCyALkAwADHAM4A1gDeAOYA7gD1APoA/AD6APIA5QDSALsAogCIAHAAWgBHADkALgAoACQAIwAkACYA',
  'KQAtADEANwA+AEYATgBUAFkAXABdAF0AXQBcAFsAWgBZAFgAWQBaAFsAXABbAFkAVgBSAE4ASwBLAEwATwBVAFwAZABuAHgA',
  'lACdAKYArQC0ALsAwQDIAM8A1gDdAOUA7QD0AP0ABQEMARMBGAEZARYBDgEBAe8A2QDAAKcAkAB7AGkAWwBRAEoARwBGAEcA',
  'SQBMAFAAVABaAGAAaABvAHYAegB9AH4AfgB+AH0AfAB7AHoAegB6AHoAewB8AHsAeQB1AHEAbQBqAGkAagBtAHIAeQCBAIoA',
  'lACwALkAwQDJANAA1wDeAOUA7AD0APsAAwELARMBGwEjASsBMQE1ATYBMwErAR4BDAH3AN8AyACxAJwAiwB+AHQAbQBqAGkA',
  'agBsAG8AcwB3AHwAgwCKAJEAlwCbAJ4AnwCfAJ8AngCdAJwAmwCbAJsAmwCcAJwAmwCYAJUAkACNAIoAiACJAIsAkACWAJ4A',
  'pwCwAMsA1ADdAOQA7ADzAPoAAQEJAREBGQEhASkBMgE6AUIBSQFPAVIBUwFPAUcBOgEqARUB/wDoANMAvwCvAKEAmACRAI4A',
  'jQCNAI8AkgCWAJoAnwClAKwAswC4ALwAvwDAAMAAwAC/AL4AvQC8ALwAvAC8ALwAvAC6ALgAtACwAKwAqQCnAKgAqgCuALMA',
  'ugDDAMsA5wDvAPgAAAEHAQ8BFgEeASYBLgE2AT8BRwFQAVgBYAFnAW0BcAFvAWwBZAFXAUcBNAEfAQoB9QDjANMAxgC8ALYA',
  'sgCxALEAswC2ALkAvQDCAMgAzgDUANkA3QDfAOAA4QDgAOAA3wDeAN0A3QDdANwA3ADbANoA1wDTAM8AywDIAMcAxgDIAMsA',
  '0QDXAN8A5wADAQsBEwEbASMBKgEyAToBQgFLAVQBXAFlAW4BdwF+AYUBigGNAYwBiAGAAXUBZgFUAUABLAEYAQcB9wDrAOEA',
  '2wDXANUA1gDXANoA3QDhAOUA6wDwAPYA+gD+AAABAQEBAQEBAAEAAf8A/gD+AP0A/QD8APsA+QD2APMA7wDrAOgA5gDlAOcA',
  '6QDuAPQA+wADAR8BJgEuATYBPgFGAU4BVgFfAWgBcQF6AYMBjAGVAZwBowGoAaoBqQGlAZ0BkgGEAXMBYQFOATwBKwEdARAB',
  'BwEAAfwA+gD6APsA/gABAQQBCQENARIBFwEbAR4BIAEhASEBIQEhASABHwEfAR4BHgEdARwBGwEZARYBEgEOAQoBBwEFAQQB',
  'BQEIAQwBEQEXAR8BOwFCAUoBUgFaAWIBagFzAXwBhQGOAZgBoQGqAbMBugHAAcUBxwHGAcIBuwGwAaMBkwGCAXEBYAFQAUIB',
  'NgEtAScBIgEgAR8BIAEiASQBKAEsATABNAE4ATwBPgFAAUEBQQFBAUEBQAFAAT8BPwE+AT0BPAE6ATgBNQExAS0BKgEmASQB',
  'IwEkASYBKQEuATQBOwFXAV4BZgFtAXUBfgGGAY8BmAGiAasBtQG/AcgB0AHYAd4B4gHkAeMB3wHYAc4BwgGzAaQBlAGEAXUB',
  'aAFdAVQBTQFIAUYBRQFFAUYBSAFLAU4BUgFWAVkBXAFeAWABYQFhAWEBYQFhAWABYAFfAV4BXQFcAVoBVwFUAVABTQFJAUYB',
  'RAFDAUMBRQFIAUwBUQFXAXQBewGCAYoBkgGaAaMBrAG1Ab8ByQHTAdwB5QHuAfUB+wH/AQECAAL8AfUB7AHhAdMBxQG2AagB',
  'mgGOAYMBegFzAW8BawFqAWoBawFsAW4BcQF0AXcBegF8AX4BgAGBAYEBgQGBAYEBgAGAAX8BfgF9AXsBeQF2AXMBcAFsAWgB',
  'ZQFjAWIBYgFjAWYBagFvAXQBkgGYAZ8BpgGuAbcBwAHJAdIB3AHmAfAB+gEDAgsCEgIYAhwCHQIcAhkCEwIKAgAC9AHmAdkB',
  'zAG/AbMBqQGhAZoBlQGRAY8BjwGPAZABkQGUAZYBmAGbAZ0BngGfAaABoQGhAaEBoAGgAZ8BngGdAZwBmgGYAZUBkgGPAYsB',
  'iAGFAYMBggGCAYMBhQGIAY0BkgGwAbYBvQHEAcwB1AHdAeYB8AH6AQQCDgIXAiACKQIwAjUCOQI6AjkCNgIwAigCHwITAgcC',
  '+wHvAeMB2AHPAcYBwAG7AbcBtAGzAbMBswG0AbYBtwG5AbsBvAG+Ab8BwAHAAcABwAHAAb8BvwG+Ab0BuwG5AbcBtAGxAa4B',
  'qwGnAaUBowGhAaEBogGkAacBqwGwAc8B1AHbAeIB6QHyAfsBBAINAhcCIQIrAjUCPgJGAk0CUgJVAlcCVgJTAk4CRgI9AjMC',
  'KAIdAhICBwL9AfQB7AHlAeAB3AHZAdcB1gHWAdYB1wHYAdoB2wHcAd0B3gHfAd8B3wHfAd8B3wHeAd0B3AHaAdgB1gHTAdAB',
  'zQHKAccBxAHCAcEBwQHCAcQBxgHKAc8B7gHzAfkBAAIIAhACGQIiAisCNQI/AkkCUgJbAmMCaQJvAnICcwJzAnACawJkAlwC',
  'UwJJAj4CNAIqAiACGAIQAgoCBAIAAv0B+wH5AfkB+AH5AfkB+gH7AfsB/AH9Af0B/gH+Af4B/gH9Af0B/AH6AfkB9wH0AfIB',
  '7wHsAekB5gHkAeIB4QHhAeIB4wHmAekB7gEOAhMCGQIfAicCLwI3AkACSQJTAl0CZgJvAngCgAKGAosCjgKQAo8CjAKIAoIC',
  'egJyAmgCXwJVAkwCQwI7AjQCLQIoAiQCIAIeAhwCGwIaAhkCGgIaAhoCGwIbAhwCHAIcAhwCHAIcAhwCGwIaAhkCFwIVAhMC',
  'EAIOAgsCCAIGAgQCAgICAgECAgIEAgYCCQIOAi4CMwI4Aj8CRgJNAlYCXwJoAnECegKEAowClQKcAqICpwKqAqwCqwKpAqUC',
  'nwKYApACiAJ/AnYCbQJlAl4CVwJQAksCRwJDAkACPgI8AjsCOgI6AjkCOQI6AjoCOgI6AjoCOwI6AjoCOgI5AjgCNwI1AjMC',
  'MQIvAiwCKgIoAiYCJAIjAiICIgIiAiQCJgIqAi4CTgJTAlgCXgJlAm0CdQJ9AoYCjwKYAqECqQKxArgCvgLDAsYCyALHAsUC',
  'wQK8ArYCrwKnAp8ClgKOAoYCfwJ4AnICbQJpAmUCYQJfAl0CWwJaAlkCWQJYAlgCWAJYAlgCWAJYAlgCWAJXAlcCVgJUAlMC',
  'UQJPAk0CSwJJAkcCRQJEAkMCQgJCAkMCRQJHAkoCTgJvAnMCeAJ+AoUCjAKUApwCpAKtArUCvgLGAs4C1ALaAt8C4gLjAuMC',
  '4QLeAtkC0wLMAsUCvgK2Aq4CpwKgApoClAKOAooChgKCAn8CfQJ7AnoCeQJ4AncCdwJ2AnYCdgJ2AnYCdQJ1AnQCdAJzAnIC',
  'cAJvAm0CawJpAmgCZgJlAmMCYwJiAmMCZAJlAmgCawJvAo8ClAKZAp4CpAKrArICugLCAsoC0gLaAuIC6QLwAvYC+gL9Av8C',
  '/wL9AvoC9QLwAuoC4wLcAtUCzgLHAsACugK0Aq8CqgKmAqMCoAKdApsCmQKXApYClQKVApQClAKTApMCkwKSApICkQKQApAC',
  'jgKNAowCigKJAocChgKFAoQCgwKDAoMCgwKEAoYCiQKMAo8CsAK0ArkCvgLEAsoC0QLYAt8C5wLvAvYC/gIFAwsDEQMVAxgD',
  'GgMaAxgDFQMRAwwDBgMAA/kC8wLsAuYC3wLZAtQCzwLKAsYCwgK/ArwCugK4ArYCtQKzArICsgKxArACsAKvAq8CrgKuAq0C',
  'rAKrAqoCqQKoAqYCpQKkAqMCowKiAqICowKkAqUCpwKpAqwCsALQAtQC2ALdAuMC6QLvAvYC/AIEAwsDEgMZAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDFgMQAwoDBAP+AvgC8wLuAukC5QLhAt4C2wLYAtYC1ALSAtEC0ALPAs4CzQLMAssCywLKAskC',
  'yQLIAscCxgLFAsQCxALDAsICwgLBAsICwgLDAsQCxQLHAsoCzALQAu8C8wL3AvwCAQMGAwwDEgMYAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDFQMQAwwDBwMDAwAD/AL5AvYC9ALyAvAC7gLtAusC6gLpAugC5wLmAuYC',
  '5QLkAuMC4wLiAuEC4QLgAuAC4ALgAuAC4ALhAuIC4wLlAucC6QLsAu8CDgMRAxUDGQMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMZAxYDEwMRAw4DDAMKAwkDBwMGAwUDBAMDAwID',
  'AQMAA/8C/wL+Av4C/QL9Av0C/QL9Av0C/gL+Av8CAAMCAwQDBgMIAwsDDgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxkDGQMZAxkDGQMZAxkDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoD',
  'GgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgMaAxoDGgM=',
].join('');
let apexGrid = null;

function loadApex() {
  const bin = atob(APEX_B64);
  const dv = new DataView(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) dv.setUint8(i, bin.charCodeAt(i));
  const g = new Float64Array(APEX_ROWS * APEX_COLS);
  for (let i = 0; i < g.length; i++) g[i] = dv.getInt16(i * 2, true) / 10;
  return g;
}

export function geomagneticLatitude(lat, lon) {
  if (!apexGrid) apexGrid = loadApex();
  const la = clamp(lat, -90, 90);
  const lo = (((lon + 180) % 360) + 360) % 360;
  const fi = (la + 90) / APEX_DLAT;
  const fj = lo / APEX_DLON;
  const i = Math.min(Math.floor(fi), APEX_ROWS - 2);
  const j = Math.min(Math.floor(fj), APEX_COLS - 2);
  const di = fi - i;
  const dj = fj - j;
  const v = (r, c) => apexGrid[r * APEX_COLS + c];
  const west = v(i, j) * (1 - di) + v(i + 1, j) * di;
  const east = v(i, j + 1) * (1 - di) + v(i + 1, j + 1) * di;
  return west * (1 - dj) + east * dj;
}

export const ovalBoundary = (kp) => 66.5 - 1.8 * clamp(kp, 0, 9);

const KP_CURVE = [[-9, 0.0], [-6, 0.08], [-4, 0.22], [-2, 0.45], [0, 0.7], [3, 0.95]];

export function kpChance(kp, absMagLat, widen = 0) {
  const d = absMagLat - ovalBoundary(kp) + widen;
  if (d <= KP_CURVE[0][0]) return 0;
  const last = KP_CURVE[KP_CURVE.length - 1];
  if (d >= last[0]) return last[1];
  for (let i = 1; i < KP_CURVE.length; i++) {
    const a = KP_CURVE[i - 1], b = KP_CURVE[i];
    if (d <= b[0]) return a[1] + ((b[1] - a[1]) * (d - a[0])) / (b[0] - a[0]);
  }
  return 0;
}

export function gScale(kp) {
  const g = Math.round(kp) - 4;
  if (g <= 0) return 0;
  return kp < 8.99 ? Math.min(g, 4) : 5;
}

// ---------------------------------------------------------------- ovation
export const OV_COLS = 360;
export const OV_ROWS = 181;
export const KM_PER_DEGREE = 111.2;

const asJson = (body) => (typeof body === 'string' ? JSON.parse(body) : body);
const parseTime = (s) => {
  const t = Date.parse(`${s}`);
  if (!Number.isFinite(t)) throw new Error('bad OVATION time');
  return t;
};

export class OvationGrid {
  constructor(cells, observed, forecast) {
    this.cells = cells;
    this.observed = observed;
    this.forecast = forecast;
  }

  static parse(body) {
    const j = asJson(body);
    const cells = new Uint8Array(OV_COLS * OV_ROWS);
    for (const r of j.coordinates) {
      const lon = Math.trunc(r[0]);
      const lat = Math.trunc(r[1]);
      const p = Math.trunc(r[2]);
      if (!(lon >= 0 && lon < OV_COLS && lat >= -90 && lat <= 90)) continue;
      cells[lon * OV_ROWS + lat + 90] = clamp(p, 0, 100);
    }
    return new OvationGrid(cells, parseTime(j['Observation Time']), parseTime(j['Forecast Time']));
  }

  _at(lon, lat) {
    const l = ((lon % OV_COLS) + OV_COLS) % OV_COLS;
    return this.cells[l * OV_ROWS + clamp(lat, -90, 90) + 90];
  }

  probAt(lat, lon) {
    const la = clamp(lat, -90, 90);
    const lo = ((lon % 360) + 360) % 360;
    const x0 = Math.floor(lo), y0 = Math.floor(la);
    const fx = lo - x0, fy = la - y0;
    const a = this._at(x0, y0) * (1 - fx) + this._at(x0 + 1, y0) * fx;
    const b = this._at(x0, y0 + 1) * (1 - fx) + this._at(x0 + 1, y0 + 1) * fx;
    return a * (1 - fy) + b * fy;
  }
}

const VIS = [[0, 1.0], [300, 0.85], [600, 0.5], [1000, 0.2], [1200, 0.0]];
export function visibilityWeight(km) {
  if (km <= 0) return 1;
  if (km >= VIS[VIS.length - 1][0]) return 0;
  for (let i = 1; i < VIS.length; i++) {
    const a = VIS[i - 1], b = VIS[i];
    if (km <= b[0]) return a[1] + ((b[1] - a[1]) * (km - a[0])) / (b[0] - a[0]);
  }
  return 0;
}

export function ovationChance(g, lat, lon, reach = 1) {
  const north = lat >= 0;
  let best = { chance: 0, distanceKm: 0, rawPercent: 0 };
  for (let km = 0; km <= 1200 * reach; km += KM_PER_DEGREE / 2) {
    const deg = km / KM_PER_DEGREE;
    const la = north ? lat + deg : lat - deg;
    if (Math.abs(la) > 90) break;
    const p = g.probAt(la, lon);
    const c = (p / 100) * visibilityWeight(km / reach);
    if (c > best.chance) best = { chance: c, distanceKm: km, rawPercent: p };
  }
  return { ...best, chance: Math.min(1, best.chance) };
}

// ---------------------------------------------------------------- kp
export class KpSeries {
  constructor(slots) {
    this.slots = [...slots].sort((a, b) => a.time - b.time);
  }
  get isEmpty() { return this.slots.length === 0; }

  static parseForecast(body) {
    const out = [];
    for (const r of asJson(body)) {
      if (r == null || typeof r !== 'object') continue;
      const t = Date.parse(`${r.time_tag}Z`);
      let kp = null;
      if (typeof r.kp === 'number') kp = r.kp;
      else if (typeof r.kp === 'string' && r.kp.trim() !== '' && Number.isFinite(Number(r.kp))) kp = Number(r.kp);
      if (!Number.isFinite(t) || kp === null) continue;
      out.push({ time: t, kp, predicted: r.observed === 'predicted' });
    }
    if (out.length === 0) throw new Error('no Kp rows');
    return new KpSeries(out);
  }

  at(t) {
    if (this.slots.length === 0) return null;
    for (const s of this.slots) if (t >= s.time && t < s.time + 3 * HOUR) return s;
    return t < this.slots[0].time ? this.slots[0] : this.slots[this.slots.length - 1];
  }
}

export function parseKpNowAt(body) {
  const list = asJson(body);
  if (!Array.isArray(list)) return null;
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    if (r && typeof r.estimated_kp === 'number') {
      const t = Date.parse(`${r.time_tag}Z`);
      if (Number.isFinite(t)) return { kp: r.estimated_kp, at: t };
    }
  }
  return null;
}

export function parseSpeed(body) {
  const list = asJson(body);
  if (!Array.isArray(list) || list.length === 0) return null;
  const r = list[list.length - 1];
  return r && typeof r.proton_speed === 'number' ? r.proton_speed : null;
}

/**
 * Fallback: latest active proton_speed from rtsw_wind_1m.json. NOAA serves that file newest
 * first, but nothing promises the order, so the newest row is found by its time.
 */
export function parseRtswSpeed(body) {
  const list = asJson(body);
  if (!Array.isArray(list)) return null;
  let best = null;
  let bestT = -Infinity;
  for (const r of list) {
    if (!r || r.active !== true || typeof r.proton_speed !== 'number') continue;
    const t = Date.parse(`${r.time_tag}Z`);
    if (!Number.isFinite(t) || t <= bestT) continue;
    bestT = t;
    best = r.proton_speed;
  }
  return best;
}

// ---------------------------------------------------------------- sun / moon
const DAY_MS = 86400000;
const J1970 = 2440588;
const J2000 = 2451545;
const OBL = RAD * 23.4397;

const toDays = (t) => t / DAY_MS - 0.5 + J1970 - J2000;
const rightAscension = (l, b) =>
  Math.atan2(Math.sin(l) * Math.cos(OBL) - Math.tan(b) * Math.sin(OBL), Math.cos(l));
const declination = (l, b) =>
  Math.asin(Math.sin(b) * Math.cos(OBL) + Math.cos(b) * Math.sin(OBL) * Math.sin(l));
const altitudeRad = (h, phi, dec) =>
  Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(h));
const siderealTime = (d, lw) => RAD * (280.16 + 360.9856235 * d) - lw;

function sunCoords(d) {
  const m = RAD * (357.5291 + 0.98560028 * d);
  const c = RAD * (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m));
  const l = m + c + RAD * 102.9372 + Math.PI;
  return { ra: rightAscension(l, 0), dec: declination(l, 0) };
}

function moonCoords(d) {
  const l = RAD * (218.316 + 13.176396 * d);
  const m = RAD * (134.963 + 13.064993 * d);
  const f = RAD * (93.272 + 13.22935 * d);
  const lon = l + RAD * 6.289 * Math.sin(m);
  const lat = RAD * 5.128 * Math.sin(f);
  return { ra: rightAscension(lon, lat), dec: declination(lon, lat), dist: 385001 - 20905 * Math.cos(m) };
}

export function sunAltitude(t, lat, lon) {
  const d = toDays(t);
  const c = sunCoords(d);
  const h = siderealTime(d, RAD * -lon) - c.ra;
  return altitudeRad(h, RAD * lat, c.dec) / RAD;
}

export function moonAltitude(t, lat, lon) {
  const d = toDays(t);
  const c = moonCoords(d);
  const h = siderealTime(d, RAD * -lon) - c.ra;
  let alt = altitudeRad(h, RAD * lat, c.dec);
  alt += (RAD * 0.017) / Math.tan(alt + (RAD * 10.26) / (alt + RAD * 5.1));
  return alt / RAD;
}

export function moonIllumination(t) {
  const d = toDays(t);
  const s = sunCoords(d);
  const m = moonCoords(d);
  const sunDist = 149598000;
  const phi = Math.acos(
    Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra),
  );
  const inc = Math.atan2(sunDist * Math.sin(phi), m.dist - sunDist * Math.cos(phi));
  return (1 + Math.cos(inc)) / 2;
}

export const darknessFactor = (sunAlt) => clamp((-6 - sunAlt) / 6, 0, 1);
export function moonFactor(moonAlt, illumination) {
  const up = clamp(moonAlt / 5, 0, 1);
  return 1 - 0.5 * illumination * up;
}

// ---------------------------------------------------------------- storm
export const STORM_KP = 6.0;
export const STORM_BZ = -10.0;
export const STORM_BZ_MINUTES = 15;
export const STORM_MAX_AGE_MIN = 45;
export const STORM_SPEED = 500.0;
export const STORM_WIDEN_DEG = 2.0;
export const STORM_TRUST_HOURS = 6.0;
export const STORM_REACH_FACTOR = 1.25;
export const STORM_WIND_KP = 6.0;

export class LiveSpace {
  /** @param {{kpNow?:number|null,kpAt?:number|null,speed?:number|null,bz?:Array<[number,number]>}} o ms times */
  constructor({ kpNow = null, kpAt = null, speed = null, bz = [] } = {}) {
    this.kpNow = kpNow;
    this.kpAt = kpAt;
    this.speed = speed;
    this.bz = bz;
  }

  kpFresh(now) {
    return this.kpNow != null && (this.kpAt == null || Math.trunc((now - this.kpAt) / MIN) <= STORM_MAX_AGE_MIN);
  }
  kpStorm(now) { return this.kpFresh(now) && this.kpNow >= STORM_KP; }

  windStorm(now) {
    if (this.speed == null || this.speed < STORM_SPEED || this.bz.length === 0) return false;
    const from = now - STORM_BZ_MINUTES * MIN;
    const recent = this.bz.filter((s) => s[0] >= from && s[0] <= now).sort((a, b) => a[0] - b[0]);
    if (recent.length < 3) return false;
    if (recent[0][0] > from + 5 * MIN) return false;
    if (Math.trunc((now - recent[recent.length - 1][0]) / MIN) > 6) return false;
    return recent.every((s) => s[1] <= STORM_BZ);
  }

  storm(now) { return this.kpStorm(now) || this.windStorm(now); }

  kpEstimate(now) {
    let k = this.kpFresh(now) ? this.kpNow : 0;
    if (this.windStorm(now) && k < STORM_WIND_KP) k = STORM_WIND_KP;
    return k;
  }
}

/**
 * rtsw_mag_1m.json -> recent Bz samples [[ms, bz]] (active rows only). NOAA serves the file
 * newest first; every row is checked by its own time, so the order does not matter.
 */
export function parseRtswBz(body, now) {
  const list = asJson(body);
  if (!Array.isArray(list)) return [];
  const from = now - 40 * MIN;
  const byTime = new Map();
  for (const r of list) {
    if (!r || r.active !== true || typeof r.bz_gsm !== 'number') continue;
    const t = Date.parse(`${r.time_tag}Z`);
    if (!Number.isFinite(t) || t < from) continue;
    if (!byTime.has(t)) byTime.set(t, r.bz_gsm);
  }
  return [...byTime.entries()].sort((a, b) => a[0] - b[0]);
}

// ---------------------------------------------------------------- verdict
export const LIGHT = { city: 0.55, suburb: 0.8, dark: 1.0 };
export const GO_AT = 0.45;
export const MAYBE_AT = 0.15;
export const MORNING_FROM_HOUR = 3;

export class CloudSeries {
  /** points: [[ms, percent]] */
  constructor(points) {
    this.points = [...points].sort((a, b) => a[0] - b[0]);
  }

  at(t) {
    const p = this.points;
    if (p.length === 0) return null;
    if (t < p[0][0] - 90 * MIN) return null;
    if (t > p[p.length - 1][0] + 3 * HOUR) return null;
    if (!(t > p[0][0])) return p[0][1];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if (!(t > b[0])) {
        const span = Math.trunc((b[0] - a[0]) / 1000);
        const f = span === 0 ? 0 : Math.trunc((t - a[0]) / 1000) / span;
        return a[1] + (b[1] - a[1]) * f;
      }
    }
    return p[p.length - 1][1];
  }
}

/** Build from the relay's compact object {updated, points:[[unixSec, pct]]}; null if too thin. */
export function cloudFromRelay(obj) {
  const raw = obj?.points;
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const p of raw) {
    if (!Array.isArray(p) || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null;
    out.push([Math.trunc(p[0]) * 1000, clamp(p[1], 0, 100)]);
  }
  return out.length < 6 ? null : new CloudSeries(out);
}

export function auroraChance({ lat, lon, t, space, now = null }) {
  const g = space.ovation ?? null;
  const live = space.live ?? null;
  const storm = live != null && now != null && live.storm(now);
  let trust = 0;
  if (storm) {
    const ahead = Math.max(0, Math.trunc((t - now) / MIN)) / 60;
    trust = clamp(1 - ahead / STORM_TRUST_HOURS, 0, 1);
  }
  const slot = space.kp?.at(t) ?? null;
  const slotKp = slot ? slot.kp : null;
  let kpUsed = slotKp;
  if (storm) {
    const rt = live.kpEstimate(now);
    const base = slotKp ?? 0;
    kpUsed = Math.max(base, rt * trust + base * (1 - trust));
  }
  const kpPart =
    kpUsed == null ? null : kpChance(kpUsed, Math.abs(geomagneticLatitude(lat, lon)), STORM_WIDEN_DEG * trust);
  if (g == null) return kpPart ?? 0;
  const reach = 1 + (STORM_REACH_FACTOR - 1) * trust;
  const ov = ovationChance(g, lat, lon, reach).chance;
  if (kpPart == null) return ov;
  const hours = Math.trunc((t - g.forecast) / MIN) / 60;
  const w = clamp(1 - hours / 3, 0, 1);
  const blend = ov * w + kpPart * (1 - w);
  return storm ? Math.max(blend, kpPart) : blend;
}

/**
 * Tonight's verdict. Everything is passed in. `light` is 'city'|'suburb'|'dark',
 * `tzOffsetMin` the spot's UTC offset in minutes. Times are epoch ms.
 */
export function computeTonight({ lat, lon, now, space, cloud = null, light = 'suburb', tzOffsetMin = 0 }) {
  const lightF = LIGHT[light] ?? LIGHT.suburb;
  const off = tzOffsetMin * MIN;
  const north = lat >= 0;
  const stormNow = space.live?.storm(now) ?? false;
  const first = Math.floor((now + off) / HOUR) * HOUR - off;

  const score = (start, mid, sun) => {
    const moonAlt = moonAltitude(mid, lat, lon);
    const lit = moonIllumination(mid);
    const aurora = auroraChance({ lat, lon, t: mid, space, now });
    const c = cloud ? cloud.at(mid) : null;
    const dark = darknessFactor(sun);
    const moon = moonFactor(moonAlt, lit);
    const clear = 1 - (c ?? 0) / 100;
    return {
      start, aurora, cloud: c, sunAlt: sun, moonAlt, moonLit: lit, dark, moon, light: lightF,
      chance: aurora * clear * dark * moon * lightF,
      cameraChance: aurora * clear * dark,
    };
  };

  // First night run that still has a dark hour; a twilight-only run is the end of a night that is
  // over (opened in the morning), kept only if no darker night comes. Between 3 AM and noon a night
  // still under way is set aside and used only if it still holds an hour worth going out for;
  // otherwise "tonight" is the coming night. Twin of lib/domain/verdict.dart.
  let hours = [];
  let twilightOnly = [];
  const morning = [];
  const localHour = new Date(first + off).getUTCHours();
  let settingAside = localHour >= MORNING_FROM_HOUR && localHour < 12;
  let started = false;
  for (let i = 0; i < 48 && hours.length < 14; i++) {
    const start = first + i * HOUR;
    const mid = start + 30 * MIN;
    const sun = sunAltitude(mid, lat, lon);
    const night = sun < -0.833;
    if (settingAside) {
      if (night && localHour + i < 12) {
        morning.push(score(start, mid, sun));
        continue;
      }
      settingAside = false;
    }
    if (!night) {
      if (started) {
        if (hours.some((h) => h.dark > 0)) break;
        if (twilightOnly.length === 0) twilightOnly = hours;
        hours = [];
        started = false;
      }
      continue;
    }
    started = true;
    hours.push(score(start, mid, sun));
  }

  if (morning.some((h) => h.chance >= MAYBE_AT)) {
    const joins = hours.length > 0 && hours[0].start === morning[morning.length - 1].start + HOUR;
    hours = [...morning, ...(joins ? hours : [])].slice(0, 14);
  } else {
    if (hours.length === 0) hours = twilightOnly;
    if (hours.length === 0) hours = morning;
  }

  const base = { tzOffsetMin, northern: north, storm: stormNow };
  if (hours.length === 0 || hours.every((h) => h.dark === 0)) {
    return { ...base, verdict: 'no', hours, best: null, windowStart: null, windowEnd: null, cloudKnown: cloud != null };
  }

  let best = hours[0];
  for (const h of hours) {
    if (h.chance > best.chance || (h.chance === best.chance && h.dark > best.dark)) best = h;
  }
  const cloudKnown = best.cloud != null;
  let verdict = best.chance >= GO_AT ? 'go' : best.chance >= MAYBE_AT ? 'maybe' : 'no';
  if (!cloudKnown && verdict === 'go') verdict = 'maybe';

  let ws = null, we = null;
  if (verdict !== 'no') {
    const bi = hours.indexOf(best);
    let a = bi, b = bi;
    const ok = (h) => h.chance >= best.chance * 0.7;
    while (a > 0 && ok(hours[a - 1])) a--;
    while (b < hours.length - 1 && ok(hours[b + 1])) b++;
    ws = hours[a].start;
    we = hours[b].start + HOUR;
  }
  return { ...base, verdict, hours, best, windowStart: ws, windowEnd: we, cloudKnown };
}
