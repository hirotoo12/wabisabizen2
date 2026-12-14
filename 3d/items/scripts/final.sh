S=/private/tmp/claude-501/s/421301430040/scratchpad; B=/Applications/Blender.app/Contents/MacOS/Blender; W=~/Desktop/wabisabizen2; cd $W
for s in matcha-soda melon-soda cola-float nihonkai-jelly gold-matcha-milk strawberry-matcha coffee-jelly showa-pudding warabimochi-latte dango; do
  [ -f $S/dr/fin/$s/0035.png ] && continue
  t=$(date +%s); $B -b 3d/items/$s.blend -P 3d/render_turntable.py -- --target Drink --out $S/dr/fin/$s --frames 36 --res 900 1125 --samples 48 > $S/dr/fin_$s.log 2>&1
  (cd $S/gt; node webp.mjs ../dr/fin/$s $W/wabisabizen-site/public/drinks/$s); echo "DONE $s $(( $(date +%s)-t ))s"
done; echo ALLDONE
