import re
import os

with open("code.zip", "r") as f:
    ocr_text = f.read()

file_blocks = re.split(r'^FILE:\s*(.+)$', ocr_text, flags=re.MULTILINE)

extracted_files = []
for i in range(1, len(file_blocks), 2):
    filepath = file_blocks[i].strip()
    content = file_blocks[i+1].strip() + '\n'
    
    dir_name = os.path.dirname(filepath)
    if dir_name:
        os.makedirs(dir_name, exist_ok=True)
    
    with open(filepath, 'w') as f:
        f.write(content)
    extracted_files.append(filepath)

print(f"Extracted {len(extracted_files)} files.")
for f in extracted_files:
    print(f" - {f}")
