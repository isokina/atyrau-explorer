"""Render WebP cards from the running Vite development server using local Chrome."""
import base64
import io
from pathlib import Path
import sys

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
origin = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5173'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1024, 'height': 768})
    page.on('pageerror', lambda error: print(error))
    page.goto(origin + '/mark.svg')
    names = page.evaluate('''async () => {
      const {createCity} = await import('/src/city.js')
      const {districtStops,landmarks} = await import('/src/places.js')
      const {Vector3} = await import('/node_modules/three/build/three.module.js')
      const canvas = document.createElementNS('http://www.w3.org/1999/xhtml','canvas')
      const city = await createCity(canvas)
      city.resize(640,388)
      const places = [...landmarks,...districtStops]
      window.renderCard = id => {
        const {x,y,z,distance,tilt,yaw} = places.find(place=>place.id===id)
        const center = new Vector3(x,y,z)
        const camera = city.camera
        camera.position.setFromSphericalCoords(distance*.8,(90-tilt)*Math.PI/180,yaw*Math.PI/180).add(center)
        camera.lookAt(center)
        city.render(center,0,0)
        return canvas.toDataURL('image/png').split(',')[1]
      }
      return places.map(p=>p.id)
    }''')
    sheet = Image.new('RGB', (4*300, ((len(names)+3)//4)*205), '#183348')
    draw = ImageDraw.Draw(sheet)
    for i, name in enumerate(names):
        data = page.evaluate('(id)=>window.renderCard(id)', name)
        img = Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')
        pos = ((i%4)*300, (i//4)*205)
        sheet.paste(img.resize((298,181),Image.Resampling.LANCZOS),pos)
        draw.text((pos[0]+4,pos[1]+182),name,fill='white')
        if '--write' in sys.argv:
            img.resize((404,245),Image.Resampling.LANCZOS).save(root/'public'/f'{name}.webp',quality=86)
    if (root/'.tools').exists():
        sheet.save(root/'.tools'/'thumbnails.jpg',quality=90)
    browser.close()
