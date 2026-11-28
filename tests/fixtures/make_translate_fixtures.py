"""Builds zh_article.pdf for the translation tests.   python3 make_translate_fixtures.py
A two-page "journal article" in Chinese with the things a reference manager reads: title/author properties, a DOI line in plain
Latin text, bookmarks and a clickable link. Page 2 holds only English, so the tool should leave it untouched.
Also writes zh_expected.json: the sentences and the English the tests' stand-in translator returns for them.
All names, numbers and text are invented."""
import json, os
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

HERE = os.path.dirname(os.path.abspath(__file__))
# a real article embeds its font, which is what makes the text extractable; so does this one
FONT = os.environ.get('QPDF_CJK_FONT') or next(p for p in ['/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 'C:/Windows/Fonts/simsun.ttc', '/System/Library/Fonts/STHeiti Light.ttc'] if os.path.exists(p))
pdfmetrics.registerFont(TTFont('CJK', FONT, subfontIndex=0))
T = {
  '加纳北部地区土壤样品中重金属含量的法医学研究': 'A forensic study of heavy metal content in soil samples from northern Ghana',
  '摘要：本研究采集了三十份土壤样品，并使用便携式光谱仪测定其中铅和锌的含量。结果表明，靠近道路的样品含量明显更高。': 'Abstract: This study collected thirty soil samples and measured their lead and zinc content with a portable spectrometer. The results show that samples close to roads contain clearly higher levels.',
  '关键词：土壤，重金属，法医学': 'Keywords: soil, heavy metals, forensic science',
  '1 引言': '1 Introduction',
  '土壤是现场中常见的痕量证据。不同地点的土壤成分各不相同，因此可以用来比较嫌疑人鞋底与现场的样品。': 'Soil is a common trace evidence at scenes. The composition of soil differs from place to place, so it can be used to compare the sole of a suspect’s shoe with a sample from the scene.',
  '表 1 各采样点铅含量': 'Table 1 Lead content at each sampling site',
}
c = canvas.Canvas(os.path.join(HERE, 'zh_article.pdf'), pagesize=A4, pageCompression=0)
c.setTitle('Soil heavy metals, northern Ghana (zh)'); c.setAuthor('Ama Mensah; Kofi Boateng'); c.setSubject('Journal of Test Forensics 12(3)'); c.setKeywords('soil; heavy metals')
def para(text, x, y, size, width_chars, lead):
    c.setFont('CJK', size)
    for i in range(0, len(text), width_chars):
        c.drawString(x, y, text[i:i + width_chars]); y -= lead
    return y
keys = list(T)
c.bookmarkPage('p1'); c.addOutlineEntry('Introduction', 'p1', 0)
para(keys[0], 72, 780, 16, 22, 22)
c.setFont('Helvetica', 9); c.drawString(72, 740, 'J. Test. Forensics 2026; 12(3): 101-110. doi:10.1234/jtf.2026.0042')
y = para(keys[1], 72, 710, 10.5, 36, 15)
y = para(keys[2], 72, y - 8, 10.5, 36, 15)
y = para(keys[3], 72, y - 14, 13, 30, 18)
y = para(keys[4], 72, y - 4, 10.5, 36, 15)
c.linkURL('https://doi.org/10.1234/jtf.2026.0042', (72, 735, 330, 750), relative=0)
c.showPage()
c.bookmarkPage('p2'); c.addOutlineEntry('Table', 'p2', 0)
c.setFont('Helvetica', 11); c.drawString(72, 760, 'Site A 41 mg/kg    Site B 58 mg/kg    Site C 17 mg/kg')
para(keys[5], 72, 730, 10.5, 36, 15)
c.showPage(); c.save()
json.dump(T, open(os.path.join(HERE, 'zh_expected.json'), 'w'), ensure_ascii=False, indent=1)
print('ok')
