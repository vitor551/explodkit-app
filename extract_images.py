import fitz  # PyMuPDF
import os

pdf_path = "Exploding Kittens Printable Cards (ENGLISH).pdf"
output_dir = "extracted_images"

os.makedirs(output_dir, exist_ok=True)

doc = fitz.open(pdf_path)

print(f"PDF has {len(doc)} pages")

image_count = 0
for page_num in range(len(doc)):
    page = doc[page_num]
    images = page.get_images(full=True)
    print(f"Page {page_num + 1}: {len(images)} images found")
    
    for img_index, img in enumerate(images):
        xref = img[0]
        base_image = doc.extract_image(xref)
        image_bytes = base_image["image"]
        image_ext = base_image["ext"]
        
        image_filename = f"page{page_num + 1}_img{img_index + 1}.{image_ext}"
        image_path = os.path.join(output_dir, image_filename)
        
        with open(image_path, "wb") as f:
            f.write(image_bytes)
        
        print(f"  Saved: {image_filename}")
        image_count += 1

print(f"\nTotal images extracted: {image_count}")
doc.close()
