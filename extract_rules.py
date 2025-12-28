import fitz  # PyMuPDF
import os

pdf_path = "Regras exploding.pdf"
output_dir = "rules_images"

os.makedirs(output_dir, exist_ok=True)

doc = fitz.open(pdf_path)

print(f"PDF has {len(doc)} pages")

for page_num in range(len(doc)):
    page = doc[page_num]
    
    # Render page as image
    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))  # 2x zoom for quality
    image_path = os.path.join(output_dir, f"rules_page{page_num + 1}.png")
    pix.save(image_path)
    print(f"Saved: {image_path}")

doc.close()
